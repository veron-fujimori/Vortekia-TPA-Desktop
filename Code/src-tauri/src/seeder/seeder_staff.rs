use sea_orm::*;
use sea_orm::ActiveValue::Set;
use rand::Rng;
use sea_orm::DbErr;
use crate::models::staff::ActiveModel;

pub struct StaffSeeder;

impl StaffSeeder {
    pub async fn seed(db: &DatabaseConnection, password: &str) -> Result<(), DbErr> {
        let staff_list = vec![
            ("Aang", "customer service"),
            ("Abeng", "lost and found staff"),
            ("Asiong", "chef"),
            ("Agus", "waiter"),
            ("Andi", "f&b supervisor"),
            ("Aliong", "ride manager"),
            ("Acun", "ride staff"),
            ("Acing", "maintenance staff"),
            ("Ajek", "maintenance manager"),
            ("Abun", "sales associate"),
            ("Aan", "retail manager"),
            ("Ale", "coo"),
            ("Aleng", "cfo"),
            ("Acuan", "ceo"),
        ];

        for (name, role) in staff_list {
            let staff_id = Self::generate_id(role);
            println!("Attempting to insert staff with ID: {}", staff_id);

            let new_staff = ActiveModel {
                staff_id: Set(staff_id.clone()),
                staff_name: Set(name.to_string()),
                password: Set(password.to_string()),
                role: Set(role.to_string()),
                ..Default::default()
            };

            let _ = new_staff.insert(db).await;
        }

        Ok(())
    }

    fn generate_id(role: &str) -> String {
        let id = rand::thread_rng().gen_range(100..=999);
        // let role_parts: Vec<&str> = role.split(" ").collect();
        format!("{}{}", role, id)
    }   
}
