/** @param {import('knex').Knex} knex */
exports.up = async function up(knex) {
  await knex.schema.createTable("tariffs_box_raw", (t) => {
    t.bigIncrements("id").primary();
    t.date("for_date").notNullable().index();
    t.timestamp("fetched_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.jsonb("payload").notNullable();
    t.string("source").notNullable().defaultTo("wb");
  });

  await knex.schema.createTable("box_tariffs_daily", (t) => {
    t.bigIncrements("id").primary();
    t.date("for_date").notNullable().index();
    t.text("warehouseName").notNullable();
    t.text("geoName").nullable();

    t.decimal("boxDeliveryBase", 12, 4).nullable();
    t.decimal("boxDeliveryCoefExpr", 12, 4).nullable();
    t.decimal("boxDeliveryLiter", 12, 4).nullable();

    t.decimal("boxDeliveryMarketplaceBase", 12, 4).nullable();
    t.decimal("boxDeliveryMarketplaceCoefExpr", 12, 4).nullable();
    t.decimal("boxDeliveryMarketplaceLiter", 12, 4).nullable();

    t.decimal("boxStorageBase", 12, 4).nullable();
    t.decimal("boxStorageCoefExpr", 12, 4).nullable();
    t.decimal("boxStorageLiter", 12, 4).nullable();

    t.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.unique(["for_date", "warehouseName"]);
  });
};

/** @param {import('knex').Knex} knex */
exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists("box_tariffs_daily");
  await knex.schema.dropTableIfExists("tariffs_box_raw");
};