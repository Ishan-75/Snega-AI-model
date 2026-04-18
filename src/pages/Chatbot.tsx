import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, Sparkles, Mic, MicOff, Video, VideoOff, Pencil, Check, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { cn } from "../lib/utils";
import { getChatResponse } from "../lib/openai";

interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: Date;
  confidence?: number;
  emotion?: string;
}

type HistoryItem = {
  role: "user" | "model";
  content: string;
};

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "model",
      text: "Hi there. I'm your QuantumMind support companion. I'm here to listen and offer support. How are you feeling today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopVideo();
      stopMic();
    };
  }, []);

  // ── Microphone ──────────────────────────────────────────
  const startMic = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Try Chrome.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => prev + (prev ? " " : "") + transcript);
    };
    recognition.onerror = (event: any) => {
      console.error("Speech error:", event.error);
      setIsMicOn(false);
    };
    recognition.onend = () => setIsMicOn(false);
    recognition.start();
    recognitionRef.current = recognition;
    setIsMicOn(true);
  };

  const stopMic = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsMicOn(false);
  };

  const toggleMic = () => isMicOn ? stopMic() : startMic();

  // ── Video ───────────────────────────────────────────────
  const startVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsVideoOn(true);
    } catch (err) {
      alert("Could not access camera. Please allow camera permission.");
      console.error(err);
    }
  };

  const stopVideo = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setIsVideoOn(false);
  };

  const toggleVideo = () => isVideoOn ? stopVideo() : startVideo();

  const buildHistory = (messages: Message[]): HistoryItem[] => {
    const cleaned = [...messages];
    while (cleaned.length > 0 && cleaned[0].role === "model") {
      cleaned.shift();
    }
    return cleaned.map(m => ({
      role: (m.role === "model" ? "model" : "user") as "user" | "model",
      content: m.text,
    }));
  };

  // ── Send message ────────────────────────────────────────
  const handleSend = async (textOverride?: string) => {
    const messageText = textOverride ?? input;
    if (!messageText.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: messageText,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const history = buildHistory(messages);

      const { text, confidence, emotion } = await getChatResponse(messageText, history);

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "model",
        text: text || "No response",
        timestamp: new Date(),
        confidence,
        emotion,
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "model",
          text: `⚠️ ${err.message || "I'm having trouble connecting right now. Please try again."}`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Edit message ────────────────────────────────────────
  const startEdit = (msg: Message) => {
    setEditingId(msg.id);
    setEditText(msg.text);
  };

  const saveEdit = async (msg: Message) => {
    if (!editText.trim()) return;
    // Update the message
    setMessages(prev => {
      const upToUser = prev.slice(0, messages.findIndex(m => m.id === msg.id) + 1);
      const updatedUser = upToUser.map(m => m.id === msg.id ? { ...m, text: editText } : m);
      // If the next message is a bot message, remove it
      const idx = messages.findIndex(m => m.id === msg.id);
      if (prev[idx + 1] && prev[idx + 1].role === 'model') {
        return updatedUser.slice(0, -1); // remove the old bot response
      }
      return updatedUser;
    });
    setEditingId(null);
    // Re-send from this point
    const idx = messages.findIndex(m => m.id === msg.id);
    const historyUpToEdit = buildHistory(messages.slice(0, idx));
    // Remove messages after the edited one and resend
    setIsLoading(true);
    try {
      const { text, confidence, emotion } = await getChatResponse(editText, historyUpToEdit);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "model",
        text,
        timestamp: new Date(),
        confidence,
        emotion,
      }]);
    } catch (err: any) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "model",
        text: `⚠️ ${err.message || "Something went wrong. Please try again."}`,
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const cancelEdit = () => setEditingId(null);

  // ── Confidence bar color ────────────────────────────────
  const getConfidenceColor = (emotion: string) => {
    const map: Record<string, string> = {
      Calm: "bg-emerald-400",
      Hopeful: "bg-teal-400",
      Neutral: "bg-blue-400",
      Anxious: "bg-yellow-400",
      Stressed: "bg-orange-400",
      Sad: "bg-indigo-400",
      Depressed: "bg-red-400",
    };
    return map[emotion] ?? "bg-slate-400";
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">

      {/* Header */}
      <div className="p-6 border-b border-slate-100 bg-indigo-50/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
            <Bot size={22} />
          </div>
          <div>
            <h3 className="font-bold text-indigo-900">Emotional Support Bot</h3>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs text-slate-500 font-medium">Online & Ready to listen</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Video toggle */}
          <button
            onClick={toggleVideo}
            className={cn(
              "p-2 rounded-lg border transition-all",
              isVideoOn
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white text-slate-500 border-slate-200 hover:border-indigo-300"
            )}
            title={isVideoOn ? "Turn off camera" : "Turn on camera"}
          >
            {isVideoOn ? <Video size={18} /> : <VideoOff size={18} />}
          </button>
          <div className="p-2 bg-white rounded-lg border border-slate-200 text-indigo-600">
            <Sparkles size={18} />
          </div>
        </div>
      </div>

      {/* Video preview */}
      <AnimatePresence>
        {isVideoOn && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 180, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="relative overflow-hidden bg-black"
          >
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full animate-pulse">
              LIVE
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex gap-4 max-w-[85%] group",
              msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-1 shadow-sm",
              msg.role === "user" ? "bg-slate-900 text-white" : "bg-indigo-100 text-indigo-600"
            )}>
              {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <div className={cn(
                "p-4 rounded-2xl text-sm leading-relaxed shadow-sm relative",
                msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-tr-none"
                  : "bg-slate-50 text-slate-800 border border-slate-100 rounded-tl-none"
              )}>
                {editingId === msg.id ? (
                  <div className="flex flex-col gap-2">
                    <textarea
                      value={editText}
                      onChange={e => setEditText(e.target.value)}
                      className="w-full bg-white text-slate-800 border border-indigo-300 rounded-lg p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
                      rows={3}
                      autoFocus
                    />
                    <div className="flex gap-2 justify-end">
                      <button onClick={cancelEdit} className="p-1.5 rounded-lg bg-slate-200 text-slate-600 hover:bg-slate-300">
                        <X size={14} />
                      </button>
                      <button onClick={() => saveEdit(msg)} className="p-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">
                        <Check size={14} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="prose prose-sm max-w-none prose-p:leading-relaxed prose-indigo">
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                    <p className={cn(
                      "text-[10px] mt-2 font-medium opacity-50",
                      msg.role === "user" ? "text-right" : "text-left"
                    )}>
                      {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    {/* Edit button for user messages */}
                    {msg.role === "user" && (
                      <button
                        onClick={() => startEdit(msg)}
                        className="absolute -top-2 -left-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-white border border-slate-200 rounded-full shadow-sm text-slate-500 hover:text-indigo-600"
                        title="Edit message"
                      >
                        <Pencil size={11} />
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* Confidence level bar */}
              {msg.role === "model" && msg.confidence !== undefined && (
                <motion.div
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  className="flex items-center gap-2 px-1"
                >
                  <span className="text-[10px] text-slate-400 font-medium w-14 shrink-0">
                    {msg.emotion}
                  </span>
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${msg.confidence}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className={cn("h-full rounded-full", getConfidenceColor(msg.emotion ?? "Neutral"))}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500 w-8 text-right">
                    {msg.confidence}%
                  </span>
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <div className="flex gap-4 mr-auto">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <Bot size={16} />
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl rounded-tl-none border border-slate-100">
              <Loader2 size={18} className="animate-spin text-indigo-600" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-6 border-t border-slate-100 bg-white">
        <div className="relative flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSend()}
            placeholder={isMicOn ? "Listening..." : "Type your message here..."}
            className={cn(
              "flex-1 bg-slate-50 border rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all",
              isMicOn ? "border-red-300 bg-red-50" : "border-slate-200"
            )}
          />
          {/* Mic button */}
          <button
            onClick={toggleMic}
            className={cn(
              "p-4 rounded-2xl transition-all shadow-lg",
              isMicOn
                ? "bg-red-500 text-white shadow-red-100 animate-pulse"
                : "bg-slate-100 text-slate-500 hover:bg-slate-200 shadow-slate-100"
            )}
            title={isMicOn ? "Stop listening" : "Start voice input"}
          >
            {isMicOn ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          {/* Send button */}
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="p-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 transition-all shadow-lg shadow-indigo-100"
          >
            <Send size={20} />
          </button>
        </div>
        {isMicOn && (
          <p className="text-xs text-red-500 mt-2 text-center animate-pulse">
            🎤 Microphone is active — speak now
          </p>
        )}
      </div>
    </div>
  );
}
