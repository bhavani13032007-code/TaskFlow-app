
const API = "http://localhost:5000/api";

let token = localStorage.getItem("token");
let editingTask = null;

const loginSection = document.getElementById("loginSection");
const registerSection = document.getElementById("registerSection");
const dashboardSection = document.getElementById("dashboardSection");
const message = document.getElementById("message");

// Display messages
function showMessage(text) {
  message.textContent = text;
}

// Show login page
function showLogin() {
  loginSection.classList.remove("hidden");
  registerSection.classList.add("hidden");
  dashboardSection.classList.add("hidden");
}

// Show registration page
function showRegister() {
  loginSection.classList.add("hidden");
  registerSection.classList.remove("hidden");
  dashboardSection.classList.add("hidden");
}

// Show dashboard
function showDashboard() {
  loginSection.classList.add("hidden");
  registerSection.classList.add("hidden");
  dashboardSection.classList.remove("hidden");

  document.getElementById("welcomeUser").textContent =
    "Welcome, " + (localStorage.getItem("name") || "User");

  loadTasks();
}

// Read server response safely
async function readResponse(response) {
  const text = await response.text();

  if (!text) {
    throw new Error(
      "Server returned an empty response. Check backend API."
    );
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      "Server returned invalid JSON. Check backend route."
    );
  }
}

// Switch to registration
document.getElementById("showRegister").addEventListener("click", event => {
  event.preventDefault();
  showRegister();
});

// Switch to login
document.getElementById("showLogin").addEventListener("click", event => {
  event.preventDefault();
  showLogin();
});

// Registration
document.getElementById("registerForm").addEventListener("submit", async event => {
  event.preventDefault();

  const data = {
    name: document.getElementById("regName").value.trim(),
    email: document.getElementById("regEmail").value.trim(),
    password: document.getElementById("regPassword").value
  };

  try {
    const result = await publicRequest("/auth/register", data);

    showMessage(
      (result.message || "Registration successful!") +
      " Please login."
    );

    event.target.reset();
    showLogin();

  } catch (error) {
    showMessage(error.message);
  }
});

// Login
document.getElementById("loginForm").addEventListener("submit", async event => {
  event.preventDefault();

  const data = {
    email: document.getElementById("loginEmail").value.trim(),
    password: document.getElementById("loginPassword").value
  };

  try {
    const result = await publicRequest("/auth/login", data);

    token = result.token;

    localStorage.setItem("token", token);
    localStorage.setItem("name", result.name || "User");

    event.target.reset();

    showMessage("Login successful!");

    showDashboard();

  } catch (error) {
    showMessage(error.message);
  }
});

// Public API request
async function publicRequest(path, data) {
  const response = await fetch(API + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const result = await readResponse(response);

  if (!response.ok) {
    throw new Error(result.message || "Request failed");
  }

  return result;
}

// Protected API request
async function apiRequest(path, options = {}) {
  const response = await fetch(API + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
      ...options.headers
    }
  });

  const result = await readResponse(response);

  if (!response.ok) {
    if (response.status === 401) {
      logout(false);
    }

    throw new Error(result.message || "Request failed");
  }

  return result;
}

// Add or update task
document.getElementById("taskForm").addEventListener("submit", async event => {
  event.preventDefault();

  const data = {
    title: document.getElementById("taskTitle").value.trim(),
    description: document.getElementById("taskDescription").value.trim(),
    dueDate: document.getElementById("dueDate").value || null,
    status: document.getElementById("taskStatus").value
  };

  try {
    if (editingTask) {
      await apiRequest("/tasks/" + editingTask, {
        method: "PUT",
        body: JSON.stringify(data)
      });

      showMessage("Task updated successfully!");

    } else {
      await apiRequest("/tasks", {
        method: "POST",
        body: JSON.stringify(data)
      });

      showMessage("Task added successfully!");
    }

    resetForm();
    await loadTasks();

  } catch (error) {
    showMessage(error.message);
  }
});

// Load all tasks
async function loadTasks() {
  try {
    const tasks = await apiRequest("/tasks");

    const container = document.getElementById("tasksContainer");

    container.replaceChildren();

    document.getElementById("totalTasks").textContent =
      tasks.length;

    document.getElementById("pendingTasks").textContent =
      tasks.filter(task => task.status === "Pending").length;

    document.getElementById("completedTasks").textContent =
      tasks.filter(task => task.status === "Completed").length;

    if (!tasks.length) {
      const empty = document.createElement("p");

      empty.className = "muted";
      empty.textContent = "No tasks yet. Add your first task!";

      container.appendChild(empty);
      return;
    }

    tasks.forEach(task => {
      const card = document.createElement("article");

      card.className = "task-card";

      const title = document.createElement("h3");
      title.textContent = task.title;

      const description = document.createElement("p");
      description.textContent =
        task.description || "No description";

      const status = document.createElement("span");

      status.className =
        "status " + task.status.toLowerCase().replace(" ", "-");

      status.textContent = task.status;

      const due = document.createElement("p");

      due.textContent =
        "Due date: " +
        (task.dueDate
          ? new Date(task.dueDate).toLocaleDateString()
          : "Not set");

      const actions = document.createElement("div");

      actions.className = "task-actions";

      const editButton = document.createElement("button");

      editButton.className = "edit-btn";
      editButton.textContent = "Edit";

      editButton.addEventListener("click", () => {
        editTask(task);
      });

      const deleteButton = document.createElement("button");

      deleteButton.className = "delete-btn";
      deleteButton.textContent = "Delete";

      deleteButton.addEventListener("click", () => {
        deleteTask(task._id);
      });

      actions.append(editButton, deleteButton);

      card.append(
        title,
        description,
        status,
        due,
        actions
      );

      container.appendChild(card);
    });

  } catch (error) {
    showMessage(error.message);
  }
}

// Edit task
function editTask(task) {
  editingTask = task._id;

  document.getElementById("taskTitle").value =
    task.title;

  document.getElementById("taskDescription").value =
    task.description || "";

  document.getElementById("dueDate").value =
    task.dueDate ? task.dueDate.slice(0, 10) : "";

  document.getElementById("taskStatus").value =
    task.status;

  document.getElementById("formHeading").textContent =
    "Edit Task";

  document.getElementById("saveTaskBtn").textContent =
    "Update Task";

  document.getElementById("cancelEdit").classList.remove("hidden");

  document.getElementById("taskForm").scrollIntoView({
    behavior: "smooth"
  });
}

// Delete task
async function deleteTask(id) {
  if (!confirm("Are you sure you want to delete this task?")) {
    return;
  }

  try {
    await apiRequest("/tasks/" + id, {
      method: "DELETE"
    });

    showMessage("Task deleted successfully!");

    await loadTasks();

  } catch (error) {
    showMessage(error.message);
  }
}

// Reset task form
function resetForm() {
  document.getElementById("taskForm").reset();

  editingTask = null;

  document.getElementById("formHeading").textContent =
    "Add New Task";

  document.getElementById("saveTaskBtn").textContent =
    "Add Task";

  document.getElementById("cancelEdit").classList.add("hidden");
}

// Cancel editing
document.getElementById("cancelEdit").addEventListener("click", resetForm);

// Refresh tasks
document.getElementById("refreshBtn").addEventListener("click", loadTasks);

// Logout button
document.getElementById("logoutBtn").addEventListener("click", () => {
  logout(true);
});

// Logout function
function logout(showNotice = true) {
  localStorage.removeItem("token");
  localStorage.removeItem("name");

  token = null;

  resetForm();
  showLogin();

  if (showNotice) {
    showMessage("Logged out successfully");
  }
}

// Initial page
if (token) {
  showDashboard();
} else {
  showLogin();
}
