from flask import Flask, request, jsonify, abort
from flask_sqlalchemy import SQLAlchemy
import os

app = Flask(__name__)
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'todo.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

class Todo(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String, nullable=False)
    completed = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return {"id": self.id, "title": self.title, "completed": self.completed}

@app.before_first_request
def create_tables():
    db.create_all()

# Retrieve all todos.
@app.route('/todos', methods=['GET'])
def get_todos():
    """
    Returns all todos as list of dicts:
    [{ id, title, completed }, ...]
    """
    todos = Todo.query.all()
    return jsonify([todo.to_dict() for todo in todos]), 200

# Create a new todo.
@app.route('/todos', methods=['POST'])
def create_todo():
    """
    Creates a new todo. Expects JSON body: { title: str }
    On success returns the created todo with HTTP 201.
    Returns HTTP 400 if title missing or empty.
    """
    data = request.get_json(silent=True) or {}
    title = data.get('title')
    if not title or not isinstance(title, str) or title.strip() == '':
        abort(400, description="Title is required and must be non-empty.")
    new_todo = Todo(title=title, completed=False)
    db.session.add(new_todo)
    db.session.commit()
    return jsonify(new_todo.to_dict()), 201

# Toggle completion status of existing todo.
@app.route('/todos/<int:todo_id>', methods=['PUT'])
def update_todo(todo_id):
    """
    Toggles the completed boolean for todo with given id.
    Returns the updated todo.
    Returns HTTP 404 if not found.
    """
    todo = Todo.query.get(todo_id)
    if not todo:
        abort(404, description="Todo not found.")
    todo.completed = not todo.completed
    db.session.commit()
    return jsonify(todo.to_dict()), 200

# Delete a todo.
@app.route('/todos/<int:todo_id>', methods=['DELETE'])
def delete_todo(todo_id):
    """
    Deletes the todo identified by todo_id.
    Returns { success: true } on success.
    Returns HTTP 404 if not found.
    """
    todo = Todo.query.get(todo_id)
    if not todo:
        abort(404, description="Todo not found.")
    db.session.delete(todo)
    db.session.commit()
    return jsonify({"success": True}), 200

if __name__ == '__main__':
    app.run(debug=True)
