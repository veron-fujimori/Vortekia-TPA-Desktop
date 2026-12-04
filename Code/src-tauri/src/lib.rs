#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

mod db;
mod models;
mod da;
mod controllers;
mod commands;
mod seeder;
use db::{init_pool, AppState};
use crate::seeder::seeder_staff::StaffSeeder;

pub async fn run() {
    let database_url = std::env::var("DATABASE_URL")
        .ok()
        .filter(|url| !url.trim().is_empty())
        .expect("Set DATABASE_URL before starting Vortekia");
    let pool = init_pool(&database_url).await;
    if let Ok(password) = std::env::var("VORTEKIA_DEMO_PASSWORD") {
        if !password.trim().is_empty() {
            if let Err(error) = StaffSeeder::seed(&pool, &password).await {
                eprintln!("Could not create demo staff: {error}");
            }
        }
    }
    let app_state = AppState { pool };


    tauri::Builder::default()
        .manage(app_state)
        .invoke_handler(tauri::generate_handler![
            commands::souvenirs_commands::add_souvenir_to_store,
            commands::souvenirs_commands::update_souvenir,
            commands::souvenirs_commands::delete_souvenir,
            commands::souvenirs_commands::get_all_souvenirs,
            commands::souvenirs_commands::buy_souvenir,
            commands::souvenirs_commands::get_specific_souvenir_detail,
            commands::propose_proposal_commands::create_restaurant_proposal,
            commands::propose_proposal_commands::create_store_proposal,
            commands::propose_proposal_commands::create_ride_proposal,
            commands::propose_proposal_commands::create_ride_deletion_proposal,
            commands::restaurants_commands::create_restaurant,
            commands::restaurants_commands::get_all_restaurants,
            commands::restaurants_commands::update_restaurant,
            commands::restaurants_commands::delete_restaurant,
            commands::restaurants_commands::allocate_staff,
            commands::restaurants_commands::get_assigned_restaurants_for_chef,
            commands::restaurants_commands::get_assigned_restaurants_for_waiter,
            commands::restaurants_commands::get_restaurant_by_config_id,
            commands::menu_commands::get_menu_by_restaurant,
            commands::menu_commands::create_menu_item,
            commands::order_commands::place_order,
            commands::order_commands::update_order_status,
            commands::order_commands::get_all_orders,
            commands::menu_commands::update_menu_item,
            commands::income_commands::get_daily_income,
            commands::ride_commands::create_ride,
            commands::ride_commands::update_ride,
            commands::ride_commands::delete_ride,
            commands::ride_commands::get_all_rides,
            commands::ride_commands::assign_ride_staff,
            commands::ride_commands::get_ride_by_config_id,
            commands::staff_commands::get_all_staff,
            commands::staff_commands::create_staff,
            commands::staff_commands::get_ride_staff,
            commands::staff_commands::get_all_chef,
            commands::staff_commands::get_all_waiter,
            commands::staff_commands::get_all_sales,
            commands::ride_queue_commands::join_ride_queue,
            commands::ride_queue_commands::get_ride_queue,
            commands::lost_found_item_commands::create_lost_found_item, 
            commands::lost_found_item_commands::update_lost_found_item_status,
            commands::lost_found_item_commands::get_all_lost_found_items,
            commands::proposal_decision_commands::update_ceo_decision,
            commands::proposal_decision_commands::update_cfo_decision,  
            commands::proposal_decision_commands::update_coo_decision_ride,
            commands::proposal_decision_commands::update_ceo_decision_store,
            commands::proposal_decision_commands::update_coo_status_deleted_ride,
            commands::proposal_decision_commands::get_all_restaurant_proposals,
            commands::proposal_decision_commands::get_all_ride_proposals,
            commands::proposal_decision_commands::get_all_store_proposals,
            commands::proposal_decision_commands::get_deleted_ride_proposals,
            commands::login_commands::staff_login,
            commands::login_commands::customer_login,
            commands::customer_commands::create_customer,
            commands::customer_commands::topup_balance,
            commands::store_commands::create_store,
            commands::store_commands::update_store,
            commands::store_commands::delete_store,
            commands::store_commands::get_all_stores,
            commands::store_commands::assign_store_sales,
            commands::store_commands::get_assigned_stores_for_sales,
            commands::store_commands::get_store_by_config_id,
            commands::store_commands::get_daily_store_income,
            commands::store_commands::place_souvenir_order,
            commands::store_commands::get_sales_assigned_store_income,
            commands::souvenirs_commands::get_souvenirs_by_store,
            commands::chat_commands::get_messages,
            commands::chat_commands::send_message,
            commands::maintenance_commands::create_maintenance_report,
            commands::maintenance_commands::update_maintenance_report_status,
            commands::maintenance_commands::get_maintenance_reports,
            commands::private_chat_commands::send_private_message,
            commands::private_chat_commands::get_private_messages,
            commands::private_chat_commands::get_customer_service_list,
            commands::private_chat_commands::get_customers_for_official,
            commands::private_chat_commands::get_staff_for_official,
            commands::financial_commands::get_marketing_consumption_report,
            // commands::financial_commands::get_ride_income_report,
            commands::financial_commands::get_consumption_report,
            commands::financial_commands::get_date_range_report,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
