const columns = document.querySelectorAll(".column");
const modal = document.getElementById("modal");
const addTaskBtn = document.getElementById("addTaskBtn");
const closeModal = document.getElementById("closeModal");
const saveTask = document.getElementById("saveTask");

const taskTitle = document.getElementById("taskTitle");
const taskDesc = document.getElementById("taskDesc");
const taskDate = document.getElementById("taskDate");
const taskAssignee = document.getElementById("taskAssignee");
const taskPriority = document.getElementById("taskPriority");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const themeBtn = document.getElementById("themeBtn");
const boardSelect = document.getElementById("boardSelect");
const addBoardBtn = document.getElementById("addBoardBtn");
const boardTitle = document.getElementById("boardTitle");

const todoCount = document.getElementById("todoCount");
const progressCount = document.getElementById("progressCount");
const doneCount = document.getElementById("doneCount");

let boards = JSON.parse(localStorage.getItem("boards")) || [
  {
    name: "Main Board",
    tasks: [
      {
        id: Date.now(),
        title: "Update documentation",
        desc: "Review and update existing documentation with latest changes",
        date: "2026-06-10",
        assignee: "Vinay",
        priority: "Medium",
        status: "todo",
      },
      {
        id: Date.now() + 1,
        title: "Design new interface",
        desc: "Create mockups for the new dashboard layout",
        date: "2026-06-12",
        assignee: "Vinay",
        priority: "High",
        status: "progress",
      },
      {
        id: Date.now() + 2,
        title: "Project review",
        desc: "Review final UI and fix remaining bugs",
        date: "2026-06-15",
        assignee: "Vinay",
        priority: "Low",
        status: "done",
      },
    ],
  },
];

let currentBoardIndex = 0;
let editTaskId = null;

function saveData() {
  localStorage.setItem("boards", JSON.stringify(boards));
}

function currentTasks() {
  return boards[currentBoardIndex].tasks;
}

function updateTaskCounts() {
  todoCount.textContent = currentTasks().filter(
    (task) => task.status === "todo",
  ).length;

  progressCount.textContent = currentTasks().filter(
    (task) => task.status === "progress",
  ).length;

  doneCount.textContent = currentTasks().filter(
    (task) => task.status === "done",
  ).length;
}

function renderBoards() {
  boardSelect.innerHTML = "";

  boards.forEach((board, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = board.name;
    boardSelect.appendChild(option);
  });

  boardSelect.value = currentBoardIndex;
  boardTitle.textContent = boards[currentBoardIndex].name;
}

function renderTasks() {
  columns.forEach((column) => {
    column.innerHTML = "";
  });

  const searchText = searchInput.value.toLowerCase();
  const selectedPriority = priorityFilter.value;

  currentTasks().forEach((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchText) ||
      task.desc.toLowerCase().includes(searchText) ||
      task.assignee.toLowerCase().includes(searchText);

    const matchesPriority =
      selectedPriority === "All" || task.priority === selectedPriority;

    if (!matchesSearch || !matchesPriority) return;

    const card = document.createElement("div");
    card.className = "task-card";
    card.draggable = true;
    card.dataset.id = task.id;

    card.innerHTML = `
      <div class="flex justify-between gap-3 items-start">
        <h2 class="text-lg font-bold">${task.title}</h2>
        <span class="priority ${task.priority}">${task.priority}</span>
      </div>

      <p class="mt-3">${task.desc}</p>

      <div class="mt-5 text-sm text-slate-500">
        <p>📅 Due: ${task.date || "No date"}</p>
        <p>👤 Assignee: ${task.assignee || "Unassigned"}</p>
      </div>

      <div class="flex justify-end gap-4 mt-4">
        <button onclick="editTask(${task.id})">✏️</button>
        <button onclick="deleteTask(${task.id})">🗑️</button>
      </div>
    `;

    card.addEventListener("dragstart", dragStart);

    document.querySelector(`[data-status="${task.status}"]`).appendChild(card);
  });

  updateTaskCounts();
}

function openModal() {
  modal.classList.remove("hidden");
}

function closeTaskModal() {
  modal.classList.add("hidden");
  clearForm();
}

function clearForm() {
  taskTitle.value = "";
  taskDesc.value = "";
  taskDate.value = "";
  taskAssignee.value = "";
  taskPriority.value = "High";
  editTaskId = null;
}

addTaskBtn.addEventListener("click", openModal);
closeModal.addEventListener("click", closeTaskModal);

saveTask.addEventListener("click", () => {
  if (!taskTitle.value.trim()) {
    alert("Task title is required");
    return;
  }

  if (editTaskId) {
    const task = currentTasks().find((task) => task.id === editTaskId);

    task.title = taskTitle.value;
    task.desc = taskDesc.value;
    task.date = taskDate.value;
    task.assignee = taskAssignee.value;
    task.priority = taskPriority.value;
  } else {
    currentTasks().push({
      id: Date.now(),
      title: taskTitle.value,
      desc: taskDesc.value,
      date: taskDate.value,
      assignee: taskAssignee.value,
      priority: taskPriority.value,
      status: "todo",
    });
  }

  saveData();
  renderTasks();
  closeTaskModal();
});

function editTask(id) {
  const task = currentTasks().find((task) => task.id === id);

  taskTitle.value = task.title;
  taskDesc.value = task.desc;
  taskDate.value = task.date;
  taskAssignee.value = task.assignee;
  taskPriority.value = task.priority;

  editTaskId = id;
  openModal();
}

function deleteTask(id) {
  boards[currentBoardIndex].tasks = currentTasks().filter(
    (task) => task.id !== id,
  );

  saveData();
  renderTasks();
}

function dragStart(e) {
  e.dataTransfer.setData("taskId", e.target.dataset.id);
}

columns.forEach((column) => {
  column.addEventListener("dragover", (e) => {
    e.preventDefault();
    column.classList.add("drag-over");
  });

  column.addEventListener("dragleave", () => {
    column.classList.remove("drag-over");
  });

  column.addEventListener("drop", (e) => {
    e.preventDefault();
    column.classList.remove("drag-over");

    const taskId = Number(e.dataTransfer.getData("taskId"));
    const task = currentTasks().find((task) => task.id === taskId);

    if (!task) return;

    task.status = column.dataset.status;

    saveData();
    renderTasks();
  });
});

searchInput.addEventListener("input", renderTasks);
priorityFilter.addEventListener("change", renderTasks);

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    themeBtn.textContent = "☀️";
    localStorage.setItem("theme", "dark");
  } else {
    themeBtn.textContent = "🌙";
    localStorage.setItem("theme", "light");
  }
});

function loadTheme() {
  const theme = localStorage.getItem("theme");

  if (theme === "dark") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️";
  }
}

addBoardBtn.addEventListener("click", () => {
  const boardName = prompt("Enter board name:");

  if (!boardName) return;

  boards.push({
    name: boardName,
    tasks: [],
  });

  currentBoardIndex = boards.length - 1;

  saveData();
  renderBoards();
  renderTasks();
});

boardSelect.addEventListener("change", () => {
  currentBoardIndex = Number(boardSelect.value);
  renderBoards();
  renderTasks();
});

loadTheme();
renderBoards();
renderTasks();
