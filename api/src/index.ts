import { AuthController }  from "./controllers/auth-controller.js";
import { TasksController } from "./controllers/tasks-controller.js";
import { AuthDatabase }    from "./database/auth-database.js";
import { TasksDatabase }   from "./database/tasks-database.js";
import { Server }          from "./server/server.js";

const tasksDb = new TasksDatabase();
tasksDb.init();

const authDb = new AuthDatabase();
authDb.init();

const server = new Server(8080);

server.registerRoutes([
    // Auth (publiques)
    { method: "POST", url: "/auth/register", handle: AuthController.register },
    { method: "POST", url: "/auth/login",    handle: AuthController.login },
    { method: "POST", url: "/auth/logout",   handle: AuthController.logout, protected: true },

    // Tasks (protégées)
    { method: "GET",    url: "/tasks",          handle: TasksController.findAll, protected: true },
    { method: "POST",   url: "/tasks",          handle: TasksController.create,  protected: true },
    { method: "PUT",    url: "/tasks/:taskId",  handle: TasksController.update,  protected: true },
    { method: "DELETE", url: "/tasks/:taskId",  handle: TasksController.delete,  protected: true },
]);

server.start();
