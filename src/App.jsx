import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Client, Account, Databases } from 'appwrite';
import Login from './pages/Login';
import Home from './pages/Home';
import './App.css';


export const client = new Client()

client 
    .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
    .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const currentUser = await account.get();
      setUser(currentUser);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl">Loading...</div>
      </div>
    );
 }


  return (
    <BrowserRouter>
      <Routes>
        {/* Login Route */}
        <Route 
          path="/login" 
          element={user ? <Navigate to="/" /> : <Login onLogin={checkUser} />} 
        />
        
        {/* Home Route */}
        <Route 
          path="/" 
          element={user ? <Home user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" />} 
        />
      </Routes>
    </BrowserRouter>
  );
}