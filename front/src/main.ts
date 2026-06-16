import { getToken } from "./auth.js";

const API = "http://localhost:8080";

// Guard : redirige vers la page de connexion si pas de token
function requireAuth()
{
    if (!getToken())
    {
        window.location.href = "connexion.html";
    }
}

requireAuth();

// Helper fetch authentifié
function authFetch(url: string, options: RequestInit = {}): Promise<Response>
{
    const token = getToken();
    return fetch(url, {
        ...options,
        headers: {
            ...options.headers,
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
}

let allTasks: Array<{ id: number; content: string; done?: boolean | number }> = [];

window.addEventListener("load", initEvents);
window.addEventListener("load", afficher);

function initEvents()
{
    document.querySelector("button[data-action='add']")?.addEventListener("click", createTask);

    const list = document.querySelector("div#list");

    list?.addEventListener("click", (event) =>
    {
        const button = (event.target as HTMLElement | null)?.closest("button");

        if (!button) return;

        if (button.dataset.action === "delete") { void removeTask(button); return; }
        if (button.dataset.action === "update") { void updateTask(button); }
    });

    list?.addEventListener("change", (event) =>
    {
        const checkbox = event.target as HTMLInputElement | null;
        if (!checkbox || checkbox.type !== "checkbox" || checkbox.dataset.action !== "toggle-done") return;
        void toggleDone(checkbox);
    });

    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    searchInput?.addEventListener("input", () => { void afficher(); });
}

async function createTask()
{
    await authFetch(`${API}/tasks`, {
        method: "POST",
        body:   JSON.stringify({ content: getTask(), done: false }),
    });
    void afficher();
}

function getTask(): string
{
    return document.querySelector("textarea")?.value ?? "";
}

async function afficher()
{
    const response = await authFetch(`${API}/tasks`);

    if (response.status === 401) { requireAuth(); return; }
    if (!response.ok) return;

    allTasks = await response.json() as typeof allTasks;

    const list        = document.querySelector("div#list");
    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    if (!list) return;

    const searchTerm    = searchInput?.value.trim().toLowerCase() ?? "";
    const filteredTasks = allTasks.filter((task) => task.content.toLowerCase().includes(searchTerm));

    list.innerHTML = "";

    filteredTasks.forEach((task) =>
    {
        const item = document.createElement("div");
        item.dataset.taskId = String(task.id);
        item.style.cssText  = "display:flex;align-items:center;gap:8px;margin-bottom:8px;";

        const isDone = typeof task.done === "number" ? task.done === 1 : Boolean(task.done);

        const checkbox         = document.createElement("input");
        checkbox.type          = "checkbox";
        checkbox.checked       = isDone;
        checkbox.dataset.id    = String(task.id);
        checkbox.dataset.action = "toggle-done";

        const p = document.createElement("p");
        p.textContent     = task.content;
        p.style.cssText   = `margin:0;flex:1;text-decoration:${isDone ? "line-through" : "none"};`;

        const deleteButton         = document.createElement("button");
        deleteButton.type          = "button";
        deleteButton.textContent   = "Supprimer";
        deleteButton.dataset.id    = String(task.id);
        deleteButton.dataset.action = "delete";

        const updateButton         = document.createElement("button");
        updateButton.type          = "button";
        updateButton.textContent   = "Modifier";
        updateButton.dataset.id    = String(task.id);
        updateButton.dataset.action = "update";

        item.append(checkbox, p, updateButton, deleteButton);
        list.appendChild(item);
    });
}

async function removeTask(target: HTMLElement)
{
    const taskId = target.dataset.id;
    if (!taskId) return;

    const response = await authFetch(`${API}/tasks/${taskId}`, { method: "DELETE" });
    if (!response.ok) return;
    await afficher();
}

async function updateTask(target: HTMLElement)
{
    const taskId  = target.dataset.id;
    const content = getTask().trim();
    if (!taskId || !content) return;

    const item     = target.closest("div[data-task-id]");
    const checkbox = item?.querySelector<HTMLInputElement>('input[type="checkbox"]');
    const done     = checkbox ? Number(checkbox.checked) : 0;

    const response = await authFetch(`${API}/tasks/${taskId}`, {
        method: "PUT",
        body:   JSON.stringify({ content, done }),
    });

    if (!response.ok) return;
    await afficher();
}

async function toggleDone(checkbox: HTMLInputElement)
{
    const taskId  = checkbox.dataset.id;
    const item    = checkbox.closest("div[data-task-id]");
    const content = item?.querySelector("p")?.textContent?.trim() ?? "";

    if (!taskId || !content) return;

    const response = await authFetch(`${API}/tasks/${taskId}`, {
        method: "PUT",
        body:   JSON.stringify({ content, done: Number(checkbox.checked) }),
    });

    if (!response.ok) { checkbox.checked = !checkbox.checked; return; }
    await afficher();
}
