use sea_orm::{DbErr, DatabaseConnection};
use chrono::NaiveDate;

#[derive(Debug, serde::Serialize)]
pub struct RideIncome {
    pub ride_id: i32,
    pub ride_name: String,
    pub daily_income: f64,
    pub total_rides: i32,
}

pub struct RideHandler<'a> {
    pub db: &'a DatabaseConnection,
}

impl<'a> RideHandler<'a> {
    pub async fn get_daily_ride_income(&self) -> Result<Vec<RideIncome>, DbErr> {
        let today = chrono::Local::now().naive_local().date();
        let formatted_date = today.format("%Y-%m-%d").to_string();
        
        println!("Executing ride income query for date: {}", formatted_date);

        let result = self.db
            .query_all(
                sea_orm::Statement::from_string(
                    sea_orm::DatabaseBackend::Mysql,
                    format!(
                        r#"
                        SELECT 
                            r.ride_id,
                            r.ride_name,
                            COUNT(rq.queue_id) as total_rides,
                            COALESCE(SUM(r.ride_price), 0.0) as daily_income
                        FROM ride r
                        LEFT JOIN ride_queue rq ON r.ride_id = rq.ride_id 
                            AND DATE(rq.created_at) = '{}'
                        GROUP BY r.ride_id, r.ride_name
                        ORDER BY daily_income DESC
                        "#,
                        formatted_date
                    ),
                )
            )
            .await?;

        let rides = result
            .into_iter()
            .map(|row| RideIncome {
                ride_id: row.try_get("", "ride_id").unwrap_or(0),
                ride_name: row.try_get("", "ride_name").unwrap_or_default(),
                daily_income: row.try_get("", "daily_income").unwrap_or(0.0),
                total_rides: row.try_get("", "total_rides").unwrap_or(0),
            })
            .collect();

        Ok(rides)
    }
}