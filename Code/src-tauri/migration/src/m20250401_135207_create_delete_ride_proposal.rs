use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.create_table(
            Table::create()
                .table(RideDeletionProposal::Table)
                .if_not_exists()
                .col(
                    ColumnDef::new(RideDeletionProposal::Id)
                        .integer()
                        .not_null()
                        .auto_increment()
                        .primary_key(),
                )
                .col(ColumnDef::new(RideDeletionProposal::RideId).string().not_null())
                .col(ColumnDef::new(RideDeletionProposal::DeletionReason).text().not_null())
                .col(
                    ColumnDef::new(RideDeletionProposal::CooDecision)
                        .string()
                        .not_null()
                        .default("pending"),
                )
                .to_owned(),
        ).await
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(
            Table::drop().table(RideDeletionProposal::Table).to_owned()
        ).await
    }
}

#[derive(Iden)]
pub enum RideDeletionProposal {
    Table,
    Id,
    RideId,
    DeletionReason,
    CooDecision,
}
