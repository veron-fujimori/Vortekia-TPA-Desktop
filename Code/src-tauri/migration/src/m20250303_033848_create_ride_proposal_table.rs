use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
  async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
      manager.create_table(
          Table::create()
              .table(RideProposal::Table)
              .if_not_exists()
              .col(
                  ColumnDef::new(RideProposal::RideProposalId)
                      .integer()
                      .not_null()
                      .auto_increment()
                      .primary_key(),
              )
              .col(
                  ColumnDef::new(RideProposal::RideProposalCostReviews)
                      .string()
                      .not_null(),
              )
              .col(
                  ColumnDef::new(RideProposal::RideProposalPrototypeDesign)
                      .blob()
                      .not_null(),
              )
              .col(
                  ColumnDef::new(RideProposal::RideProposalPrototypeDesignType)
                      .string()
                      .not_null(),
              )
              .col(
                  ColumnDef::new(RideProposal::RideProposalPurpose)
                      .string()
                      .not_null(),
              )
              .col(
                  ColumnDef::new(RideProposal::CooDecision)
                      .string()
                      .not_null()
                      .default("In Progress"),
              )
              .to_owned()
      ).await
  }

  async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
      manager.drop_table(Table::drop().table(RideProposal::Table).to_owned()).await
  }
}

#[derive(Iden)]
enum RideProposal {
  Table,
  RideProposalId,
  RideProposalCostReviews,
  RideProposalPrototypeDesign,
  RideProposalPrototypeDesignType,
  RideProposalPurpose,
  CooDecision,
}
