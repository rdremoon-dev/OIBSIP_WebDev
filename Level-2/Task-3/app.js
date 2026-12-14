const STORAGE_KEY = "taskflow.tasks.v1";

const form = document.querySelector("#taskForm");
const input = document.querySelector("#taskInput");
const pendingList = document.querySelector("#pendingList");
const completedList = document.querySelector("#completedList");
const pendingCount = document.querySelector("#pendingCount");
const completedCount = document.querySelector("#completedCount");
const validationFeedback = document.querySelector("#validationFeedback");
const dateText = document.querySelector("#currentDateText");
const datePicker = document.querySelector("#datePicker");
const datePickerInput = document.querySelector("#dueDateInput");
const datePickerTrigger = document.querySelector("#datePickerTrigger");
const datePickerDialog = document.querySelector("#datePickerDialog");
const datePickerScrim = document.querySelector("#datePickerScrim");
const calendarGrid = document.querySelector("#calendarGrid");
const calendarCaption = document.querySelector("#calendarCaption");
const taskBoard = document.querySelector(".board-grid");

let tasks = loadTasks();
let selectedDueDate = null;
const today = new Date();
let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);

dateText.textContent = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
}).format(new Date());
renderCalendar();

datePickerTrigger.addEventListener("click", () => {
  setPickerOpen(datePickerDialog.hidden);
});
document.querySelector("#datePickerClose").addEventListener("click", () => {
  setPickerOpen(false);
});
datePickerScrim.addEventListener("click", () => setPickerOpen(false));
document.querySelector("#calendarPrevious").addEventListener("click", () => {
  changeMonth(-1);
});
document.querySelector("#calendarNext").addEventListener("click", () => {
  changeMonth(1);
});
calendarGrid.addEventListener("click", (event) => {
  const dayButton = event.target.closest("button[data-date]");
  if (!dayButton || dayButton.disabled) return;
  chooseDate(parseDateValue(dayButton.dataset.date));
});
datePickerDialog.addEventListener("click", (event) => {
  const shortcut = event.target.closest("button[data-date-shortcut]");
  if (!shortcut) return;
  const date = startOfToday();
  if (shortcut.dataset.dateShortcut === "tomorrow") date.setDate(date.getDate() + 1);
  if (shortcut.dataset.dateShortcut === "monday") {
    const daysUntilMonday = (8 - date.getDay()) % 7 || 7;
    date.setDate(date.getDate() + daysUntilMonday);
  }
  chooseDate(date);
});
document.addEventListener("pointerdown", (event) => {
  if (!datePicker.contains(event.target)) setPickerOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !datePickerDialog.hidden) {
    setPickerOpen(false);
    datePickerTrigger.focus();
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (!text) {
    showValidation();
    input.focus();
    return;
  }

  tasks.unshift({
    id: makeId(),
    text,
    dueDate: selectedDueDate ? toDateInputValue(selectedDueDate) : null,
    completed: false,
    createdAt: new Date().toISOString(),
  });
  input.value = "";
  selectedDueDate = null;
  datePickerInput.value = "";
  renderCalendar();
  hideValidation();
  saveAndRender();
  input.focus();
});

input.addEventListener("input", hideValidation);

taskBoard.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const item = button.closest("[data-task-id]");
  const task = tasks.find((entry) => entry.id === item?.dataset.taskId);
  if (!task) return;

  if (button.dataset.action === "delete") {
    tasks = tasks.filter((entry) => entry.id !== task.id);
    saveAndRender();
  } else if (button.dataset.action === "edit") {
    startEditing(item, task);
  } else if (button.dataset.action === "cancel") {
    render();
  }
});

taskBoard.addEventListener("change", (event) => {
  if (!event.target.matches(".complete-toggle")) return;
  const taskId = event.target.closest("[data-task-id]")?.dataset.taskId;
  const task = tasks.find((entry) => entry.id === taskId);
  if (!task) return;
  task.completed = event.target.checked;
  task.completedAt = task.completed ? new Date().toISOString() : null;
  saveAndRender();
});

taskBoard.addEventListener("submit", (event) => {
  if (!event.target.matches(".edit-form")) return;
  event.preventDefault();
  const id = event.target.closest("[data-task-id]").dataset.taskId;
  const task = tasks.find((entry) => entry.id === id);
  const editInput = event.target.querySelector(".edit-input");
  const text = editInput.value.trim();
  if (!text) {
    editInput.classList.add("input-error");
    editInput.focus();
    return;
  }
  task.text = text;
  saveAndRender();
});

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter((task) => task && typeof task.text === "string" && typeof task.id === "string")
      : [];
  } catch {
    return [];
  }
}

function saveAndRender() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // The list remains usable for this visit if browser storage is unavailable.
  }
  render();
}

function render() {
  const pending = tasks.filter((task) => !task.completed);
  const completed = tasks.filter((task) => task.completed);
  pendingList.replaceChildren(...pending.map((task) => makeTaskRow(task)));
  completedList.replaceChildren(...completed.map((task) => makeTaskRow(task)));
  pendingCount.textContent = `${pending.length} pending`;
  completedCount.textContent = `${completed.length} completed`;
  if (pending.length === 0) {
    pendingList.append(makeEmptyState("All caught up", "Add a task above and it will show up here."));
  }
  if (completed.length === 0) {
    completedList.append(makeEmptyState("Nothing completed yet", "Finished tasks will collect here."));
  }
}

function makeTaskRow(task) {
  const item = document.createElement("li");
  item.className = `task-item${task.completed ? " task-item--completed" : ""}`;
  item.dataset.taskId = task.id;

  const checkbox = document.createElement("input");
  checkbox.className = "complete-toggle";
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute(
    "aria-label",
    `${task.completed ? "Reopen" : "Complete"}: ${task.text}`,
  );
  item.append(checkbox);

  const body = document.createElement("div");
  body.className = "task-body";
  const text = document.createElement("p");
  text.className = "task-text";
  text.textContent = task.text;
  body.append(text);
  const meta = document.createElement("div");
  meta.className = "task-meta";
  const created = document.createElement("span");
  created.className = "meta-tag";
  created.textContent = `Added ${formatDate(task.createdAt)}`;
  meta.append(created);
  if (task.dueDate) {
    const due = document.createElement("span");
    due.className = "meta-tag";
    due.textContent = `Due ${formatDate(task.dueDate)}`;
    meta.append(due);
  }
  if (task.completed && task.completedAt) {
    const done = document.createElement("span");
    done.className = "meta-tag meta-tag--completed";
    done.textContent = `Completed ${formatDate(task.completedAt)}`;
    meta.append(done);
  }
  body.append(meta);
  item.append(body);

  const actions = document.createElement("div");
  actions.className = "task-actions";
  if (!task.completed) actions.append(actionButton("Edit", "edit", "icon-btn--edit"));
  actions.append(actionButton("Delete", "delete", "icon-btn--delete"));
  item.append(actions);
  return item;
}

function actionButton(label, action, style) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `icon-btn ${style}`;
  button.dataset.action = action;
  button.textContent = label;
  return button;
}

function makeEmptyState(title, description) {
  const item = document.createElement("li");
  item.className = "empty-state";
  const heading = document.createElement("h3");
  heading.className = "empty-state-title";
  heading.textContent = title;
  const copy = document.createElement("p");
  copy.className = "empty-state-desc";
  copy.textContent = description;
  item.append(heading, copy);
  return item;
}

function startEditing(item, task) {
  const body = item.querySelector(".task-body");
  body.replaceChildren();
  const editForm = document.createElement("form");
  editForm.className = "edit-form";
  const editInput = document.createElement("input");
  editInput.className = "edit-input";
  editInput.value = task.text;
  editInput.maxLength = 240;
  editInput.setAttribute("aria-label", "Edit task description");
  const controls = document.createElement("div");
  controls.className = "edit-controls";
  const cancel = actionButton("Cancel", "cancel", "btn-cancel");
  const save = document.createElement("button");
  save.className = "btn-save";
  save.type = "submit";
  save.textContent = "Save";
  controls.append(cancel, save);
  editForm.append(editInput, controls);
  body.append(editForm);
  item.querySelector(".task-actions").remove();
  editInput.focus();
  editInput.select();
}

function formatDate(value) {
  // Date-only values should be formatted as local calendar dates, without a UTC shift.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T12:00:00`)
    : new Date(value);
  if (Number.isNaN(date.getTime())) return "just now";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date);
}

function toDateInputValue(date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

function startOfToday() {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth(), today.getDate());
}

function parseDateValue(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function renderCalendar() {
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const fullDayNames = [
    "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
  ];
  calendarCaption.textContent = new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
  }).format(visibleMonth);
  calendarGrid.replaceChildren();
  ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].forEach((label, index) => {
    const heading = document.createElement("span");
    heading.className = "calendar-weekday";
    heading.textContent = label;
    heading.setAttribute("aria-label", fullDayNames[index]);
    calendarGrid.append(heading);
  });

  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let blank = 0; blank < firstWeekday; blank += 1) {
    const spacer = document.createElement("span");
    spacer.setAttribute("aria-hidden", "true");
    calendarGrid.append(spacer);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "calendar-day";
    button.textContent = String(day);
    button.dataset.date = toDateInputValue(date);
    const accessibleDate = new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
    button.setAttribute("aria-label", accessibleDate);
    const isToday = date.toDateString() === startOfToday().toDateString();
    const isSelected = selectedDueDate && date.toDateString() === selectedDueDate.toDateString();
    if (isToday) button.setAttribute("aria-current", "date");
    if (isSelected) {
      button.setAttribute("aria-pressed", "true");
      button.classList.add("is-selected");
    }
    if (date < startOfToday()) {
      button.disabled = true;
      button.setAttribute("aria-label", `${accessibleDate}, in the past`);
    }
    calendarGrid.append(button);
  }
}

function changeMonth(amount) {
  visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + amount, 1);
  renderCalendar();
}

function chooseDate(date) {
  selectedDueDate = date;
  datePickerInput.value = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
  visibleMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  renderCalendar();
  setPickerOpen(false);
}

function setPickerOpen(open) {
  datePickerDialog.hidden = !open;
  datePickerScrim.hidden = !open;
  datePickerTrigger.setAttribute("aria-expanded", String(open));
  datePickerInput.setAttribute("aria-expanded", String(open));
}

function showValidation() {
  validationFeedback.classList.add("visible");
  input.classList.add("input-error");
}

function hideValidation() {
  validationFeedback.classList.remove("visible");
  input.classList.remove("input-error");
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

render();
