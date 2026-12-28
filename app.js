(() => {
  "use strict";

  const STORAGE_KEY = "daily-task-tracker:tasks:v1";
  const THEME_KEY = "daily-task-tracker:theme:v1";

  const state = {
    tasks: [],
    filter: "all",
    search: "",
    editingId: null,
  };

  // DOM Elements
  const todayDateEl = document.getElementById("today-date");
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeIconEl = themeToggleBtn.querySelector(".theme-icon");

  const progressTextEl = document.getElementById("progress-text");
  const progressBarEl = document.getElementById("progress-bar");
  const progressFillEl = document.getElementById("progress-fill");

  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const prioritySelect = document.getElementById("priority-select");
  const formErrorEl = document.getElementById("form-error");

  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const countAllEl = document.getElementById("count-all");
  const countActiveEl = document.getElementById("count-active");
  const countCompletedEl = document.getElementById("count-completed");

  const searchInput = document.getElementById("search-input");
  const clearCompletedBtn = document.getElementById("clear-completed-btn");

  const taskListEl = document.getElementById("task-list");
  const emptyStateEl = document.getElementById("empty-state");
  const emptyTitleEl = document.getElementById("empty-title");
  const emptySubtitleEl = document.getElementById("empty-subtitle");

  const confirmDialog = document.getElementById("confirm-dialog");
  const liveAnnouncer = document.getElementById("live-announcer");

  // Utilities
  function generateId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function announce(message) {
    liveAnnouncer.textContent = "";
    requestAnimationFrame(() => {
      liveAnnouncer.textContent = message;
    });
  }

  function formatToday() {
    return new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
    }).format(new Date());
  }

  // Persistence
  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getStarterTasks();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }

  function getStarterTasks() {
    return [
      {
        id: generateId(),
        text: "Review today's top priorities",
        priority: "high",
        completed: false,
        createdAt: Date.now(),
      },
      {
        id: generateId(),
        text: "Push this project to GitHub",
        priority: "medium",
        completed: false,
        createdAt: Date.now() + 1,
      },
      {
        id: generateId(),
        text: "Try toggling dark mode in the top-right corner",
        priority: "low",
        completed: true,
        createdAt: Date.now() + 2,
      },
    ];
  }

  // Theme Management
  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      // Ignore storage errors
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    themeIconEl.textContent = isDark ? "☀️" : "🌙";
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }

  // Task Operations
  function addTask(text, priority) {
    const trimmed = text.trim();
    if (!trimmed) {
      showError("Please enter a task description.");
      taskInput.focus();
      return;
    }

    clearError();
    state.tasks.unshift({
      id: generateId(),
      text: trimmed,
      priority,
      completed: false,
      createdAt: Date.now(),
    });
    saveTasks();
    render();
    announce(`Added task: ${trimmed}`);
  }

  function toggleTask(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    task.completed = !task.completed;
    saveTasks();
    render();
    announce(task.completed ? `Completed ${task.text}` : `Marked ${task.text} active`);
  }

  function deleteTask(id) {
    const task = state.tasks.find((t) => t.id === id);
    state.tasks = state.tasks.filter((t) => t.id !== id);
    if (state.editingId === id) state.editingId = null;
    saveTasks();
    render();
    if (task) announce(`Deleted task: ${task.text}`);
  }

  function updateTaskText(id, nextText) {
    const trimmed = nextText.trim();
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    if (trimmed) {
      task.text = trimmed;
      saveTasks();
      announce(`Updated task to ${trimmed}`);
    }
    state.editingId = null;
    render();
  }

  function clearCompleted() {
    const removedCount = state.tasks.filter((t) => t.completed).length;
    state.tasks = state.tasks.filter((t) => !t.completed);
    saveTasks();
    render();
    announce(`Cleared ${removedCount} completed task${removedCount === 1 ? "" : "s"}`);
  }

  function showError(message) {
    formErrorEl.textContent = message;
    formErrorEl.hidden = false;
  }

  function clearError() {
    formErrorEl.textContent = "";
    formErrorEl.hidden = true;
  }

  // Filtering
  function getVisibleTasks() {
    const query = state.search.trim().toLowerCase();
    return state.tasks.filter((task) => {
      if (state.filter === "active" && task.completed) return false;
      if (state.filter === "completed" && !task.completed) return false;
      if (query && !task.text.toLowerCase().includes(query)) return false;
      return true;
    });
  }

  // Rendering
  function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = `task-item${task.completed ? " is-completed" : ""}`;
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark "${task.text}" as ${task.completed ? "active" : "completed"}`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const body = document.createElement("div");
    body.className = "task-body";

    if (state.editingId === task.id) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "edit-input";
      editInput.value = task.text;
      editInput.maxLength = 140;
      editInput.setAttribute("aria-label", "Edit task description");

      editInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          updateTaskText(task.id, editInput.value);
        } else if (event.key === "Escape") {
          state.editingId = null;
          render();
        }
      });

      editInput.addEventListener("blur", () => {
        if (state.editingId === task.id) {
          updateTaskText(task.id, editInput.value);
        }
      });

      body.appendChild(editInput);
      requestAnimationFrame(() => {
        editInput.focus();
        editInput.select();
      });
    } else {
      const textSpan = document.createElement("span");
      textSpan.className = "task-text";
      textSpan.textContent = task.text;
      textSpan.addEventListener("dblclick", () => {
        state.editingId = task.id;
        render();
      });

      const pill = document.createElement("span");
      pill.className = `priority-pill priority-${task.priority}`;
      pill.textContent = task.priority;

      body.append(textSpan, pill);
    }

    const actions = document.createElement("div");
    actions.className = "task-actions";

    if (state.editingId !== task.id) {
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "action-btn";
      editBtn.textContent = "Edit";
      editBtn.setAttribute("aria-label", `Edit "${task.text}"`);
      editBtn.addEventListener("click", () => {
        state.editingId = task.id;
        render();
      });
      actions.appendChild(editBtn);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "action-btn delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
    deleteBtn.addEventListener("click", () => deleteTask(task.id));
    actions.appendChild(deleteBtn);

    li.append(checkbox, body, actions);
    return li;
  }

  function render() {
    const total = state.tasks.length;
    const completed = state.tasks.filter((t) => t.completed).length;
    const active = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    // Update progress
    progressTextEl.textContent = `${completed} of ${total} completed (${percent}%)`;
    progressBarEl.setAttribute("aria-valuenow", String(percent));
    progressFillEl.style.width = `${percent}%`;

    // Update filter counts
    countAllEl.textContent = String(total);
    countActiveEl.textContent = String(active);
    countCompletedEl.textContent = String(completed);

    clearCompletedBtn.hidden = completed === 0;

    // Update active tab styling
    filterButtons.forEach((btn) => {
      const isSelected = btn.dataset.filter === state.filter;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
    });

    // Render list
    const visible = getVisibleTasks();
    taskListEl.replaceChildren(...visible.map(createTaskElement));

    if (visible.length === 0) {
      emptyStateEl.hidden = false;
      if (state.tasks.length === 0) {
        emptyTitleEl.textContent = "No tasks yet";
        emptySubtitleEl.textContent = "Add your first task above to get started.";
      } else if (state.search.trim()) {
        emptyTitleEl.textContent = "No matching tasks";
        emptySubtitleEl.textContent = `No tasks match "${state.search.trim()}".`;
      } else {
        emptyTitleEl.textContent = `No ${state.filter} tasks`;
        emptySubtitleEl.textContent = "Switch filters or add a new task.";
      }
    } else {
      emptyStateEl.hidden = true;
    }
  }

  // Event Listeners
  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(taskInput.value, prioritySelect.value);
    if (taskInput.value.trim()) {
      taskInput.value = "";
      taskInput.focus();
    }
  });

  taskInput.addEventListener("input", () => {
    if (!formErrorEl.hidden && taskInput.value.trim()) {
      clearError();
    }
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filter = btn.dataset.filter;
      render();
    });
  });

  searchInput.addEventListener("input", (event) => {
    state.search = event.target.value;
    render();
  });

  clearCompletedBtn.addEventListener("click", () => {
    if (typeof confirmDialog.showModal === "function") {
      confirmDialog.showModal();
    } else if (window.confirm("Clear all completed tasks?")) {
      clearCompleted();
    }
  });

  confirmDialog.addEventListener("close", () => {
    if (confirmDialog.returnValue === "confirm") {
      clearCompleted();
    }
  });

  confirmDialog.addEventListener("click", (event) => {
    if (event.target === confirmDialog) {
      confirmDialog.close("cancel");
    }
  });

  themeToggleBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || getPreferredTheme();
    applyTheme(current === "dark" ? "light" : "dark");
  });

  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (event.key === "/" && !isTyping) {
      event.preventDefault();
      taskInput.focus();
    }
  });

  // Init
  todayDateEl.textContent = formatToday();
  applyTheme(getPreferredTheme());
  state.tasks = loadTasks();
  render();
})();
