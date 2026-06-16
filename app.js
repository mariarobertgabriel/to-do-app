let tasks = [];

function isLocalStorageAvailable() {
    try {
        const testKey = "__storage_test__";
        localStorage.setItem(testKey, "1");
        localStorage.removeItem(testKey);
        return true;
    } catch (e) {
        return false;
    }
}

function saveTasks() {
    if (!isLocalStorageAvailable()) {
        console.error("localStorage is not available. Tasks will not persist.");
        return;
    }
    try {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    } catch (e) {
        console.error("Failed to save tasks to localStorage:", e.message);
    }
}

function loadTasks() {
    if (!isLocalStorageAvailable()) {
        console.error("localStorage is not available. Cannot load saved tasks.");
        return;
    }
    try {
        const stored = localStorage.getItem("tasks");
        if (stored === null) {
            tasks = [];
            return;
        }
        const parsed = JSON.parse(stored);
        if (!Array.isArray(parsed)) {
            console.error("Stored tasks data is not an array. Resetting tasks.");
            tasks = [];
            saveTasks();
            return;
        }
        tasks = parsed.filter(function (task) {
            return task && typeof task.text === "string" && typeof task.completed === "boolean";
        });
        if (tasks.length !== parsed.length) {
            console.error("Some stored tasks had invalid format and were discarded.");
            saveTasks();
        }
    } catch (e) {
        console.error("Failed to load tasks from localStorage:", e.message);
        tasks = [];
    }
}

function renderTask(task) {
    var taskList = document.getElementById("taskList");
    if (!taskList) {
        console.error("Task list element (#taskList) not found in the DOM.");
        return;
    }

    var li = document.createElement("li");

    var span = document.createElement("span");
    span.textContent = task.text;
    if (task.completed) {
        span.classList.add("completed");
    }
    li.appendChild(span);

    var deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = "Delete";
    deleteBtn.className = "deleteBtn";
    li.appendChild(deleteBtn);

    taskList.appendChild(li);
}

function syncTasksFromDOM() {
    var items = document.querySelectorAll("#taskList li");
    tasks = [];
    items.forEach(function (li) {
        var span = li.querySelector("span");
        if (!span) {
            console.error("List item missing expected <span> element. Skipping.");
            return;
        }
        tasks.push({
            text: span.textContent.trim(),
            completed: span.classList.contains("completed"),
        });
    });
    saveTasks();
}

function init() {
    var addTaskBtn = document.getElementById("addTaskBtn");
    var taskInput = document.getElementById("taskInput");
    var taskList = document.getElementById("taskList");

    if (!addTaskBtn || !taskInput || !taskList) {
        console.error(
            "Required DOM elements not found. Ensure #addTaskBtn, #taskInput, and #taskList exist."
        );
        return;
    }

    loadTasks();
    tasks.forEach(renderTask);

    addTaskBtn.addEventListener("click", function () {
        var inputValue = taskInput.value;

        if (inputValue.trim() === "") return;

        var newTask = { text: inputValue, completed: false };
        tasks.push(newTask);
        renderTask(newTask);
        saveTasks();

        taskInput.value = "";
    });

    taskList.addEventListener("click", function (e) {
        if (e.target.tagName === "SPAN") {
            e.target.classList.toggle("completed");
            syncTasksFromDOM();
        }

        if (e.target.className === "deleteBtn") {
            var listItem = e.target.parentElement;
            if (!listItem) {
                console.error("Delete button has no parent element.");
                return;
            }
            listItem.remove();
            syncTasksFromDOM();
        }
    });
}

window.onload = init;
