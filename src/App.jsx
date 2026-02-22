import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import Login from './components/Login';
import AdminDashboard from './components/admin/AdminDashboard';
import ParentDashboard from './components/parent/ParentDashboard';
import TeacherDashboard from './components/teacher/TeacherDashboard';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
      try {
        setCurrentUser(JSON.parse(user));
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.clear();
      }
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (data) => {
    setCurrentUser(data.user);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-green-50">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-green-600 to-green-700 rounded-3xl flex items-center justify-center text-white font-bold text-3xl mx-auto mb-6 shadow-xl animate-pulse">
            DL
          </div>
          <RefreshCw className="inline-block animate-spin h-10 w-10 text-green-600 mb-4" />
          <h2 className="text-2xl font-bold text-gray-800">Loading DE-LAUREL Portal...</h2>
        </div>
      </div>
    );
  }

  // Not logged in - show login page
  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Route based on user role
  switch(currentUser.role) {
    case 'admin':
    case 'proprietress':
      return <AdminDashboard />;
    
    case 'teacher':
      return <TeacherDashboard />;
    
    case 'parent':
      return <ParentDashboard />;
    
    case 'student':
      return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-12 text-center max-w-md border-2 border-green-100">
            <div className="w-20 h-20 bg-gradient-to-br from-green-600 to-green-700 rounded-3xl flex items-center justify-center text-white font-bold text-3xl mx-auto mb-6 shadow-xl">
              {currentUser.name?.charAt(0) || 'S'}
            </div>
            <h1 className="text-3xl font-bold mb-4 text-gray-800">Student Dashboard</h1>
            <p className="text-gray-600 mb-6 text-lg">Coming Soon</p>
            <p className="text-gray-500 mb-8">Your personalized student portal is under development</p>
            <button 
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="bg-gradient-to-r from-green-600 to-green-700 text-white px-8 py-4 rounded-2xl font-bold hover:from-green-700 hover:to-green-800 transition-all shadow-lg"
            >
              Logout
            </button>
          </div>
        </div>
      );
    
    default:
      return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-12 text-center max-w-md border-2 border-green-100">
            <h1 className="text-3xl font-bold mb-4 text-gray-800">Unknown Role</h1>
            <p className="text-gray-600 mb-8">Your account role is not recognized. Please contact administration.</p>
            <button 
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="bg-gradient-to-r from-green-600 to-green-700 text-white px-8 py-4 rounded-2xl font-bold hover:from-green-700 hover:to-green-800 transition-all shadow-lg"
            >
              Logout
            </button>
          </div>
        </div>
      );
  }
}

export default App;