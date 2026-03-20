const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('static'));

let todos = [
  { id: '1', text: 'Learn JavaScript', completed: false },
  { id: '2', text: 'Build an app', completed: true }
];

// API routes
app.get('/api/todos', (req, res) => {
  res.json(todos);
});

app.post('/api/todos', (req, res) => {
  const { text, completed = false } = req.body;
  if (!text || text.trim().length === 0) {
    return res.status(400).json({ error: 'Text is required' });
  }

  const newTodo = {
    id: Date.now().toString(),
    text: text.trim(),
    completed
  };

  todos.push(newTodo);
  res.status(201).json(newTodo);
});

app.put('/api/todos/:id', (req, res) => {
  const { id } = req.params;
  const todo = todos.find(t => t.id === id);

  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  const { text, completed } = req.body;
  if (text !== undefined) todo.text = text.trim();
  if (completed !== undefined) todo.completed = completed;

  res.json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
  const { id } = req.params;
  const index = todos.findIndex(t => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  todos.splice(index, 1);
  res.status(204).end();
});

// Serve test page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'static/test.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log('Test the app at: http://localhost:' + PORT);
});
