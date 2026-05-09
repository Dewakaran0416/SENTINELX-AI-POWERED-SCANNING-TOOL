import React from 'react';
import { 
  Check, 
  Shield, 
  Zap, 
  Users, 
  ChevronRight,
  ShieldCheck,
  Cpu,
  Globe,
  Smartphone,
  FileText,
  Lock,
  HeadphoneOff,
  Headphones
} from 'lucide-react';
import { motion } from 'motion/react';

const plans = [
  {
    name: 'Starter',
    price: '500',
    description: 'Perfect for individual security researchers and hobbyist hackers.',
    icon: <Shield className="w-8 h-8 text-slate-400" />,
    features: [
      '10 Automated Web Scans / mo',
      'Basic AI Analysis (Flash)',
      'SSL/TLS Verification',
      'CVE Database Lookups',
      'Robots.txt Analysis',
      'Community Documentation'
    ],
    color: 'slate',
    buttonText: 'Initialize Node',
    badge: 'Limited Access'
  },
  {
    name: 'Pro',
    price: '2500',
    description: 'Advanced toolset for professional penetration testers and devops.',
    icon: <Zap className="w-8 h-8 text-blue-500" />,
    features: [
      'Unlimited Automated Scans',
      'Deep AI Triage Pipeline',
      'Advanced Scan Config (Depth+)',
      'APK Manifest Static Audits',
      'PII Leakage Scanning',
      'Vulnerability Export (PDF)',
      'Priority Email Support'
    ],
    color: 'blue',
    buttonText: 'Deploy Sentinel',
    popular: true,
    badge: 'Operational Suite'
  },
  {
    name: 'Team',
    price: '10000',
    description: 'Full-spectrum cyber-intelligence for organizations and MSSPs.',
    icon: <Users className="w-8 h-8 text-purple-500" />,
    features: [
      'Dedicated Scanning Infrastructure',
      'Multi-User Access (Coming Soon)',
      'API & Webhook Integration',
      'APK Sensitive Data Extraction',
      'Executive Stakeholder Briefings',
      'Custom Scan Module Support',
      '24/7 Security Hotline'
    ],
    color: 'purple',
    buttonText: 'Establish Fleet',
    badge: 'Enterprise Class'
  }
];

export default function Pricing() {
  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-[10px] font-black uppercase tracking-widest"
        >
          <Lock size={12} />
          Commercial Licensing Models
        </motion.div>
        <h2 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter">
          Upgrade Your <span className="text-blue-500 underline decoration-blue-500/20">Arsenal</span>
        </h2>
        <p className="text-slate-400 font-mono text-sm max-w-2xl mx-auto">
          Select a computational tier that matches your security requirements. All plans include baseline encryption and automated vulnerability detection.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan, index) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`
              relative flex flex-col bg-slate-900/50 border rounded-3xl overflow-hidden transition-all duration-300 group
              ${plan.popular ? 'border-blue-500/50 shadow-[0_0_40px_rgba(37,99,235,0.15)] ring-1 ring-blue-500/30 ring-offset-4 ring-offset-slate-950' : 'border-slate-800 hover:border-slate-700 shadow-xl'}
            `}
          >
            {plan.popular && (
              <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-black px-4 py-1 rounded-bl-xl uppercase tracking-widest">
                Recommended
              </div>
            )}

            <div className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl">
                  {plan.icon}
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">{plan.badge}</span>
                  <div className="flex items-center justify-end gap-1 mt-1">
                    <span className="text-xl font-bold text-slate-400">₹</span>
                    <span className="text-4xl font-black text-white">{plan.price}</span>
                    <span className="text-slate-500 font-mono text-xs">/mo</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-black text-white uppercase tracking-tight">{plan.name} Plan</h3>
                <p className="text-sm text-slate-500 leading-relaxed mt-2">{plan.description}</p>
              </div>

              <div className="space-y-3 pt-4">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-3">
                    <div className={`p-1 rounded-full ${plan.color === 'blue' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-800 text-slate-500'}`}>
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <span className="text-xs font-mono text-slate-300 tracking-tight">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-8 pt-0 mt-auto">
              <button className={`
                w-full py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-2 transition-all
                ${plan.color === 'blue' 
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20' 
                  : plan.color === 'purple'
                    ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200'}
              `}>
                {plan.buttonText}
                <ChevronRight size={14} strokeWidth={3} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Comparison Table for Mobile/Detailed View (Optional, but good for SaaS) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 overflow-hidden relative group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-3xl pointer-events-none rounded-full"></div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-blue-400">
              <Globe size={32} />
            </div>
            <div>
              <h4 className="text-lg font-black text-white uppercase">Self-Hosted Infrastructure?</h4>
              <p className="text-sm text-slate-500">Deploy SentinelX on-premise within your own VPC / Private Cloud.</p>
            </div>
          </div>
          <button className="px-8 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-black uppercase text-slate-400 hover:text-white transition-colors tracking-widest">
            Contact Support
          </button>
        </div>
      </div>
    </div>
  );
}
