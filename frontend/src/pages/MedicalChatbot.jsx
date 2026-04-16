import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, ArrowLeft } from 'lucide-react';

const MedicalChatbot = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white p-12 rounded-3xl shadow-xl border border-blue-100">
        <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-inner">
          <MessageSquare size={40} />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Medical Chatbot</h1>
        <p className="text-gray-500 mb-8 leading-relaxed">
          Welcome to the AI Medical Assistant. This module is currently under development.
        </p>
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-lg hover:shadow-blue-200"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default MedicalChatbot;
