const taskText = document.getElementById("taskText");
const taskTime = document.getElementById("taskTime");
const addTaskBtn = document.getElementById("addTask");
const taskList = document.getElementById("taskList");
const alarmSound = document.getElementById("alarmSound");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editIndex = null;

if (Notification.permission !== "granted") {
    Notification.requestPermission();
}

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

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

function scheduleReminder(task) {
    const delay = new Date(task.time).getTime() - Date.now();

    if (delay > 0) {
        setTimeout(() => {
            alarmSound.play();

            new Notification("⏰ Reminder", {
                body: task.text
            });
        }, delay);
    }
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

function editTask(index) {
    taskText.value = tasks[index].text;
    taskTime.value = tasks[index].time;
    editIndex = index;
    addTaskBtn.textContent = "Ruaj Ndryshimet";
}

addTaskBtn.addEventListener("click", () => {
    if (!taskText.value || !taskTime.value) return;

    if (editIndex !== null) {
        tasks[editIndex].text = taskText.value;
        tasks[editIndex].time = taskTime.value;
        editIndex = null;
        addTaskBtn.textContent = "Shto Task";
    } else {
        const task = {
            text: taskText.value,
            time: taskTime.value
        };
        tasks.push(task);
        scheduleReminder(task);
    }

    saveTasks();
    renderTasks();
    taskText.value = "";
    taskTime.value = "";
});

tasks.forEach(scheduleReminder);
renderTasks();
