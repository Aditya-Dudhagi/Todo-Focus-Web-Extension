const STORAGE_KEY = "focusTasks";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const taskCount = document.getElementById("task-count");

let tasks = [];

function saveTasks() {
  return chrome.storage.local.set({ [STORAGE_KEY]: tasks });
}

async function loadTasks() {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const storedTasks = result[STORAGE_KEY];

  if (Array.isArray(storedTasks)) {
    tasks = storedTasks.filter((item) => item && typeof item.id === "string" && typeof item.text === "string");
  }

  renderAllTasks();
}

function updateEmptyState() {
  emptyState.classList.toggle("hidden", tasks.length > 0);
}

function updateTaskCount() {
  const total = tasks.length;
  taskCount.textContent = total === 1 ? "1 task" : `${total} tasks`;
}

function createDeleteIcon() {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS(svgNS, "path");
  path.setAttribute("fill", "currentColor");
  path.setAttribute(
    "d",
    "M8.4 7.2a1 1 0 0 1 1.4 0L12 9.4l2.2-2.2a1 1 0 1 1 1.4 1.4L13.4 10.8l2.2 2.2a1 1 0 1 1-1.4 1.4L12 12.2l-2.2 2.2a1 1 0 1 1-1.4-1.4l2.2-2.2-2.2-2.2a1 1 0 0 1 0-1.4Z"
  );

  svg.append(path);
  return svg;
}

function createTaskElement(task, index = 0) {
  const item = document.createElement("li");
  item.className = "task-item";
  item.dataset.id = task.id;
  item.style.transitionDelay = `${Math.min(index * 26, 140)}ms`;

  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text;

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn";
  deleteBtn.type = "button";
  deleteBtn.setAttribute("aria-label", `Delete task: ${task.text}`);
  deleteBtn.append(createDeleteIcon());

  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  item.append(text, deleteBtn);
  return item;
}

function animateIn(element) {
  element.classList.add("entering");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      element.classList.remove("entering");
    });
  });
}

function renderAllTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const taskEl = createTaskElement(task, index);
    taskList.append(taskEl);
  });

  updateTaskCount();
  updateEmptyState();
}

async function addTask(text) {
  const cleanText = text.trim();
  if (!cleanText) return;

  const newTask = {
    id: crypto.randomUUID(),
    text: cleanText
  };

  tasks.unshift(newTask);
  await saveTasks();

  const taskEl = createTaskElement(newTask, 0);
  taskList.prepend(taskEl);
  animateIn(taskEl);

  updateTaskCount();
  updateEmptyState();
}

async function deleteTask(taskId) {
  const taskEl = taskList.querySelector(`[data-id="${taskId}"]`);
  tasks = tasks.filter((task) => task.id !== taskId);
  await saveTasks();
  updateTaskCount();

  if (taskEl) {
    taskEl.classList.add("leaving");
    taskEl.addEventListener(
      "transitionend",
      () => {
        taskEl.remove();
        updateEmptyState();
      },
      { once: true }
    );

    setTimeout(() => {
      if (taskEl.isConnected) {
        taskEl.remove();
        updateEmptyState();
      }
    }, 320);
  } else {
    updateEmptyState();
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await addTask(input.value);
  input.value = "";
  input.focus();
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    form.classList.add("pulse");
    setTimeout(() => form.classList.remove("pulse"), 220);
  }
});

loadTasks();
