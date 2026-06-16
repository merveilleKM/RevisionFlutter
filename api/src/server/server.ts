import fastifyCors from "@fastify/cors";
import fastify, { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { AuthDatabase } from "../database/auth-database.js";

export type RouteHandle = (request: FastifyRequest, reply: FastifyReply) => void;

export type Route = {
    method: string;
    url: string;
    handle: RouteHandle;
    protected?: boolean;
};

async function authPreHandler(request: FastifyRequest, reply: FastifyReply)
{
    const token = (request.headers.authorization ?? "").replace("Bearer ", "").trim();

    if (!token)
    {
        reply.code(401).send({ error: "Non autorisé." });
        return;
    }

    const db       = new AuthDatabase();
    const sessions = db.select("SELECT id FROM sessions WHERE token = ?", [token]);

    if (!sessions.length)
    {
        reply.code(401).send({ error: "Session invalide." });
    }
}

export class Server
{
    private fastify: FastifyInstance;
    private portNumber: number;

    public constructor(portNumber: number)
    {
        this.portNumber = portNumber;

        this.fastify = fastify();
        this.fastify.register(fastifyCors, {
            methods: ["GET", "HEAD", "POST", "DELETE", "PUT", "PATCH"],
            allowedHeaders: ["Content-Type", "Authorization"],
        });
    }

    public registerRoutes(routes: Route[])
    {
        for (const route of routes)
        {
            this.fastify.route({
                method:  route.method as any,
                url:     route.url,
                handler: route.handle,
                ...(route.protected ? { preHandler: authPreHandler } : {}),
            });
        }
    }

    public start()
    {
        this.fastify.listen({ port: this.portNumber });
    }
}
