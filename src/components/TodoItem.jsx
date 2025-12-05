import { useState } from "react";
import { databases } from "../App";
import { ID, Permission, Role } from 'appwrite';

const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

export default function TodoItem({ todo, userId, onUpdate, level = 0 }) {
  const [showSubtasks, setShowSubtasks] = useState(true);
  const [newSubtask, setNewSubtask] = useState('');
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);

  const handleToggleComplete = async () => {
    try {
      await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_ID,
        todo.$id,
        { completed: !todo.completed }
      );
      onUpdate();
    } catch (error) {
      console.error('Error toggling todo:', error);
      alert('Error: ' + error.message);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this item and all its subtasks?')) return;
    
    try {
      await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, todo.$id);
      onUpdate();
    } catch (error) {
      console.error('Error deleting todo:', error);
      alert('Error: ' + error.message);
    }
  };

  const handleAddSubtask = async () => {
    if (!newSubtask.trim()) return;

    try {
      await databases.createDocument({
        databaseId: DATABASE_ID,
        collectionId: COLLECTION_ID,
        documentId: ID.unique(),
        data: {
          title: newSubtask,
          completed: false,
          userId: userId,
          parentId: todo.$id,
          order: 0
        },
        permissions: [
          Permission.read(Role.user(userId)),
          Permission.write(Role.user(userId))
        ]
      });
      setNewSubtask('');
      setIsAddingSubtask(false);
      onUpdate();
    } catch (error) {
      console.error('Error adding subtask:', error);
      alert('Error: ' + error.message);
    }
  };

  const indent = level * 24;

  return (
    <div style={{ marginLeft: `${indent}px` }} className="mb-2">
      <div className="flex items-start gap-2 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-md transition">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={handleToggleComplete}
          className="mt-1 h-5 w-5 rounded border-gray-300"
        />

        <div className="flex-1">
          <p className={`${todo.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>
            {todo.title}
          </p>
        </div>

        <div className="flex gap-2">
          {todo.subtasks && todo.subtasks.length > 0 && (
            <button
              onClick={() => setShowSubtasks(!showSubtasks)}
              className="text-gray-500 hover:text-gray-700 text-sm"
            >
              {showSubtasks ? '▼' : '▶'} ({todo.subtasks.length})
            </button>
          )}

          <button
            onClick={() => setIsAddingSubtask(!isAddingSubtask)}
            className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            + Sub
          </button>

          <button
            onClick={handleDelete}
            className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
          >
            Del
          </button>
        </div>
      </div>

      {isAddingSubtask && (
        <div className="mt-2 flex gap-2" style={{ marginLeft: '24px' }}>
          <input
            type="text"
            value={newSubtask}
            onChange={(e) => setNewSubtask(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddSubtask()}
            placeholder="Enter subtask..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
            autoFocus
          />
          <button
            onClick={handleAddSubtask}
            className="px-3 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600"
          >
            Add
          </button>
          <button
            onClick={() => {
              setIsAddingSubtask(false);
              setNewSubtask('');
            }}
            className="px-3 py-2 bg-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      )}

      {showSubtasks && todo.subtasks && todo.subtasks.length > 0 && (
        <div className="mt-2">
          {todo.subtasks.map(subtask => (
            <TodoItem
              key={subtask.$id}
              todo={subtask}
              userId={userId}
              onUpdate={onUpdate}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}