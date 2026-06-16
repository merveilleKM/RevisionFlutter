"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthDatabase = void 0;
const sqlite_database_js_1 = require("./sqlite-database.js");
class AuthDatabase extends sqlite_database_js_1.SQLiteDatabase {
    constructor() {
        super("./database/tasks-db.sqlite");
    }
    init() {
        this.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id       INTEGER PRIMARY KEY AUTOINCREMENT,
                name     TEXT    NOT NULL,
                email    TEXT    NOT NULL UNIQUE,
                password TEXT    NOT NULL
            )
        `);
        this.execute(`
            CREATE TABLE IF NOT EXISTS sessions (
                id      INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                token   TEXT    NOT NULL UNIQUE,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        `);
    }
}
exports.AuthDatabase = AuthDatabase;
