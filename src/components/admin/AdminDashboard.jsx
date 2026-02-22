import React, { useState, useEffect } from 'react';
import { 
  Menu, X, Home, Users, BookOpen, FileText, Award, Bell, Settings, 
  LogOut, ChevronDown, Search, Plus, Eye, CheckCircle, XCircle, 
  Clock, RefreshCw, Link as LinkIcon, UserPlus, GraduationCap,
  Activity, BarChart3, TrendingUp, Filter, Download, Upload
} from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState('overview');
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Data states
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalSubjects: 0,
    pendingResults: 0
  });
  const [users, setUsers] = useState([]);
  const [pendingResults, setPendingResults] = useState([]);
  const [notifications, setNotifications] = useState([]);
  
  // Modal states
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [showLinkChild, setShowLinkChild] = useState(false);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    setUser(userData);
    fetchAllData();
  }, []);

  const getToken = () => localStorage.getItem('token');

  const fetchAllData = async () => {
    await Promise.all([fetchStats(), fetchNotifications()]);
  };

  const fetchStats = async () => {
    try {
      const [studentsRes, subjectsRes, resultsRes] = await Promise.all([
        fetch(`${API_BASE}/students`, {
          headers: { 'Authorization': `Bearer ${getToken()}` }
        }),
        fetch(`${API_BASE}/subjects`, {
          headers: { 'Authorization': `Bearer ${getToken()}` }
        }),
        fetch(`${API_BASE}/results/pending?term=First Term&session=2024/2025`, {
          headers: { 'Authorization': `Bearer ${getToken()}` }
        })
      ]);

      const students = await studentsRes.json();
      const subjects = await subjectsRes.json();
      const pending = await resultsRes.json();

      const teachers = students.students?.filter(s => s.role === 'teacher') || [];

      setStats({
        totalStudents: students.count || 0,
        totalTeachers: teachers.length || 0,
        totalSubjects: subjects.count || 0,
        pendingResults: pending.totalPending || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchNotifications = async () => {
    setNotifications([
      { id: 1, message: 'New result submission awaiting approval', time: '2 hours ago', unread: true },
      { id: 2, message: '5 report cards ready for review', time: '5 hours ago', unread: true },
      { id: 3, message: 'New teacher registered', time: '1 day ago', unread: false }
    ]);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/students`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      setUsers(data.students || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingResults = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/results/pending?term=First Term&session=2024/2025`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      setPendingResults(data.groupedResults || []);
    } catch (error) {
      console.error('Error fetching pending results:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveResults = async (resultIds) => {
    try {
      const response = await fetch(`${API_BASE}/results/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify({ resultIds })
      });
      
      if (response.ok) {
        alert('✅ Results approved successfully!');
        fetchPendingResults();
        fetchStats();
      }
    } catch (error) {
      console.error('Error approving results:', error);
      alert('❌ Failed to approve results');
    }
  };

  const handleRejectResults = async (resultIds) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      const response = await fetch(`${API_BASE}/results/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify({ resultIds, reason })
      });
      
      if (response.ok) {
        alert('✅ Results rejected');
        fetchPendingResults();
      }
    } catch (error) {
      console.error('Error rejecting results:', error);
    }
  };

  const handleBanUser = async (userId) => {
    if (!window.confirm('Are you sure you want to ban this user?')) return;

    try {
      const response = await fetch(`${API_BASE}/admin/ban/${userId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      
      if (response.ok) {
        alert('✅ User banned successfully');
        fetchUsers();
      }
    } catch (error) {
      console.error('Error banning user:', error);
    }
  };

  const handleUnbanUser = async (userId) => {
    try {
      const response = await fetch(`${API_BASE}/admin/unban/${userId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      
      if (response.ok) {
        alert('✅ User unbanned successfully');
        fetchUsers();
      }
    } catch (error) {
      console.error('Error unbanning user:', error);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.reload();
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'link-children', label: 'Link Children', icon: LinkIcon },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'results', label: 'Results', icon: FileText },
    { id: 'report-cards', label: 'Report Cards', icon: Award },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  // ============================================================================
  // STAT CARD COMPONENT
  // ============================================================================
  const StatCard = ({ title, value, icon: Icon, color, trend, onClick }) => (
    <div 
      onClick={onClick}
      className={`${color} rounded-3xl p-6 text-white shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-2 cursor-pointer duration-300`}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-white/90 text-sm font-semibold mb-2 uppercase tracking-wide">{title}</p>
          <h3 className="text-5xl font-bold">{value}</h3>
        </div>
        <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm">
          <Icon size={32} strokeWidth={2.5} />
        </div>
      </div>
      <p className="text-white/80 text-sm font-medium flex items-center gap-2">
        <TrendingUp size={16} />
        {trend}
      </p>
    </div>
  );

  // ============================================================================
  // OVERVIEW VIEW
  // ============================================================================
  const OverviewView = () => (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Students" 
          value={stats.totalStudents} 
          icon={Users}
          color="bg-gradient-to-br from-green-500 via-green-600 to-green-700"
          trend={`${stats.totalStudents} enrolled students`}
          onClick={() => setCurrentView('users')}
        />
        <StatCard 
          title="Total Teachers" 
          value={stats.totalTeachers} 
          icon={GraduationCap}
          color="bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700"
          trend="Active teaching staff"
          onClick={() => setCurrentView('users')}
        />
        <StatCard 
          title="Subjects" 
          value={stats.totalSubjects} 
          icon={BookOpen}
          color="bg-gradient-to-br from-purple-500 via-purple-600 to-purple-700"
          trend="Available courses"
          onClick={() => setCurrentView('subjects')}
        />
        <StatCard 
          title="Pending Results" 
          value={stats.pendingResults} 
          icon={Clock}
          color="bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700"
          trend="Awaiting approval"
          onClick={() => setCurrentView('results')}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-xl p-8 border-2 border-green-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <Activity className="text-green-600" size={28} />
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button 
              onClick={() => setShowCreateUser(true)}
              className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 text-green-700 p-6 rounded-2xl hover:shadow-xl transition-all flex items-center gap-4 group hover:scale-105 transform duration-300"
            >
              <div className="p-4 bg-green-200 rounded-xl group-hover:scale-110 transition-transform">
                <UserPlus size={24} />
              </div>
              <div className="text-left">
                <span className="font-bold text-lg block">Create User</span>
                <span className="text-sm text-green-600">Add new student, teacher or parent</span>
              </div>
            </button>
            <button 
              onClick={() => setShowLinkChild(true)}
              className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 text-blue-700 p-6 rounded-2xl hover:shadow-xl transition-all flex items-center gap-4 group hover:scale-105 transform duration-300"
            >
              <div className="p-4 bg-blue-200 rounded-xl group-hover:scale-110 transition-transform">
                <LinkIcon size={24} />
              </div>
              <div className="text-left">
                <span className="font-bold text-lg block">Link Child</span>
                <span className="text-sm text-blue-600">Connect student to parent</span>
              </div>
            </button>
            <button 
              onClick={() => setCurrentView('results')}
              className="bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-200 text-purple-700 p-6 rounded-2xl hover:shadow-xl transition-all flex items-center gap-4 group hover:scale-105 transform duration-300"
            >
              <div className="p-4 bg-purple-200 rounded-xl group-hover:scale-110 transition-transform">
                <FileText size={24} />
              </div>
              <div className="text-left">
                <span className="font-bold text-lg block">Review Results</span>
                <span className="text-sm text-purple-600">Approve pending submissions</span>
              </div>
            </button>
            <button 
              onClick={() => setCurrentView('report-cards')}
              className="bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-200 text-orange-700 p-6 rounded-2xl hover:shadow-xl transition-all flex items-center gap-4 group hover:scale-105 transform duration-300"
            >
              <div className="p-4 bg-orange-200 rounded-xl group-hover:scale-110 transition-transform">
                <Award size={24} />
              </div>
              <div className="text-left">
                <span className="font-bold text-lg block">Report Cards</span>
                <span className="text-sm text-orange-600">Generate and publish</span>
              </div>
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border-2 border-green-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
              <Bell className="text-green-600" size={28} />
              Notifications
            </h2>
            <button 
              onClick={fetchNotifications} 
              className="text-green-600 hover:text-green-700 p-2 hover:bg-green-50 rounded-xl transition-all"
            >
              <RefreshCw size={20} />
            </button>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {notifications.map(notif => (
              <div 
                key={notif.id} 
                className={`p-4 rounded-2xl border-2 transition-all hover:shadow-md cursor-pointer ${
                  notif.unread 
                    ? 'bg-green-50 border-green-200 hover:bg-green-100' 
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${notif.unread ? 'bg-green-200' : 'bg-gray-200'}`}>
                    <Bell size={16} className={notif.unread ? 'text-green-700' : 'text-gray-600'} />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800 text-sm">{notif.message}</p>
                    <p className="text-xs text-gray-600 mt-1">{notif.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // USERS VIEW
  // ============================================================================
  const UsersView = () => {
    const [userType, setUserType] = useState('student');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
      fetchUsers();
    }, [userType]);

    const filteredUsers = users.filter(user => {
      const matchesType = user.role === userType;
      const matchesSearch = 
        user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.studentId?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesType && matchesSearch;
    });

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">User Management</h1>
            <p className="text-gray-600 mt-2">Manage students, teachers, and parents</p>
          </div>
          <button 
            onClick={() => setShowCreateUser(true)}
            className="bg-gradient-to-r from-green-600 to-green-700 text-white px-8 py-4 rounded-2xl hover:from-green-700 hover:to-green-800 transition-all shadow-lg flex items-center gap-3 transform hover:scale-105"
          >
            <Plus size={22} />
            <span className="font-bold">Create User</span>
          </button>
        </div>

        {/* User Type Tabs */}
        <div className="bg-white rounded-3xl shadow-xl p-3 border-2 border-green-100">
          <div className="flex gap-3">
            {['student', 'teacher', 'parent'].map(type => (
              <button
                key={type}
                onClick={() => setUserType(type)}
                className={`flex-1 py-4 px-6 rounded-2xl font-bold transition-all text-lg ${
                  userType === type 
                    ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-xl transform scale-105' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}s
              </button>
            ))}
          </div>
        </div>

        {/* Search and Table */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border-2 border-green-100">
          <div className="relative mb-6">
            <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400" size={22} />
            <input
              type="text"
              placeholder="Search users by name, email, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-14 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-500 focus:outline-none transition-all text-lg"
            />
          </div>

          {loading ? (
            <div className="text-center py-16">
              <RefreshCw className="inline-block animate-spin h-12 w-12 text-green-600 mb-4" />
              <p className="text-gray-600 font-medium text-lg">Loading users...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-16">
              <Users className="inline-block h-16 w-16 text-gray-400 mb-4" />
              <p className="text-gray-500 text-lg font-medium">No users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-green-50 to-green-100 border-b-2 border-green-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">ID/Class</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredUsers.map(user => (
                    <tr key={user._id} className="hover:bg-green-50/50 transition-all">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                            {user.name?.charAt(0) || '?'}
                          </div>
                          <span className="font-semibold text-gray-800">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{user.email}</td>
                      <td className="px-6 py-4 text-gray-600 font-medium">
                        {user.studentId || user.classLevel || 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                          user.isBanned ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {user.isBanned ? 'Banned' : 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => alert(`Viewing ${user.name}`)}
                            className="p-3 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                            title="View Details"
                          >
                            <Eye size={20} />
                          </button>
                          {user.isBanned ? (
                            <button 
                              onClick={() => handleUnbanUser(user._id)}
                              className="p-3 text-green-600 hover:bg-green-50 rounded-xl transition-all"
                              title="Unban User"
                            >
                              <CheckCircle size={20} />
                            </button>
                          ) : (
                            <button 
                              onClick={() => handleBanUser(user._id)}
                              className="p-3 text-red-600 hover:bg-red-50 rounded-xl transition-all"
                              title="Ban User"
                            >
                              <XCircle size={20} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ============================================================================
  // RESULTS VIEW
  // ============================================================================
  const ResultsView = () => {
    useEffect(() => {
      fetchPendingResults();
    }, []);

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">Results Management</h1>
            <p className="text-gray-600 mt-2">Review and approve pending results</p>
          </div>
          <button 
            onClick={fetchPendingResults}
            className="bg-gradient-to-r from-green-600 to-green-700 text-white px-8 py-4 rounded-2xl hover:from-green-700 hover:to-green-800 transition-all shadow-lg flex items-center gap-3"
          >
            <RefreshCw size={22} />
            Refresh
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8 border-2 border-green-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <Clock className="text-orange-600" size={28} />
            Pending Approval ({pendingResults.length})
          </h2>
          
          {loading ? (
            <div className="text-center py-16">
              <RefreshCw className="inline-block animate-spin h-12 w-12 text-green-600 mb-4" />
              <p className="text-gray-600 font-medium text-lg">Loading results...</p>
            </div>
          ) : pendingResults.length === 0 ? (
            <div className="text-center py-16">
              <CheckCircle className="inline-block h-16 w-16 text-green-400 mb-4" />
              <p className="text-gray-500 text-lg font-medium">No pending results</p>
              <p className="text-gray-400 text-sm mt-2">All submissions have been reviewed</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingResults.map((group, idx) => (
                <div key={idx} className="border-2 border-gray-200 rounded-2xl p-6 hover:border-green-500 transition-all hover:shadow-lg">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-xl font-bold text-gray-800">{group.subject?.name || 'Subject'}</h3>
                        <span className="px-4 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-bold">
                          Pending Review
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <GraduationCap size={16} className="text-gray-400" />
                          <span className="font-semibold text-gray-700">Teacher:</span> 
                          <span className="text-gray-600">{group.teacher?.name || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <BookOpen size={16} className="text-gray-400" />
                          <span className="font-semibold text-gray-700">Class:</span> 
                          <span className="text-gray-600">{group.class || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users size={16} className="text-gray-400" />
                          <span className="font-semibold text-gray-700">Students:</span> 
                          <span className="text-gray-600">{group.count || 0}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock size={16} className="text-gray-400" />
                          <span className="font-semibold text-gray-700">Term:</span> 
                          <span className="text-gray-600">{group.term || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button 
                        onClick={() => handleApproveResults(group.results?.map(r => r._id) || [])}
                        className="p-3 bg-green-100 text-green-700 rounded-xl hover:bg-green-200 transition-all hover:scale-110 transform"
                        title="Approve Results"
                      >
                        <CheckCircle size={22} />
                      </button>
                      <button 
                        onClick={() => handleRejectResults(group.results?.map(r => r._id) || [])}
                        className="p-3 bg-red-100 text-red-700 rounded-xl hover:bg-red-200 transition-all hover:scale-110 transform"
                        title="Reject Results"
                      >
                        <XCircle size={22} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ============================================================================
  // CREATE USER MODAL
  // ============================================================================
  const CreateUserModal = () => {
    const [formData, setFormData] = useState({
      name: '',
      email: '',
      password: '',
      role: 'student',
      classLevel: '',
      branch: 'junior'
    });
    const [creating, setCreating] = useState(false);
    const [newStudentId, setNewStudentId] = useState('');

    const handleCreate = async () => {
      if (!formData.name || !formData.email || !formData.password) {
        alert('Please fill in all required fields');
        return;
      }

      setCreating(true);
      try {
        const response = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
          },
          body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok) {
          if (data.user?.studentId) {
            setNewStudentId(data.user.studentId);
            alert(`✅ User created successfully!\nStudent ID: ${data.user.studentId}`);
          } else {
            alert('✅ User created successfully!');
          }
          setShowCreateUser(false);
          setFormData({
            name: '',
            email: '',
            password: '',
            role: 'student',
            classLevel: '',
            branch: 'junior'
          });
          fetchUsers();
          fetchStats();
        } else {
          alert('❌ ' + (data.message || 'Failed to create user'));
        }
      } catch (error) {
        alert('❌ Error creating user');
      } finally {
        setCreating(false);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
        <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slideUp">
          <div className="p-8 border-b-2 border-green-100 sticky top-0 bg-white z-10">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <UserPlus className="text-green-600" size={32} />
                Create New User
              </h2>
              <button 
                onClick={() => setShowCreateUser(false)} 
                className="p-3 hover:bg-gray-100 rounded-2xl transition-all"
              >
                <X size={28} />
              </button>
            </div>
          </div>
          <div className="p-8 space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Full Name *</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-500 focus:outline-none transition-all text-lg" 
                placeholder="Enter full name"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Email Address *</label>
              <input 
                type="email" 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-500 focus:outline-none transition-all text-lg" 
                placeholder="email@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Password *</label>
              <input 
                type="password" 
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-500 focus:outline-none transition-all text-lg" 
                placeholder="Create password"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Role *</label>
              <select 
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-500 focus:outline-none transition-all text-lg"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="parent">Parent</option>
              </select>
            </div>
            {formData.role === 'student' && (
              <>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Class Level *</label>
                  <select 
                    value={formData.classLevel}
                    onChange={(e) => setFormData({...formData, classLevel: e.target.value})}
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-500 focus:outline-none transition-all text-lg"
                  >
                    <option value="">Select Class</option>
                    <option value="JSS1">JSS1</option>
                    <option value="JSS2">JSS2</option>
                    <option value="JSS3">JSS3</option>
                    <option value="SS1">SS1</option>
                    <option value="SS2">SS2</option>
                    <option value="SS3">SS3</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Branch</label>
                  <select 
                    value={formData.branch}
                    onChange={(e) => setFormData({...formData, branch: e.target.value})}
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-500 focus:outline-none transition-all text-lg"
                  >
                    <option value="junior">Junior</option>
                    <option value="science">Science</option>
                    <option value="arts">Arts</option>
                    <option value="commerce">Commerce</option>
                  </select>
                </div>
              </>
            )}
            {newStudentId && (
              <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 animate-slideDown">
                <p className="font-bold text-green-800 mb-2">Student ID Generated:</p>
                <p className="text-3xl font-bold text-green-600">{newStudentId}</p>
              </div>
            )}
            <div className="flex gap-4 pt-4">
              <button 
                onClick={() => setShowCreateUser(false)} 
                className="flex-1 py-4 border-2 border-gray-200 rounded-2xl hover:border-gray-300 transition-all font-bold text-gray-700 text-lg"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreate}
                disabled={creating}
                className="flex-1 py-4 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-2xl hover:from-green-700 hover:to-green-800 transition-all font-bold disabled:opacity-50 text-lg flex items-center justify-center gap-2"
              >
                {creating ? (
                  <>
                    <RefreshCw className="animate-spin" size={20} />
                    Creating...
                  </>
                ) : (
                  <>
                    <UserPlus size={20} />
                    Create User
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // LINK CHILD MODAL
  // ============================================================================
  const LinkChildModal = () => {
    const [parentId, setParentId] = useState('');
    const [studentId, setStudentId] = useState('');
    const [parents, setParents] = useState([]);
    const [students, setStudents] = useState([]);
    const [linking, setLinking] = useState(false);

    useEffect(() => {
      const fetchData = async () => {
        try {
          const response = await fetch(`${API_BASE}/students`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
          });
          const data = await response.json();
          const allUsers = data.students || [];
          setParents(allUsers.filter(u => u.role === 'parent'));
          setStudents(allUsers.filter(u => u.role === 'student'));
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      };
      fetchData();
    }, []);

    const handleLink = async () => {
      if (!parentId || !studentId) {
        alert('Please select both parent and student');
        return;
      }

      setLinking(true);
      try {
        const response = await fetch(`${API_BASE}/parents/link-child`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
          },
          body: JSON.stringify({ parentId, studentId })
        });

        if (response.ok) {
          alert('✅ Child linked to parent successfully!');
          setShowLinkChild(false);
          setParentId('');
          setStudentId('');
        } else {
          const data = await response.json();
          alert('❌ ' + (data.message || 'Failed to link child'));
        }
      } catch (error) {
        alert('❌ Error linking child');
      } finally {
        setLinking(false);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full animate-slideUp">
          <div className="p-8 border-b-2 border-green-100">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <LinkIcon className="text-green-600" size={32} />
                Link Child to Parent
              </h2>
              <button 
                onClick={() => setShowLinkChild(false)} 
                className="p-3 hover:bg-gray-100 rounded-2xl transition-all"
              >
                <X size={28} />
              </button>
            </div>
          </div>
          <div className="p-8 space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Select Parent</label>
              <select 
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-500 focus:outline-none transition-all text-lg"
              >
                <option value="">Choose parent...</option>
                {parents.map(parent => (
                  <option key={parent._id} value={parent._id}>
                    {parent.name} ({parent.email})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Select Student</label>
              <select 
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-500 focus:outline-none transition-all text-lg"
              >
                <option value="">Choose student...</option>
                {students.map(student => (
                  <option key={student._id} value={student._id}>
                    {student.name} ({student.studentId}) - {student.classLevel}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-4 pt-4">
              <button 
                onClick={() => setShowLinkChild(false)} 
                className="flex-1 py-4 border-2 border-gray-200 rounded-2xl hover:border-gray-300 transition-all font-bold text-gray-700 text-lg"
              >
                Cancel
              </button>
              <button 
                onClick={handleLink}
                disabled={linking}
                className="flex-1 py-4 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-2xl hover:from-green-700 hover:to-green-800 transition-all font-bold disabled:opacity-50 text-lg flex items-center justify-center gap-2"
              >
                {linking ? (
                  <>
                    <RefreshCw className="animate-spin" size={20} />
                    Linking...
                  </>
                ) : (
                  <>
                    <LinkIcon size={20} />
                    Link Child
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // RENDER VIEW
  // ============================================================================
  const renderView = () => {
    switch(currentView) {
      case 'overview': return <OverviewView />;
      case 'users': return <UsersView />;
      case 'results': return <ResultsView />;
      case 'subjects': 
        return (
          <div className="bg-white rounded-3xl shadow-xl p-16 border-2 border-green-100 text-center">
            <BookOpen className="inline-block h-20 w-20 text-green-600 mb-6" />
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Subjects Management</h2>
            <p className="text-gray-600 text-lg">This section is under development</p>
          </div>
        );
      case 'report-cards':
        return (
          <div className="bg-white rounded-3xl shadow-xl p-16 border-2 border-green-100 text-center">
            <Award className="inline-block h-20 w-20 text-green-600 mb-6" />
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Report Cards</h2>
            <p className="text-gray-600 text-lg">This section is under development</p>
          </div>
        );
      case 'analytics':
        return (
          <div className="bg-white rounded-3xl shadow-xl p-16 border-2 border-green-100 text-center">
            <BarChart3 className="inline-block h-20 w-20 text-green-600 mb-6" />
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Analytics Dashboard</h2>
            <p className="text-gray-600 text-lg">This section is under development</p>
          </div>
        );
      default: return <OverviewView />;
    }
  };

  // ============================================================================
  // MAIN RENDER
  // ============================================================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Top Navigation */}
      <nav className="bg-white border-b-2 border-green-100 shadow-lg sticky top-0 z-40">
        <div className="px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-3 hover:bg-green-50 rounded-2xl transition-all lg:hidden"
            >
              <Menu size={24} className="text-green-600" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-green-700 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                DL
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-green-600 to-green-800 bg-clip-text text-transparent">
                  DE-LAUREL
                </h1>
                <p className="text-xs text-gray-500 font-medium">Admin Portal</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setNotifications(notifications.map(n => ({ ...n, unread: false })));
              }}
              className="relative p-3 hover:bg-green-50 rounded-2xl transition-all"
            >
              <Bell size={22} className="text-gray-600" />
              {notifications.filter(n => n.unread).length > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
              )}
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-3 p-2 hover:bg-green-50 rounded-2xl transition-all"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-bold">
                  {user?.name?.charAt(0) || 'A'}
                </div>
                <div className="text-left hidden md:block">
                  <p className="text-sm font-bold text-gray-800">{user?.name || 'Admin'}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role || 'admin'}</p>
                </div>
                <ChevronDown size={20} className={`transition-transform text-gray-600 ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border-2 border-green-100 py-2 z-50 animate-slideDown">
                  <button 
                    onClick={() => {
                      setCurrentView('overview');
                      setDropdownOpen(false);
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-green-50 transition-all flex items-center gap-3 text-gray-700 font-medium"
                  >
                    <Settings size={18} />
                    Settings
                  </button>
                  <div className="border-t border-gray-100 my-2"></div>
                  <button 
                    onClick={handleLogout}
                    className="w-full px-4 py-3 text-left hover:bg-red-50 transition-all flex items-center gap-3 text-red-600 font-medium"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed lg:static inset-y-0 left-0 z-30 w-72 bg-white border-r-2 border-green-100 transition-transform duration-300 shadow-xl lg:shadow-none`}>
          <div className="p-6 space-y-2 mt-4 h-[calc(100vh-5rem)] overflow-y-auto">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all font-semibold ${
                  currentView === item.id
                    ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-xl transform scale-105'
                    : 'text-gray-600 hover:bg-green-50'
                }`}
              >
                <item.icon size={22} strokeWidth={2.5} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-8 min-h-screen">
          {renderView()}
        </main>
      </div>

      {/* Modals */}
      {showCreateUser && <CreateUserModal />}
      {showLinkChild && <LinkChildModal />}

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default AdminDashboard;