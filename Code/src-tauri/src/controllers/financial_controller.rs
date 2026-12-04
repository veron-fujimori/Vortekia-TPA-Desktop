use sea_orm::{DatabaseConnection, DbErr, ConnectionTrait};
use crate::models::financial_report::*;
use chrono::{Utc, Duration};

pub struct FinancialController<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> FinancialController<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn get_marketing_consumption_report(
        &self,
        start_date: String,
        end_date: String,
    ) -> Result<MarketingConsumptionReport, DbErr> {
        let store_results = self.db
            .query_all(
                sea_orm::Statement::from_sql_and_values(
                    sea_orm::DatabaseBackend::MySql,
                    r#"
                        SELECT 
                            s.store_id,
                            s.store_name,
                            COUNT(DISTINCT so.order_id) as transactions,
                            COALESCE(SUM(so.quantity * sv.souvenir_price), 0) as income
                        FROM store s
                        LEFT JOIN souvenir_order so ON s.store_id = so.store_id 
                        LEFT JOIN souvenirs sv ON so.souvenir_id = sv.souvenir_id
                        WHERE DATE(so.created_at) >= DATE(?) 
                        AND DATE(so.created_at) <= DATE(?)
                        GROUP BY s.store_id, s.store_name
                        "#,
                    vec![start_date.clone().into(), end_date.clone().into()]
                )
            )
            .await?;

        let souvenir_results = self.db
            .query_all(
                sea_orm::Statement::from_sql_and_values(
                    sea_orm::DatabaseBackend::MySql,
                    r#"
                        SELECT 
                            sv.souvenir_id,
                            sv.souvenir_name,
                            COALESCE(SUM(so.quantity), 0) as total_sold,
                            COALESCE(SUM(so.quantity * sv.souvenir_price), 0) as income
                        FROM souvenirs sv
                        INNER JOIN souvenir_order so ON sv.souvenir_id = so.souvenir_id
                        WHERE DATE(so.created_at) >= DATE(?) 
                        AND DATE(so.created_at) <= DATE(?)
                        GROUP BY sv.souvenir_id, sv.souvenir_name
                        "#,
                    vec![start_date.into(), end_date.into()]
                )
            )
            .await?;

        let store_income = store_results
            .iter()
            .map(|row| StoreIncomeSummary {
                store_id: row.try_get("", "store_id").unwrap_or(0),
                store_name: row.try_get("", "store_name").unwrap_or_default(),
                income: row.try_get("", "income").unwrap_or(0.0),
                transactions: row.try_get("", "transactions").unwrap_or(0),
            })
            .collect::<Vec<_>>();

        let souvenir_income = souvenir_results
            .iter()
            .map(|row| SouvenirSummary {
                souvenir_id: row.try_get("", "souvenir_id").unwrap_or(0),
                souvenir_name: row.try_get("", "souvenir_name").unwrap_or_default(),
                total_sold: row.try_get("", "total_sold").unwrap_or(0),
                income: row.try_get("", "income").unwrap_or(0.0),
            })
            .collect::<Vec<_>>();

        let total_income = store_income.iter().map(|s| s.income).sum::<f64>();

        Ok(MarketingConsumptionReport {
            store_income,
            souvenir_income,
            total_income,
        })
    }

    pub async fn get_consumption_report(
        &self,
        start_date: String,
        end_date: String,
    ) -> Result<ConsumptionReport, DbErr> {
        let menu_items_result = self.db
            .query_all(
                sea_orm::Statement::from_sql_and_values(
                    sea_orm::DatabaseBackend::MySql,
                    r#"
                        SELECT 
                            r.restaurant_id,
                            r.restaurant_name,
                            mi.menu_item_id,
                            mi.menu_item_name,
                            mi.menu_item_price as unit_price,
                            SUM(oi.quantity) as quantity_sold,
                            SUM(mi.menu_item_price * oi.quantity) as total_income
                        FROM restaurants r
                        JOIN orders o ON r.restaurant_id = o.restaurant_id
                        JOIN order_items oi ON o.order_id = oi.order_id
                        JOIN menu_items mi ON oi.menu_item_id = mi.menu_item_id
                        WHERE DATE(o.order_date) >= DATE(?) 
                        AND DATE(o.order_date) <= DATE(?)
                        GROUP BY r.restaurant_id, r.restaurant_name, mi.menu_item_id, mi.menu_item_name, mi.menu_item_price
                        ORDER BY r.restaurant_id, total_income DESC
                        "#,
                    vec![start_date.clone().into(), end_date.clone().into()]
                ))
            .await?;

        let mut restaurant_map: std::collections::HashMap<i32, (String, Vec<MenuItemSales>, f64, i32)> = std::collections::HashMap::new();
        
        for row in menu_items_result.iter() {
            let restaurant_id: i32 = row.try_get("", "restaurant_id").unwrap_or(0);
            let restaurant_name: String = row.try_get("", "restaurant_name").unwrap_or_default();
            let menu_item = MenuItemSales {
                menu_item_id: row.try_get("", "menu_item_id").unwrap_or(0),
                menu_item_name: row.try_get("", "menu_item_name").unwrap_or_default(),
                quantity_sold: row.try_get("", "quantity_sold").unwrap_or(0),
                unit_price: row.try_get("", "unit_price").unwrap_or(0.0),
                total_income: row.try_get("", "total_income").unwrap_or(0.0),
            };

            restaurant_map
                .entry(restaurant_id)
                .or_insert((restaurant_name, Vec::new(), 0.0, 0))
                .1.push(menu_item);
        }

        let restaurant_income: Vec<RestaurantIncomeSummary> = restaurant_map
            .into_iter()
            .map(|(id, (name, menu_items, _, _))| {
                let total_income = menu_items.iter().map(|m| m.total_income).sum();
                let total_orders = menu_items.iter().map(|m| m.quantity_sold).sum();
                
                RestaurantIncomeSummary {
                    restaurant_id: id,
                    restaurant_name: name,
                    income: total_income,
                    orders: total_orders,
                    menu_items,
                }
            })
            .collect();

        let total_income = restaurant_income.iter().map(|r| r.income).sum();

        Ok(ConsumptionReport {
            restaurant_income,
            total_income,
        })
    }

    pub async fn get_date_range_report(
        &self,
        range_type: &str,
    ) -> Result<(String, String), DbErr> {
        let now = Utc::now().naive_utc();
        let (start_date, end_date) = match range_type {
            "day" => (
                now.date().format("%Y-%m-%d").to_string(),
                now.date().format("%Y-%m-%d").to_string(),
            ),
            "week" => (
                (now - Duration::days(7)).date().format("%Y-%m-%d").to_string(),
                now.date().format("%Y-%m-%d").to_string(),
            ),
            "month" => (
                (now - Duration::days(30)).date().format("%Y-%m-%d").to_string(),
                now.date().format("%Y-%m-%d").to_string(),
            ),
            _ => return Err(DbErr::Custom("Invalid date range".to_string())),
        };
        println!("Date range: {} to {}", start_date, end_date); 
        Ok((start_date, end_date))
    }
}
