"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_controller_js_1 = require("./controllers/auth-controller.js");
const tasks_controller_js_1 = require("./controllers/tasks-controller.js");
const auth_database_js_1 = require("./database/auth-database.js");
const tasks_database_js_1 = require("./database/tasks-database.js");
const server_js_1 = require("./server/server.js");
const tasksDb = new tasks_database_js_1.TasksDatabase();
tasksDb.init();
const authDb = new auth_database_js_1.AuthDatabase();
authDb.init();
const server = new server_js_1.Server(8080);
server.registerRoutes([
    // Auth (publiques)
    { method: "POST", url: "/auth/register", handle: auth_controller_js_1.AuthController.register },
    { method: "POST", url: "/auth/login", handle: auth_controller_js_1.AuthController.login },
    { method: "POST", url: "/auth/logout", handle: auth_controller_js_1.AuthController.logout, protected: true },
    // Tasks (protégées)
    { method: "GET", url: "/tasks", handle: tasks_controller_js_1.TasksController.findAll, protected: true },
    { method: "POST", url: "/tasks", handle: tasks_controller_js_1.TasksController.create, protected: true },
    { method: "PUT", url: "/tasks/:taskId", handle: tasks_controller_js_1.TasksController.update, protected: true },
    { method: "DELETE", url: "/tasks/:taskId", handle: tasks_controller_js_1.TasksController.delete, protected: true },
]);
server.start();
