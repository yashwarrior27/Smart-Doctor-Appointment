/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  const hasAvail = await knex.schema.hasTable('doctor_availabilities');
  if (!hasAvail) {
    await knex.schema.createTable('doctor_availabilities', (table) => {
      table.increments('id').primary();
      table.integer('doctor_id').notNullable().index();
      table.string('availability_date', 10).notNullable().index();
      table.string('start_time', 10).notNullable();
      table.string('end_time', 10).notNullable();
      table.integer('slot_duration').notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }
  const hasSlots = await knex.schema.hasTable('slots');
  if (!hasSlots) {
    await knex.schema.createTable('slots', (table) => {
      table.increments('id').primary();
      table.integer('availability_id').unsigned().notNullable().references('id').inTable('doctor_availabilities').onDelete('CASCADE');
      table.integer('doctor_id').notNullable().index();
      table.string('slot_date', 10).notNullable().index();
      table.string('start_time', 10).notNullable();
      table.string('end_time', 10).notNullable();
      table.string('status', 20).defaultTo('AVAILABLE');
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }

  const hasBookings = await knex.schema.hasTable('bookings');
  if (!hasBookings) {
    await knex.schema.createTable('bookings', (table) => {
      table.increments('id').primary();
      table.integer('slot_id').unsigned().notNullable().unique().references('id').inTable('slots').onDelete('CASCADE');
      table.integer('doctor_id').notNullable();
      table.string('patient_name', 255).notNullable();
      table.string('patient_email', 255).notNullable();
      table.string('patient_phone', 50).notNullable();
      table.text('notes').nullable();
      table.timestamp('booked_at').defaultTo(knex.fn.now());
    });
  }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('bookings');
  await knex.schema.dropTableIfExists('slots');
  await knex.schema.dropTableIfExists('doctor_availabilities');
};
