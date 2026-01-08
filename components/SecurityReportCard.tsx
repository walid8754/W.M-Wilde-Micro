
import React from 'react';
import { SecurityReport } from '../types';

interface SecurityReportCardProps {
  report: SecurityReport;
  ssid: string;
}

const SecurityReportCard: React.FC<SecurityReportCardProps> = ({ report, ssid }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-cyan-400 border-cyan-400/30 bg-cyan-400/5';
    if (score >= 50) return 'text-amber-400 border-amber-400/30 bg-amber-400/5';
    return 'text-rose-500 border-rose-500/30 bg-rose-500/5';
  };

  const getThreatStatus = () => {
    const score = report.score;
    const vulnCount = report.vulnerabilities.length;

    if (score < 40 || vulnCount >= 3) {
      return { 
        label: 'CRITICAL_THREAT', 
        color: 'text-rose-500 border-rose-500/50 bg-rose-500/10',
        glow: 'shadow-[0_0_15px_rgba(244,63,94,0.4)]'
      };
    }
    if (score < 70 || vulnCount >= 1) {
      return { 
        label: 'ELEVATED_RISK', 
        color: 'text-amber-400 border-amber-400/50 bg-amber-400/10',
        glow: 'shadow-[0_0_15px_rgba(251,191,36,0.3)]'
      };
    }
    return { 
      label: 'NOMINAL_SECURE', 
      color: 'text-cyan-400 border-cyan-400/50 bg-cyan-400/10',
      glow: 'shadow-[0_0_15px_rgba(34,211,238,0.3)]'
    };
  };

  const threat = getThreatStatus();

  return (
    <div className="mt-6 animate-in zoom-in-95 duration-500 space-y-4">
      {/* Top Banner with Score and Threat Level */}
      <div className={`glass p-5 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-4 transition-all duration-700 ${getScoreColor(report.score)}`}>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="p-3 border border-current rounded-xl bg-current/10 neon-glow">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04M12 21.438c-3.333 0-6.667-1.333-9-4M12 21.438c3.333 0 6.667-1.333 9-4m-9 4v-9" />
            </svg>
          </div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.3em] opacity-70">AI_Quantum_Audit::Active</div>
            <div className="text-2xl font-black tracking-tighter">{report.score}% Integrity</div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 w-full md:w-auto">
          <div className={`px-4 py-1.5 rounded-lg border font-black text-[10px] tracking-[0.2em] uppercase transition-all duration-500 ${threat.color} ${threat.glow} animate-pulse`}>
            {threat.label}
          </div>
          <div className="flex items-center gap-2">
            <div className="text-[9px] font-bold uppercase tracking-widest opacity-50">DNA_HASH:</div>
            <div className="font-mono text-[10px] bg-black/40 px-2 py-0.5 rounded border border-white/10 text-slate-300">{report.networkDNA}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Column: Intelligence & Vulnerabilities */}
        <div className="space-y-4">
          {/* Interference Panel */}
          <div className="glass p-5 rounded-xl border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-10">
              <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20"><path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" /></svg>
            </div>
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Interference_Intel</h4>
            <div className="flex items-center gap-3 mb-4">
              <span className={`text-[9px] font-black px-2 py-1 rounded border uppercase tracking-wider ${
                report.interferenceLevel === 'Low' ? 'text-cyan-400 border-cyan-400/30 bg-cyan-400/5' : 
                report.interferenceLevel === 'Moderate' ? 'text-amber-400 border-amber-400/30 bg-amber-400/5' : 'text-rose-500 border-rose-500/30 bg-rose-500/5'
              }`}>
                {report.interferenceLevel} Noise_Floor
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {report.interferenceSources?.map((source, i) => (
                <div key={i} className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase py-1 border-b border-white/5">
                  <div className="w-1 h-1 bg-cyan-400 rounded-full animate-pulse" />
                  {source}
                </div>
              ))}
            </div>
          </div>

          {/* Vulnerabilities Panel */}
          <div className="glass p-5 rounded-xl border border-white/5">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Security_Gaps_Log</h4>
            <div className="space-y-3">
              {report.vulnerabilities.length > 0 ? report.vulnerabilities.map((v, i) => (
                <div key={i} className="group p-3 bg-black/20 border border-white/5 rounded-xl hover:border-white/20 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-black text-slate-200 uppercase tracking-tight">{v.title}</span>
                    <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest ${
                      v.severity === 'High' ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30' : 
                      v.severity === 'Medium' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-slate-700 text-slate-400'
                    }`}>{v.severity}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-medium group-hover:text-slate-400 transition-colors">{v.description}</p>
                </div>
              )) : (
                <div className="text-[10px] text-cyan-400/50 font-bold uppercase italic py-4 text-center border border-dashed border-cyan-400/20 rounded-xl">
                  ZERO_GAPS_DETECTED::SHIELD_ACTIVE
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Recommendations & Tactical Responses */}
        <div className="glass p-5 rounded-xl border border-white/5 flex flex-col h-full bg-gradient-to-br from-transparent to-indigo-500/5">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Tactical_Recommendations</h4>
            <div className="text-[8px] font-black text-indigo-400 px-2 py-0.5 border border-indigo-400/30 rounded-full animate-pulse">AI_SUGGESTION</div>
          </div>
          
          <div className="flex-1 space-y-4">
            {report.recommendations?.map((rec, i) => (
              <div key={i} className="flex gap-4 group">
                <div className="flex flex-col items-center">
                  <div className="w-6 h-6 rounded-lg border border-indigo-500/30 flex items-center justify-center text-indigo-400 bg-indigo-500/10 text-[10px] font-black group-hover:bg-indigo-500 group-hover:text-white transition-all">
                    {i + 1}
                  </div>
                  {i < (report.recommendations.length - 1) && (
                    <div className="w-px h-full bg-indigo-500/20 my-1" />
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <p className="text-[11px] text-slate-300 font-bold uppercase tracking-tight mb-1 group-hover:text-indigo-300 transition-colors">Recommendation::0{i+1}</p>
                  <p className="text-[10px] text-slate-500 leading-relaxed italic">{rec}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-6 border-t border-white/5 text-center">
            <div className="text-[9px] text-slate-600 font-bold uppercase tracking-[0.4em] animate-pulse">
              SYSTEM_READY::WAITING_FOR_UPLINK
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityReportCard;
