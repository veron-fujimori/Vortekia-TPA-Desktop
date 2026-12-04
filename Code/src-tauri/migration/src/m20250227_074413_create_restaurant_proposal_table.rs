use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
  async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
      manager
          .create_table(
              Table::create()
                  .table(RestaurantProposal::Table)
                  .if_not_exists()
                  .col(
                      ColumnDef::new(RestaurantProposal::RestaurantProposalId)
                          .integer()
                          .not_null()
                          .auto_increment()
                          .primary_key(),
                  )
                  .col(ColumnDef::new(RestaurantProposal::RestaurantProposalName).string().not_null())
                  .col(ColumnDef::new(RestaurantProposal::RestaurantProposalDescription).string().not_null())
                  .col(ColumnDef::new(RestaurantProposal::RestaurantProposalPhoto).blob().not_null())
                  .col(ColumnDef::new(RestaurantProposal::RestaurantProposalPhotoType).string().not_null())
                  .col(ColumnDef::new(RestaurantProposal::RestaurantProposalLocation).string().not_null())
                  .col(ColumnDef::new(RestaurantProposal::RestaurantProposalOpeningTime).string().not_null())
                  .col(ColumnDef::new(RestaurantProposal::RestaurantProposalClosingTime).string().not_null())
                  .col(ColumnDef::new(RestaurantProposal::RestaurantProposalCuisineType).string().not_null())
                  .col(ColumnDef::new(RestaurantProposal::RestaurantProposalPurpose).string().not_null())
                  .col(
                    ColumnDef::new(RestaurantProposal::CeoDecision)
                      .string()
                      .not_null()
                      .default("In Progress")
                  )
                  .col(
                    ColumnDef::new(RestaurantProposal::CfoDecision)
                      .string()
                      .not_null()
                      .default("In Progress")
                  )
                  .to_owned()
          )
          .await
  }

  async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
      manager
          .drop_table(Table::drop().table(RestaurantProposal::Table).to_owned())
          .await
  }
}

#[derive(Iden)]
enum RestaurantProposal {
  Table,
  RestaurantProposalId,
  RestaurantProposalName,
  RestaurantProposalDescription,
  RestaurantProposalPhoto,
  RestaurantProposalPhotoType,
  RestaurantProposalLocation,
  RestaurantProposalOpeningTime,
  RestaurantProposalClosingTime,
  RestaurantProposalCuisineType,
  RestaurantProposalPurpose,
  CeoDecision,
  CfoDecision,
}