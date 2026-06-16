/**
 * @jest-environment jsdom
 */

const fs = require("fs");
const path = require("path");

const htmlContent = fs.readFileSync(path.resolve(__dirname, "../index.html"), "utf8");

let taskManager;
let app;

function setupDOM() {
    document.documentElement.innerHTML = htmlContent;
}

function loadModules() {
    taskManager = require("../taskManager");
    taskManager.clearTasks();

    // Make taskManager functions available globally (simulates <script> tag loading)
    global.getTasks = taskManager.getTasks;
    global.setTasks = taskManager.setTasks;
    global.saveTasks = taskManager.saveTasks;
    global.loadTasks = taskManager.loadTasks;
    global.addTask = taskManager.addTask;
    global.deleteTask = taskManager.deleteTask;
    global.toggleTask = taskManager.toggleTask;
    global.clearTasks = taskManager.clearTasks;

    app = require("../app");
}

beforeEach(() => {
    jest.resetModules();
    localStorage.clear();
    setupDOM();
    loadModules();
    // initApp() is auto-called by require("../app") when DOM elements exist
});

afterEach(() => {
    localStorage.clear();
    // Clean up globals
    delete global.getTasks;
    delete global.setTasks;
    delete global.saveTasks;
    delete global.loadTasks;
    delete global.addTask;
    delete global.deleteTask;
    delete global.toggleTask;
    delete global.clearTasks;
});

describe("Add Task via UI", () => {
    test("adds a task when clicking Add Task button", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");
        const taskList = document.getElementById("taskList");

        input.value = "New task";
        btn.click();

        expect(taskList.children).toHaveLength(1);
        expect(taskList.children[0].querySelector("span").textContent).toBe("New task");
    });

    test("clears input after adding a task", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");

        input.value = "Something";
        btn.click();

        expect(input.value).toBe("");
    });

    test("does not add empty tasks", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");
        const taskList = document.getElementById("taskList");

        input.value = "";
        btn.click();
        expect(taskList.children).toHaveLength(0);

        input.value = "   ";
        btn.click();
        expect(taskList.children).toHaveLength(0);
    });

    test("adds multiple tasks in order", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");
        const taskList = document.getElementById("taskList");

        input.value = "First";
        btn.click();
        input.value = "Second";
        btn.click();
        input.value = "Third";
        btn.click();

        expect(taskList.children).toHaveLength(3);
        expect(taskList.children[0].querySelector("span").textContent).toBe("First");
        expect(taskList.children[1].querySelector("span").textContent).toBe("Second");
        expect(taskList.children[2].querySelector("span").textContent).toBe("Third");
    });

    test("each task has a Delete button", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");

        input.value = "With delete";
        btn.click();

        const li = document.querySelector("#taskList li");
        const deleteBtn = li.querySelector(".deleteBtn");
        expect(deleteBtn).not.toBeNull();
        expect(deleteBtn.textContent).toBe("Delete");
    });

    test("saves task to localStorage after adding", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");

        input.value = "Persistent task";
        btn.click();

        const stored = JSON.parse(localStorage.getItem("tasks"));
        expect(stored).toHaveLength(1);
        expect(stored[0].text).toBe("Persistent task");
        expect(stored[0].completed).toBe(false);
    });
});

describe("Toggle Task completion via UI", () => {
    test("clicking a task span toggles completed class", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");

        input.value = "Toggle me";
        btn.click();

        const span = document.querySelector("#taskList li span");
        expect(span.classList.contains("completed")).toBe(false);

        span.click();
        expect(span.classList.contains("completed")).toBe(true);

        span.click();
        expect(span.classList.contains("completed")).toBe(false);
    });

    test("toggling updates localStorage", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");

        input.value = "Check storage";
        btn.click();

        const span = document.querySelector("#taskList li span");
        span.click();

        const stored = JSON.parse(localStorage.getItem("tasks"));
        expect(stored[0].completed).toBe(true);
    });
});

describe("Delete Task via UI", () => {
    test("clicking Delete removes the task from the list", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");
        const taskList = document.getElementById("taskList");

        input.value = "To delete";
        btn.click();
        expect(taskList.children).toHaveLength(1);

        const deleteBtn = taskList.querySelector(".deleteBtn");
        deleteBtn.click();
        expect(taskList.children).toHaveLength(0);
    });

    test("deleting updates localStorage", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");

        input.value = "Will be deleted";
        btn.click();

        const deleteBtn = document.querySelector("#taskList .deleteBtn");
        deleteBtn.click();

        const stored = JSON.parse(localStorage.getItem("tasks"));
        expect(stored).toHaveLength(0);
    });

    test("deleting one task preserves others", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");
        const taskList = document.getElementById("taskList");

        input.value = "Keep";
        btn.click();
        input.value = "Remove";
        btn.click();
        input.value = "Also keep";
        btn.click();

        const deleteBtns = taskList.querySelectorAll(".deleteBtn");
        deleteBtns[1].click(); // Delete "Remove"

        expect(taskList.children).toHaveLength(2);
        const texts = Array.from(taskList.querySelectorAll("span")).map(s => s.textContent);
        expect(texts).toEqual(["Keep", "Also keep"]);
    });
});

describe("handleWindowLoad", () => {
    test("loads tasks from localStorage and renders them", () => {
        localStorage.setItem("tasks", JSON.stringify([
            { text: "Preloaded 1", completed: false },
            { text: "Preloaded 2", completed: true },
        ]));

        app.handleWindowLoad();

        const taskList = document.getElementById("taskList");
        expect(taskList.children).toHaveLength(2);
        expect(taskList.children[0].querySelector("span").textContent).toBe("Preloaded 1");
        expect(taskList.children[0].querySelector("span").classList.contains("completed")).toBe(false);
        expect(taskList.children[1].querySelector("span").textContent).toBe("Preloaded 2");
        expect(taskList.children[1].querySelector("span").classList.contains("completed")).toBe(true);
    });

    test("handles empty localStorage gracefully", () => {
        app.handleWindowLoad();

        const taskList = document.getElementById("taskList");
        expect(taskList.children).toHaveLength(0);
    });
});

describe("renderTask", () => {
    test("renders a non-completed task correctly", () => {
        app.renderTask({ text: "Test task", completed: false });

        const li = document.querySelector("#taskList li");
        expect(li).not.toBeNull();
        expect(li.querySelector("span").textContent).toBe("Test task");
        expect(li.querySelector("span").classList.contains("completed")).toBe(false);
        expect(li.querySelector(".deleteBtn").textContent).toBe("Delete");
    });

    test("renders a completed task with completed class", () => {
        app.renderTask({ text: "Done task", completed: true });

        const li = document.querySelector("#taskList li");
        expect(li.querySelector("span").classList.contains("completed")).toBe(true);
    });
});

describe("syncTasksFromDOM", () => {
    test("syncs task data from DOM elements to the tasks array", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");

        input.value = "Sync test";
        btn.click();

        app.syncTasksFromDOM();
        const tasks = taskManager.getTasks();
        expect(tasks).toHaveLength(1);
        expect(tasks[0]).toEqual({ text: "Sync test", completed: false });
    });

    test("syncs empty list correctly", () => {
        app.syncTasksFromDOM();
        expect(taskManager.getTasks()).toEqual([]);
    });
});

describe("Task rendering structure", () => {
    test("each task li contains a span and a delete button", () => {
        const input = document.getElementById("taskInput");
        const btn = document.getElementById("addTaskBtn");

        input.value = "Structure test";
        btn.click();

        const li = document.querySelector("#taskList li");
        expect(li.children).toHaveLength(2);
        expect(li.children[0].tagName).toBe("SPAN");
        expect(li.children[1].tagName).toBe("BUTTON");
        expect(li.children[1].className).toBe("deleteBtn");
    });
});
