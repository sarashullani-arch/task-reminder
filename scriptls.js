const taskText = document.getElementById("taskText");
const taskTime = document.getElementById("taskTime");
const addTaskBtn = document.getElementById("addTask");
const taskList = document.getElementById("taskList");
const alarmSound = document.getElementById("alarmSound");

let tasks = [];
let editIndex = null;

/* Load tasks from localStorage */
function loadTasks() {
    const data = localStorage.getItem("tasks");
    tasks = data ? JSON.parse(data) : [];
}

/* Save tasks to localStorage */
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

/* Notifications */
if (Notification.permission !== "granted") {
    Notification.requestPermission();
}

/* Service Worker */
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}

/* Render tasks */
function renderTasks() {
    taskList.innerHTML = "";

    tasks.forEach((task, index) => {
        const li = document.createElement("li");

        li.innerHTML = `
            <strong>${task.text}</strong><br>
            <span>${new Date(task.time).toLocaleString()}</span>
            <div class="actions">
                <button onclick="editTask(${index})">Edit</button>
                <button onclick="deleteTask(${index})">Fshi</button>
            </div>
        `;

        taskList.appendChild(li);
    });
}

/* Schedule reminder */
function scheduleReminder(task) {
    const delay = new Date(task.time).getTime() - Date.now();

    if (delay > 0) {
        setTimeout(() => {
            alarmSound.play();
            new Notification("⏰ Reminder", { body: task.text });
        }, delay);
    }
}

/* Delete */
function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

/* Edit */
function editTask(index) {
    taskText.value = tasks[index].text;
    taskTime.value = tasks[index].time;
    editIndex = index;
    addTaskBtn.textContent = "Ruaj Ndryshimet";
}

/* Add / Update */
addTaskBtn.addEventListener("click", () => {
    if (!taskText.value || !taskTime.value) return;

    if (editIndex !== null) {
        tasks[editIndex].text = taskText.value;
        tasks[editIndex].time = taskTime.value;
        editIndex = null;
        addTaskBtn.textContent = "Shto Task";
    } else {
        tasks.push({
            text: taskText.value,
            time: taskTime.value
        });
    }

    saveTasks();
    renderTasks();
    rescheduleAll();

    taskText.value = "";
    taskTime.value = "";
});

/* Re-schedule on reload */
function rescheduleAll() {
    tasks.forEach(scheduleReminder);
}

/* Init */
loadTasks();
renderTasks();
rescheduleAll();
