"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Server = void 0;
const cors_1 = __importDefault(require("@fastify/cors"));
const fastify_1 = __importDefault(require("fastify"));
const auth_database_js_1 = require("../database/auth-database.js");
async function authPreHandler(request, reply) {
    const token = (request.headers.authorization ?? "").replace("Bearer ", "").trim();
    if (!token) {
        reply.code(401).send({ error: "Non autorisé." });
        return;
    }
    const db = new auth_database_js_1.AuthDatabase();
    const sessions = db.select("SELECT id FROM sessions WHERE token = ?", [token]);
    if (!sessions.length) {
        reply.code(401).send({ error: "Session invalide." });
    }
}
class Server {
    fastify;
    portNumber;
    constructor(portNumber) {
        this.portNumber = portNumber;
        this.fastify = (0, fastify_1.default)();
        this.fastify.register(cors_1.default, {
            methods: ["GET", "HEAD", "POST", "DELETE", "PUT", "PATCH"],
            allowedHeaders: ["Content-Type", "Authorization"],
        });
    }
    registerRoutes(routes) {
        for (const route of routes) {
            this.fastify.route({
                method: route.method,
                url: route.url,
                handler: route.handle,
                ...(route.protected ? { preHandler: authPreHandler } : {}),
            });
        }
    }
    start() {
        this.fastify.listen({ port: this.portNumber });
    }
}
exports.Server = Server;
