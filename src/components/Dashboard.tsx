import React from 'react';
import { ShieldAlert, Zap, Globe, Smartphone, Activity, BarChart2, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  onStartScan: () => void;
}

export default function Dashboard({ onStartScan }: DashboardProps) {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-800 pb-8">
        <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-widest text-blue-500 font-bold">Operation: Sentinel Overview</label>
          <h1 className="text-4xl font-black tracking-tighter uppercase leading-tight">
            SECURITY <span className="text-blue-400">COMMAND CENTER</span>
          </h1>
          <p className="text-slate-400 max-w-xl text-sm leading-relaxed">
            Autonomous vulnerability discovery and remediation platform. 
            Deploying AI-enhanced probes across multi-vector attack surfaces.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg">
             <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Total Exploits</div>
             <div className="text-xl font-mono text-blue-400">50 MODULES</div>
          </div>
          <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg">
             <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Triage Rate</div>
             <div className="text-xl font-mono text-green-400">100% SECURE</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl relative group">
          <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2">Tests Progress</div>
          <div className="text-3xl font-mono font-bold tracking-tighter">34/50</div>
          <div className="w-full bg-slate-800 h-1.5 mt-3 rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full w-[68%] transition-all duration-1000 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
          </div>
          <div className="mt-2 text-[10px] text-blue-400 font-mono tracking-tighter uppercase">68% Deployment Phase</div>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl">
          <div className="text-red-400 text-[10px] font-bold uppercase tracking-widest mb-2">Critical Leaks</div>
          <div className="text-3xl font-mono font-bold tracking-tighter">04</div>
          <div className="text-[10px] text-red-500/80 mt-2 font-bold uppercase tracking-tighter">Immediate Patch Required</div>
        </div>

        <StatCard 
          icon={<AlertTriangle className="text-yellow-400" size={16} />} 
          label="Medium Warnings" 
          value="12" 
          subText="High Risk Exposure"
          color="text-yellow-400"
        />

        <StatCard 
          icon={<ShieldAlert className="text-green-400" size={16} />} 
          label="Validated Secure" 
          value="18" 
          subText="Passed Integration"
          color="text-green-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl flex flex-col overflow-hidden shadow-2xl">
          <div className="px-5 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
            <h3 className="text-xs font-bold flex items-center uppercase tracking-widest text-slate-300">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse mr-2"></span>
              Live Intelligence Stream
            </h3>
            <div className="flex space-x-1.5">
               <div className="w-2 h-2 rounded-full bg-slate-800"></div>
               <div className="w-2 h-2 rounded-full bg-slate-800"></div>
               <div className="w-2 h-2 rounded-full bg-slate-800"></div>
            </div>
          </div>
          <div className="flex-1 p-5 font-mono text-[11px] leading-relaxed terminal-scroll overflow-y-auto max-h-[300px]">
            <LogLine time="14:22:01" color="text-blue-400" text="INITIALIZING: Pentest Framework v4.2.1..." bg />
            <LogLine time="14:22:05" color="text-slate-500" text="TARGET_RESOLVED: 104.22.12.81 (AWS Edge Environment)" />
            <LogLine time="14:22:08" color="text-slate-500" text="MODULE_LOAD: Injection (SQLi, NoSQLi, Template Injection)" />
            <LogLine time="14:23:12" color="text-green-500" text="PASS: Cross-Site Scripting (Reflected) - No execution" />
            <LogLine time="14:24:45" color="text-yellow-500" text="WARN: Directory Traversal - Path disclosure risk" />
            <LogLine time="14:25:33" color="text-red-500" text="CRITICAL: Blind SQL Injection - Match on 'uid' param" bg />
            <LogLine time="14:26:01" color="text-slate-500" text="MODULE_LOAD: APK_MANIFEST_AUDIT_PROBE" />
            <LogLine time="14:26:05" color="text-slate-500" text="APK_ANALYSIS: Permissions check... 'READ_SMS' detected." />
            <LogLine time="14:27:10" color="text-blue-300" text="INTERCEPT: POST /api/v2/auth/login [401 Unauthorized]" />
            <LogLine time="14:28:15" color="text-slate-600" text="DEBUG: Testing JWT weak signature validation keys..." />
            <LogLine time="14:30:10" color="text-green-500" text="PASS: CORS Policy - Strict origin matching enforced" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
          <div>
             <h3 className="text-sm font-bold mb-4 uppercase tracking-widest text-slate-300">Quick Access</h3>
             <p className="text-slate-500 text-xs mb-8 leading-relaxed">
               Execute automated vulnerability discovery across 50 standardized test vectors.
             </p>
          </div>
          <button 
            onClick={onStartScan}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-all shadow-[0_0_20px_rgba(37,99,235,0.2)] uppercase tracking-widest flex items-center justify-center gap-2"
          >
            LAUNCH WEB SCANNER
            <Globe size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subText, color }: any) {
  return (
    <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl group hover:border-slate-700 transition-all">
      <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
        {icon}
        {label}
      </div>
      <div className="text-3xl font-mono font-bold tracking-tighter">{value}</div>
      <div className={`text-[10px] font-bold uppercase tracking-tighter mt-2 ${color}/80`}>{subText}</div>
    </div>
  );
}

function LogLine({ time, text, color, bg }: { time: string, text: string, color: string, bg?: boolean }) {
  return (
    <div className={`flex items-start gap-4 py-0.5 px-2 -mx-2 hover:bg-slate-800/30 transition-colors ${bg ? 'bg-slate-800/20' : ''}`}>
      <span className="text-slate-600 shrink-0 select-none">[{time}]</span>
      <span className={`${color} font-bold`}>{text}</span>
    </div>
  );
}
