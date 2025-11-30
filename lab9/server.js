// server.js
// LAB 9: To-Do API with Validation & Error Handling

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const Joi = require("joi");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Serve frontend files
app.use(express.static("public"));

// In-memory To-Do list
let todos = [
  { id: 1, task: "Finish Lab 9", completed: false },
  { id: 2, task: "Revise Express.js", completed: false },
];

// Joi validation schema
const todoSchema = Joi.object({
  task: Joi.string().min(3).required().messages({
    "string.empty": "Task cannot be empty",
    "string.min": "Task must be at least 3 characters long",
    "any.required": "Task is required",
  }),
  completed: Joi.boolean().optional(),
});

// ✅ GET all todos
app.get("/api/todos", (req, res) => {
  res.status(200).json(todos);
});

// ✅ GET single todo
app.get("/api/todos/:id", (req, res) => {
  const todo = todos.find((t) => t.id === parseInt(req.params.id));
  if (!todo) return res.status(404).json({ error: "To-Do not found" });
  res.status(200).json(todo);
});

// ✅ POST new todo (with validation)
app.post("/api/todos", (req, res) => {
  const { error } = todoSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const newTodo = {
    id: todos.length + 1,
    task: req.body.task,
    completed: req.body.completed || false,
  };
  todos.push(newTodo);
  res.status(201).json(newTodo);
});

// ✅ PUT update todo
app.put("/api/todos/:id", (req, res) => {
  const todo = todos.find((t) => t.id === parseInt(req.params.id));
  if (!todo) return res.status(404).json({ error: "To-Do not found" });

  const { error } = todoSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  todo.task = req.body.task;
  todo.completed = req.body.completed ?? todo.completed;

  res.status(200).json(todo);
});

// ✅ DELETE a todo
app.delete("/api/todos/:id", (req, res) => {
  const index = todos.findIndex((t) => t.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: "To-Do not found" });

  todos.splice(index, 1);
  res.status(200).json({ message: "Deleted successfully" });
});

// 🧱 Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err.stack);
  res.status(500).json({ error: "Internal Server Error" });
});

// 🚀 Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
