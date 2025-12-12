const API_URL = "/api/tasks";

let filter = "all";
let query = "";
let tasks = [];

const el = {
    title: document.getElementById("title"),
    description: document.getElementById("description"),
    addBtn: document.getElementById("addBtn"),
    list: document.getElementById("list"),
    emptyState: document.getElementById("emptyState"),
    titleError: document.getElementById("titleError"),
    filterBtns: [...document.querySelectorAll(".filterBtn")],
    search: document.getElementById("search"),
    countAll: document.getElementById("countAll"),
    countActive: document.getElementById("countActive"),
    countDone: document.getElementById("countDone"),
};

function validateTitle() {
    const ok = el.title.value.trim().length > 0;
    el.titleError.classList.toggle("hidden", ok);
    return ok;
}

function escapeHtml(str) {
    return String(str)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

async function apiGetTasks() {
    let url = API_URL;

    if (filter === "active") url += "?completed=false";
    if (filter === "done") url += "?completed=true";

    const res = await fetch(url);
    if (!res.ok) throw new Error(`GET tasks failed: ${res.status}`);
    return await res.json();
}

async function apiCreateTask(title, description) {
    const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
    });
    if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`POST failed: ${res.status} ${txt}`);
    }
    return await res.json();
}

async function apiUpdateTask(task) {
    const res = await fetch(`${API_URL}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
    });
    if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`PUT failed: ${res.status} ${txt}`);
    }
}

async function apiDeleteTask(id) {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`DELETE failed: ${res.status}`);
}

function updateStats() {
    el.countAll.textContent = tasks.length;
    el.countActive.textContent = tasks.filter(t => !t.isCompleted).length;
    el.countDone.textContent = tasks.filter(t => t.isCompleted).length;
}

function applySearch(list) {
    if (!query.trim()) return list;
    const q = query.trim().toLowerCase();
    return list.filter(t => (t.title || "").toLowerCase().includes(q));
}

function render() {
    updateStats();
    el.list.innerHTML = "";

    const data = applySearch(tasks);
    el.emptyState.classList.toggle("hidden", data.length !== 0);

    data.forEach(t => {
        const li = document.createElement("li");
        li.className = "rounded-xl border border-zinc-200 p-4 flex justify-between gap-4";

        li.innerHTML = `
      <div class="min-w-0">
        <div class="font-medium ${t.isCompleted ? "line-through text-zinc-500" : ""}">
          ${escapeHtml(t.title)}
        </div>
        ${t.description ? `<div class="text-sm text-zinc-600 ${t.isCompleted ? "line-through" : ""}">${escapeHtml(t.description)}</div>` : ""}
      </div>

      <div class="flex gap-2 shrink-0">
        <button class="px-3 py-1 border rounded ${t.isCompleted ? "" : ""}"
                data-action="toggle" data-id="${t.id}">
          ${t.isCompleted ? "Вернуть" : "Готово"}
        </button>
        <button class="px-3 py-1 border rounded text-red-600"
                data-action="delete" data-id="${t.id}">
          Удалить
        </button>
      </div>
    `;

        el.list.appendChild(li);
    });

    el.list.querySelectorAll("button[data-action]").forEach(btn => {
        const id = Number(btn.dataset.id);
        const action = btn.dataset.action;

        btn.addEventListener("click", async () => {
            try {
                const task = tasks.find(x => x.id === id);
                if (!task) return;

                if (action === "toggle") {
                    const updated = { ...task, isCompleted: !task.isCompleted };
                    await apiUpdateTask(updated);
                    await load();
                }

                if (action === "delete") {
                    await apiDeleteTask(id);
                    await load();
                }
            } catch (e) {
                alert(e.message);
            }
        });
    });
}

async function load() {
    try {
        tasks = await apiGetTasks();
        render();
    } catch (e) {
        console.error(e);
        alert(
            "Не удалось загрузить задачи.\n" +
            "Проверь API_BASE в app.js, что API запущено, и что включен CORS.\n\n" +
            e.message
        );
    }
}

el.addBtn.addEventListener("click", async () => {
    if (!validateTitle()) return;

    try {
        await apiCreateTask(el.title.value.trim(), el.description.value.trim());
        el.title.value = "";
        el.description.value = "";
        await load();
    } catch (e) {
        alert(e.message);
    }
});

el.title.addEventListener("input", validateTitle);

el.filterBtns.forEach(btn => {
    btn.addEventListener("click", async () => {
        filter = btn.dataset.filter;

        el.filterBtns.forEach(b => b.classList.remove("bg-white"));
        btn.classList.add("bg-white");

        await load();
    });
});

el.search.addEventListener("input", () => {
    query = el.search.value;
    render();
});

load();
