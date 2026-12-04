use sea_orm::*;
use crate::models::staff::{Entity as Staff, Model as StaffModel, ActiveModel};
use rand::Rng;
use sea_orm::ActiveValue::Set;
use sea_orm::DbErr;

pub struct StaffDA;

impl StaffDA {
    pub async fn create_staff(
        db: &DatabaseConnection,
        staff_name: String,
        password: String,
        role: String,
    ) -> Result<StaffModel, DbErr> {
        let  staff_id = Self::generate_id(role.clone());
        let new_staff = ActiveModel {
            staff_id: Set(staff_id.clone()),
            staff_name: Set(staff_name.clone()),
            password: Set(password.clone()),
            role: Set(role.clone()),
            ..Default::default()
        };
        new_staff.insert(db).await
    }

    pub fn generate_id(role: String) -> String {
        let id = rand::thread_rng().gen_range(100..=999);
        format!("{}{}", role, id)
    }   

    pub async fn get_all_staff(db: &DatabaseConnection) -> Result<Vec<StaffModel>, DbErr> {
        Staff::find().all(db).await
    }
}
