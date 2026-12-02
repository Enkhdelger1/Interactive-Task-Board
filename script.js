const taskForm = document.getElementById("taskForm");
const taskFormSection = document.getElementById("taskFormSection");

const addTaskBtn = document.getElementById("addTaskBtn");
const cancelBtn = document.getElementById("cancelBtn");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

const themeToggle = document.getElementById("themeToggle");

let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("kanbanTasks")) || [];
} catch (error) {
    tasks = [];
}

let draggedTaskId = null;

function saveTasks() {

    localStorage.setItem("kanbanTasks", JSON.stringify(tasks));

}

addTaskBtn.addEventListener("click", function() {

    taskFormSection.classList.remove("hidden");

});

cancelBtn.addEventListener("click", function() {

    taskFormSection.classList.add("hidden");

    taskForm.reset();

});

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();

    const description = document.getElementById("taskDescription").value.trim();

    const category = document.getElementById("taskCategory").value;

    const priority = document.getElementById("taskPriority").value;

    if (title === "") {
        alert("Please enter a task title!");
        return;
    }

    const newTask = {

        id: Date.now(),

        title: title,

        description: description,

        category: category,

        priority: priority,

        status: "todo"

    };

    tasks.push(newTask);

    saveTasks();

    renderTasks();

    taskForm.reset();

    taskFormSection.classList.add("hidden");

});

function renderTasks() {

    const todoList = document.getElementById("todoList");

    const progressList = document.getElementById("progressList");

    const completedList = document.getElementById("completedList");

    todoList.innerHTML = "";
    progressList.innerHTML = "";
    completedList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const selectedCategory = categoryFilter.value;

    const filteredTasks = tasks.filter(function(task) {

        const matchesSearch =
            task.title.toLowerCase().includes(searchText) ||
            task.description.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            task.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });

    filteredTasks.forEach(function(task) {

        const card = document.createElement("div");

        card.className = "task-card";

        card.draggable = true;

        card.dataset.id = task.id;

        const title = document.createElement("h4");

        title.textContent = task.title;

        card.appendChild(title);

        const description = document.createElement("p");

        description.textContent =
            task.description || "No description provided.";

        card.appendChild(description);

        const info = document.createElement("div");

        info.className = "task-info";

        const category = document.createElement("span");

        category.className = "category";

        category.textContent = task.category;

        const priority = document.createElement("span");

        priority.className = "priority " + task.priority;

        priority.textContent = task.priority + " Priority";

        info.appendChild(category);

        info.appendChild(priority);

        card.appendChild(info);

        const actions = document.createElement("div");

        actions.className = "task-actions";

        const moveButton = document.createElement("button");

        moveButton.className = "move-btn";

        moveButton.textContent =
            task.status === "todo" ? "Start" :
            task.status === "progress" ? "Complete" : "Move to To Do";

        moveButton.addEventListener("click", function() {

            moveTask(task.id);

        });

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            deleteTask(task.id);

        });

        actions.appendChild(moveButton);

        actions.appendChild(deleteButton);

        card.appendChild(actions);

        card.addEventListener("dragstart", function() {

            draggedTaskId = task.id;

            card.classList.add("dragging");

        });

        card.addEventListener("dragend", function() {

            card.classList.remove("dragging");

        });

        if (task.status === "todo") {

            todoList.appendChild(card);

        } else if (task.status === "progress") {

            progressList.appendChild(card);

        } else if (task.status === "completed") {

            completedList.appendChild(card);

        }

    });

    updateCounters();

}

function moveTask(id) {

    const task = tasks.find(function(task) {

        return task.id === id;

    });

    if (task.status === "todo") {

        task.status = "progress";

    } else if (task.status === "progress") {

        task.status = "completed";

    } else {

        task.status = "todo";

    }

    saveTasks();

    renderTasks();

}

function deleteTask(id) {

    const confirmation = confirm("Are you sure you want to delete this task?");

    if (confirmation) {

        tasks = tasks.filter(function(task) {

            return task.id !== id;

        });

        saveTasks();

        renderTasks();

    }

}

function updateCounters() {

    const todoTasks = tasks.filter(function(task) {
        return task.status === "todo";
    });

    const progressTasks = tasks.filter(function(task) {
        return task.status === "progress";
    });

    const completedTasks = tasks.filter(function(task) {
        return task.status === "completed";
    });

    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("activeTasks").textContent =
        todoTasks.length + progressTasks.length;

    document.getElementById("completedTasks").textContent =
        completedTasks.length;

    document.getElementById("todoCount").textContent = todoTasks.length;

    document.getElementById("progressCount").textContent =
        progressTasks.length;

    document.getElementById("completedCount").textContent =
        completedTasks.length;

}

searchInput.addEventListener("input", function() {

    renderTasks();

});

categoryFilter.addEventListener("change", function() {

    renderTasks();

});

const columns = document.querySelectorAll(".column");

columns.forEach(function(column) {

    column.addEventListener("dragover", function(event) {

        event.preventDefault();

        column.classList.add("drag-over");

    });

    column.addEventListener("dragleave", function() {

        column.classList.remove("drag-over");

    });

    column.addEventListener("drop", function(event) {

        event.preventDefault();

        column.classList.remove("drag-over");

        if (draggedTaskId === null) {
            return;
        }

        const newStatus = column.dataset.status;

        const task = tasks.find(function(task) {

            return task.id === draggedTaskId;

        });

        if (task) {

            task.status = newStatus;

            saveTasks();

            renderTasks();

        }

        draggedTaskId = null;

    });

});

if (localStorage.getItem("kanbanTheme") === "light") {

    document.body.classList.add("light-mode");

    themeToggle.textContent = "🌙 Dark Mode";

}

themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {

        localStorage.setItem("kanbanTheme", "light");

        themeToggle.textContent = "🌙 Dark Mode";

    } else {

        localStorage.setItem("kanbanTheme", "dark");

        themeToggle.textContent = "☀️ Light Mode";

    }

});

renderTasks();