const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
const dataFile = path.join(__dirname, "todos.json");

app.use(express.json());

function loadTodos() {
    try {
        const contents = fs.readFileSync(dataFile, "utf8");
        const todos = JSON.parse(contents);

        if (!Array.isArray(todos)) {
            throw new Error("Todo data must be a JSON array.");
        }

        return todos;
    } catch (error) {
        if (error.code === "ENOENT") {
            return [];
        }

        throw error;
    }
}

let todos = loadTodos();
let nextId = todos.reduce((highestId, todo) => Math.max(highestId, todo.id), 0) + 1;

function saveTodos() {
    fs.writeFileSync(dataFile, JSON.stringify(todos, null, 2));
}

function isValidDueDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function findTodo(req, res) {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        res.status(400).json({ error: "Todo id must be a positive integer." });
        return null;
    }

    const todo = todos.find((item) => item.id === id);
    if (!todo) {
        res.status(404).json({ error: "Todo not found." });
        return null;
    }

    return todo;
}

function validateTodoFields(body, requireCompleted) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return "Request body must be a JSON object.";
    }
    if (typeof body.description !== "string" || body.description.trim() === "") {
        return "Description must be a non-empty string.";
    }
    if (!isValidDueDate(body.dueDate)) {
        return "Due date must be a valid date in YYYY-MM-DD format.";
    }
    if (requireCompleted && typeof body.completed !== "boolean") {
        return "Completed must be true or false.";
    }
    if (body.completed !== undefined && typeof body.completed !== "boolean") {
        return "Completed must be true or false.";
    }

    return null;
}

app.get("/", (req, res) => {
    res.json({
        message: "To-do API",
        endpoints: {
            todos: "/todos",
            todo: "/todos/:id"
        }
    });
});

app.get("/todos", (req, res) => {
    res.json(todos);
});

app.get("/todos/:id", (req, res) => {
    const todo = findTodo(req, res);
    if (todo) {
        res.json(todo);
    }
});

app.post("/todos", (req, res) => {
    const error = validateTodoFields(req.body, false);
    if (error) {
        return res.status(400).json({ error });
    }

    const todo = {
        id: nextId++,
        description: req.body.description.trim(),
        dueDate: req.body.dueDate,
        completed: req.body.completed === undefined ? false : req.body.completed
    };

    todos.push(todo);
    saveTodos();
    res.status(201).json(todo);
});

app.put("/todos/:id", (req, res) => {
    const todo = findTodo(req, res);
    if (!todo) {
        return;
    }

    const error = validateTodoFields(req.body, true);
    if (error) {
        return res.status(400).json({ error });
    }

    todo.description = req.body.description.trim();
    todo.dueDate = req.body.dueDate;
    todo.completed = req.body.completed;
    saveTodos();
    res.json(todo);
});

app.delete("/todos/:id", (req, res) => {
    const todo = findTodo(req, res);
    if (!todo) {
        return;
    }

    todos = todos.filter((item) => item.id !== todo.id);
    saveTodos();
    res.status(204).end();
});

app.listen(port, () => {
    console.log(`To-do API running at http://localhost:${port}`);
});
