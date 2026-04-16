import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, ArrowLeft, Upload, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { aiService } from '../services/api';

const ReportSummarizer = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type === 'application/pdf' || selectedFile.type === 'text/plain') {
        setFile(selectedFile);
        setError('');
      } else {
        setError('Please upload a .pdf or .txt file.');
        setFile(null);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file first.');
      return;
    }

    setLoading(true);
    setError('');
    setSummary('');

    try {
      const data = await aiService.summarize(file);
      setSummary(data.summary);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to summarize report. Please check if the backend is running and the model is loaded.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors mb-8 group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Back to Dashboard</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
            <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
              <FileText size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Report Summarizer</h1>
            <p className="text-gray-500 mb-8 leading-relaxed">
              Upload clinical reports (PDF or TXT) to get concise AI-driven medical summaries in seconds.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div 
                className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                  file ? 'border-green-400 bg-green-50' : 'border-slate-200 hover:border-purple-400 bg-slate-50'
                }`}
              >
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.txt"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center">
                  {file ? (
                    <>
                      <CheckCircle className="text-green-500 mb-3" size={40} />
                      <p className="text-sm font-semibold text-gray-700">{file.name}</p>
                      <p className="text-xs text-gray-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </>
                  ) : (
                    <>
                      <Upload className="text-slate-400 mb-3" size={40} />
                      <p className="text-sm font-medium text-gray-600">Drag & drop or click to upload</p>
                      <p className="text-xs text-gray-400 mt-1">Supports PDF, TXT (Max 10MB)</p>
                    </>
                  )}
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100 italic">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !file}
                className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${
                  loading || !file 
                    ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:shadow-purple-200 hover:scale-[1.02]'
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Processing Report...
                  </>
                ) : (
                  <>
                    Generate Summary
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Result Section */}
          <div className="flex flex-col">
            <div className={`flex-1 bg-white p-8 rounded-3xl shadow-xl border border-slate-100 transition-all ${!summary && !loading ? 'opacity-50 grayscale' : ''}`}>
               <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                 <div className="w-2 h-6 bg-purple-600 rounded-full"></div>
                 AI-Generated Summary
               </h2>

               {loading ? (
                 <div className="flex flex-col items-center justify-center h-64 space-y-4">
                   <div className="relative">
                      <div className="w-16 h-16 border-4 border-purple-100 rounded-full border-t-purple-600 animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center text-purple-600">
                        <FileText size={24} />
                      </div>
                   </div>
                   <p className="text-gray-500 font-medium animate-pulse">Analyzing clinical data...</p>
                 </div>
               ) : summary ? (
                 <div className="prose prose-slate max-w-none">
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-gray-700 leading-relaxed italic shadow-inner relative overflow-hidden">
                       <span className="absolute top-0 left-0 w-1 h-full bg-purple-400"></span>
                       {summary}
                    </div>
                    <div className="mt-6 p-4 rounded-xl bg-blue-50 border border-blue-100 flex items-start gap-3">
                       <AlertCircle className="text-blue-500 shrink-0 mt-0.5" size={18} />
                       <p className="text-xs text-blue-700">
                         <strong>Disclaimer:</strong> This summary is generated by AI and is for informational purposes only. Please consult with a medical professional for clinical decisions.
                       </p>
                    </div>
                 </div>
               ) : (
                 <div className="flex flex-col items-center justify-center h-64 text-center">
                    <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-4">
                      <FileText size={32} />
                    </div>
                    <p className="text-gray-400 max-w-[200px]">Your summary will appear here once processed.</p>
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportSummarizer;
