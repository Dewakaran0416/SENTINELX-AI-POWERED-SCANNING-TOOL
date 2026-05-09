import React, { useState, useRef } from 'react';
import { Smartphone, FileCode, CheckCircle2, AlertTriangle, ShieldAlert, Zap, Loader2, Trash2, Upload, FileUp, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Type } from "@google/genai";
import { Finding } from '../types';

export default function APKScanner() {
  const [manifest, setManifest] = useState('');
  const [strings, setStrings] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState<Finding[]>([]);
  const [uploadingManifest, setUploadingManifest] = useState(false);
  const [uploadingStrings, setUploadingStrings] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);

  const manifestInputRef = useRef<HTMLInputElement>(null);
  const stringsInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'manifest' | 'strings') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === 'manifest') setUploadingManifest(true);
    else setUploadingStrings(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (type === 'manifest') {
        setManifest(content);
        setUploadingManifest(false);
      } else {
        setStrings(content);
        setUploadingStrings(false);
      }
    };
    reader.readAsText(file);
  };

  const analyzeWithAI = async (finding: Finding) => {
    setAnalyzingId(finding.id);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Conduct a deep mobile security triage for this APK finding. 
        
        Finding Name: ${finding.name}
        Evidence/Impact: ${finding.evidence}
        Severity: ${finding.severity}
        Vector: Android APK Static Analysis
        
        Provide the response in the following JSON structure:
        {
          "exploitScenario": "Detailed walkthrough of how an attacker might use this (e.g. data theft via backup)",
          "riskAssessment": "Risk level (1-10) with justification based on Android security model",
          "remediation": "Technical implementation steps for Android developers (Java/Kotlin/XML)",
          "aiAdvice": "High-level summary for team leads"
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

  const runAnalysis = async () => {
    if (!manifest && !strings) return;
    setIsScanning(true);
    setResults([]);

    try {
      const response = await fetch('/api/scan/apk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ manifest, config: strings })
      });
      const data = await response.json();
      
      // Simulate deep analysis latency
      setTimeout(() => {
        setResults(data.results);
        setIsScanning(false);
      }, 1500);
    } catch (error) {
      console.error(error);
      setIsScanning(false);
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

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      <div className="border-b border-slate-800 pb-6">
        <label className="text-[10px] uppercase tracking-widest text-blue-500 font-bold mb-1 block">Vector: Mobile / APK</label>
        <h2 className="text-3xl font-black tracking-tighter uppercase leading-tight flex items-center gap-3">
          APK <span className="text-blue-400">STATIC ANALYSIS</span>
        </h2>
        <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest mt-1">
          Internal Manifest & Source Code Auditor
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">AndroidManifest.xml</label>
            <button 
              onClick={() => manifestInputRef.current?.click()}
              className="text-[10px] flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-bold uppercase tracking-widest transition-colors"
            >
              {uploadingManifest ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
              Upload File
            </button>
            <input 
              type="file" 
              className="hidden" 
              ref={manifestInputRef} 
              accept=".xml" 
              onChange={(e) => handleFileUpload(e, 'manifest')} 
            />
          </div>
          <div className="relative group">
            <textarea 
              value={manifest}
              onChange={(e) => setManifest(e.target.value)}
              placeholder='Paste AndroidManifest.xml or upload file...'
              className="w-full h-72 bg-slate-900 border border-slate-800 rounded-xl p-5 font-mono text-xs text-slate-400 focus:outline-none focus:border-blue-500 transition-all resize-none terminal-scroll"
            />
            <AnimatePresence>
              {uploadingManifest && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center gap-3"
                >
                  <FileUp size={32} className="text-blue-500 animate-bounce" />
                  <span className="text-[10px] font-mono font-bold text-blue-400 uppercase tracking-widest">Reading Artifact...</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Strings / Configuration</label>
            <button 
              onClick={() => stringsInputRef.current?.click()}
              className="text-[10px] flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-bold uppercase tracking-widest transition-colors"
            >
              {uploadingStrings ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
              Upload File
            </button>
            <input 
              type="file" 
              className="hidden" 
              ref={stringsInputRef} 
              accept=".xml,.json,.txt" 
              onChange={(e) => handleFileUpload(e, 'strings')} 
            />
          </div>
          <div className="relative group">
            <textarea 
              value={strings}
              onChange={(e) => setStrings(e.target.value)}
              placeholder='Paste strings.xml or upload configuration file...'
              className="w-full h-72 bg-slate-900 border border-slate-800 rounded-xl p-5 font-mono text-xs text-slate-400 focus:outline-none focus:border-blue-500 transition-all resize-none terminal-scroll"
            />
            <AnimatePresence>
              {uploadingStrings && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center gap-3"
                >
                  <FileUp size={32} className="text-blue-500 animate-bounce" />
                  <span className="text-[10px] font-mono font-bold text-blue-400 uppercase tracking-widest">Reading Artifact...</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <button 
          onClick={runAnalysis}
          disabled={isScanning || (!manifest && !strings)}
          className="px-16 py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-lg transition-all shadow-[0_0_20px_rgba(37,99,235,0.2)] flex items-center gap-3 uppercase tracking-widest text-xs"
        >
          {isScanning ? <Loader2 className="animate-spin" size={16} /> : <ShieldAlert size={16} />}
          {isScanning ? 'Probing Assets...' : 'Launch Source Audit'}
        </button>
      </div>

      {/* Results */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-slate-400 flex items-center gap-2">
            Audit Findings <span className="text-slate-600">[{results.length}]</span>
          </h3>
          {results.length > 0 && (
            <div className="flex items-center gap-4">
               <button 
                onClick={() => setResults([])} 
                className="text-[10px] text-slate-600 hover:text-red-400 flex items-center gap-1 font-bold uppercase tracking-widest"
              >
                <Trash2 size={12} /> Purge Audit
              </button>
            </div>
          )}
        </div>

        <AnimatePresence>
          {results.length === 0 && !isScanning && (
            <div className="border border-slate-800 rounded-xl py-24 text-center bg-slate-900/30">
               <FileCode size={48} className="mx-auto opacity-10 mb-4" />
               <p className="font-mono uppercase tracking-widest text-[10px] text-slate-600 font-bold">Metadata input required for source analysis...</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {results.map((finding) => (
              <motion.div 
                key={finding.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`bg-slate-900 border border-slate-800 border-l-2 rounded-xl overflow-hidden group hover:border-slate-700 transition-all ${getSeverityColor(finding.severity)}`}
              >
                <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                   <div className="flex items-start gap-4">
                      <div className="mt-1 p-2 bg-slate-950 rounded-lg border border-slate-800 text-slate-400">
                         {finding.severity === 'High' ? <ShieldAlert size={18} className="text-red-500" /> : <AlertTriangle size={18} className="text-yellow-500" />}
                      </div>
                      <div className="flex-1">
                         <div className="flex items-center gap-3 mb-1">
                           <h4 className="font-bold text-base text-slate-200">{finding.name}</h4>
                           <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border uppercase tracking-widest ${getSeverityColor(finding.severity).replace('border-l-', 'non-existent-')}`}>
                             {finding.severity}
                           </span>
                         </div>
                         <p className="text-[11px] text-slate-500 font-mono leading-relaxed mb-4">{finding.evidence}</p>
                         <div className="flex gap-2">
                            <span className="text-[9px] font-bold px-2 py-1 bg-slate-950 border border-slate-800 rounded text-slate-500 font-mono">CWE-200</span>
                            <span className="text-[9px] font-bold px-2 py-1 bg-slate-950 border border-slate-800 rounded text-slate-500 font-mono">OWASP-M1</span>
                         </div>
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
                      <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 relative">
                        <div className="absolute -top-2.5 left-4 px-2 bg-slate-900 border border-slate-800 rounded text-[8px] font-black text-red-400 tracking-widest uppercase">
                          Exploit Scenario
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                          {finding.exploitScenario}
                        </p>
                      </div>

                      <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 relative">
                        <div className="absolute -top-2.5 left-4 px-2 bg-slate-900 border border-slate-800 rounded text-[8px] font-black text-yellow-400 tracking-widest uppercase">
                          Android Risk Model
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                          {finding.riskAssessment}
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-950 border border-slate-800 rounded-lg p-5 relative">
                      <div className="absolute -top-2.5 left-4 px-2 bg-slate-900 border border-slate-800 rounded text-[9px] font-black text-blue-400 tracking-widest uppercase">
                        Technical Remediation
                      </div>
                      <div className="text-[11px] text-slate-300 leading-relaxed font-mono whitespace-pre-wrap mt-2 terminal-scroll overflow-auto max-h-[200px]">
                        {finding.remediation}
                      </div>
                    </div>

                    <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg p-3">
                       <p className="text-[10px] text-blue-300/80 italic">
                         <span className="font-bold mr-2">EXECUTIVE SUMMARY:</span>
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
