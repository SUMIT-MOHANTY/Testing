// Bulletproof Todo App - Fetch and handle all operations
class TodoApp {
  constructor() {
    this.apiBase = '/api';
    this.init();
  }

  init() {
    this.bindEvents();
    this.fetchTodos();
  }

  // Generic error handler with friendly messages
  handleError(error, context) {
    console.error(`Error in ${context}:`, error);
    let message = `Failed to ${context}`;
    if (error.message.includes('NetworkError')) {
      message = 'Cannot connect to server. Please check your connection.';
    } else if (error.message.includes('404')) {
      message = 'Todo service not found.';
    } else {
      message = error.message || message;
    }
    this.showNotification(message, 'error');
  }

  // Display notifications to user
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 16px;
      border-radius: 4px;
      color: white;
      background: ${type === 'error' ? '#d32f2f' : '#388e3c'};
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      z-index: 1000;
      transition: opacity 0.3s;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  }

  // Fetch all todos on page load
  async fetchTodos() {
    try {
      const response = await fetch(`${this.apiBase}/todos`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const todos = await response.json();
      this.renderTodos(todos);
    } catch (error) {
      this.handleError(error, 'fetch todos');
      this.renderEmptyState();
    }
  }

  // Render todo list with error handling
  renderTodos(todos) {
    const container = document.getElementById('todo-list');
    if (!container) {
      console.error('Todo list container not found');
      return;
    }

    if (!todos || todos.length === 0) {
      this.renderEmptyState();
      return;
    }

    container.innerHTML = '';
    todos.forEach(todo => this.createTodoElement(todo, container));
  }

  renderEmptyState() {
    const container = document.getElementById('todo-list');
    if (container) {
      container.innerHTML = '<div class="empty-state">No todos yet. Add one above!</div>';
    }
  }

  createTodoElement(todo, container) {
    const todoDiv = document.createElement('div');
    todoDiv.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    todoDiv.dataset.id = todo.id;

    todoDiv.innerHTML = `
      <span class="todo-text">${this.escapeHtml(todo.text)}</span>
      <div class="todo-actions">
        <button class="complete-btn" onclick="todoApp.toggleComplete('${todo.id}')">
          ${todo.completed ? 'Undo' : 'Complete'}
        </button>
        <button class="edit-btn" onclick="todoApp.editTodo('${todo.id}', '${this.escapeHtml(todo.text)}')">
          Edit
        </button>
        <button class="delete-btn" onclick="todoApp.deleteTodo('${todo.id}')">
          Delete
        </button>
      </div>
    `;
    container.appendChild(todoDiv);
  }

  // Escape HTML to prevent XSS
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Bind all button events
  bindEvents() {
    const addForm = document.getElementById('add-todo-form');
    const addInput = document.getElementById('add-todo-input');

    if (addForm) {
      addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.addTodo(addInput.value.trim());
      });
    }
  }

  // Add new todo with validation
  async addTodo(text) {
    if (!text) return;

    try {
      const response = await fetch(`${this.apiBase}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, completed: false })
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const newTodo = await response.json();
      this.addTodoToDOM(newTodo);
      document.getElementById('add-todo-input').value = '';
      this.showNotification('Todo added successfully!');
    } catch (error) {
      this.handleError(error, 'add todo');
    }
  }

  addTodoToDOM(todo) {
    const container = document.getElementById('todo-list');
    const emptyState = container.querySelector('.empty-state');
    if (emptyState) emptyState.remove();
    this.createTodoElement(todo, container);
  }

  // Toggle complete status
  async toggleComplete(id) {
    try {
      const todoDiv = document.querySelector(`[data-id="${id}"]`);
      const isCompleted = todoDiv.classList.contains('completed');

      const response = await fetch(`${this.apiBase}/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !isCompleted })
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      todoDiv.classList.toggle('completed');
      const completeBtn = todoDiv.querySelector('.complete-btn');
      completeBtn.textContent = isCompleted ? 'Complete' : 'Undo';
    } catch (error) {
      this.handleError(error, 'update todo');
    }
  }

  // Edit todo with validation
  async editTodo(id, currentText) {
    const newText = prompt('Edit todo:', currentText);
    if (!newText || newText.trim() === currentText) return;

    try {
      const response = await fetch(`${this.apiBase}/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newText.trim() })
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      document.querySelector(`[data-id="${id}"] .todo-text`).textContent = newText.trim();
      this.showNotification('Todo updated successfully!');
    } catch (error) {
      this.handleError(error, 'edit todo');
    }
  }

  // Delete todo with confirmation
  async deleteTodo(id) {
    if (!confirm('Delete this todo?')) return;

    try {
      const response = await fetch(`${this.apiBase}/todos/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      document.querySelector(`[data-id="${id}"]`).remove();

      // Check if container is empty
      const container = document.getElementById('todo-list');
      if (container.children.length === 0) {
        this.renderEmptyState();
      }
      this.showNotification('Todo deleted successfully!');
    } catch (error) {
      this.handleError(error, 'delete todo');
    }
  }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
  });
} else {
  window.todoApp = new TodoApp();
}
