use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(Rides::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(Rides::RideId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(Rides::RideName).string().not_null())
                    .col(ColumnDef::new(Rides::RideDescription).string().not_null())
                    .col(ColumnDef::new(Rides::RidePhoto).blob().not_null())
                    .col(ColumnDef::new(Rides::RidePhotoType).string().not_null())
                    .col(ColumnDef::new(Rides::RidePrice).double().not_null())
                    .col(ColumnDef::new(Rides::RideOpeningTime).string().not_null())
                    .col(ColumnDef::new(Rides::RideClosingTime).string().not_null())
                    .col(ColumnDef::new(Rides::RideTotalQueue).integer().not_null())
                    .col(
                        ColumnDef::new(Rides::RideStatus)
                            .string()
                            .not_null()
                            .default("'Closed'"),
                    )
                    .col(ColumnDef::new(Rides::RideStaffId).string().null())
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_ride_staff")
                            .from(Rides::Table, Rides::RideStaffId)
                            .to(Staff::Table, Staff::StaffId)
                            .on_delete(ForeignKeyAction::SetNull)
                    )
                    .to_owned(),
            )
            .await?;
        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Rides::Table).if_exists().to_owned())
            .await?;
        Ok(())
    }
}

#[derive(Iden)]
enum Rides {
    Table,
    RideId,
    RideName,
    RideDescription,
    RidePhoto,
    RidePhotoType,
    RidePrice,
    RideOpeningTime,
    RideClosingTime,
    RideTotalQueue,
    RideStatus,
    RideStaffId,
}

#[derive(Iden)]
enum Staff {
    Table,
    StaffId,
}
