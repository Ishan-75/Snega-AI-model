import React, { useState, useEffect } from 'react';
import { 
  History as HistoryIcon, 
  Calendar, 
  ChevronRight, 
  Search,
  Filter,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn, formatConfidence, getEmotionColor } from '../lib/utils';

export default function HistoryPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('analysis_history') || '[]');
    setHistory(savedHistory);
  }, []);

  const clearHistory = () => {
    if (confirm("Are you sure you want to clear your analysis history?")) {
      localStorage.removeItem('analysis_history');
      setHistory([]);
    }
  };

  const filteredHistory = history.filter(item => 
    item.prediction.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Analysis History</h1>
          <p className="text-slate-500">Track your emotional well-being over time.</p>
        </div>
        <button 
          onClick={clearHistory}
          className="flex items-center gap-2 text-rose-600 hover:text-rose-700 font-medium text-sm transition-colors"
        >
          <Trash2 size={16} />
          Clear All History
        </button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by emotion..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
        <button className="px-6 py-3 bg-white border border-slate-200 rounded-xl flex items-center gap-2 text-slate-600 font-medium hover:bg-slate-50 transition-all">
          <Filter size={18} />
          Filter
        </button>
      </div>

      {/* History List */}
      <div className="space-y-4">
        {filteredHistory.length > 0 ? (
          filteredHistory.map((item, idx) => (
            <motion.div 
              key={item.id || idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center font-bold text-lg", getEmotionColor(item.prediction))}>
                  {item.prediction[0]}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{item.prediction}</h4>
                  <div className="flex items-center gap-3 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <HistoryIcon size={14} />
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-8">
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Confidence</p>
                  <p className="text-lg font-bold text-slate-700">{formatConfidence(item.confidence)}</p>
                </div>
                <button className="p-2 bg-slate-50 text-slate-400 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-all">
                  <ChevronRight size={20} />
                </button>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
              <HistoryIcon size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No history found</h3>
            <p className="text-slate-500">Start your first voice analysis to see results here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
