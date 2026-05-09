import React, { useState } from 'react';
import { 
  Globe, 
  Search, 
  Loader2, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert, 
  Info,
  ChevronRight,
  Zap,
  Trash2,
  ExternalLink,
  Terminal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Type } from "@google/genai";
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Finding, Severity } from '../types';

export default function WebScanner() {
  const [url, setUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState<Finding[]>([]);
  const [scanningStatus, setScanningStatus] = useState('');
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [isTriagingAll, setIsTriagingAll] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const saveScanResults = async () => {
    if (results.length === 0 || !auth.currentUser) return;
    setIsSaving(true);
    try {
      await addDoc(collection(db, 'scans'), {
        userId: auth.currentUser.uid,
        type: 'web',
        target: url,
        findings: results,
        timestamp: serverTimestamp()
      });
      alert('Security audit archived to command center.');
    } catch (error) {
       console.error("Save failed", error);
    } finally {
      setIsSaving(false);
    }
  };
  
  // Advanced Options
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [scanDepth, setScanDepth] = useState(1);
  const [timeout, setTimeoutVal] = useState(8000);
  const [categories, setCategories] = useState({
    recon: true,
    headers: true,
    injection: true,
    auth: true,
    info: true
  });

  const startScan = async () => {
    if (!url) return;
    setIsScanning(true);
    setResults([]);
    setScanningStatus('Initializing probes...');

    try {
      // Simulate real-time progress for UX
      setTimeout(() => setScanningStatus('Crawling directory structure...'), 800);
      setTimeout(() => setScanningStatus('Fuzzing security headers...'), 1600);
      setTimeout(() => setScanningStatus('Testing injection vectors...'), 2400);

      const response = await fetch('/api/scan/web', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          url: url.startsWith('http') ? url : `https://${url}`,
          options: {
            depth: scanDepth,
            timeout: timeout,
            categories: Object.keys(categories).filter(k => (categories as any)[k])
          }
        })
      });

      const data = await response.json();
      if (data.results) {
        setResults(data.results);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsScanning(false);
      setScanningStatus('');
    }
  };

  const getSeverityColor = (sev: string) => {
    switch(sev) {
      case 'High': return 'text-red-400 border-red-500/20 bg-red-500/10 border-l-red-500';
      case 'Medium': return 'text-yellow-400 border-yellow-500/20 bg-yellow-500/10 border-l-yellow-500';
      case 'Low': return 'text-blue-400 border-blue-500/20 bg-blue-500/10 border-l-blue-500';
      default: return 'text-slate-400 border-slate-700/20 bg-slate-800/10 border-l-slate-500';
    }
  };

  const analyzeWithAI = async (finding: Finding) => {
    setAnalyzingId(finding.id);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Conduct a deep security triage for this finding. Evaluate the business risk and provide a technical remediation plan.
        
        Finding Name: ${finding.name}
        Evidence/Impact: ${finding.evidence}
        Severity: ${finding.severity}
        Vector: Web Application Security
        
        Provide the response in the following JSON structure:
        {
          "exploitScenario": "Detailed walkthrough of how an attacker might use this",
          "riskAssessment": "Risk level (1-10) with justification",
          "remediation": "Technical implementation steps for engineers",
          "aiAdvice": "STAKEHOLDER SUMMARY: High-level overview of the finding and its specific implications for business stakeholders, including potential regulatory or financial impacts."
        }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              exploitScenario: { type: Type.STRING },
              riskAssessment: { type: Type.STRING },
              remediation: { type: Type.STRING },
              aiAdvice: { type: Type.STRING }
            },
            required: ["exploitScenario", "riskAssessment", "remediation", "aiAdvice"]
          }
        }
      });
      
      const adviceData = JSON.parse(response.text);
      setResults(prev => prev.map(r => r.id === finding.id ? { 
        ...r, 
        ...adviceData,
        isTriaged: true 
      } : r));
    } catch (error) {
       console.error("AI Analysis failed", error);
    } finally {
      setAnalyzingId(null);
    }
  };

  const triageAll = async () => {
    if (results.length === 0) return;
    setIsTriagingAll(true);
    for (const finding of results) {
      if (!finding.isTriaged) {
        await analyzeWithAI(finding);
      }
    }
    setIsTriagingAll(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      <div className="border-b border-slate-800 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest text-blue-500 font-bold mb-1 block">Vector: Web Application</label>
          <h2 className="text-3xl font-black tracking-tighter uppercase leading-tight flex items-center gap-3">
            WEB <span className="text-blue-400">PENTEST ENGINE</span>
          </h2>
          <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest mt-1">
            Build 4.2.0-Alpha | System-Deep Probing Active
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-900 border border-slate-800 rounded text-[10px] font-bold text-slate-400 uppercase tracking-widest">
           <Zap size={12} className="text-yellow-500" />
           Heuristic Analysis Enabled
        </div>
      </div>

      {/* Input Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row gap-4 relative z-10">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="TARGET DESIGNATION (e.g., example.com)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg py-4 pl-12 pr-4 focus:outline-none focus:border-blue-500 transition-all font-mono text-sm tracking-tight"
            />
          </div>
          <button 
            onClick={startScan}
            disabled={isScanning || !url}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-lg transition-all shadow-[0_0_20px_rgba(37,99,235,0.2)] flex items-center gap-2 whitespace-nowrap text-xs uppercase tracking-widest"
          >
            {isScanning ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} />}
            {isScanning ? 'Scan Active' : 'Initiate Probe'}
          </button>
        </div>

        <div className="mt-4">
          <button 
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-blue-400 transition-colors"
          >
            <ChevronRight size={14} className={`transition-transform ${showAdvanced ? 'rotate-90' : ''}`} />
            Advanced Configuration
          </button>
          
          <AnimatePresence>
            {showAdvanced && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Depth control */}
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Scan Depth (Recursive)</label>
                    <div className="flex items-center gap-4">
                      <input 
                        type="range" 
                        min="1" 
                        max="5" 
                        value={scanDepth} 
                        onChange={(e) => setScanDepth(parseInt(e.target.value))}
                        className="flex-1 accent-blue-600"
                      />
                      <span className="text-xs font-mono text-blue-400 font-bold">{scanDepth} LVL</span>
                    </div>
                  </div>

                  {/* Timeout control */}
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Network Timeout (ms)</label>
                    <select 
                      value={timeout}
                      onChange={(e) => setTimeoutVal(parseInt(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs font-mono text-slate-400 focus:outline-none focus:border-blue-500"
                    >
                      <option value={3000}>3000ms (Fast)</option>
                      <option value={8000}>8000ms (Normal)</option>
                      <option value={15000}>15000ms (Deep)</option>
                    </select>
                  </div>

                  {/* Category Selection */}
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Target Modules</label>
                    <div className="flex flex-wrap gap-2">
                      {Object.keys(categories).map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setCategories(prev => ({ ...prev, [cat]: !(prev as any)[cat] }))}
                          className={`px-2 py-1 rounded border text-[9px] font-bold uppercase transition-all ${(categories as any)[cat] ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : 'bg-slate-950 border-slate-800 text-slate-600'}`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {isScanning && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex items-center gap-3 text-blue-400 font-mono text-[10px] uppercase tracking-widest"
          >
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping"></span>
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping [animation-delay:0.4s]"></span>
            </div>
            <span>{scanningStatus}</span>
          </motion.div>
        )}
      </div>

      {/* Results Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <Terminal size={14} className="text-blue-500" />
            Detected Intelligence <span className="text-slate-600">[{results.length}]</span>
          </h3>
          {results.length > 0 && (
            <div className="flex items-center gap-4">
              <button 
                onClick={saveScanResults}
                disabled={isSaving}
                className="text-[10px] text-green-400 hover:text-green-300 transition-colors flex items-center gap-1.5 font-bold uppercase tracking-widest disabled:opacity-50"
              >
                {isSaving ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
                {isSaving ? 'Archiving...' : 'Archive Report'}
              </button>
              <button 
                onClick={triageAll}
                disabled={isTriagingAll}
                className="text-[10px] text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1.5 font-bold uppercase tracking-widest disabled:opacity-50"
              >
                {isTriagingAll ? <Loader2 size={12} className="animate-spin" /> : <ShieldAlert size={12} />}
                {isTriagingAll ? 'Triaging...' : 'AI Triage All'}
              </button>
              <button 
                onClick={() => setResults([])}
                className="text-[10px] text-slate-600 hover:text-red-400 transition-colors flex items-center gap-1 font-bold uppercase tracking-widest"
              >
                <Trash2 size={12} />
                Purge Logs
              </button>
            </div>
          )}
        </div>

        <AnimatePresence>
          {results.length === 0 && !isScanning && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="border border-slate-800 rounded-xl py-24 text-center bg-slate-900/30"
            >
              <div className="text-slate-700 mb-4 flex justify-center">
                <Search size={48} className="opacity-10" />
              </div>
              <p className="text-slate-600 font-mono uppercase tracking-widest text-[10px] font-bold">Awaiting target designation for heuristic scan...</p>
            </motion.div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {results.map((finding, idx) => (
              <motion.div 
                key={finding.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`bg-slate-900 border border-slate-800 border-l-2 rounded-xl overflow-hidden group hover:border-slate-700 transition-all ${getSeverityColor(finding.severity)}`}
              >
                <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-start gap-4">
                    <div className="mt-1 p-2 bg-slate-950 rounded-lg border border-slate-800">
                      {finding.severity === 'High' ? <ShieldAlert size={18} className="text-red-500" /> : 
                       finding.severity === 'Medium' ? <AlertTriangle size={18} className="text-yellow-500" /> :
                       <Info size={18} className="text-blue-500" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className="font-bold text-base text-slate-200">{finding.name}</h4>
                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border uppercase tracking-widest ${getSeverityColor(finding.severity).replace('border-l-', 'non-existent-')}`}>
                          {finding.severity}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-mono break-all">{finding.evidence}</p>
                      {finding.link && (
                        <a 
                          href={finding.link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-2 text-[10px] text-blue-400 hover:text-blue-300 font-bold uppercase tracking-widest transition-colors"
                        >
                          <ExternalLink size={10} />
                          Review Guide / CVE
                        </a>
                      )}
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => analyzeWithAI(finding)}
                    disabled={analyzingId === finding.id}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-blue-400 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all disabled:opacity-50"
                  >
                    {analyzingId === finding.id ? <Loader2 size={12} className="animate-spin" /> : <Zap size={12} />}
                    {finding.aiAdvice ? 'Refresh AI' : 'AI Analysis'}
                  </button>
                </div>

                {finding.aiAdvice && (
                  <div className="px-6 pb-6 pt-0 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Exploit Scenario */}
                      <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 relative">
                        <div className="absolute -top-2.5 left-4 px-2 bg-slate-900 border border-slate-800 rounded text-[8px] font-black text-red-400 tracking-widest uppercase">
                          Attack Vector Scenario
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                          {finding.exploitScenario}
                        </p>
                      </div>

                      {/* Risk Assessment */}
                      <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 relative">
                        <div className="absolute -top-2.5 left-4 px-2 bg-slate-900 border border-slate-800 rounded text-[8px] font-black text-yellow-400 tracking-widest uppercase">
                          Business Risk Profile
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                          {finding.riskAssessment}
                        </p>
                      </div>
                    </div>

                    {/* Remediation */}
                    <div className="bg-slate-950 border border-slate-800 rounded-lg p-5 relative">
                      <div className="absolute -top-2.5 left-4 px-2 bg-slate-900 border border-slate-800 rounded text-[9px] font-black text-blue-400 tracking-widest uppercase">
                        Engineering Remediation Pipeline
                      </div>
                      <div className="text-[11px] text-slate-300 leading-relaxed font-mono whitespace-pre-wrap mt-2 terminal-scroll overflow-auto max-h-[200px]">
                        {finding.remediation}
                      </div>
                    </div>

                    <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg p-3">
                       <p className="text-[10px] text-blue-300/80 italic">
                         <span className="font-bold mr-2 uppercase tracking-wide">Stakeholder Implications:</span>
                         {finding.aiAdvice}
                       </p>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      </div>
    </div>
  );
}
