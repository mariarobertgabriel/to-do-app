const STORAGE_KEY = "tasks";

let tasks = [];

function getTasks() {
    return tasks;
}

function setTasks(newTasks) {
    tasks = newTasks;
}

function saveTasks(storage) {
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks(storage) {
    const stored = storage.getItem(STORAGE_KEY);
    tasks = stored ? JSON.parse(stored) : [];
    return tasks;
}

function addTask(text) {
    if (text.trim() === "") return null;
    const task = { text: text, completed: false };
    tasks.push(task);
    return task;
}

function deleteTask(index) {
    if (index < 0 || index >= tasks.length) return false;
    tasks.splice(index, 1);
    return true;
}

function toggleTask(index) {
    if (index < 0 || index >= tasks.length) return false;
    tasks[index].completed = !tasks[index].completed;
    return true;
}

function clearTasks() {
    tasks = [];
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        STORAGE_KEY,
        getTasks,
        setTasks,
        saveTasks,
        loadTasks,
        addTask,
        deleteTask,
        toggleTask,
        clearTasks,
    };
}
