function initApp() {
    // Add a click event listener to the Add button
    document.getElementById("addTaskBtn").addEventListener("click", function() {
        // Get the input value from the text box
        var inputValue = document.getElementById("taskInput").value;

        var task = addTask(inputValue);
        if (!task) return; // Prevent adding empty tasks

        // Create a new list item element
        renderTask(task);

        // Clear the input box after adding the item
        document.getElementById("taskInput").value = "";

        // Save the task to localStorage
        saveTasks(localStorage);
    });

    // When list item is clicked, toggle 'completed' class on the span
    document.getElementById("taskList").addEventListener("click", function(e) {
        if (e.target.tagName === "SPAN") {
            e.target.classList.toggle("completed");
        }

        // Sync tasks array from DOM
        syncTasksFromDOM();
        saveTasks(localStorage);
    });

    // Add a click event listener to the delete button
    // to remove the list item when clicked
    document.getElementById("taskList").addEventListener("click", function(e) {
        if (e.target.className === "deleteBtn") {
            // Remove the list item from the unordered list
            e.target.parentElement.remove();

            syncTasksFromDOM();
            saveTasks(localStorage);
        }
    });
}

function syncTasksFromDOM() {
    var taskData = Array.from(document.querySelectorAll("#taskList li")).map(function(li) {
        return {
            text: li.querySelector("span").textContent.trim(),
            completed: li.querySelector("span").classList.contains("completed"),
        };
    });
    setTasks(taskData);
}

function renderTask(task) {
    var li = document.createElement("li");

    // Create a span for the task text
    var span = document.createElement("span");
    span.textContent = task.text;
    if (task.completed) {
        span.classList.add("completed");
    }
    li.appendChild(span);

    // Add a delete button to the new list item
    var deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = "Delete";
    deleteBtn.className = "deleteBtn";
    li.appendChild(deleteBtn);

    document.getElementById("taskList").appendChild(li);
}

function handleWindowLoad() {
    loadTasks(localStorage);
    getTasks().forEach(function(task) {
        renderTask(task);
    });
}

// Load tasks when the page loads
window.onload = function() {
    handleWindowLoad();
};

// Auto-initialize when loaded in browser (DOM is ready)
if (typeof document !== "undefined" && document.getElementById("addTaskBtn")) {
    initApp();
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { initApp, syncTasksFromDOM, renderTask, handleWindowLoad };
}
