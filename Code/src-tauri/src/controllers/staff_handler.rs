use sea_orm::DatabaseConnection;
use crate::da::staff_da::StaffDA;
use crate::models::staff::Model as StaffModel;

pub struct StaffHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> StaffHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn create_staff(
        &self,
        staff_name: String,
        password: String,
        role: String,
    ) -> Result<StaffModel, sea_orm::DbErr> {
        StaffDA::create_staff(self.db, staff_name, password, role).await
    }

    pub async fn get_all_staff(&self) -> Result<Vec<StaffModel>, sea_orm::DbErr> {
        StaffDA::get_all_staff(self.db).await
    }
    pub async fn get_ride_staff(&self) -> Result<Vec<StaffModel>, sea_orm::DbErr> {
        let all_staff = self.get_all_staff().await?;
        let ride_staff = all_staff
            .into_iter()
            .filter(|staff| staff.role.to_lowercase() == "ride staff")
            .collect();
        Ok(ride_staff)
    }

    pub async fn get_all_chef(&self) -> Result<Vec<StaffModel>, sea_orm::DbErr> {
        let all_staff = self.get_all_staff().await?;
        let ride_staff = all_staff
            .into_iter()
            .filter(|staff| staff.role.to_lowercase() == "chef")
            .collect();
        Ok(ride_staff)
    }

    
    pub async fn get_all_waiter(&self) -> Result<Vec<StaffModel>, sea_orm::DbErr> {
        let all_staff = self.get_all_staff().await?;
        let ride_staff = all_staff
            .into_iter()
            .filter(|staff| staff.role.to_lowercase() == "waiter")
            .collect();
        Ok(ride_staff)
    }

    pub async fn get_all_sales(&self) -> Result<Vec<StaffModel>, sea_orm::DbErr> {
        let all_staff = self.get_all_staff().await?;
        let ride_staff = all_staff
            .into_iter()
            .filter(|staff| staff.role.to_lowercase() == "sales associate")
            .collect();
        Ok(ride_staff)
    }
}
