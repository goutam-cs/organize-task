

const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");


let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];
let currentFilter = "all";
let editId = null;

function saveTasks() {
localStorage.setItem("myTasks", JSON.stringify(tasks));
}

// Add or update task
function addTask() {
    const text = taskInput.value.trim();

    if (text === "") {
        alert("Please enter a task!");
        taskInput.focus();
        return;
    }

    if (editId !== null) {
        const task = tasks.find(t => t.id === editId);

        if (task) {
            task.text = text;
            task.priority = priorityInput.value;
            task.date = dateInput.value;
        }

        editId = null;
        document.getElementById("addBtn").textContent = "Add Task";
    } else {
        const newTask = {
            id: Date.now(),
            text: text,
            priority: priorityInput.value,
            date: dateInput.value,
            completed: false
        };

        tasks.push(newTask);
    }

    taskInput.value = "";
    priorityInput.value = "Medium";
    dateInput.value = "";

    saveTasks();
    renderTasks();
}


function renderTasks() {
    taskList.replaceChildren();

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(task => {
        const matchesSearch =
            task.text.toLowerCase().includes(searchText);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesSearch && matchesFilter;
    });

    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty";
        emptyMessage.textContent = "No tasks found. Add a new task!";
        taskList.appendChild(emptyMessage);
    }

    filteredTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark task as completed");

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

    
        const info = document.createElement("div");
        info.className = "task-info";

        const heading = document.createElement("h3");
        heading.textContent = task.text;

        const details = document.createElement("small");
        details.textContent = task.date
            ? "Due: " + task.date
            : "No due date";

        info.append(heading, details);

        // Priority label
        const priority = document.createElement("span");
        priority.className = "priority " + task.priority;
        priority.textContent = task.priority;

        // Buttons
        const buttons = document.createElement("div");
        buttons.className = "task-buttons";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

 buttons.append(editButton, deleteButton);

item.append(checkbox, info, priority, buttons);
taskList.appendChild(item);
    });

    updateStats();
}


function editTask(id) {
    const task = tasks.find(t => t.id === id);

    if (!task) return;

    taskInput.value = task.text;
    priorityInput.value = task.priority;
    dateInput.value = task.date || "";

    editId = id;

    document.getElementById("addBtn").textContent = "Update Task";
    taskInput.focus();
}


function deleteTask(id) {
 if (confirm("Are you sure you want to delete this task?")) {
        tasks = tasks.filter(task => task.id !== id);

        if (editId === id) {
            cancelEdit();
        }

        saveTasks();
        renderTasks();
    }
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);

    if (task) {
        task.completed = !task.completed;
    }

    saveTasks();
    renderTasks();
}

function setFilter(filter, button) {
    currentFilter = filter;

    document.querySelectorAll(".filter").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    renderTasks();
}


function updateStats() {
const total = tasks.length;
const completed = tasks.filter(t => t.completed).length;
const pending = total - completed;

document.getElementById("totalTasks").textContent = total;
document.getElementById("pendingTasks").textContent = pending;
document.getElementById("completedTasks").textContent = completed;
}

function clearCompleted() {
    const completedCount = tasks.filter(t => t.completed).length;

    if (completedCount === 0) {
        alert("There are no completed tasks!");
        return;
    }

    if (confirm("Delete all completed tasks?")) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    }
}


function cancelEdit() {
    editId = null;
    taskInput.value = "";
    priorityInput.value = "Medium";
    dateInput.value = "";
    document.getElementById("addBtn").textContent = "Add Task";
}

taskInput.addEventListener("keydown", function(event) {
if (event.key === "Enter") {
        addTask();
    }
});

renderTasks();
