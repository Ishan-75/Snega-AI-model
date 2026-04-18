import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  Square, 
  Upload, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  BarChart3,
  Waves,
  Brain
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { cn, formatConfidence, getEmotionColor } from '../lib/utils';
import axios from 'axios';

export default function Analysis() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  
  const timerRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/wav' });
        analyzeAudio(audioBlob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      setError("Microphone access denied. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const analyzeAudio = async (blob: Blob) => {
    setIsAnalyzing(true);
    setError(null);
    
    try {
      // In a real app, we'd upload the file to S3/Cloudinary first
      // For this demo, we send a mock request to our server
      const response = await axios.post('/api/analyze', {
        audioData: "base64_placeholder",
        text: "User voice recording"
      });
      
      setResult(response.data);
      
      // Save to local history (simulating DB)
      const history = JSON.parse(localStorage.getItem('analysis_history') || '[]');
      localStorage.setItem('analysis_history', JSON.stringify([response.data, ...history]));
      
    } catch (err) {
      setError("Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const chartData = result ? result.features.pitch.map((p: number, i: number) => ({
    time: i,
    pitch: p,
    energy: result.features.energy[i] * 100
  })) : [];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">Voice Analysis</h1>
        <p className="text-slate-500">Record a short message (10-30s) describing how you feel today.</p>
      </div>

      {/* Recording Interface */}
      <div className="bg-white p-12 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-8">
        <div className="relative">
          <AnimatePresence>
            {isRecording && (
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1.2, opacity: 0.2 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="absolute inset-0 bg-indigo-500 rounded-full"
              />
            )}
          </AnimatePresence>
          
          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isAnalyzing}
            className={cn(
              "relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl",
              isRecording 
                ? "bg-rose-500 hover:bg-rose-600 text-white" 
                : "bg-indigo-600 hover:bg-indigo-700 text-white disabled:bg-slate-300"
            )}
          >
            {isRecording ? <Square size={32} fill="currentColor" /> : <Mic size={32} />}
          </button>
        </div>

        <div className="text-center">
          <p className={cn(
            "text-2xl font-mono font-bold mb-2",
            isRecording ? "text-rose-500" : "text-slate-400"
          )}>
            {formatTime(recordingTime)}
          </p>
          <p className="text-slate-500 font-medium">
            {isRecording ? "Recording in progress..." : isAnalyzing ? "Analyzing your voice..." : "Click to start recording"}
          </p>
        </div>

        {isAnalyzing && (
          <div className="w-full max-w-md space-y-4">
            <div className="flex items-center justify-between text-sm font-medium text-slate-600">
              <span className="flex items-center gap-2">
                <Loader2 size={16} className="animate-spin text-indigo-600" />
                Extracting MFCC & Pitch...
              </span>
              <span>75%</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: "75%" }}
                className="h-full bg-indigo-600"
              />
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 text-rose-500 bg-rose-50 px-4 py-2 rounded-xl text-sm font-medium">
            <AlertCircle size={16} />
            {error}
          </div>
        )}
      </div>

      {/* Results Section */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Main Result Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className={cn("p-8 rounded-3xl border text-center flex flex-col items-center justify-center space-y-2", getEmotionColor(result.prediction))}>
                <p className="text-sm font-bold uppercase tracking-wider opacity-60">Primary Emotion</p>
                <p className="text-4xl font-black">{result.prediction}</p>
                <div className="flex items-center gap-1 font-bold">
                  <CheckCircle2 size={18} />
                  {formatConfidence(result.confidence)} Confidence
                </div>
              </div>

              <div className="md:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-4">
                  <Brain className="text-purple-600" size={24} />
                  <h3 className="text-xl font-bold text-slate-900">Quantum NLP Insight</h3>
                </div>
                <p className="text-slate-600 mb-4 italic">
                  "The emotional state is currently in a <strong>{result.quantumState.superposition}</strong> superposition with an entanglement factor of <strong>{result.quantumState.entanglement}</strong>."
                </p>
                <div className="flex gap-2">
                  {result.quantumState.vector.map((v: number, i: number) => (
                    <div key={i} className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-500" style={{ width: `${v * 100}%` }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Waves className="text-indigo-600" size={20} />
                    <h3 className="font-bold text-slate-800">Pitch Variation (Hz)</h3>
                  </div>
                  <span className="text-xs font-mono text-slate-400">AVG: {Math.round(result.features.pitch.reduce((a:any,b:any)=>a+b,0)/20)}Hz</span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorPitch" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="time" hide />
                      <YAxis domain={['dataMin - 20', 'dataMax + 20']} hide />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Area type="monotone" dataKey="pitch" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorPitch)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="text-amber-600" size={20} />
                    <h3 className="font-bold text-slate-800">Energy Levels (%)</h3>
                  </div>
                  <span className="text-xs font-mono text-slate-400">TEMPO: {Math.round(result.features.tempo)} BPM</span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="time" hide />
                      <YAxis domain={[0, 100]} hide />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Line type="stepAfter" dataKey="energy" stroke="#f59e0b" strokeWidth={3} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <button 
                onClick={() => setResult(null)}
                className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
              >
                New Analysis
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
