const dotenv = require('dotenv');
dotenv.config();

/** @type {import('knex').Knex.Config} */
const shared = {
    client: 'pg',
    connection: process.env.DATABASE_URL,
    migrations: {
        directory: './migrations',
        tableName: 'knex_migrations',
        extension: 'cjs'             // ← ВАЖНО
    }
};

module.exports = {
    development: shared,
    production: shared
};
