import { account } from '../App';
import { useNavigate } from 'react-router-dom';
import TodoList from '../components/TodoList';

export default function Home({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await account.deleteSession('current');
      onLogout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Welcome, {user.name || user.email}! 👋
            </h1>
            <p className="text-sm text-gray-600">Manage your recursive to-do lists</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="container mx-auto py-8">
        <TodoList userId={user.$id} />
      </div>
    </div>
  );
}