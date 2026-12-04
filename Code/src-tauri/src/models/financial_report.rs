use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct FinancialSummary {
    pub total_income: f64,
    pub total_transactions: i32,
    pub start_date: String,
    pub end_date: String,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct MarketingConsumptionReport {
    pub store_income: Vec<StoreIncomeSummary>,
    pub souvenir_income: Vec<SouvenirSummary>,
    pub total_income: f64,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ConsumptionReport {
    pub restaurant_income: Vec<RestaurantIncomeSummary>,
    pub total_income: f64,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct StoreIncomeSummary {
    pub store_id: i32,
    pub store_name: String,
    pub income: f64,
    pub transactions: i32,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct SouvenirSummary {
    pub souvenir_id: i32,
    pub souvenir_name: String,
    pub total_sold: i32,
    pub income: f64,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct MenuItemSales {
    pub menu_item_id: i32,
    pub menu_item_name: String,
    pub quantity_sold: i32,
    pub unit_price: f64,
    pub total_income: f64,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct RestaurantIncomeSummary {
    pub restaurant_id: i32,
    pub restaurant_name: String,
    pub income: f64,
    pub orders: i32,
    pub menu_items: Vec<MenuItemSales>,
}
