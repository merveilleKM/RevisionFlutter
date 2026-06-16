"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const node_crypto_1 = require("node:crypto");
const auth_database_js_1 = require("../database/auth-database.js");
function hash(password) {
    return (0, node_crypto_1.createHash)("sha256").update(password).digest("hex");
}
class AuthController {
    static register(request, reply) {
        const { name, email, password } = request.body;
        if (!name || !email || !password) {
            reply.code(400).send({ error: "Champs manquants." });
            return;
        }
        const db = new auth_database_js_1.AuthDatabase();
        const existing = db.select("SELECT id FROM users WHERE email = ?", [email.toLowerCase()]);
        if (existing.length > 0) {
            reply.code(409).send({ error: "Email déjà utilisé." });
            return;
        }
        const ok = db.execute("INSERT INTO users (name, email, password) VALUES (?, ?, ?)", [name, email.toLowerCase(), hash(password)]);
        if (!ok) {
            reply.code(500).send();
            return;
        }
        const userId = db.getLastInsertId();
        const token = (0, node_crypto_1.randomUUID)();
        db.execute("INSERT INTO sessions (user_id, token) VALUES (?, ?)", [userId, token]);
        reply.code(201).send({ token, name });
    }
    static login(request, reply) {
        const { email, password } = request.body;
        const db = new auth_database_js_1.AuthDatabase();
        const users = db.select("SELECT id, name FROM users WHERE email = ? AND password = ?", [email.toLowerCase(), hash(password)]);
        if (!users.length) {
            reply.code(401).send({ error: "Email ou mot de passe incorrect." });
            return;
        }
        const user = users[0];
        const token = (0, node_crypto_1.randomUUID)();
        db.execute("INSERT INTO sessions (user_id, token) VALUES (?, ?)", [user.id, token]);
        reply.send({ token, name: user.name });
    }
    static logout(request, reply) {
        const token = (request.headers.authorization ?? "").replace("Bearer ", "");
        if (!token) {
            reply.code(401).send();
            return;
        }
        const db = new auth_database_js_1.AuthDatabase();
        db.execute("DELETE FROM sessions WHERE token = ?", [token]);
        reply.code(204).send();
    }
}
exports.AuthController = AuthController;
