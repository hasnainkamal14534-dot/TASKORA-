/**
 * TASKORA — Personal Productivity Dashboard
 * Full-featured React app with localStorage persistence
 * Features: Auth, Tasks, Habits, Scheduler, Study Tracker, Notes, Goals, Analytics
 */

import { useState, useEffect, useCallback, useMemo } from "react";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const CREDENTIALS = { email: "me@nexus.app", password: "TASKORA2026" };

const SECTIONS = [
  { id: "dashboard", label: "Dashboard", icon: "⬡" },
  { id: "tasks", label: "Tasks", icon: "✓" },
  { id: "scheduler", label: "Scheduler", icon: "◷" },
  { id: "habits", label: "Habits", icon: "◈" },
  { id: "study", label: "Study", icon: "◉" },
  { id: "goals", label: "Goals", icon: "◎" },
  { id: "notes", label: "Notes", icon: "◧" },
  { id: "analytics", label: "Analytics", icon: "◫" },
];

const PRIORITY_COLORS = { High: "#ef4444", Medium: "#f59e0b", Low: "#22c55e" };
const CATEGORY_COLORS = { Study: "#6366f1", Work: "#0ea5e9", Personal: "#a855f7" };

const today = () => new Date().toISOString().split("T")[0];
const todayLabel = () =>
  new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
const weekKey = () => {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff)).toISOString().split("T")[0];
};

// ─── LOCAL STORAGE HOOK ───────────────────────────────────────────────────────

function useLS(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const stored = localStorage.getItem("nexus_" + key);
      return stored ? JSON.parse(stored) : initial;
    } catch {
      return initial;
    }
  });
  const save = useCallback(
    (v) => {
      const next = typeof v === "function" ? v(val) : v;
      setVal(next);
      localStorage.setItem("nexus_" + key, JSON.stringify(next));
    },
    [key, val]
  );
  return [val, save];
}

// ─── SHARED UI ────────────────────────────────────────────────────────────────

const Badge = ({ color, children }) => (
  <span
    style={{
      background: color + "22",
      color: color,
      border: `1px solid ${color}44`,
      borderRadius: 6,
      padding: "2px 8px",
      fontSize: 11,
      fontWeight: 600,
      letterSpacing: "0.04em",
    }}
  >
    {children}
  </span>
);

const Card = ({ children, style }) => (
  <div
    style={{
      background: "#141419",
      border: "1px solid #2a2a35",
      borderRadius: 16,
      padding: "20px 24px",
      ...style,
    }}
  >
    {children}
  </div>
);

const Btn = ({ onClick, children, variant = "ghost", color, style }) => {
  const base = {
    cursor: "pointer",
    borderRadius: 8,
    padding: "8px 16px",
    fontSize: 13,
    fontWeight: 600,
    border: "none",
    transition: "all 0.15s",
    ...style,
  };
  const variants = {
    ghost: { background: "#1e1e28", color: "#aaa" },
    primary: { background: color || "#6366f1", color: "#fff" },
    danger: { background: "#ef444422", color: "#ef4444", border: "1px solid #ef444433" },
    outline: { background: "transparent", color: "#aaa", border: "1px solid #2a2a35" },
  };
  return (
    <button onClick={onClick} style={{ ...base, ...variants[variant] }}>
      {children}
    </button>
  );
};

const Input = ({ style, ...props }) => (
  <input
    {...props}
    style={{
      background: "#0e0e14",
      border: "1px solid #2a2a35",
      borderRadius: 8,
      color: "#e8e8f0",
      padding: "9px 13px",
      fontSize: 13,
      outline: "none",
      width: "100%",
      boxSizing: "border-box",
      ...style,
    }}
  />
);

const Select = ({ style, ...props }) => (
  <select
    {...props}
    style={{
      background: "#0e0e14",
      border: "1px solid #2a2a35",
      borderRadius: 8,
      color: "#e8e8f0",
      padding: "9px 13px",
      fontSize: 13,
      outline: "none",
      width: "100%",
      boxSizing: "border-box",
      cursor: "pointer",
      ...style,
    }}
  />
);

const Textarea = ({ style, ...props }) => (
  <textarea
    {...props}
    style={{
      background: "#0e0e14",
      border: "1px solid #2a2a35",
      borderRadius: 8,
      color: "#e8e8f0",
      padding: "10px 13px",
      fontSize: 13,
      outline: "none",
      width: "100%",
      boxSizing: "border-box",
      resize: "vertical",
      minHeight: 80,
      fontFamily: "inherit",
      ...style,
    }}
  />
);

const SectionHeader = ({ title, action }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 24,
    }}
  >
    <h2
      style={{
        margin: 0,
        fontSize: 22,
        fontWeight: 700,
        color: "#e8e8f0",
        letterSpacing: "-0.02em",
      }}
    >
      {title}
    </h2>
    {action}
  </div>
);

const Progress = ({ value, color = "#6366f1", height = 6 }) => (
  <div
    style={{
      background: "#1e1e28",
      borderRadius: 99,
      height,
      overflow: "hidden",
      width: "100%",
    }}
  >
    <div
      style={{
        width: `${Math.min(100, Math.max(0, value))}%`,
        background: color,
        height: "100%",
        borderRadius: 99,
        transition: "width 0.4s ease",
      }}
    />
  </div>
);

const Modal = ({ title, onClose, children }) => (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "#000000cc",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
      padding: 20,
    }}
    onClick={(e) => e.target === e.currentTarget && onClose()}
  >
    <div
      style={{
        background: "#141419",
        border: "1px solid #2a2a35",
        borderRadius: 20,
        padding: 28,
        width: "100%",
        maxWidth: 480,
        maxHeight: "90vh",
        overflowY: "auto",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h3 style={{ margin: 0, color: "#e8e8f0", fontSize: 17, fontWeight: 700 }}>{title}</h3>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            color: "#666",
            cursor: "pointer",
            fontSize: 20,
            lineHeight: 1,
          }}
        >
          ×
        </button>
      </div>
      {children}
    </div>
  </div>
);

// ─── LOGIN ────────────────────────────────────────────────────────────────────

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (email === CREDENTIALS.email && password === CREDENTIALS.password) {
      onLogin();
    } else {
      setError("Invalid credentials. Try me@nexus.app / nexus2024");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0f",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      }}
    >
      <div
        style={{
          width: 380,
          background: "#141419",
          border: "1px solid #2a2a35",
          borderRadius: 24,
          padding: "40px 36px",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div
            style={{
              width: 56,
              height: 56,
              background: "linear-gradient(135deg, #6366f1, #a855f7)",
              borderRadius: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              margin: "0 auto 16px",
            }}
          >
            ⬡
          </div>
          <h1 style={{ margin: "0 0 6px", fontSize: 26, fontWeight: 800, color: "#e8e8f0" }}>
            NEXUS
          </h1>
          <p style={{ margin: 0, color: "#666", fontSize: 13 }}>Your private productivity hub</p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
          {error && (
            <p style={{ color: "#ef4444", fontSize: 12, margin: 0, lineHeight: 1.5 }}>{error}</p>
          )}
          <Btn onClick={handleSubmit} variant="primary" style={{ marginTop: 4, padding: "11px 16px" }}>
            Sign In →
          </Btn>
        </div>

        <p style={{ margin: "20px 0 0", textAlign: "center", color: "#444", fontSize: 11 }}>
          me@nexus.app · nexus2024
        </p>
      </div>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────

function Dashboard({ tasks, habits, studyLogs, goals, setSection }) {
  const todayTasks = tasks.filter((t) => t.date === today() && !t.done);
  const doneTasks = tasks.filter((t) => t.date === today() && t.done);
  const todayHabits = habits;
  const doneHabits = habits.filter((h) => (h.completions || {})[today()]);
  const todayStudy = studyLogs
    .filter((l) => l.date === today())
    .reduce((a, l) => a + (l.minutes || 0), 0);
  const score = Math.round(
    ((doneTasks.length / Math.max(1, todayTasks.length + doneTasks.length)) * 40 +
      (doneHabits.length / Math.max(1, todayHabits.length)) * 40 +
      Math.min(1, todayStudy / 120) * 20)
  );

  const activeGoals = goals.filter((g) => g.progress < 100);

  const statCards = [
    {
      label: "Tasks Done Today",
      value: `${doneTasks.length}/${doneTasks.length + todayTasks.length}`,
      color: "#6366f1",
      icon: "✓",
    },
    {
      label: "Habits Completed",
      value: `${doneHabits.length}/${todayHabits.length}`,
      color: "#22c55e",
      icon: "◈",
    },
    {
      label: "Study Minutes",
      value: todayStudy + "m",
      color: "#0ea5e9",
      icon: "◉",
    },
    {
      label: "Productivity Score",
      value: score + "%",
      color: score > 70 ? "#22c55e" : score > 40 ? "#f59e0b" : "#ef4444",
      icon: "◫",
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <p style={{ margin: "0 0 4px", color: "#666", fontSize: 13 }}>{todayLabel()}</p>
        <h1
          style={{
            margin: 0,
            fontSize: 28,
            fontWeight: 800,
            color: "#e8e8f0",
            letterSpacing: "-0.03em",
          }}
        >
          Good{" "}
          {new Date().getHours() < 12
            ? "Morning"
            : new Date().getHours() < 17
            ? "Afternoon"
            : "Evening"}{" "}
          👋
        </h1>
      </div>

      {/* Stat Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        {statCards.map((s) => (
          <Card key={s.label} style={{ padding: "18px 20px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 10,
              }}
            >
              <span
                style={{
                  fontSize: 16,
                  width: 32,
                  height: 32,
                  background: s.color + "22",
                  borderRadius: 8,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: s.color,
                }}
              >
                {s.icon}
              </span>
              <span style={{ fontSize: 12, color: "#666" }}>{s.label}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
          </Card>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 16,
        }}
      >
        {/* Today's tasks */}
        <Card>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <h3 style={{ margin: 0, color: "#e8e8f0", fontSize: 14, fontWeight: 700 }}>
              Today's Tasks
            </h3>
            <button
              onClick={() => setSection("tasks")}
              style={{
                background: "none",
                border: "none",
                color: "#6366f1",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              View all →
            </button>
          </div>
          {todayTasks.length === 0 && doneTasks.length === 0 ? (
            <p style={{ color: "#555", fontSize: 13, margin: 0 }}>No tasks for today</p>
          ) : (
            [...todayTasks.slice(0, 3), ...doneTasks.slice(0, 2)].map((t) => (
              <div
                key={t.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 0",
                  borderBottom: "1px solid #1e1e28",
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: t.done ? "#333" : PRIORITY_COLORS[t.priority] || "#6366f1",
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: 13,
                    color: t.done ? "#444" : "#ccc",
                    textDecoration: t.done ? "line-through" : "none",
                    flex: 1,
                  }}
                >
                  {t.title}
                </span>
                <Badge color={CATEGORY_COLORS[t.category] || "#666"}>{t.category}</Badge>
              </div>
            ))
          )}
        </Card>

        {/* Habits */}
        <Card>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <h3 style={{ margin: 0, color: "#e8e8f0", fontSize: 14, fontWeight: 700 }}>
              Daily Habits
            </h3>
            <button
              onClick={() => setSection("habits")}
              style={{
                background: "none",
                border: "none",
                color: "#22c55e",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              View all →
            </button>
          </div>
          {habits.length === 0 ? (
            <p style={{ color: "#555", fontSize: 13, margin: 0 }}>No habits added yet</p>
          ) : (
            habits.slice(0, 5).map((h) => {
              const done = (h.completions || {})[today()];
              return (
                <div
                  key={h.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "7px 0",
                    borderBottom: "1px solid #1e1e28",
                  }}
                >
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 5,
                      background: done ? "#22c55e" : "#1e1e28",
                      border: done ? "none" : "1.5px solid #333",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      color: "#fff",
                      flexShrink: 0,
                    }}
                  >
                    {done ? "✓" : ""}
                  </div>
                  <span style={{ fontSize: 13, color: done ? "#555" : "#ccc", flex: 1 }}>
                    {h.name}
                  </span>
                  <span style={{ fontSize: 12, color: "#555" }}>{h.streak || 0}🔥</span>
                </div>
              );
            })
          )}
        </Card>

        {/* Active Goals */}
        <Card>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <h3 style={{ margin: 0, color: "#e8e8f0", fontSize: 14, fontWeight: 700 }}>
              Active Goals
            </h3>
            <button
              onClick={() => setSection("goals")}
              style={{
                background: "none",
                border: "none",
                color: "#a855f7",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              View all →
            </button>
          </div>
          {activeGoals.length === 0 ? (
            <p style={{ color: "#555", fontSize: 13, margin: 0 }}>No active goals</p>
          ) : (
            activeGoals.slice(0, 3).map((g) => (
              <div key={g.id} style={{ marginBottom: 14 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 6,
                  }}
                >
                  <span style={{ fontSize: 13, color: "#ccc" }}>{g.title}</span>
                  <span style={{ fontSize: 12, color: "#666" }}>{g.progress}%</span>
                </div>
                <Progress value={g.progress} color="#a855f7" height={4} />
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  );
}

// ─── TASKS ────────────────────────────────────────────────────────────────────

function Tasks({ tasks, setTasks }) {
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState({
    title: "",
    category: "Personal",
    priority: "Medium",
    date: today(),
    notes: "",
  });

  const openAdd = () => {
    setEditTask(null);
    setForm({ title: "", category: "Personal", priority: "Medium", date: today(), notes: "" });
    setShowModal(true);
  };

  const openEdit = (t) => {
    setEditTask(t);
    setForm({ title: t.title, category: t.category, priority: t.priority, date: t.date, notes: t.notes || "" });
    setShowModal(true);
  };

  const save = () => {
    if (!form.title.trim()) return;
    if (editTask) {
      setTasks((p) => p.map((t) => (t.id === editTask.id ? { ...t, ...form } : t)));
    } else {
      setTasks((p) => [...p, { ...form, id: Date.now(), done: false, createdAt: Date.now() }]);
    }
    setShowModal(false);
  };

  const toggle = (id) =>
    setTasks((p) => p.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const del = (id) => setTasks((p) => p.filter((t) => t.id !== id));

  const filters = ["All", "Today", "Study", "Work", "Personal", "Done"];
  const filtered = tasks.filter((t) => {
    if (filter === "All") return !t.done;
    if (filter === "Today") return t.date === today() && !t.done;
    if (filter === "Done") return t.done;
    return t.category === filter && !t.done;
  });

  const grouped = useMemo(() => {
    const g = {};
    filtered.forEach((t) => {
      const k = t.date || "No date";
      if (!g[k]) g[k] = [];
      g[k].push(t);
    });
    return Object.entries(g).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  return (
    <div>
      <SectionHeader
        title="Task Manager"
        action={
          <Btn onClick={openAdd} variant="primary">
            + Add Task
          </Btn>
        }
      />

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              background: filter === f ? "#6366f1" : "#1e1e28",
              border: filter === f ? "none" : "1px solid #2a2a35",
              borderRadius: 8,
              color: filter === f ? "#fff" : "#888",
              padding: "6px 14px",
              fontSize: 12,
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card style={{ textAlign: "center", padding: 40 }}>
          <p style={{ color: "#555", margin: 0 }}>No tasks here. Add one!</p>
        </Card>
      ) : (
        grouped.map(([date, items]) => (
          <div key={date} style={{ marginBottom: 24 }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "#555",
                letterSpacing: "0.08em",
                margin: "0 0 10px",
                textTransform: "uppercase",
              }}
            >
              {date === today() ? "TODAY" : date}
            </p>
            <Card style={{ padding: 0, overflow: "hidden" }}>
              {items.map((t, i) => (
                <div
                  key={t.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "14px 20px",
                    borderBottom: i < items.length - 1 ? "1px solid #1c1c25" : "none",
                    transition: "background 0.15s",
                  }}
                >
                  <div
                    onClick={() => toggle(t.id)}
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 6,
                      border: `2px solid ${t.done ? "#22c55e" : "#333"}`,
                      background: t.done ? "#22c55e" : "transparent",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      color: "#fff",
                      flexShrink: 0,
                      transition: "all 0.15s",
                    }}
                  >
                    {t.done ? "✓" : ""}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <p
                      style={{
                        margin: "0 0 4px",
                        fontSize: 14,
                        color: t.done ? "#444" : "#ddd",
                        textDecoration: t.done ? "line-through" : "none",
                        fontWeight: 500,
                      }}
                    >
                      {t.title}
                    </p>
                    {t.notes && (
                      <p
                        style={{
                          margin: 0,
                          fontSize: 12,
                          color: "#555",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t.notes}
                      </p>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                    <Badge color={CATEGORY_COLORS[t.category] || "#666"}>{t.category}</Badge>
                    <Badge color={PRIORITY_COLORS[t.priority] || "#666"}>{t.priority}</Badge>
                    <button
                      onClick={() => openEdit(t)}
                      style={{ background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 14 }}
                    >
                      ✎
                    </button>
                    <button
                      onClick={() => del(t.id)}
                      style={{ background: "none", border: "none", color: "#ef444466", cursor: "pointer", fontSize: 16 }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </Card>
          </div>
        ))
      )}

      {showModal && (
        <Modal title={editTask ? "Edit Task" : "New Task"} onClose={() => setShowModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Input
              placeholder="Task title"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              autoFocus
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              >
                {["Study", "Work", "Personal"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
              <Select
                value={form.priority}
                onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
              >
                {["High", "Medium", "Low"].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </Select>
            </div>
            <Input
              type="date"
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
            />
            <Textarea
              placeholder="Notes (optional)"
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
            />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
              <Btn onClick={() => setShowModal(false)} variant="outline">
                Cancel
              </Btn>
              <Btn onClick={save} variant="primary">
                {editTask ? "Update" : "Add Task"}
              </Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── SCHEDULER ───────────────────────────────────────────────────────────────

function Scheduler({ schedule, setSchedule }) {
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(today());
  const [form, setForm] = useState({ title: "", start: "08:00", end: "09:00", color: "#6366f1", notes: "" });
  const [editId, setEditId] = useState(null);

  const COLORS = ["#6366f1", "#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#a855f7", "#ec4899"];
  const hours = Array.from({ length: 18 }, (_, i) => i + 6); // 6am to 11pm

  const dayEvents = (schedule[selectedDate] || []).sort((a, b) =>
    a.start.localeCompare(b.start)
  );

  const timeToY = (t) => {
    const [h, m] = t.split(":").map(Number);
    return ((h - 6) * 60 + m) / (18 * 60);
  };

  const save = () => {
    if (!form.title.trim()) return;
    setSchedule((p) => {
      const day = p[selectedDate] || [];
      if (editId) {
        return {
          ...p,
          [selectedDate]: day.map((e) => (e.id === editId ? { ...form, id: editId } : e)),
        };
      }
      return { ...p, [selectedDate]: [...day, { ...form, id: Date.now() }] };
    });
    setShowModal(false);
    setEditId(null);
  };

  const del = (id) => {
    setSchedule((p) => ({
      ...p,
      [selectedDate]: (p[selectedDate] || []).filter((e) => e.id !== id),
    }));
  };

  const openEdit = (e) => {
    setForm({ title: e.title, start: e.start, end: e.end, color: e.color, notes: e.notes || "" });
    setEditId(e.id);
    setShowModal(true);
  };

  return (
    <div>
      <SectionHeader
        title="Daily Scheduler"
        action={
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{ width: "auto" }}
            />
            <Btn onClick={() => { setEditId(null); setForm({ title: "", start: "08:00", end: "09:00", color: "#6366f1", notes: "" }); setShowModal(true); }} variant="primary">
              + Block
            </Btn>
          </div>
        }
      />

      <div style={{ display: "flex", gap: 16 }}>
        {/* Timeline */}
        <div
          style={{
            flex: 1,
            background: "#141419",
            border: "1px solid #2a2a35",
            borderRadius: 16,
            overflow: "hidden",
            position: "relative",
          }}
        >
          {/* Hour lines */}
          {hours.map((h) => (
            <div
              key={h}
              style={{
                display: "flex",
                alignItems: "flex-start",
                minHeight: 56,
                borderBottom: "1px solid #1c1c25",
              }}
            >
              <div
                style={{
                  width: 56,
                  padding: "6px 8px",
                  fontSize: 11,
                  color: "#444",
                  flexShrink: 0,
                  textAlign: "right",
                }}
              >
                {h % 12 === 0 ? 12 : h % 12}
                {h < 12 ? "am" : "pm"}
              </div>
              <div style={{ flex: 1, padding: 4, position: "relative" }}>
                {dayEvents
                  .filter((e) => {
                    const startH = parseInt(e.start.split(":")[0]);
                    return startH === h;
                  })
                  .map((e) => {
                    const [sh, sm] = e.start.split(":").map(Number);
                    const [eh, em] = e.end.split(":").map(Number);
                    const dur = Math.max(30, (eh * 60 + em) - (sh * 60 + sm));
                    const rows = Math.ceil(dur / 60);
                    return (
                      <div
                        key={e.id}
                        style={{
                          background: e.color + "22",
                          border: `1px solid ${e.color}55`,
                          borderLeft: `3px solid ${e.color}`,
                          borderRadius: 8,
                          padding: "5px 10px",
                          marginBottom: 4,
                          cursor: "pointer",
                          minHeight: Math.min(rows * 52, 100),
                        }}
                        onClick={() => openEdit(e)}
                      >
                        <div style={{ fontSize: 12, fontWeight: 700, color: e.color }}>
                          {e.title}
                        </div>
                        <div style={{ fontSize: 11, color: "#666" }}>
                          {e.start} – {e.end}
                        </div>
                        {e.notes && (
                          <div style={{ fontSize: 11, color: "#555", marginTop: 2 }}>
                            {e.notes}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>

        {/* Event list sidebar */}
        <div style={{ width: 220 }}>
          <p
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#555",
              letterSpacing: "0.08em",
              margin: "0 0 12px",
              textTransform: "uppercase",
            }}
          >
            {dayEvents.length} events
          </p>
          {dayEvents.map((e) => (
            <Card
              key={e.id}
              style={{ padding: "12px 14px", marginBottom: 8, borderLeft: `3px solid ${e.color}` }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: "#ddd", marginBottom: 3 }}>
                {e.title}
              </div>
              <div style={{ fontSize: 11, color: "#666" }}>
                {e.start} – {e.end}
              </div>
              <button
                onClick={() => del(e.id)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#444",
                  cursor: "pointer",
                  fontSize: 14,
                  float: "right",
                  marginTop: -24,
                }}
              >
                ×
              </button>
            </Card>
          ))}
        </div>
      </div>

      {showModal && (
        <Modal title={editId ? "Edit Block" : "New Time Block"} onClose={() => setShowModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Input
              placeholder="Block title"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              autoFocus
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 5 }}>
                  Start
                </label>
                <Input
                  type="time"
                  value={form.start}
                  onChange={(e) => setForm((p) => ({ ...p, start: e.target.value }))}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 5 }}>
                  End
                </label>
                <Input
                  type="time"
                  value={form.end}
                  onChange={(e) => setForm((p) => ({ ...p, end: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 8 }}>
                Color
              </label>
              <div style={{ display: "flex", gap: 8 }}>
                {COLORS.map((c) => (
                  <div
                    key={c}
                    onClick={() => setForm((p) => ({ ...p, color: c }))}
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 8,
                      background: c,
                      cursor: "pointer",
                      border: form.color === c ? "2px solid #fff" : "2px solid transparent",
                    }}
                  />
                ))}
              </div>
            </div>
            <Textarea
              placeholder="Notes (optional)"
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              style={{ minHeight: 60 }}
            />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn onClick={() => setShowModal(false)} variant="outline">Cancel</Btn>
              <Btn onClick={save} variant="primary" color={form.color}>Save Block</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── HABITS ───────────────────────────────────────────────────────────────────

function Habits({ habits, setHabits }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", color: "#22c55e", icon: "✦" });
  const [editId, setEditId] = useState(null);

  const ICONS = ["✦", "◈", "◉", "✿", "★", "♦", "◆", "▲", "●"];
  const COLORS = ["#22c55e", "#6366f1", "#0ea5e9", "#f59e0b", "#ef4444", "#a855f7", "#ec4899"];

  const getLast7 = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().split("T")[0]);
    }
    return days;
  };

  const checkIn = (hid) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== hid) return h;
        const completions = { ...(h.completions || {}) };
        const td = today();
        if (completions[td]) {
          delete completions[td];
        } else {
          completions[td] = true;
        }
        // Recalculate streak
        let streak = 0;
        const d = new Date();
        while (true) {
          const k = d.toISOString().split("T")[0];
          if (completions[k]) {
            streak++;
            d.setDate(d.getDate() - 1);
          } else break;
        }
        return { ...h, completions, streak };
      })
    );
  };

  const save = () => {
    if (!form.name.trim()) return;
    if (editId) {
      setHabits((p) => p.map((h) => (h.id === editId ? { ...h, ...form } : h)));
    } else {
      setHabits((p) => [...p, { ...form, id: Date.now(), completions: {}, streak: 0 }]);
    }
    setShowModal(false);
    setEditId(null);
  };

  const del = (id) => setHabits((p) => p.filter((h) => h.id !== id));

  const last7 = getLast7();

  return (
    <div>
      <SectionHeader
        title="Habit Tracker"
        action={
          <Btn
            onClick={() => {
              setEditId(null);
              setForm({ name: "", color: "#22c55e", icon: "✦" });
              setShowModal(true);
            }}
            variant="primary"
            color="#22c55e"
          >
            + New Habit
          </Btn>
        }
      />

      {habits.length === 0 ? (
        <Card style={{ textAlign: "center", padding: 40 }}>
          <p style={{ color: "#555", margin: 0 }}>No habits yet. Create your first one!</p>
        </Card>
      ) : (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          {/* Header row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr repeat(7, 36px) 80px 60px",
              gap: 4,
              padding: "10px 20px",
              borderBottom: "1px solid #1c1c25",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 11, color: "#444", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}>
              Habit
            </span>
            {last7.map((d) => (
              <div
                key={d}
                style={{ textAlign: "center", fontSize: 10, color: "#444" }}
              >
                <div style={{ fontWeight: 700 }}>
                  {["S", "M", "T", "W", "T", "F", "S"][new Date(d + "T00:00:00").getDay()]}
                </div>
                <div>{new Date(d + "T00:00:00").getDate()}</div>
              </div>
            ))}
            <span style={{ fontSize: 11, color: "#444", textAlign: "center" }}>Streak</span>
            <span></span>
          </div>

          {habits.map((h) => (
            <div
              key={h.id}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr repeat(7, 36px) 80px 60px",
                gap: 4,
                padding: "12px 20px",
                borderBottom: "1px solid #1c1c25",
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    fontSize: 16,
                    color: h.color,
                    width: 28,
                    height: 28,
                    background: h.color + "22",
                    borderRadius: 7,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {h.icon}
                </span>
                <span style={{ fontSize: 14, color: "#ccc", fontWeight: 500 }}>{h.name}</span>
              </div>

              {last7.map((d) => {
                const done = (h.completions || {})[d];
                const isToday = d === today();
                return (
                  <div
                    key={d}
                    onClick={() => isToday && checkIn(h.id)}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 7,
                      background: done ? h.color : "#1a1a24",
                      border: isToday ? `1.5px solid ${h.color}55` : "1.5px solid #222",
                      cursor: isToday ? "pointer" : "default",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      color: "#fff",
                      margin: "0 auto",
                      transition: "all 0.15s",
                    }}
                  >
                    {done ? "✓" : ""}
                  </div>
                );
              })}

              <div style={{ textAlign: "center" }}>
                <span style={{ fontSize: 16 }}>
                  {h.streak > 0 ? `${h.streak}🔥` : "0"}
                </span>
              </div>

              <div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
                <button
                  onClick={() => {
                    setEditId(h.id);
                    setForm({ name: h.name, color: h.color, icon: h.icon });
                    setShowModal(true);
                  }}
                  style={{ background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 14 }}
                >
                  ✎
                </button>
                <button
                  onClick={() => del(h.id)}
                  style={{ background: "none", border: "none", color: "#ef444466", cursor: "pointer", fontSize: 16 }}
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </Card>
      )}

      {showModal && (
        <Modal title={editId ? "Edit Habit" : "New Habit"} onClose={() => setShowModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Input
              placeholder="Habit name (e.g., Read Quran, Exercise)"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              autoFocus
            />
            <div>
              <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 8 }}>Icon</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {ICONS.map((ic) => (
                  <div
                    key={ic}
                    onClick={() => setForm((p) => ({ ...p, icon: ic }))}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 9,
                      background: form.icon === ic ? form.color + "33" : "#1a1a24",
                      border: form.icon === ic ? `1.5px solid ${form.color}` : "1.5px solid #2a2a35",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 16,
                      color: "#ccc",
                    }}
                  >
                    {ic}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 8 }}>Color</label>
              <div style={{ display: "flex", gap: 8 }}>
                {COLORS.map((c) => (
                  <div
                    key={c}
                    onClick={() => setForm((p) => ({ ...p, color: c }))}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: c,
                      cursor: "pointer",
                      border: form.color === c ? "2.5px solid #fff" : "2.5px solid transparent",
                    }}
                  />
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
              <Btn onClick={() => setShowModal(false)} variant="outline">Cancel</Btn>
              <Btn onClick={save} variant="primary" color={form.color}>Save</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── STUDY TRACKER ────────────────────────────────────────────────────────────

function Study({ studyLogs, setStudyLogs, subjects, setSubjects }) {
  const [showLogModal, setShowLogModal] = useState(false);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [logForm, setLogForm] = useState({ subjectId: "", minutes: 30, chapters: 0, notes: "", date: today() });
  const [subjectForm, setSubjectForm] = useState({ name: "", color: "#0ea5e9", totalChapters: 10 });
  const [editSubject, setEditSubject] = useState(null);

  const totalToday = studyLogs
    .filter((l) => l.date === today())
    .reduce((a, l) => a + l.minutes, 0);

  const totalWeek = studyLogs
    .filter((l) => {
      const d = new Date(l.date);
      const now = new Date();
      const diff = (now - d) / (1000 * 60 * 60 * 24);
      return diff < 7;
    })
    .reduce((a, l) => a + l.minutes, 0);

  const saveLog = () => {
    if (!logForm.subjectId) return;
    setStudyLogs((p) => [...p, { ...logForm, id: Date.now(), minutes: Number(logForm.minutes), chapters: Number(logForm.chapters) }]);
    setShowLogModal(false);
  };

  const saveSubject = () => {
    if (!subjectForm.name.trim()) return;
    if (editSubject) {
      setSubjects((p) =>
        p.map((s) =>
          s.id === editSubject.id
            ? { ...s, name: subjectForm.name, color: subjectForm.color, totalChapters: Number(subjectForm.totalChapters) }
            : s
        )
      );
    } else {
      setSubjects((p) => [...p, { ...subjectForm, id: Date.now(), totalChapters: Number(subjectForm.totalChapters) }]);
    }
    setShowSubjectModal(false);
    setEditSubject(null);
  };

  const getSubjectStats = (sid) => {
    const logs = studyLogs.filter((l) => l.subjectId === sid);
    const mins = logs.reduce((a, l) => a + l.minutes, 0);
    const chapters = logs.reduce((a, l) => a + (l.chapters || 0), 0);
    return { mins, chapters };
  };

  const getLast7Days = () => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = d.toISOString().split("T")[0];
      const mins = studyLogs.filter((l) => l.date === key).reduce((a, l) => a + l.minutes, 0);
      return { key, label: ["S","M","T","W","T","F","S"][d.getDay()], mins };
    });
  };

  const last7 = getLast7Days();
  const maxMins = Math.max(1, ...last7.map((d) => d.mins));

  return (
    <div>
      <SectionHeader
        title="Study Tracker"
        action={
          <div style={{ display: "flex", gap: 10 }}>
            <Btn
              onClick={() => {
                setEditSubject(null);
                setSubjectForm({ name: "", color: "#0ea5e9", totalChapters: 10 });
                setShowSubjectModal(true);
              }}
              variant="outline"
            >
              + Subject
            </Btn>
            <Btn
              onClick={() => {
                setLogForm({ subjectId: subjects[0]?.id || "", minutes: 30, chapters: 0, notes: "", date: today() });
                setShowLogModal(true);
              }}
              variant="primary"
              color="#0ea5e9"
            >
              + Log Session
            </Btn>
          </div>
        }
      />

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        {[
          { label: "Today", value: `${totalToday}m`, sub: `${(totalToday / 60).toFixed(1)}h` },
          { label: "This Week", value: `${totalWeek}m`, sub: `${(totalWeek / 60).toFixed(1)}h` },
          { label: "Subjects", value: subjects.length, sub: "active" },
        ].map((s) => (
          <Card key={s.label} style={{ padding: "16px 20px" }}>
            <p style={{ margin: "0 0 6px", fontSize: 12, color: "#555" }}>{s.label}</p>
            <p style={{ margin: "0 0 2px", fontSize: 26, fontWeight: 800, color: "#0ea5e9" }}>
              {s.value}
            </p>
            <p style={{ margin: 0, fontSize: 12, color: "#444" }}>{s.sub}</p>
          </Card>
        ))}
      </div>

      {/* Chart */}
      <Card style={{ marginBottom: 24 }}>
        <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: "#aaa" }}>
          Last 7 Days
        </p>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 100 }}>
          {last7.map((d) => (
            <div
              key={d.key}
              style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}
            >
              <span style={{ fontSize: 10, color: "#555" }}>{d.mins > 0 ? d.mins + "m" : ""}</span>
              <div
                style={{
                  width: "100%",
                  height: `${(d.mins / maxMins) * 72}px`,
                  background: d.key === today() ? "#0ea5e9" : "#0ea5e922",
                  borderRadius: "4px 4px 0 0",
                  border: d.key === today() ? "none" : "1px solid #0ea5e933",
                  minHeight: d.mins > 0 ? 4 : 0,
                  transition: "height 0.3s",
                }}
              />
              <span style={{ fontSize: 10, color: d.key === today() ? "#0ea5e9" : "#444" }}>
                {d.label}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Subjects */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
        {subjects.map((s) => {
          const stats = getSubjectStats(s.id);
          const pct = Math.min(100, Math.round((stats.chapters / Math.max(1, s.totalChapters)) * 100));
          return (
            <Card key={s.id} style={{ borderLeft: `3px solid ${s.color}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#e8e8f0" }}>{s.name}</h3>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    onClick={() => {
                      setEditSubject(s);
                      setSubjectForm({ name: s.name, color: s.color, totalChapters: s.totalChapters });
                      setShowSubjectModal(true);
                    }}
                    style={{ background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 13 }}
                  >
                    ✎
                  </button>
                  <button
                    onClick={() => setSubjects((p) => p.filter((x) => x.id !== s.id))}
                    style={{ background: "none", border: "none", color: "#ef444466", cursor: "pointer", fontSize: 16 }}
                  >
                    ×
                  </button>
                </div>
              </div>
              <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
                <div>
                  <p style={{ margin: "0 0 2px", fontSize: 18, fontWeight: 800, color: s.color }}>{stats.mins}m</p>
                  <p style={{ margin: 0, fontSize: 11, color: "#555" }}>Total time</p>
                </div>
                <div>
                  <p style={{ margin: "0 0 2px", fontSize: 18, fontWeight: 800, color: "#ddd" }}>
                    {stats.chapters}/{s.totalChapters}
                  </p>
                  <p style={{ margin: 0, fontSize: 11, color: "#555" }}>Chapters</p>
                </div>
              </div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 11, color: "#555" }}>Progress</span>
                  <span style={{ fontSize: 11, color: s.color }}>{pct}%</span>
                </div>
                <Progress value={pct} color={s.color} />
              </div>
            </Card>
          );
        })}
      </div>

      {subjects.length === 0 && (
        <Card style={{ textAlign: "center", padding: 40 }}>
          <p style={{ color: "#555", margin: 0 }}>Add subjects to start tracking your study sessions</p>
        </Card>
      )}

      {/* Recent logs */}
      {studyLogs.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3 style={{ color: "#aaa", fontSize: 13, fontWeight: 700, margin: "0 0 12px" }}>
            RECENT SESSIONS
          </h3>
          <Card style={{ padding: 0, overflow: "hidden" }}>
            {studyLogs
              .slice()
              .sort((a, b) => b.id - a.id)
              .slice(0, 8)
              .map((l) => {
                const sub = subjects.find((s) => s.id === l.subjectId);
                return (
                  <div
                    key={l.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "11px 20px",
                      borderBottom: "1px solid #1c1c25",
                    }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: sub?.color || "#666",
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ flex: 1, fontSize: 13, color: "#ccc" }}>
                      {sub?.name || "Unknown"}
                    </span>
                    <span style={{ fontSize: 12, color: "#666" }}>{l.date}</span>
                    <Badge color={sub?.color || "#666"}>{l.minutes}m</Badge>
                    {l.chapters > 0 && <Badge color="#888">{l.chapters} ch</Badge>}
                    <button
                      onClick={() => setStudyLogs((p) => p.filter((x) => x.id !== l.id))}
                      style={{ background: "none", border: "none", color: "#333", cursor: "pointer", fontSize: 14 }}
                    >
                      ×
                    </button>
                  </div>
                );
              })}
          </Card>
        </div>
      )}

      {showLogModal && (
        <Modal title="Log Study Session" onClose={() => setShowLogModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Select
              value={logForm.subjectId}
              onChange={(e) => setLogForm((p) => ({ ...p, subjectId: e.target.value }))}
            >
              <option value="">Select subject...</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 5 }}>Minutes</label>
                <Input
                  type="number"
                  min="1"
                  value={logForm.minutes}
                  onChange={(e) => setLogForm((p) => ({ ...p, minutes: e.target.value }))}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 5 }}>Chapters</label>
                <Input
                  type="number"
                  min="0"
                  value={logForm.chapters}
                  onChange={(e) => setLogForm((p) => ({ ...p, chapters: e.target.value }))}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 5 }}>Date</label>
                <Input
                  type="date"
                  value={logForm.date}
                  onChange={(e) => setLogForm((p) => ({ ...p, date: e.target.value }))}
                />
              </div>
            </div>
            <Textarea
              placeholder="Notes..."
              value={logForm.notes}
              onChange={(e) => setLogForm((p) => ({ ...p, notes: e.target.value }))}
              style={{ minHeight: 60 }}
            />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn onClick={() => setShowLogModal(false)} variant="outline">Cancel</Btn>
              <Btn onClick={saveLog} variant="primary" color="#0ea5e9">Log Session</Btn>
            </div>
          </div>
        </Modal>
      )}

      {showSubjectModal && (
        <Modal
          title={editSubject ? "Edit Subject" : "New Subject"}
          onClose={() => setShowSubjectModal(false)}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Input
              placeholder="Subject name (e.g., Math, Physics)"
              value={subjectForm.name}
              onChange={(e) => setSubjectForm((p) => ({ ...p, name: e.target.value }))}
              autoFocus
            />
            <Input
              type="number"
              placeholder="Total chapters"
              value={subjectForm.totalChapters}
              onChange={(e) => setSubjectForm((p) => ({ ...p, totalChapters: e.target.value }))}
            />
            <div>
              <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 8 }}>Color</label>
              <div style={{ display: "flex", gap: 8 }}>
                {["#0ea5e9","#6366f1","#22c55e","#f59e0b","#ef4444","#a855f7"].map((c) => (
                  <div
                    key={c}
                    onClick={() => setSubjectForm((p) => ({ ...p, color: c }))}
                    style={{
                      width: 28, height: 28, borderRadius: 8, background: c, cursor: "pointer",
                      border: subjectForm.color === c ? "2.5px solid #fff" : "2.5px solid transparent",
                    }}
                  />
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn onClick={() => setShowSubjectModal(false)} variant="outline">Cancel</Btn>
              <Btn onClick={saveSubject} variant="primary" color={subjectForm.color}>Save</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── GOALS ────────────────────────────────────────────────────────────────────

function Goals({ goals, setGoals }) {
  const [showModal, setShowModal] = useState(false);
  const [editGoal, setEditGoal] = useState(null);
  const [form, setForm] = useState({ title: "", type: "Short-term", deadline: "", progress: 0, notes: "", color: "#a855f7" });
  const [tab, setTab] = useState("active");

  const save = () => {
    if (!form.title.trim()) return;
    if (editGoal) {
      setGoals((p) => p.map((g) => (g.id === editGoal.id ? { ...g, ...form, progress: Number(form.progress) } : g)));
    } else {
      setGoals((p) => [...p, { ...form, id: Date.now(), progress: Number(form.progress), createdAt: Date.now() }]);
    }
    setShowModal(false);
    setEditGoal(null);
  };

  const del = (id) => setGoals((p) => p.filter((g) => g.id !== id));

  const updateProgress = (id, val) => {
    setGoals((p) => p.map((g) => (g.id === id ? { ...g, progress: Number(val) } : g)));
  };

  const filtered = goals.filter((g) => {
    if (tab === "active") return g.progress < 100;
    if (tab === "done") return g.progress >= 100;
    if (tab === "short") return g.type === "Short-term" && g.progress < 100;
    if (tab === "long") return g.type === "Long-term" && g.progress < 100;
    return true;
  });

  return (
    <div>
      <SectionHeader
        title="Goals"
        action={
          <Btn
            onClick={() => {
              setEditGoal(null);
              setForm({ title: "", type: "Short-term", deadline: "", progress: 0, notes: "", color: "#a855f7" });
              setShowModal(true);
            }}
            variant="primary"
            color="#a855f7"
          >
            + New Goal
          </Btn>
        }
      />

      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {["active", "short", "long", "done"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              background: tab === t ? "#a855f7" : "#1e1e28",
              border: tab === t ? "none" : "1px solid #2a2a35",
              borderRadius: 8,
              color: tab === t ? "#fff" : "#888",
              padding: "6px 14px",
              fontSize: 12,
              cursor: "pointer",
              fontWeight: 600,
              textTransform: "capitalize",
            }}
          >
            {t === "short" ? "Short-term" : t === "long" ? "Long-term" : t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card style={{ textAlign: "center", padding: 40 }}>
          <p style={{ color: "#555", margin: 0 }}>No goals here yet</p>
        </Card>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
          {filtered.map((g) => (
            <Card
              key={g.id}
              style={{
                borderTop: `3px solid ${g.color || "#a855f7"}`,
                opacity: g.progress >= 100 ? 0.7 : 1,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 700, color: "#e8e8f0" }}>
                    {g.title}
                    {g.progress >= 100 && " ✓"}
                  </h3>
                  <div style={{ display: "flex", gap: 6 }}>
                    <Badge color={g.type === "Short-term" ? "#f59e0b" : "#6366f1"}>{g.type}</Badge>
                    {g.deadline && (
                      <span style={{ fontSize: 11, color: "#555" }}>Due: {g.deadline}</span>
                    )}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    onClick={() => {
                      setEditGoal(g);
                      setForm({ title: g.title, type: g.type, deadline: g.deadline || "", progress: g.progress, notes: g.notes || "", color: g.color || "#a855f7" });
                      setShowModal(true);
                    }}
                    style={{ background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 13 }}
                  >
                    ✎
                  </button>
                  <button
                    onClick={() => del(g.id)}
                    style={{ background: "none", border: "none", color: "#ef444466", cursor: "pointer", fontSize: 16 }}
                  >
                    ×
                  </button>
                </div>
              </div>

              {g.notes && (
                <p style={{ fontSize: 12, color: "#555", margin: "0 0 12px" }}>{g.notes}</p>
              )}

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: "#666" }}>Progress</span>
                  <span style={{ fontSize: 12, color: g.color || "#a855f7", fontWeight: 700 }}>
                    {g.progress}%
                  </span>
                </div>
                <Progress value={g.progress} color={g.color || "#a855f7"} />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={g.progress}
                  onChange={(e) => updateProgress(g.id, e.target.value)}
                  style={{ width: "100%", marginTop: 8, accentColor: g.color || "#a855f7", cursor: "pointer" }}
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title={editGoal ? "Edit Goal" : "New Goal"} onClose={() => setShowModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Input
              placeholder="Goal title"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              autoFocus
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}>
                <option>Short-term</option>
                <option>Long-term</option>
              </Select>
              <Input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 5 }}>
                Initial Progress: {form.progress}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={form.progress}
                onChange={(e) => setForm((p) => ({ ...p, progress: e.target.value }))}
                style={{ width: "100%", accentColor: form.color }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 8 }}>Color</label>
              <div style={{ display: "flex", gap: 8 }}>
                {["#a855f7","#6366f1","#0ea5e9","#22c55e","#f59e0b","#ef4444"].map((c) => (
                  <div
                    key={c}
                    onClick={() => setForm((p) => ({ ...p, color: c }))}
                    style={{ width: 28, height: 28, borderRadius: 8, background: c, cursor: "pointer", border: form.color === c ? "2.5px solid #fff" : "2.5px solid transparent" }}
                  />
                ))}
              </div>
            </div>
            <Textarea
              placeholder="Notes (optional)"
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              style={{ minHeight: 60 }}
            />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn onClick={() => setShowModal(false)} variant="outline">Cancel</Btn>
              <Btn onClick={save} variant="primary" color={form.color}>Save Goal</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── NOTES ────────────────────────────────────────────────────────────────────

function Notes({ notes, setNotes }) {
  const [active, setActive] = useState(null);
  const [search, setSearch] = useState("");
  const [editNote, setEditNote] = useState({ title: "", body: "", color: "#1e1e28" });

  const COLORS = ["#1e1e28", "#1a1a2e", "#0f1e1a", "#1e1608", "#1e0f0f", "#1a0e1e"];

  const createNote = () => {
    const n = { id: Date.now(), title: "Untitled Note", body: "", color: "#1e1e28", updatedAt: Date.now() };
    setNotes((p) => [n, ...p]);
    setActive(n.id);
    setEditNote({ title: n.title, body: n.body, color: n.color });
  };

  const saveNote = () => {
    if (!active) return;
    setNotes((p) =>
      p.map((n) =>
        n.id === active ? { ...n, ...editNote, updatedAt: Date.now() } : n
      )
    );
  };

  const del = (id) => {
    setNotes((p) => p.filter((n) => n.id !== id));
    if (active === id) setActive(null);
  };

  const selectNote = (n) => {
    if (active) saveNote();
    setActive(n.id);
    setEditNote({ title: n.title, body: n.body, color: n.color });
  };

  const filtered = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.body.toLowerCase().includes(search.toLowerCase())
  );

  const activeNote = notes.find((n) => n.id === active);

  return (
    <div>
      <SectionHeader
        title="Notes"
        action={
          <Btn onClick={createNote} variant="primary" color="#f59e0b">
            + New Note
          </Btn>
        }
      />

      <div style={{ display: "flex", gap: 20, height: "calc(100vh - 220px)", minHeight: 400 }}>
        {/* Sidebar */}
        <div style={{ width: 260, display: "flex", flexDirection: "column", gap: 10, flexShrink: 0 }}>
          <Input
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div style={{ overflow: "auto", flex: 1 }}>
            {filtered.length === 0 ? (
              <p style={{ color: "#555", fontSize: 13, textAlign: "center", marginTop: 24 }}>
                No notes found
              </p>
            ) : (
              filtered.map((n) => (
                <div
                  key={n.id}
                  onClick={() => selectNote(n)}
                  style={{
                    padding: "12px 14px",
                    borderRadius: 10,
                    marginBottom: 6,
                    background: active === n.id ? "#f59e0b22" : n.color,
                    border: active === n.id ? "1px solid #f59e0b55" : "1px solid #2a2a35",
                    cursor: "pointer",
                    transition: "all 0.15s",
                    position: "relative",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 4px",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#ddd",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      paddingRight: 20,
                    }}
                  >
                    {n.title || "Untitled"}
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 11,
                      color: "#555",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {n.body.slice(0, 50) || "Empty note"}
                  </p>
                  <button
                    onClick={(e) => { e.stopPropagation(); del(n.id); }}
                    style={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      background: "none",
                      border: "none",
                      color: "#444",
                      cursor: "pointer",
                      fontSize: 16,
                    }}
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Editor */}
        {active ? (
          <div
            style={{
              flex: 1,
              background: editNote.color,
              border: "1px solid #2a2a35",
              borderRadius: 16,
              padding: 24,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {COLORS.map((c) => (
                <div
                  key={c}
                  onClick={() => setEditNote((p) => ({ ...p, color: c }))}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 5,
                    background: c,
                    cursor: "pointer",
                    border: editNote.color === c ? "2px solid #888" : "1px solid #333",
                  }}
                />
              ))}
              <Btn onClick={saveNote} variant="primary" color="#f59e0b" style={{ marginLeft: "auto", padding: "6px 14px" }}>
                Save
              </Btn>
            </div>
            <input
              value={editNote.title}
              onChange={(e) => setEditNote((p) => ({ ...p, title: e.target.value }))}
              placeholder="Note title..."
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                fontSize: 22,
                fontWeight: 700,
                color: "#e8e8f0",
                fontFamily: "inherit",
                width: "100%",
              }}
            />
            <textarea
              value={editNote.body}
              onChange={(e) => setEditNote((p) => ({ ...p, body: e.target.value }))}
              placeholder="Start writing..."
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                flex: 1,
                fontSize: 14,
                color: "#aaa",
                fontFamily: "inherit",
                resize: "none",
                lineHeight: 1.8,
              }}
            />
          </div>
        ) : (
          <div
            style={{
              flex: 1,
              background: "#141419",
              border: "1px solid #2a2a35",
              borderRadius: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <p style={{ color: "#444", fontSize: 14 }}>Select a note or create a new one</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ANALYTICS ────────────────────────────────────────────────────────────────

function Analytics({ tasks, habits, studyLogs }) {
  const getLast7 = () => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = d.toISOString().split("T")[0];
      const doneTasks = tasks.filter((t) => t.date === key && t.done).length;
      const totalTasks = tasks.filter((t) => t.date === key).length;
      const doneHabits = habits.filter((h) => (h.completions || {})[key]).length;
      const studyMins = studyLogs.filter((l) => l.date === key).reduce((a, l) => a + l.minutes, 0);
      const score = Math.round(
        (doneTasks / Math.max(1, totalTasks)) * 40 +
          (doneHabits / Math.max(1, habits.length)) * 40 +
          Math.min(1, studyMins / 120) * 20
      );
      return {
        key,
        label: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()],
        doneTasks,
        totalTasks,
        doneHabits,
        studyMins,
        score,
      };
    });
  };

  const last7 = getLast7();
  const maxScore = Math.max(1, ...last7.map((d) => d.score));
  const maxStudy = Math.max(1, ...last7.map((d) => d.studyMins));

  const tasksByCategory = useMemo(() => {
    const cats = {};
    tasks.filter((t) => t.done).forEach((t) => {
      cats[t.category] = (cats[t.category] || 0) + 1;
    });
    return Object.entries(cats);
  }, [tasks]);

  const habitConsistency = habits.map((h) => {
    const days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split("T")[0];
    });
    const done = days.filter((d) => (h.completions || {})[d]).length;
    return { name: h.name, color: h.color, pct: Math.round((done / 30) * 100) };
  });

  return (
    <div>
      <SectionHeader title="Analytics" />

      {/* Productivity score chart */}
      <Card style={{ marginBottom: 20 }}>
        <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: "#aaa", letterSpacing: "0.06em", textTransform: "uppercase" }}>
          7-Day Productivity Score
        </p>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end", height: 120 }}>
          {last7.map((d) => (
            <div key={d.key} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 10, color: "#555" }}>{d.score > 0 ? d.score + "%" : ""}</span>
              <div
                style={{
                  width: "100%",
                  height: `${(d.score / Math.max(1, maxScore)) * 96}px`,
                  background: d.score > 70 ? "#22c55e" : d.score > 40 ? "#f59e0b" : "#ef4444",
                  borderRadius: "5px 5px 0 0",
                  minHeight: d.score > 0 ? 4 : 0,
                  transition: "height 0.3s",
                  opacity: d.key === today() ? 1 : 0.6,
                }}
              />
              <span style={{ fontSize: 10, color: d.key === today() ? "#ccc" : "#555" }}>{d.label}</span>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        {/* Study time */}
        <Card>
          <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: "#aaa", letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Study Time (7 days)
          </p>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 90 }}>
            {last7.map((d) => (
              <div key={d.key} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <span style={{ fontSize: 9, color: "#555" }}>{d.studyMins > 0 ? d.studyMins + "m" : ""}</span>
                <div
                  style={{
                    width: "100%",
                    height: `${(d.studyMins / maxStudy) * 70}px`,
                    background: "#0ea5e9",
                    borderRadius: "4px 4px 0 0",
                    minHeight: d.studyMins > 0 ? 3 : 0,
                    opacity: d.key === today() ? 1 : 0.5,
                  }}
                />
                <span style={{ fontSize: 9, color: "#444" }}>{d.label}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Habit consistency */}
        <Card>
          <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: "#aaa", letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Habit Consistency (30 days)
          </p>
          {habitConsistency.length === 0 ? (
            <p style={{ color: "#555", fontSize: 13 }}>No habits tracked yet</p>
          ) : (
            habitConsistency.slice(0, 5).map((h) => (
              <div key={h.name} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: "#ccc" }}>{h.name}</span>
                  <span style={{ fontSize: 12, color: h.color, fontWeight: 700 }}>{h.pct}%</span>
                </div>
                <Progress value={h.pct} color={h.color} height={5} />
              </div>
            ))
          )}
        </Card>

        {/* Tasks by category */}
        <Card>
          <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: "#aaa", letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Completed Tasks by Category
          </p>
          {tasksByCategory.length === 0 ? (
            <p style={{ color: "#555", fontSize: 13 }}>No completed tasks yet</p>
          ) : (
            tasksByCategory.map(([cat, count]) => {
              const total = tasks.filter((t) => t.done).length;
              const pct = Math.round((count / total) * 100);
              return (
                <div key={cat} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 12, color: "#ccc" }}>{cat}</span>
                    <span style={{ fontSize: 12, color: CATEGORY_COLORS[cat] || "#666" }}>
                      {count} ({pct}%)
                    </span>
                  </div>
                  <Progress value={pct} color={CATEGORY_COLORS[cat] || "#666"} height={5} />
                </div>
              );
            })
          )}
        </Card>

        {/* Task completion rate */}
        <Card>
          <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: "#aaa", letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Daily Task Completion
          </p>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 90 }}>
            {last7.map((d) => {
              const pct = d.totalTasks > 0 ? Math.round((d.doneTasks / d.totalTasks) * 100) : 0;
              return (
                <div key={d.key} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <span style={{ fontSize: 9, color: "#555" }}>{d.totalTasks > 0 ? pct + "%" : ""}</span>
                  <div
                    style={{
                      width: "100%",
                      height: `${(pct / 100) * 70}px`,
                      background: "#6366f1",
                      borderRadius: "4px 4px 0 0",
                      minHeight: d.totalTasks > 0 ? 3 : 0,
                      opacity: d.key === today() ? 1 : 0.5,
                    }}
                  />
                  <span style={{ fontSize: 9, color: "#444" }}>{d.label}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [authed, setAuthed] = useLS("auth", false);
  const [section, setSection] = useState("dashboard");
  const [tasks, setTasks] = useLS("tasks", []);
  const [habits, setHabits] = useLS("habits", []);
  const [schedule, setSchedule] = useLS("schedule", {});
  const [studyLogs, setStudyLogs] = useLS("studyLogs", []);
  const [subjects, setSubjects] = useLS("subjects", []);
  const [notes, setNotes] = useLS("notes", []);
  const [goals, setGoals] = useLS("goals", []);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (!authed) return <Login onLogin={() => setAuthed(true)} />;

  const currentSection = SECTIONS.find((s) => s.id === section);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0f",
        fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
        color: "#e8e8f0",
        display: "flex",
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: sidebarOpen ? 220 : 64,
          background: "#0e0e14",
          borderRight: "1px solid #1c1c25",
          display: "flex",
          flexDirection: "column",
          padding: "20px 12px",
          gap: 4,
          transition: "width 0.25s ease",
          flexShrink: 0,
          overflow: "hidden",
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 10px",
            marginBottom: 20,
            cursor: "pointer",
          }}
          onClick={() => setSidebarOpen((p) => !p)}
        >
          <div
            style={{
              width: 32,
              height: 32,
              background: "linear-gradient(135deg, #6366f1, #a855f7)",
              borderRadius: 9,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
              flexShrink: 0,
            }}
          >
            ⬡
          </div>
          {sidebarOpen && (
            <span
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: "#e8e8f0",
                letterSpacing: "0.05em",
                whiteSpace: "nowrap",
              }}
            >
              TASKORA
            </span>
          )}
        </div>

        {/* Nav items */}
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 10px",
              borderRadius: 10,
              background: section === s.id ? "#6366f122" : "transparent",
              border: section === s.id ? "1px solid #6366f133" : "1px solid transparent",
              color: section === s.id ? "#818cf8" : "#666",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: section === s.id ? 700 : 500,
              transition: "all 0.15s",
              textAlign: "left",
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            <span
              style={{
                fontSize: 16,
                flexShrink: 0,
                width: 20,
                textAlign: "center",
              }}
            >
              {s.icon}
            </span>
            {sidebarOpen && <span>{s.label}</span>}
          </button>
        ))}

        {/* Bottom */}
        <div style={{ marginTop: "auto" }}>
          <button
            onClick={() => setAuthed(false)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 10px",
              borderRadius: 10,
              background: "transparent",
              border: "1px solid transparent",
              color: "#444",
              cursor: "pointer",
              fontSize: 13,
              width: "100%",
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            <span style={{ fontSize: 16, flexShrink: 0, width: 20, textAlign: "center" }}>⏻</span>
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, overflow: "auto" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 28px" }}>
          {section === "dashboard" && (
            <Dashboard
              tasks={tasks}
              habits={habits}
              studyLogs={studyLogs}
              goals={goals}
              setSection={setSection}
            />
          )}
          {section === "tasks" && <Tasks tasks={tasks} setTasks={setTasks} />}
          {section === "scheduler" && <Scheduler schedule={schedule} setSchedule={setSchedule} />}
          {section === "habits" && <Habits habits={habits} setHabits={setHabits} />}
          {section === "study" && (
            <Study
              studyLogs={studyLogs}
              setStudyLogs={setStudyLogs}
              subjects={subjects}
              setSubjects={setSubjects}
            />
          )}
          {section === "goals" && <Goals goals={goals} setGoals={setGoals} />}
          {section === "notes" && <Notes notes={notes} setNotes={setNotes} />}
          {section === "analytics" && (
            <Analytics tasks={tasks} habits={habits} studyLogs={studyLogs} />
          )}
        </div>
      </div>
    </div>
  );
}