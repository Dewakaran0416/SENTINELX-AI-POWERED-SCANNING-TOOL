import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Terminal, 
  Scan, 
  Smartphone, 
  FileText, 
  ChevronRight,
  Shield,
  LogOut,
  User as UserIcon,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import WebScanner from './components/WebScanner';
import APKScanner from './components/APKScanner';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Pricing from './components/Pricing';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'web' | 'apk' | 'reports' | 'pricing'>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Sync user profile to Firestore
        const userRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
          await setDoc(userRef, {
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL,
            createdAt: serverTimestamp()
          });
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-slate-950 flex items-center justify-center hacker-grid">
        <div className="flex flex-col items-center gap-4">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="p-3 bg-blue-600/20 border border-blue-500/30 rounded-xl"
          >
            <Shield className="w-8 h-8 text-blue-500" />
          </motion.div>
          <span className="text-[10px] uppercase font-black text-blue-500 tracking-[0.3em] animate-pulse">Initializing Security Layers...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-200 overflow-hidden hacker-grid font-sans">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900 z-50">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-blue-600 rounded-lg shadow-[0_0_15px_rgba(37,99,235,0.4)]">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold tracking-tight text-white uppercase">
              SENTINEL<span className="text-blue-400 font-light underline decoration-blue-500/50">X</span> PEN-SUITE
            </h1>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold mt-0.5">
              <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400">v4.2.1 Stable</span>
              <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded bg-green-900/30 text-green-400 border border-green-800/50">
                <span className="w-1 h-1 rounded-full bg-green-400 animate-pulse"></span>
                System Active
              </div>
            </div>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          <div className="flex items-center gap-4 border-r border-slate-800 pr-8">
            {user.photoURL ? (
              <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full border border-blue-500/30" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                <UserIcon size={14} className="text-slate-400" />
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-white text-[11px] font-bold font-mono">{user.displayName || user.email?.split('@')[0]}</span>
              <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Level 1 Admin</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/5 rounded-lg transition-all"
          >
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Sidebar */}
        <motion.aside 
          initial={false}
          animate={{ width: isSidebarOpen ? 260 : 80 }}
          className="border-r border-slate-800 bg-slate-900/50 flex flex-col transition-all duration-300 z-40"
        >
          <div className="p-4 border-b border-slate-800/50">
            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Testing Environment</label>
            <div className="mt-4 space-y-1">
              <NavItem 
                icon={<Terminal size={18} />} 
                label="Dashboard" 
                isActive={activeTab === 'dashboard'} 
                onClick={() => setActiveTab('dashboard')} 
                collapsed={!isSidebarOpen}
              />
              <NavItem 
                icon={<Scan size={18} />} 
                label="Web Pen-Test" 
                isActive={activeTab === 'web'} 
                onClick={() => setActiveTab('web')} 
                collapsed={!isSidebarOpen}
              />
              <NavItem 
                icon={<Smartphone size={18} />} 
                label="APK Audit" 
                isActive={activeTab === 'apk'} 
                onClick={() => setActiveTab('apk')} 
                collapsed={!isSidebarOpen}
              />
              <NavItem 
                icon={<FileText size={18} />} 
                label="Export Reports" 
                isActive={activeTab === 'reports'} 
                onClick={() => setActiveTab('reports')} 
                collapsed={!isSidebarOpen}
              />
              <NavItem 
                icon={<ShieldCheck size={18} />} 
                label="License Tiers" 
                isActive={activeTab === 'pricing'} 
                onClick={() => setActiveTab('pricing')} 
                collapsed={!isSidebarOpen}
              />
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4 custom-scrollbar">
            {isSidebarOpen && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Modules (50 Total)</label>
                  <div className="mt-3 space-y-2 text-[11px] font-mono">
                    <ModuleItem label="Auth / Session" count={12} color="bg-green-500" />
                    <ModuleItem label="Injection Vectors" count={10} color="bg-blue-500" />
                    <ModuleItem label="Access Control" count={8} color="bg-yellow-500" />
                    <ModuleItem label="Deserialization" count={5} color="bg-slate-600" />
                    <ModuleItem label="API Manifest" count={15} color="bg-slate-600" />
                  </div>
                </div>
                
                <div className="p-4 bg-blue-600/5 rounded-xl border border-blue-500/10">
                  <div className="text-[10px] text-blue-400 font-bold mb-2 uppercase tracking-widest">Network Node</div>
                  <p className="text-xs text-slate-400 font-mono truncate">ais-pentest-internal-01</p>
                </div>
              </motion.div>
            )}
          </div>

          <div className="p-4 border-t border-slate-800">
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="w-full flex items-center justify-center p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-500"
            >
              <ChevronRight style={{ transform: isSidebarOpen ? 'rotate(180deg)' : 'none' }} />
            </button>
          </div>
        </motion.aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          <main className="flex-1 overflow-y-auto custom-scrollbar p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.2 }}
                className="max-w-7xl mx-auto"
              >
                {activeTab === 'dashboard' && <Dashboard onStartScan={() => setActiveTab('web')} />}
                {activeTab === 'web' && <WebScanner />}
                {activeTab === 'apk' && <APKScanner />}
                {activeTab === 'pricing' && <Pricing />}
                {activeTab === 'reports' && (
                  <div className="max-w-4xl mx-auto py-20 text-center">
                    <div className="inline-flex p-8 bg-slate-900 border border-slate-800 rounded-3xl mb-8 shadow-xl">
                      <FileText size={64} className="text-blue-500/50" />
                    </div>
                    <h2 className="text-3xl font-black mb-4 uppercase tracking-tight">Security Archive Empty</h2>
                    <p className="text-slate-400 text-lg max-w-md mx-auto leading-relaxed">
                      Initialize a vulnerability scan to generate intelligence reports and remediation briefs.
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* System Footer Bar */}
          <footer className="h-10 border-t border-slate-800 bg-slate-900 flex items-center px-6 justify-between text-[10px] text-slate-500 font-mono tracking-wider">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                <span>CPU: 12%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span>
                <span>MEM: 4.2GB</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span>
                <span>NODES: 256</span>
              </div>
            </div>
            <div className="flex items-center gap-6 uppercase tracking-tighter">
              <span className="text-blue-500 font-bold">SECURE CHANNEL: TLS 1.3 AES-256-GCM</span>
              <span className="hidden sm:inline">PRIMARY NODE: DUBLIN-01</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

function NavItem({ icon, label, isActive, onClick, collapsed }: any) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full flex items-center gap-3 px-3 py-2 rounded transition-all duration-200 group relative
        ${isActive 
          ? 'bg-slate-800 text-blue-400 border border-blue-400/20' 
          : 'text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent'}
      `}
    >
      <span className={`${isActive ? 'text-blue-400' : 'group-hover:text-blue-300'} flex-shrink-0`}>{icon}</span>
      {!collapsed && (
        <span className="font-medium text-xs text-left truncate">{label}</span>
      )}
      {isActive && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-2/3 bg-blue-500 rounded-full" />
      )}
    </button>
  );
}

function ModuleItem({ label, count, color }: { label: string, count: number, color: string }) {
  return (
    <div className="group flex items-center justify-between p-2 border-l-2 border-slate-700 bg-slate-800/20 hover:bg-slate-800/40 hover:border-blue-500/50 transition-all cursor-default">
      <span className="text-slate-400 group-hover:text-slate-200 transition-colors uppercase tracking-tighter">{label}</span>
      <span className={`${color} text-slate-950 px-1 font-bold rounded-sm min-w-[1.2rem] text-center`}>{count}</span>
    </div>
  );
}
