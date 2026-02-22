import React, { useState, useEffect } from "react";
import {
  Menu,
  X,
  ChevronDown,
  Users,
  BookOpen,
  FileText,
  Bell,
  Settings,
  LogOut,
  Home,
  Award,
  TrendingUp,
} from "lucide-react";

const TeacherDashboard = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState("home");

  const user = { name: "Teacher" };

  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "students", label: "My Students", icon: Users },
    { id: "subjects", label: "Subjects", icon: BookOpen },
    { id: "results", label: "Upload Results", icon: FileText },
    { id: "performance", label: "Performance", icon: TrendingUp },
    { id: "awards", label: "Awards", icon: Award },
    { id: "notifications", label: "Notifications", icon: Bell },
  ];

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = "/login";
  };

  const renderView = () => {
    switch (currentView) {
      case "home":
        return <h2 className="text-3xl font-bold">Welcome to your Dashboard</h2>;
      case "students":
        return <h2 className="text-3xl font-bold">My Students</h2>;
      case "subjects":
        return <h2 className="text-3xl font-bold">Subjects</h2>;
      case "results":
        return <h2 className="text-3xl font-bold">Upload Results</h2>;
      case "performance":
        return <h2 className="text-3xl font-bold">Performance Overview</h2>;
      case "awards":
        return <h2 className="text-3xl font-bold">Awards</h2>;
      case "notifications":
        return <h2 className="text-3xl font-bold">Notifications</h2>;
      default:
        return <h2 className="text-3xl font-bold">Dashboard</h2>;
    }
  };

  return (
    <div className="h-screen bg-gray-100 flex flex-col">
      {/* TOP NAVBAR */}
      <nav className="bg-white border-b-2 border-green-100 shadow-lg sticky top-0 z-40">
        <div className="px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-3 rounded-xl bg-green-50 hover:bg-green-100 transition-all"
            >
              <Menu size={24} className="text-green-700" />
            </button>

            <h1 className="text-2xl font-bold text-green-700">
              Teacher Dashboard
            </h1>
          </div>

          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-3 p-3 bg-green-50 rounded-2xl hover:bg-green-100 transition-all"
            >
              <div className="w-10 h-10 bg-green-600 text-white rounded-2xl flex items-center justify-center font-bold">
                {user?.name?.charAt(0)}
              </div>
              <span className="font-semibold text-gray-800">
                {user?.name}
              </span>
              <ChevronDown className="text-gray-600" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-3 bg-white shadow-xl border border-gray-100 rounded-2xl w-56 p-2 z-50">
                <button className="w-full text-left px-5 py-3 rounded-xl text-gray-700 hover:bg-green-50 flex items-center gap-3">
                  <Settings size={18} />
                  Settings
                </button>

                <button
                  onClick={handleLogout}
                  className="w-full text-left px-5 py-3 rounded-xl text-red-600 hover:bg-red-50 flex items-center gap-3"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* LAYOUT */}
      <div className="flex h-full">
        {/* SIDEBAR */}
        <aside
          className={`bg-white shadow-xl border-r-2 border-green-100 h-full fixed top-0 pt-28 transition-all duration-300
          ${sidebarOpen ? "w-64" : "w-20"}`}
        >
          <ul className="space-y-2 px-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = currentView === item.id;

              return (
                <li key={item.id}>
                  <button
                    onClick={() => setCurrentView(item.id)}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${
                      active
                        ? "bg-green-600 text-white shadow-lg"
                        : "text-gray-700 hover:bg-green-50"
                    }`}
                  >
                    <Icon size={22} />
                    {sidebarOpen && (
                      <span className="font-semibold">{item.label}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* MAIN CONTENT */}
        <main
          className={`flex-1 transition-all px-8 py-10 ml-${
            sidebarOpen ? "64" : "20"
          }`}
        >
          {renderView()}
        </main>
      </div>
    </div>
  );
};

export default TeacherDashboard;
