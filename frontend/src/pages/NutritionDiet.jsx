import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Utensils, ArrowLeft, Loader2, CheckCircle, AlertCircle, User, Activity, Heart, Clock } from 'lucide-react';
import { aiService } from '../services/api';

const NutritionDiet = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState('');
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    patient_name: '',
    age: '',
    gender: 'Male',
    concern: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setPlan('');

    try {
      const data = await aiService.generateDietPlan(formData);
      setPlan(data.plan);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to generate diet plan. Please ensure Ollama is running locally with the mistral model.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors mb-8 group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Back to Dashboard</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 h-fit">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
              <Utensils size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Nutrition Diet System</h1>
            <p className="text-gray-500 mb-8 leading-relaxed">
              Enter patient details to generate a customized, AI-powered clinical nutrition and diet recommendation plan.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                    <User size={14} className="text-gray-400" /> Patient Name
                  </label>
                  <input
                    type="text"
                    name="patient_name"
                    required
                    value={formData.patient_name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 outline-none transition-all"
                    placeholder="Enter name"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                    <Clock size={14} className="text-gray-400" /> Age
                  </label>
                  <input
                    type="number"
                    name="age"
                    required
                    value={formData.age}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 outline-none transition-all"
                    placeholder="e.g. 45"
                    min="1"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                  <Activity size={14} className="text-gray-400" /> Gender
                </label>
                <div className="flex gap-4">
                  {['Male', 'Female', 'Other'].map((option) => (
                    <label key={option} className="flex-1 cursor-pointer">
                      <input
                        type="radio"
                        name="gender"
                        value={option}
                        checked={formData.gender === option}
                        onChange={handleChange}
                        className="sr-only peer"
                      />
                      <div className="w-full text-center py-3 rounded-xl border border-slate-200 peer-checked:border-green-500 peer-checked:bg-green-50 peer-checked:text-green-700 font-medium text-slate-500 transition-all">
                        {option}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                  <Heart size={14} className="text-gray-400" /> Medical Condition / Concern
                </label>
                <textarea
                  name="concern"
                  required
                  value={formData.concern}
                  onChange={handleChange}
                  rows="4"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 outline-none transition-all resize-none"
                  placeholder="e.g. Type 2 Diabetes, High Blood Pressure, Gluten Intolerance..."
                ></textarea>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100 italic">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${
                  loading 
                    ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                    : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:shadow-green-200 hover:scale-[1.02]'
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Preparing Diet Plan...
                  </>
                ) : (
                  <>
                    <CheckCircle size={20} />
                    Generate Diet Plan
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Result Section */}
          <div className="flex flex-col">
            <div className={`flex-1 bg-white p-8 rounded-3xl shadow-xl border border-slate-100 transition-all overflow-hidden relative ${!plan && !loading ? 'opacity-50 grayscale' : ''}`}>
               <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                 <div className="w-2 h-6 bg-green-600 rounded-full"></div>
                 Clinical Diet Plan (AI-Generated)
               </h2>

               {loading ? (
                 <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                   <div className="relative">
                      <div className="w-20 h-20 border-4 border-green-100 rounded-full border-t-green-600 animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center text-green-600">
                        <Utensils size={28} />
                      </div>
                   </div>
                   <p className="text-gray-500 font-medium animate-pulse">Personalizing nutritional plan...</p>
                 </div>
               ) : plan ? (
                 <div className="prose prose-slate max-w-none">
                    <div className="bg-slate-50 p-8 rounded-2xl border border-slate-100 text-gray-700 leading-relaxed shadow-inner whitespace-pre-wrap max-h-[600px] overflow-y-auto custom-scrollbar">
                       <span className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                          <Activity size={100} />
                       </span>
                       {plan}
                    </div>
                    <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-100 flex items-start gap-3">
                       <AlertCircle className="text-amber-500 shrink-0 mt-0.5" size={18} />
                       <p className="text-xs text-amber-700">
                         <strong>Medical Warning:</strong> This nutrition plan is generated by an AI model. Before following any medical advice, please consult your physician or a registered dietitian.
                       </p>
                    </div>
                 </div>
               ) : (
                 <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                    <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-4">
                      <Utensils size={40} />
                    </div>
                    <p className="text-gray-400 max-w-[240px]">
                      Your clinical nutrition recommendation will appear here. Submit the form to begin.
                    </p>
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
};

export default NutritionDiet;
