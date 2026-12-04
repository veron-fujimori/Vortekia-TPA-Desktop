pub use sea_orm_migration::prelude::*;

mod m20250227_074413_create_restaurant_proposal_table;
mod m20250304_132210_create_store_table;
mod m20250227_112429_create_souvenir_table;
mod m20250228_075354_create_restaurant_table;
mod m20250228_134147_create_menu_items_table;
mod m20250301_045106_create_orders_table;
mod m20250301_045120_create_order_items_table;
mod m20250301_045128_create_customers_table;
mod m20250302_075649_create_staff_table;
mod m20250302_063356_create_ride_table;
mod m20250302_103202_create_ride_queue_table;
mod m20250303_031113_create_store_proposal_table;
mod m20250303_033848_create_ride_proposal_table;
mod m20250303_043553_create_lost_found_item_table;
mod m20250306_134938_create_maintenance_report_table;
mod m20250312_081116_create_chat_messages_table;
mod m20250312_092212_create_private_chat_table;
mod m20250401_135207_create_delete_ride_proposal;
mod m20250404_120128_create_souvenir_order_table;
pub struct Migrator;

#[async_trait::async_trait]
impl MigratorTrait for Migrator {
    fn migrations() -> Vec<Box<dyn MigrationTrait>> {
        vec![
            Box::new(m20250227_074413_create_restaurant_proposal_table::Migration),
            Box::new(m20250304_132210_create_store_table::Migration),
            Box::new(m20250227_112429_create_souvenir_table::Migration),
            Box::new(m20250228_075354_create_restaurant_table::Migration),
            Box::new(m20250228_134147_create_menu_items_table::Migration),
            Box::new(m20250301_045106_create_orders_table::Migration),
            Box::new(m20250301_045120_create_order_items_table::Migration),
            Box::new(m20250301_045128_create_customers_table::Migration),
            Box::new(m20250302_075649_create_staff_table::Migration),
            Box::new(m20250302_063356_create_ride_table::Migration),
            Box::new(m20250302_103202_create_ride_queue_table::Migration),
            Box::new(m20250303_031113_create_store_proposal_table::Migration),
            Box::new(m20250303_033848_create_ride_proposal_table::Migration),
            Box::new(m20250303_043553_create_lost_found_item_table::Migration),
            Box::new(m20250306_134938_create_maintenance_report_table::Migration),
            Box::new(m20250312_081116_create_chat_messages_table::Migration),
            Box::new(m20250312_092212_create_private_chat_table::Migration),
            Box::new(m20250401_135207_create_delete_ride_proposal::Migration),
            Box::new(m20250404_120128_create_souvenir_order_table::Migration),
        ]
    }
}
