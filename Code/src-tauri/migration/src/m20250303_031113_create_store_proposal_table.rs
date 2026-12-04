use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(StoreProposal::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(StoreProposal::StoreProposalId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(StoreProposal::StoreProposalName)
                            .string()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(StoreProposal::StoreProposalPhoto)
                            .blob()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(StoreProposal::StoreProposalItemDetails)
                            .string()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(StoreProposal::StoreProposalPurpose)
                            .string()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(StoreProposal::CeoDecision)
                            .string()
                            .not_null()
                            .default("In Progress"),
                    )
                    .to_owned(),
            )
            .await
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(StoreProposal::Table).to_owned())
            .await
    }
}

#[derive(Iden)]
enum StoreProposal {
    Table,
    StoreProposalId,
    StoreProposalName,
    StoreProposalPhoto,
    StoreProposalItemDetails,
    StoreProposalPurpose,
    CeoDecision,
}
