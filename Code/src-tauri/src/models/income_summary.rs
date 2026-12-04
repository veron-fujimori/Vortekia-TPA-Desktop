use serde::{Serialize, Deserialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct IncomeSummary {
    pub restaurant_id: i32,
    pub restaurant_name: String,
    pub total_income: f64,
}
