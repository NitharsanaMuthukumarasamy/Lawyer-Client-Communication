import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Send,
  Sparkles,
  User,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  FileText,
  Clock,
  RotateCcw,
} from 'lucide-react';
import api from '../../services/api';

const AIChatbotPage = () => {
  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: `Hello! I am JurisLink AI, your preliminary legal triage assistant.\n\nDescribe your legal grievance or situation in your own words, and I will help:\n1. Identify the relevant practice area (e.g., Property Disputes, Cybercrime, Family Law).\n2. Highlight key evidence and documents you should assemble.\n3. Formulate the core questions to present to verified advocates.`,
      metadata: { isDemoMode: false, source: 'JurisLink Engine' },
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [complaints, setComplaints] = useState([]);
  const [selectedComplaintId, setSelectedComplaintId] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Fetch client complaints for context dropdown
    const fetchComplaints = async () => {
      try {
        const res = await api.get('/complaints/my');
        if (res.data.success) {
          setComplaints(res.data.complaints);
        }
      } catch (err) {
        console.error('Failed to load complaints for AI context:', err);
      }
    };
    fetchComplaints();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend = null) => {
    const text = textToSend || input;
    if (!text || !text.trim()) return;

    const userMessage = { sender: 'user', text };
    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', {
        message: text,
        complaintId: selectedComplaintId || undefined,
      });

      if (res.data.success) {
        setIsDemoMode(res.data.isDemoMode);
        setMessages((prev) => [
          ...prev,
          {
            sender: 'assistant',
            text: res.data.reply,
            metadata: {
              isDemoMode: res.data.isDemoMode,
              suggestedCategory: res.data.suggestedCategory,
              source: res.data.source,
            },
          },
        ]);
      }
    } catch (err) {
      console.error('AI chat failed:', err);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: 'I apologize, but our legal triage service encountered a momentary connection interruption. Please try again.',
          metadata: { isDemoMode: true },
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPrompt = (promptText) => {
    handleSend(promptText);
  };

  const clearChat = () => {
    setMessages([
      {
        sender: 'assistant',
        text: 'Chat history reset. How may I assist your preliminary case triage today?',
        metadata: { isDemoMode: false },
      },
    ]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 flex flex-col h-[calc(100vh-140px)]">
      {/* Header Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-navy-950 text-gold-400">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-serif font-bold text-navy-950 flex items-center space-x-2">
              <span>JurisLink AI Legal Assistant</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-sans font-semibold">
                Triage Mode
              </span>
            </h1>
            <p className="text-xs text-slate-500">
              Objective problem categorization, clarifying guidance, and advocate shortlisting.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Active Complaint Context Selector */}
          {complaints.length > 0 && (
            <select
              value={selectedComplaintId}
              onChange={(e) => setSelectedComplaintId(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 max-w-[180px] truncate"
            >
              <option value="">General Inquiry (No case)</option>
              {complaints.map((c) => (
                <option key={c._id} value={c._id}>
                  Case: {c.referenceId} ({c.legalCategory})
                </option>
              ))}
            </select>
          )}

          <button
            onClick={clearChat}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
            title="Clear Chat History"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Demo Mode / AI Source Banner */}
      <div className="bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl text-xs text-amber-900 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            {isDemoMode
              ? 'Demo Mode Active: Rule-based triage active. Set GEMINI_API_KEY in server/.env for live LLM.'
              : 'Live LLM Active: Grounded with Google Gemini AI.'}
          </span>
        </div>
        <span className="text-[10px] text-amber-700 font-medium">Informational only — Not formal legal advice</span>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 overflow-y-auto space-y-4">
        {messages.map((m, idx) => {
          const isUser = m.sender === 'user';
          return (
            <div
              key={idx}
              className={`flex items-start space-x-3 ${
                isUser ? 'flex-row-reverse space-x-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                  isUser
                    ? 'bg-navy-900 text-white'
                    : 'bg-gold-500 text-navy-950 shadow-sm'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[82%] sm:max-w-[75%] rounded-2xl p-4 text-xs leading-relaxed ${
                  isUser
                    ? 'bg-navy-900 text-white rounded-tr-none'
                    : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none whitespace-pre-line'
                }`}
              >
                {m.text}

                {/* Quick CTA to submit complaint if category suggested */}
                {m.metadata?.suggestedCategory && (
                  <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between">
                    <span className="font-semibold text-navy-900">
                      Category: {m.metadata.suggestedCategory}
                    </span>
                    <Link
                      to="/client/complaints/new"
                      className="px-3 py-1 bg-navy-900 text-white font-bold rounded-lg hover:bg-navy-800 transition-colors flex items-center space-x-1"
                    >
                      <span>File Complaint</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-gold-500 text-navy-950 flex items-center justify-center text-xs">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-3.5 text-xs text-slate-500 flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce"></div>
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]"></div>
              <span className="ml-1 text-[11px]">Evaluating legal parameters...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 shrink-0 text-xs">
        <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold whitespace-nowrap">
          Suggestions:
        </span>
        {[
          'Neighbor broke boundary wall on my plot',
          'Company terminated me without paying notice pay',
          'Bank refused refund for unauthorized UPI transaction',
          'Builder delayed flat handover by 2 years',
        ].map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleQuickPrompt(prompt)}
            className="px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center space-x-2 shrink-0 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe your legal situation or ask how to proceed..."
          className="flex-1 px-4 py-2 text-xs focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="p-2.5 rounded-xl bg-navy-900 text-gold-400 hover:bg-navy-800 disabled:opacity-40 transition-all shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

export default AIChatbotPage;
