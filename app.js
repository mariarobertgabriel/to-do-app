let tasks = [];

// --- Shared utilities ---

// Create a task list item element with a text span and delete button
function createTaskElement(text, completed) {
    var li = document.createElement("li");

    var span = document.createElement("span");
    span.textContent = text;
    if (completed) {
        span.classList.add("completed");
    }
    li.appendChild(span);

    var deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = "Delete";
    deleteBtn.className = "deleteBtn";
    li.appendChild(deleteBtn);

    return li;
}

// Read current task state from the DOM into the tasks array and persist
function syncTasksFromDOM() {
    tasks = Array.from(document.querySelectorAll("#taskList li")).map(function(li) {
        return {
            text: li.querySelector("span").textContent.trim(),
            completed: li.querySelector("span").classList.contains("completed"),
        };
    });
    saveTasks();
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Load tasks from localStorage and display them
function loadTasks() {
    tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.forEach(function(task) {
        var li = createTaskElement(task.text, task.completed);
        document.getElementById("taskList").appendChild(li);
    });
}

// --- Event listeners ---

// Add a click event listener to the Add button
document.getElementById("addTaskBtn").addEventListener("click", function() {
    var inputValue = document.getElementById("taskInput").value;

    if (inputValue.trim() === "") return;

    var li = createTaskElement(inputValue, false);
    document.getElementById("taskList").appendChild(li);

    document.getElementById("taskInput").value = "";

    tasks.push({ text: inputValue, completed: false });
    saveTasks();
});

// Delegated click handler for task list: toggle completion and delete
document.getElementById("taskList").addEventListener("click", function(e) {
    if (e.target.tagName === "SPAN") {
        e.target.classList.toggle("completed");
        syncTasksFromDOM();
    }

    if (e.target.className === "deleteBtn") {
        e.target.parentElement.remove();
        syncTasksFromDOM();
    }
});

// Load tasks when the page loads
window.onload = function() {
    loadTasks();
};
