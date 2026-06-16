import { FastifyReply, FastifyRequest } from "fastify";
import { createHash, randomUUID } from "node:crypto";
import { AuthDatabase } from "../database/auth-database.js";

type RegisterData = { name: string; email: string; password: string };
type LoginData    = { email: string; password: string };

function hash(password: string): string
{
    return createHash("sha256").update(password).digest("hex");
}

export class AuthController
{
    public static register(request: FastifyRequest, reply: FastifyReply)
    {
        const { name, email, password } = request.body as RegisterData;

        if (!name || !email || !password)
        {
            reply.code(400).send({ error: "Champs manquants." });
            return;
        }

        const db = new AuthDatabase();

        const existing = db.select("SELECT id FROM users WHERE email = ?", [email.toLowerCase()]);
        if (existing.length > 0)
        {
            reply.code(409).send({ error: "Email déjà utilisé." });
            return;
        }

        const ok = db.execute(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name, email.toLowerCase(), hash(password)]
        );

        if (!ok) { reply.code(500).send(); return; }

        const userId = db.getLastInsertId();
        const token  = randomUUID();
        db.execute("INSERT INTO sessions (user_id, token) VALUES (?, ?)", [userId, token]);

        reply.code(201).send({ token, name });
    }

    public static login(request: FastifyRequest, reply: FastifyReply)
    {
        const { email, password } = request.body as LoginData;

        const db    = new AuthDatabase();
        const users = db.select(
            "SELECT id, name FROM users WHERE email = ? AND password = ?",
            [email.toLowerCase(), hash(password)]
        );

        if (!users.length)
        {
            reply.code(401).send({ error: "Email ou mot de passe incorrect." });
            return;
        }

        const user  = users[0] as { id: number; name: string };
        const token = randomUUID();
        db.execute("INSERT INTO sessions (user_id, token) VALUES (?, ?)", [user.id, token]);

        reply.send({ token, name: user.name });
    }

    public static logout(request: FastifyRequest, reply: FastifyReply)
    {
        const token = (request.headers.authorization ?? "").replace("Bearer ", "");
        if (!token) { reply.code(401).send(); return; }

        const db = new AuthDatabase();
        db.execute("DELETE FROM sessions WHERE token = ?", [token]);
        reply.code(204).send();
    }
}
