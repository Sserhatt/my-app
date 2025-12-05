import { useState, useEffect } from "react";
import { databases } from "../App";
import { ID, Query, Permission, Role } from 'appwrite';
import TodoItem from './TodoItem';

const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

export default function TodoList({ userId }) {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_ID,
        [Query.equal('userId', userId)]
      );

      const todosTree = buildTodoTree(response.documents);
      setTodos(todosTree);
    } catch (error) {
      console.error('Error loading todos:', error);
      setError('Failed to load todos: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const buildTodoTree = (documents) => {
    const todoMap = {};
    const rootTodos = [];

    documents.forEach(doc => {
      todoMap[doc.$id] = { ...doc, subtasks: [] };
    });

    documents.forEach(doc => {
      if (doc.parentId && todoMap[doc.parentId]) {
        todoMap[doc.parentId].subtasks.push(todoMap[doc.$id]);
      } else {
        rootTodos.push(todoMap[doc.$id]);
      }
    });

    return rootTodos;
  };

  const handleAddTodo = async () => {
    if (!newTodo.trim()) {
      alert('Please enter a task title');
      return;
    }

    try {
      setError('');
      await databases.createDocument({
        databaseId: DATABASE_ID,
        collectionId: COLLECTION_ID,
        documentId: ID.unique(),
        data: {
          title: newTodo,
          completed: false,
          userId: userId,
          parentId: null,
          order: 0
        },
        permissions: [
          Permission.read(Role.user(userId)),
          Permission.write(Role.user(userId))
        ]
      });
      setNewTodo('');
      loadTodos();
    } catch (error) {
      console.error('Error adding todo:', error);
      setError('Failed to add todo: ' + error.message);
    }
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-600">Loading todos...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">
        My Recursive To-Do List 📝
      </h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <div className="mb-6 flex gap-2">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAddTodo()}
          placeholder="What do you need to do?"
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={handleAddTodo}
          className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition"
        >
          Add Task
        </button>
      </div>

      {todos.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
          <p className="text-xl mb-2">No tasks yet! 🎯</p>
          <p>Add your first task above to get started.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {todos.map(todo => (
            <TodoItem
              key={todo.$id}
              todo={todo}
              userId={userId}
              onUpdate={loadTodos}
              level={0}
            />
          ))}
        </div>
      )}

      <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-sm text-blue-800">
          <strong>Total Root Tasks:</strong> {todos.length}
        </p>
        <p className="text-xs text-blue-600 mt-1">
          💡 Click "+ Sub" to add nested subtasks (unlimited levels!)
        </p>
      </div>
    </div>
  );
}