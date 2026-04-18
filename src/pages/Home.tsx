import React from 'react';
import { 
  Mic, 
  MessageSquare, 
  TrendingUp, 
  ShieldCheck, 
  ArrowRight,
  Activity,
  Zap,
  Heart,
  BrainCircuit
} from 'lucide-react';
import { motion } from 'motion/react';

interface HomeProps {
  onNavigate: (page: any) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const stats = [
    { label: 'Analyses Done', value: '12', icon: Activity, color: 'text-indigo-600', bg: 'bg-indigo-100' },
    { label: 'Avg. Confidence', value: '88%', icon: Zap, color: 'text-amber-600', bg: 'bg-amber-100' },
    { label: 'Days Active', value: '4', icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-indigo-900 p-12 text-white shadow-2xl shadow-indigo-200">
        <div className="relative z-10 max-w-2xl">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl md:text-5xl font-bold leading-tight mb-6"
          >
            Understand Your Mind Through <span className="text-indigo-300 italic">Quantum NLP</span>
          </motion.h1>
          <p className="text-indigo-100 text-lg mb-8 leading-relaxed">
            Harnessing the power of voice analysis and quantum-inspired emotional state modeling to provide insights into your mental well-being.
          </p>
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => onNavigate('analysis')}
              className="px-8 py-3 bg-white text-indigo-900 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-50 transition-colors"
            >
              Start Voice Analysis <ArrowRight size={20} />
            </button>
            <button 
              onClick={() => onNavigate('chatbot')}
              className="px-8 py-3 bg-indigo-800 text-white border border-indigo-700 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-colors"
            >
              Talk to Support
            </button>
          </div>
        </div>
        
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
          <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-indigo-400 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/2 w-48 h-48 bg-purple-400 rounded-full blur-3xl animate-pulse delay-700" />
        </div>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4"
          >
            <div className={cn("p-4 rounded-xl", stat.bg)}>
              <stat.icon size={24} className={stat.color} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Features Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
              <Mic size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Voice Biomarkers</h3>
          </div>
          <p className="text-slate-600 mb-6 leading-relaxed">
            Our AI analyzes subtle changes in pitch, energy, and speech patterns that are often imperceptible to the human ear but can indicate underlying emotional states.
          </p>
          <ul className="space-y-3">
            {['Pitch Variation', 'Spectral Centroid', 'MFCC Analysis', 'Zero Crossing Rate'].map((item, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-slate-500">
                <ShieldCheck size={16} className="text-emerald-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
              <BrainCircuit size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Quantum-Inspired NLP</h3>
          </div>
          <p className="text-slate-600 mb-6 leading-relaxed">
            Moving beyond binary classifications, we model emotions as probabilistic superpositions in a multi-dimensional Hilbert space for more nuanced insights.
          </p>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex justify-between text-xs font-mono text-slate-400 mb-2">
              <span>STATE VECTOR</span>
              <span>Ψ = α|Normal⟩ + β|Anxious⟩ + γ|Depressed⟩</span>
            </div>
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden flex">
              <div className="h-full bg-emerald-400 w-[70%]" />
              <div className="h-full bg-amber-400 w-[20%]" />
              <div className="h-full bg-blue-400 w-[10%]" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
