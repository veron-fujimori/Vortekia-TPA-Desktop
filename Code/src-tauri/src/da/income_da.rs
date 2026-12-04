use sea_orm::*;
use chrono::Local;
use crate::models::income_summary::IncomeSummary;

pub struct IncomeDA;

impl IncomeDA {
    pub async fn get_daily_income(db: &DatabaseConnection) -> Result<Vec<IncomeSummary>, DbErr> {
        // Get today's date in YYYY-MM-DD format.
        let today = Local::now().format("%Y-%m-%d").to_string();
        // Use a LEFT JOIN to include all restaurants even if they have no orders today.
        let sql = format!("
            SELECT r.restaurant_id, r.restaurant_name, COALESCE(SUM(o.order_total), 0) as total_income 
            FROM restaurants r 
            LEFT JOIN orders o 
              ON r.restaurant_id = o.restaurant_id 
             AND DATE(o.order_date) = '{}'
            GROUP BY r.restaurant_id, r.restaurant_name
        ", today);

        let stmt = Statement::from_string(db.get_database_backend(), sql);
        let rows = db.query_all(stmt).await?;

        let mut incomes = vec![];
        for row in rows {
            let restaurant_id: i32 = row.try_get("", "restaurant_id")?;
            let restaurant_name: String = row.try_get("", "restaurant_name")?;
            let total_income: f64 = row.try_get("", "total_income")?;
            incomes.push(IncomeSummary {
                restaurant_id,
                restaurant_name,
                total_income,
            });
        }
        Ok(incomes)
    }
}
