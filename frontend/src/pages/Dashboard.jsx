import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  User, 
  Mail, 
  Shield, 
  Calendar, 
  MessageSquare, 
  FileText, 
  Utensils, 
  LogOut 
} from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const adminModules = [
    { 
      name: "Medical Chatbot", 
      icon: <MessageSquare className="w-6 h-6" />, 
      route: "/chatbot",
      color: "bg-blue-500 hover:bg-blue-600"
    },
    { 
      name: "Report Summarizer", 
      icon: <FileText className="w-6 h-6" />, 
      route: "/summarizer",
      color: "bg-purple-500 hover:bg-purple-600"
    },
    { 
      name: "Nutrition Diet System", 
      icon: <Utensils className="w-6 h-6" />, 
      route: "/nutrition",
      color: "bg-green-500 hover:bg-green-600"
    },
    { 
      name: "Appointment Management System", 
      icon: <Calendar className="w-6 h-6" />, 
      route: "/admin",
      color: "bg-indigo-500 hover:bg-indigo-600"
    }
  ];

  const userModules = [
    { 
      name: "Appointment Management System", 
      icon: <Calendar className="w-6 h-6" />, 
      route: "/patient-dashboard",
      color: "bg-blue-500 hover:bg-blue-600"
    }
  ];

  const modules = user?.role === 'admin' ? adminModules : userModules;

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        {/* Profile Section */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8 transform transition-all hover:shadow-2xl">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md">
                <User size={48} className="text-white" />
              </div>
              <div className="text-center md:text-left flex-1">
                <h1 className="text-3xl font-bold mb-1">{user?.name}</h1>
                <p className="text-blue-100 flex items-center justify-center md:justify-start gap-2">
                  <Mail size={16} /> {user?.email_id}
                </p>
                <div className="mt-3 inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-semibold uppercase tracking-wider backdrop-blur-md border border-white/30">
                  <span className="flex items-center gap-1">
                    <Shield size={12} /> {user?.role} Access
                  </span>
                </div>
              </div>
              <button 
                onClick={logout}
                className="mt-4 md:mt-0 flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-xl transition-all border border-white/30 backdrop-blur-md"
              >
                <LogOut size={18} /> Logout
              </button>
            </div>
          </div>
          
          <div className="px-8 py-6 grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-gray-100">
             <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                  <User size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Full Name</p>
                  <p className="font-semibold text-gray-800">{user?.name}</p>
                </div>
             </div>
             <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50">
                <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Email Address</p>
                  <p className="font-semibold text-gray-800">{user?.email_id}</p>
                </div>
             </div>
             <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50">
                <div className="p-3 bg-green-100 text-green-600 rounded-xl">
                  <Shield size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Account Role</p>
                  <p className="font-semibold text-gray-800 capitalize">{user?.role}</p>
                </div>
             </div>
          </div>
        </div>

        {/* Modules Grid */}
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
          Available Modules
          <span className="h-1 w-12 bg-blue-600 rounded-full"></span>
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {modules.map((module, index) => (
            <button
              key={index}
              onClick={() => navigate(module.route)}
              className="group relative bg-white p-8 rounded-3xl shadow-md hover:shadow-2xl transition-all duration-300 border border-gray-100 text-left overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-24 h-24 ${module.color} opacity-5 rounded-bl-full group-hover:opacity-10 transition-opacity`}></div>
              <div className={`w-14 h-14 ${module.color} text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg transform group-hover:scale-110 transition-transform duration-300`}>
                {module.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                {module.name}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Access your {module.name.toLowerCase()} tools and manage your data efficiently.
              </p>
              <div className="mt-6 flex items-center text-blue-600 font-semibold text-sm group-hover:translate-x-2 transition-transform">
                Get Started 
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
