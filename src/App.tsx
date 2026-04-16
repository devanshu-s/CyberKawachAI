import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw,
  ExternalLink,
  Clock,
  Newspaper
} from 'lucide-react';
import { geminiService } from './services/geminiService';

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  timestamp: string;
  veracity: 'Real' | 'Fake' | 'Suspicious';
  score: number;
  explanation: string;
}

export default function App() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchNews = async () => {
    setLoading(true);
    try {
      const data = await geminiService.fetchAndAnalyzeIndianNews();
      if (Array.isArray(data)) {
        setNews(data);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.error('Failed to fetch news:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
    const interval = setInterval(fetchNews, 300000); // Refresh every 5 minutes
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-bg text-text-primary font-sans selection:bg-accent/30">
      {/* Header */}
      <header className="h-20 border-b border-border flex items-center justify-between px-8 sticky top-0 bg-bg/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-3 font-bold text-xl tracking-tight">
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center shadow-lg shadow-accent/20">
            <Shield className="text-bg w-5 h-5" />
          </div>
          CyberKawach <span className="text-accent">Live</span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2 text-[10px] font-bold text-text-secondary uppercase tracking-widest">
            <Clock className="w-3 h-3" />
            Last Updated: {lastUpdated.toLocaleTimeString()}
          </div>
          <button 
            onClick={fetchNews}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-white/5 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            Refresh Feed
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-8">
        <div className="mb-12 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 border border-accent/20 rounded-full mb-4">
            <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
            <span className="text-[10px] font-bold text-accent uppercase tracking-widest">Real-time Indian News Integrity Monitor</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Digital Frontier Patrol</h1>
          <p className="text-text-secondary max-w-2xl mx-auto">
            Analyzing live Indian news streams using the BEAMI++ engine. 
            Detecting misinformation, deepfakes, and state-sponsored influence operations in real-time.
          </p>
        </div>

        <div className="space-y-6">
          {loading && news.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
              <p className="text-sm font-medium text-text-secondary animate-pulse">Engaging Forensic Experts...</p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {news.map((item, index) => (
                <NewsCard key={item.id || index} item={item} index={index} />
              ))}
            </AnimatePresence>
          )}
        </div>
      </main>

      <footer className="py-12 border-t border-border mt-20">
        <div className="max-w-4xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-[10px] font-bold text-text-secondary uppercase tracking-widest">
            <Shield className="w-3 h-3" />
            CyberKawach.AI Command Center
          </div>
          <div className="flex gap-8">
            <FooterStat label="Engine" value="BEAMI++ v2.4" />
            <FooterStat label="Region" value="India (Live)" />
            <FooterStat label="Status" value="Secure" />
          </div>
        </div>
      </footer>
    </div>
  );
}

function NewsCard({ item, index }: { item: NewsItem; index: number; key?: React.Key }) {
  const isFake = item.veracity === 'Fake';
  const isSuspicious = item.veracity === 'Suspicious';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-surface border border-border rounded-2xl overflow-hidden hover:border-accent/30 transition-all group"
    >
      <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8">
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-3">
            <span className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-widest ${
              isFake ? 'bg-danger/10 text-danger border border-danger/20' :
              isSuspicious ? 'bg-warning/10 text-warning border border-warning/20' :
              'bg-accent/10 text-accent border border-accent/20'
            }`}>
              {item.veracity}
            </span>
            <span className="text-[10px] font-mono text-text-secondary flex items-center gap-1">
              <Newspaper className="w-3 h-3" />
              {item.source}
            </span>
            <span className="text-[10px] font-mono text-text-secondary">
              {new Date(item.timestamp).toLocaleTimeString()}
            </span>
          </div>

          <h3 className="text-xl font-bold leading-tight group-hover:text-accent transition-colors">
            {item.title}
          </h3>
          
          <p className="text-sm text-text-secondary leading-relaxed">
            {item.summary}
          </p>

          <div className="pt-4 border-t border-border border-dashed">
            <div className="flex items-start gap-3">
              <div className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${
                isFake ? 'bg-danger' : isSuspicious ? 'bg-warning' : 'bg-accent'
              }`} />
              <p className="text-[11px] font-medium text-text-secondary italic">
                <span className="font-bold uppercase tracking-widest text-[9px] not-italic mr-2">AI Verdict:</span>
                {item.explanation}
              </p>
            </div>
          </div>
        </div>

        <div className="md:w-32 flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-border pt-6 md:pt-0 md:pl-8 gap-2">
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                className="text-border"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeDasharray={175.9}
                strokeDashoffset={175.9 * (1 - item.score)}
                className={isFake ? 'text-danger' : isSuspicious ? 'text-warning' : 'text-accent'}
              />
            </svg>
            <span className="absolute text-xs font-mono font-bold">
              {(item.score * 100).toFixed(0)}%
            </span>
          </div>
          <span className="text-[9px] font-bold text-text-secondary uppercase tracking-widest text-center">
            Risk Score
          </span>
          <button className="mt-4 p-2 bg-bg rounded-lg hover:text-accent transition-colors">
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function FooterStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center md:text-left">
      <p className="text-[9px] font-bold text-text-secondary uppercase tracking-widest mb-1">{label}</p>
      <p className="text-xs font-mono font-bold">{value}</p>
    </div>
  );
}
