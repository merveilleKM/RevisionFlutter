window.addEventListener("load", initEvents);
window.addEventListener('load', afficher);

let allTasks: Array<{ id: number; content: string; done?: boolean | number }> = [];

function initEvents() 
{
    document.querySelector('button')?.addEventListener("click", createTask);

    const list = document.querySelector('div#list');

    list?.addEventListener("click", (event) => {
        const button = (event.target as HTMLElement | null)?.closest('button');

        if (!button) return;

        if (button.dataset.action === 'delete') {
            void removeTask(button);
            return;
        }

        if (button.dataset.action === 'update') {
            void updateTask(button);
        }
    });

    list?.addEventListener("change", (event) => {
        const checkbox = event.target as HTMLInputElement | null;

        if (!checkbox || checkbox.type !== 'checkbox' || checkbox.dataset.action !== 'toggle-done') return;

        void toggleDone(checkbox);
    });

    const searchInput = document.querySelector('#task-search') as HTMLInputElement | null;
    searchInput?.addEventListener('input', () => {
        void afficher();
    });
}

async function createTask() {
    await fetch("http://localhost:8080/tasks",{
        method : "POST",
        headers : {"content-type" : "application/json"},
        body : JSON.stringify({ content: getTask(), done: false })
    })
    afficher();
}

function getTask() : string {
    const textarea = document.querySelector('textarea');
    return textarea?.value ?? "";
}

async function afficher() {
    const response = await fetch("http://localhost:8080/tasks",{
        method: "GET",
        headers: {"content-type": "application/json"}
    });

    if (!response.ok) return;
    const content = await response.json();
    allTasks = content;

    const list = document.querySelector('div#list');
    const searchInput = document.querySelector('#task-search') as HTMLInputElement | null;
    if (!list) return;

    const searchTerm = searchInput?.value.trim().toLowerCase() ?? "";

    const filteredTasks = allTasks.filter((task) =>
        task.content.toLowerCase().includes(searchTerm)
    );

    list.innerHTML = "";

    filteredTasks.forEach((task: { id: number; content: string; done?: boolean | number }) => {
        const item = document.createElement('div');
        item.dataset.taskId = String(task.id);
        item.style.display = 'flex';
        item.style.alignItems = 'center';
        item.style.gap = '8px';
        item.style.marginBottom = '8px';

        const isDone = typeof task.done === 'number' ? task.done === 1 : Boolean(task.done);

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = isDone;
        checkbox.dataset.id = String(task.id);
        checkbox.dataset.action = 'toggle-done';

        const p = document.createElement('p');
        p.textContent = task.content;
        p.style.margin = '0';
        p.style.flex = '1';
        p.style.textDecoration = isDone ? 'line-through' : 'none';

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'Supprimer';
        deleteButton.dataset.id = String(task.id);
        deleteButton.dataset.action = 'delete';

        const updateButton = document.createElement('button');
        updateButton.type = 'button';
        updateButton.textContent = 'Modifier';
        updateButton.dataset.id = String(task.id);
        updateButton.dataset.action = 'update';

        item.appendChild(checkbox);
        item.appendChild(p);
        item.appendChild(updateButton);
        item.appendChild(deleteButton);
        list.appendChild(item);
    });
}

async function removeTask(target: HTMLElement)
{
    const taskId = target?.dataset.id;

    if (!taskId) return;

    const response = await fetch(`http://localhost:8080/tasks/${taskId}`,{
        method: "DELETE"
    });

    if (!response.ok) return;

    await afficher();
}

async function updateTask(target: HTMLElement) {
    const taskId = target?.dataset.id;
    const content = getTask().trim();

    if (!taskId || !content) return;

    const item = target.closest('div[data-task-id]');
    const checkbox = item?.querySelector('input[type="checkbox"]') as HTMLInputElement | null;
    const done = checkbox ? Number(checkbox.checked) : 0;

    const response = await fetch(`http://localhost:8080/tasks/${taskId}`,{
        method : "PUT",
        headers : {"content-type" : "application/json"},
        body : JSON.stringify({ content, done })
    });

    if (!response.ok) return;

    await afficher();
}

async function toggleDone(checkbox: HTMLInputElement) {
    const taskId = checkbox.dataset.id;
    const item = checkbox.closest('div[data-task-id]');
    const content = item?.querySelector('p')?.textContent?.trim() ?? '';

    if (!taskId || !content) return;

    const response = await fetch(`http://localhost:8080/tasks/${taskId}`,{
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ content, done: Number(checkbox.checked) })
    });

    if (!response.ok) {
        checkbox.checked = !checkbox.checked;
        return;
    }

    await afficher();
}