
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { apiRequest } from "../api";

function Dashboard() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Task states
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState(null);

  // Editing state
  const [editingId, setEditingId] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    dueDate: ""
  });

  // =========================
  // NOTIFICATION
  // =========================

  const showNotification = (message, type = "success") => {
    setNotification({
      message,
      type
    });
  };

  // =========================
  // GET ALL TASKS
  // =========================

  const fetchTasks = async () => {
    try {
      setLoading(true);

      const response = await apiRequest("/tasks", token);

      if (!response.success) {
        throw new Error(response.message || "Unable to load tasks.");
      }

      setTasks(response.data || []);

    } catch (error) {
      showNotification(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    fetchTasks();
  }, [token]);

  // =========================
  // FORM INPUT HANDLING
  // =========================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // =========================
  // RESET FORM
  // =========================

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      dueDate: ""
    });

    setEditingId(null);
  };

  // =========================
  // ADD / UPDATE TASK
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      showNotification(
        "Please enter a task title.",
        "error"
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        dueDate: formData.dueDate || null
      };

      if (editingId) {

        // UPDATE EXISTING TASK

        const response = await apiRequest(
          `/tasks/${editingId}`,
          token,
          {
            method: "PUT",
            body: JSON.stringify(payload)
          }
        );

        if (!response.success) {
          throw new Error(response.message || "Task update failed.");
        }

        setTasks((previous) =>
          previous.map((task) =>
            task._id === editingId
              ? response.data
              : task
          )
        );

        showNotification("Task updated successfully.");

      } else {

        // CREATE NEW TASK

        const response = await apiRequest(
          "/tasks",
          token,
          {
            method: "POST",
            body: JSON.stringify(payload)
          }
        );

        if (!response.success) {
          throw new Error(response.message || "Task creation failed.");
        }

        setTasks((previous) => [
          response.data,
          ...previous
        ]);

        showNotification("Task added successfully.");
      }

      resetForm();

    } catch (error) {
      showNotification(error.message, "error");
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // EDIT TASK
  // =========================

  const handleEdit = (task) => {
    setEditingId(task._id);

    setFormData({
      title: task.title || "",
      description: task.description || "",
      dueDate: task.dueDate
        ? new Date(task.dueDate)
            .toISOString()
            .split("T")[0]
        : ""
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // =========================
  // COMPLETE / PENDING
  // =========================

  const handleComplete = async (task) => {
    try {
      const response = await apiRequest(
        `/tasks/${task._id}`,
        token,
        {
          method: "PATCH",
          body: JSON.stringify({
            isCompleted: !task.isCompleted
          })
        }
      );

      if (!response.success) {
        throw new Error(response.message || "Status update failed.");
      }

      setTasks((previous) =>
        previous.map((item) =>
          item._id === task._id
            ? response.data
            : item
        )
      );

      showNotification(
        task.isCompleted
          ? "Task marked as pending."
          : "Task completed successfully."
      );

    } catch (error) {
      showNotification(error.message, "error");
    }
  };

  // =========================
  // DELETE TASK
  // =========================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      const response = await apiRequest(
        `/tasks/${id}`,
        token,
        {
          method: "DELETE"
        }
      );

      if (!response.success) {
        throw new Error(response.message || "Task deletion failed.");
      }

      // Update UI only after successful deletion

      setTasks((previous) =>
        previous.filter((task) => task._id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      showNotification("Task deleted successfully.");

    } catch (error) {
      showNotification(error.message, "error");
    }
  };

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // =========================
  // DASHBOARD STATISTICS
  // =========================

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.isCompleted
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const progress = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  // =========================
  // DATE FORMATTING
  // =========================

  const formatDate = (date) => {
    if (!date) return "No due date";

    return new Date(date).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "UTC"
      }
    );
  };

  // =========================
  // DASHBOARD UI
  // =========================

  return (
    <div className="dashboard">

      {/* HEADER */}

      <div className="dashboard-header">

        <div>
          <h1>Dashboard</h1>

          <p>
            Welcome back! Here's your productivity overview.
          </p>
        </div>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>


      {/* NOTIFICATION */}

      {notification && (
        <div
          className={`notification notification-${notification.type}`}
          role="alert"
        >
          <span>{notification.message}</span>

          <button
            type="button"
            onClick={() => setNotification(null)}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}


      {/* WELCOME BANNER */}

      <div className="welcome-section">

        <h2>
          Welcome to Task Manager! 👋
        </h2>

        <p>
          Organize your work, manage your priorities,
          and stay productive every day.
        </p>

      </div>


      {/* STATISTICS */}

      <div className="stats-grid">

        <div className="stat-card">
          <h3>Total Tasks</h3>
          <h2>{totalTasks}</h2>
        </div>

        <div className="stat-card">
          <h3>Completed Tasks</h3>
          <h2>{completedTasks}</h2>
        </div>

        <div className="stat-card">
          <h3>Pending Tasks</h3>
          <h2>{pendingTasks}</h2>
        </div>

      </div>


      {/* PROGRESS */}

      <div className="task-section">

        <h2>Overall Progress</h2>

        <div className="progress-container">

          <div className="progress-bar">

            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />

          </div>

          <p>{progress}% Completed</p>

        </div>

      </div>


      {/* ADD / EDIT TASK FORM */}

      <div className="task-form-container">

        <h2>
          {editingId ? "Edit Task" : "Add New Task"}
        </h2>

        <form
          className="task-form"
          onSubmit={handleSubmit}
        >

          <label htmlFor="title">
            Task Title
          </label>

          <input
            type="text"
            id="title"
            name="title"
            placeholder="Enter task title"
            value={formData.title}
            onChange={handleChange}
            maxLength={100}
            required
          />


          <label htmlFor="description">
            Task Description
          </label>

          <textarea
            id="description"
            name="description"
            placeholder="Enter task description"
            value={formData.description}
            onChange={handleChange}
            maxLength={1000}
            rows="4"
          />


          <label htmlFor="dueDate">
            Due Date
          </label>

          <input
            type="date"
            id="dueDate"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleChange}
          />


          <div className="form-actions">

            <button
              type="submit"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Task"
                  : "Add Task"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

      </div>


      {/* TASK LIST */}

      <div className="task-section">

        <h2>
          Your Tasks ({totalTasks})
        </h2>


        {loading ? (

          // LOADING STATE

          <div className="loading" aria-live="polite">

            <div className="skeleton-card" />
            <div className="skeleton-card" />
            <div className="skeleton-card" />

            <p>Loading your tasks...</p>

          </div>

        ) : tasks.length === 0 ? (

          // EMPTY STATE

          <div className="empty-state">

            <h3>No tasks available</h3>

            <p>
              Add your first task using the form above.
            </p>

          </div>

        ) : (

          // TASK GRID

          <div className="task-grid">

            {tasks.map((task) => (

              <div
                className="task-card"
                key={task._id}
              >

                <div className="task-card-header">

                  <h3>{task.title}</h3>

                  <span
                    className={`task-status ${
                      task.isCompleted
                        ? "status-completed"
                        : "status-pending"
                    }`}
                  >
                    {task.isCompleted
                      ? "Completed"
                      : "Pending"}
                  </span>

                </div>


                <div className="task-description">

                  <p>
                    {task.description ||
                      "No description provided."}
                  </p>

                </div>


                <div className="task-date">

                  <strong>Due Date:</strong>

                  <span>
                    {formatDate(task.dueDate)}
                  </span>

                </div>


                {/* TASK ACTIONS */}

                <div className="task-actions">

                  <button
                    type="button"
                    className="complete-btn"
                    onClick={() => handleComplete(task)}
                  >
                    {task.isCompleted
                      ? "Mark Pending"
                      : "Complete"}
                  </button>


                  <button
                    type="button"
                    className="edit-btn"
                    onClick={() => handleEdit(task)}
                  >
                    Edit
                  </button>


                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => handleDelete(task._id)}
                  >
                    Delete
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}

export default Dashboard;
