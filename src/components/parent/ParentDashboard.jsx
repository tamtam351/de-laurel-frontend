import React, { useState, useEffect } from 'react';
import { 
  Home, User, FileText, Award, Bell, Settings, LogOut, ChevronDown,
  Users, BookOpen, TrendingUp, Calendar, Download, Eye, RefreshCw,
  BarChart3, Activity, Clock, CheckCircle, XCircle, Menu, X
} from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

const ParentDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState('overview');
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [childResults, setChildResults] = useState([]);
  const [reportCards, setReportCards] = useState([]);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    setUser(userData);
    fetchChildren();
  }, []);

  const getToken = () => localStorage.getItem('token');

  const fetchChildren = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/parents/my-children`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      setChildren(data.children || []);
      if (data.children && data.children.length > 0) {
        setSelectedChild(data.children[0]);
        fetchChildResults(data.children[0]._id);
      }
    } catch (error) {
      console.error('Error fetching children:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchChildResults = async (childId) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/results/student?studentId=${childId}&term=First Term&session=2024/2025`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      setChildResults(data.results || []);
    } catch (error) {
      console.error('Error fetching results:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChildSelect = (child) => {
    setSelectedChild(child);
    fetchChildResults(child._id);
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.reload();
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'children', label: 'My Children', icon: Users },
    { id: 'results', label: 'Results', icon: FileText },
    { id: 'report-cards', label: 'Report Cards', icon: Award },
  ];

  // ============================================================================
  // OVERVIEW VIEW
  // ============================================================================
  const OverviewView = () => {
    const calculateAverage = (results) => {
      if (!results || results.length === 0) return 0;
      const total = results.reduce((sum, r) => sum + r.total, 0);
      return (total / results.length).toFixed(1);
    };

    return (
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-3xl p-8 text-white shadow-xl">
          <h1 className="text-4xl font-bold mb-2">Welcome back, {user?.name}!</h1>
          <p className="text-green-100 text-lg">Monitor your children's academic progress</p>
        </div>

        {/* Children Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-green-100">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-green-100 rounded-2xl">
                <Users size={28} className="text-green-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm font-semibold">Total Children</p>
                <h3 className="text-3xl font-bold text-gray-800">{children.length}</h3>
              </div>
            </div>
          </div>

          {selectedChild && (
            <>
              <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-blue-100">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-blue-100 rounded-2xl">
                    <BookOpen size={28} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Subjects</p>
                    <h3 className="text-3xl font-bold text-gray-800">{childResults.length}</h3>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-purple-100">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-purple-100 rounded-2xl">
                    <TrendingUp size={28} className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Average Score</p>
                    <h3 className="text-3xl font-bold text-gray-800">{calculateAverage(childResults)}%</h3>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-orange-100">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-orange-100 rounded-2xl">
                    <Award size={28} className="text-orange-600" />
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Current Class</p>
                    <h3 className="text-2xl font-bold text-gray-800">{selectedChild.classLevel}</h3>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Children List */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border-2 border-green-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <Users className="text-green-600" size={28} />
            Your Children
          </h2>
          {children.length === 0 ? (
            <div className="text-center py-12">
              <Users className="inline-block h-16 w-16 text-gray-400 mb-4" />
              <p className="text-gray-500 text-lg font-medium">No children linked to your account</p>
              <p className="text-gray-400 text-sm mt-2">Contact administration to link your children</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {children.map(child => (
                <div 
                  key={child._id}
                  onClick={() => handleChildSelect(child)}
                  className={`p-6 rounded-2xl border-2 cursor-pointer transition-all hover:shadow-lg ${
                    selectedChild?._id === child._id
                      ? 'bg-green-50 border-green-500 shadow-lg'
                      : 'bg-gray-50 border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                      {child.name?.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800 text-lg">{child.name}</h3>
                      <p className="text-gray-600 text-sm">{child.studentId}</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Class:</span>
                      <span className="text-gray-800 font-bold">{child.classLevel}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Branch:</span>
                      <span className="text-gray-800 font-bold capitalize">{child.branch}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Performance */}
        {selectedChild && childResults.length > 0 && (
          <div className="bg-white rounded-3xl shadow-xl p-8 border-2 border-green-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <Activity className="text-green-600" size={28} />
              Recent Performance - {selectedChild.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {childResults.slice(0, 6).map(result => (
                <div key={result._id} className="p-5 rounded-2xl border-2 border-gray-200 hover:border-green-500 transition-all hover:shadow-md">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-gray-800">{result.subject?.name}</h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                      result.grade === 'A' ? 'bg-green-100 text-green-700' :
                      result.grade === 'B' ? 'bg-blue-100 text-blue-700' :
                      result.grade === 'C' ? 'bg-yellow-100 text-yellow-700' :
                      result.grade === 'D' ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {result.grade}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Total Score:</span>
                    <span className="font-bold text-gray-800">{result.total}/100</span>
                  </div>
                  <div className="text-xs text-gray-500 italic">{result.remark}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // ============================================================================
  // RESULTS VIEW
  // ============================================================================
  const ResultsView = () => {
    if (!selectedChild) {
      return (
        <div className="bg-white rounded-3xl shadow-xl p-16 border-2 border-green-100 text-center">
          <Users className="inline-block h-20 w-20 text-gray-400 mb-6" />
          <h2 className="text-3xl font-bold text-gray-800 mb-4">No Child Selected</h2>
          <p className="text-gray-600 text-lg">Please select a child to view their results</p>
        </div>
      );
    }

    const calculateAverage = () => {
      if (childResults.length === 0) return 0;
      const total = childResults.reduce((sum, r) => sum + r.total, 0);
      return (total / childResults.length).toFixed(1);
    };

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">Academic Results</h1>
            <p className="text-gray-600 mt-2">{selectedChild.name} - {selectedChild.classLevel}</p>
          </div>
          <button 
            onClick={() => fetchChildResults(selectedChild._id)}
            className="bg-gradient-to-r from-green-600 to-green-700 text-white px-8 py-4 rounded-2xl hover:from-green-700 hover:to-green-800 transition-all shadow-lg flex items-center gap-3"
          >
            <RefreshCw size={22} />
            Refresh
          </button>
        </div>

        {/* Summary Card */}
        <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-3xl p-8 text-white shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-green-100 text-sm font-semibold mb-2">Total Subjects</p>
              <h3 className="text-4xl font-bold">{childResults.length}</h3>
            </div>
            <div>
              <p className="text-green-100 text-sm font-semibold mb-2">Average Score</p>
              <h3 className="text-4xl font-bold">{calculateAverage()}%</h3>
            </div>
            <div>
              <p className="text-green-100 text-sm font-semibold mb-2">Term</p>
              <h3 className="text-2xl font-bold">First Term</h3>
            </div>
            <div>
              <p className="text-green-100 text-sm font-semibold mb-2">Session</p>
              <h3 className="text-2xl font-bold">2024/2025</h3>
            </div>
          </div>
        </div>

        {/* Results Table */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border-2 border-green-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Detailed Results</h2>
          {loading ? (
            <div className="text-center py-16">
              <RefreshCw className="inline-block animate-spin h-12 w-12 text-green-600 mb-4" />
              <p className="text-gray-600 font-medium text-lg">Loading results...</p>
            </div>
          ) : childResults.length === 0 ? (
            <div className="text-center py-16">
              <FileText className="inline-block h-16 w-16 text-gray-400 mb-4" />
              <p className="text-gray-500 text-lg font-medium">No results available</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-green-50 to-green-100 border-b-2 border-green-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Subject</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">1st CA</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">2nd CA</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">Exam</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">Total</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">Grade</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Remark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {childResults.map(result => (
                    <tr key={result._id} className="hover:bg-green-50/50 transition-all">
                      <td className="px-6 py-4 font-semibold text-gray-800">{result.subject?.name}</td>
                      <td className="px-6 py-4 text-center text-gray-600">{result.firstCA}</td>
                      <td className="px-6 py-4 text-center text-gray-600">{result.secondCA}</td>
                      <td className="px-6 py-4 text-center text-gray-600">{result.exam}</td>
                      <td className="px-6 py-4 text-center font-bold text-gray-800">{result.total}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                          result.grade === 'A' ? 'bg-green-100 text-green-700' :
                          result.grade === 'B' ? 'bg-blue-100 text-blue-700' :
                          result.grade === 'C' ? 'bg-yellow-100 text-yellow-700' :
                          result.grade === 'D' ? 'bg-orange-100 text-orange-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {result.grade}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600 italic">{result.remark}</td>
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
  // RENDER VIEW
  // ============================================================================
  const renderView = () => {
    switch(currentView) {
      case 'overview': return <OverviewView />;
      case 'children': return <OverviewView />;
      case 'results': return <ResultsView />;
      case 'report-cards':
        return (
          <div className="bg-white rounded-3xl shadow-xl p-16 border-2 border-green-100 text-center">
            <Award className="inline-block h-20 w-20 text-green-600 mb-6" />
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Report Cards</h2>
            <p className="text-gray-600 text-lg">Report cards will be available here when published</p>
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
                <p className="text-xs text-gray-500 font-medium">Parent Portal</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-3 hover:bg-green-50 rounded-2xl transition-all">
              <Bell size={22} className="text-gray-600" />
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-3 p-2 hover:bg-green-50 rounded-2xl transition-all"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-bold">
                  {user?.name?.charAt(0) || 'P'}
                </div>
                <div className="text-left hidden md:block">
                  <p className="text-sm font-bold text-gray-800">{user?.name}</p>
                  <p className="text-xs text-gray-500">Parent</p>
                </div>
                <ChevronDown size={20} className={`transition-transform text-gray-600 ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border-2 border-green-100 py-2 z-50">
                  <button 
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
          <div className="p-6 space-y-2 mt-4">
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

export default ParentDashboard;