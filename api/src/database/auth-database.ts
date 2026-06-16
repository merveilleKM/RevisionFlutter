import { SQLiteDatabase } from "./sqlite-database.js";

export class AuthDatabase extends SQLiteDatabase
{
    public constructor()
    {
        super("./database/tasks-db.sqlite");
    }

    public init()
    {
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
