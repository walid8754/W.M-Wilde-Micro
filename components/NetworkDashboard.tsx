
import React, { useState, useEffect } from 'react';
import { NetworkMetrics } from '../types';

const NetworkDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<NetworkMetrics | null>(null);

  useEffect(() => {
    const updateMetrics = () => {
      const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
      if (conn) {
        setMetrics({
          downlink: conn.downlink,
          rtt: conn.rtt,
          effectiveType: conn.effectiveType,
          saveData: conn.saveData,
        });
      }
    };
    updateMetrics();
    const conn = (navigator as any).connection;
    if (conn) conn.addEventListener('change', updateMetrics);
    return () => { if (conn) conn.removeEventListener('change', updateMetrics); };
  }, []);

  if (!metrics) return null;

  const getSpectralColor = (downlink: number) => {
    if (downlink > 10) return 'text-cyan-400 shadow-cyan-400/40';
    if (downlink > 5) return 'text-indigo-400 shadow-indigo-400/40';
    return 'text-amber-400 shadow-amber-400/40';
  };

  const spectral = getSpectralColor(metrics.downlink);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Radar Unit */}
      <div className="glass p-6 rounded-2xl relative overflow-hidden group">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Spectral_Analyzer::v4</h3>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
            <span className="text-[10px] text-cyan-400 font-bold uppercase">Streaming</span>
          </div>
        </div>
        
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="relative w-40 h-40 flex items-center justify-center">
            <div className="absolute inset-0 border border-slate-700/50 rounded-full" />
            <div className="absolute inset-2 border border-slate-700/30 rounded-full" />
            <div className="absolute inset-4 border border-slate-700/20 rounded-full" />
            <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-slate-700/30" />
            <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-slate-700/30" />
            <div className="absolute top-0 bottom-0 left-1/2 w-[2px] bg-cyan-500/40 animate-radar origin-center" />
            <div className="relative z-10 text-center">
               <div className={`text-4xl font-black ${spectral}`}>{metrics.downlink}</div>
               <div className="text-[10px] text-slate-500 font-bold">MBPS</div>
            </div>
          </div>
          <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.8)]" style={{ width: `${Math.min(100, metrics.downlink * 5)}%` }} />
          </div>
        </div>
      </div>

      {/* Telemetry Unit */}
      <div className="glass p-6 rounded-2xl">
        <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-8">Latency_Telemetry</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-2xl font-black text-slate-200">{metrics.rtt}<span className="text-[10px] font-normal text-slate-500 ml-1">MS</span></div>
            <div className="text-[9px] text-slate-500 uppercase font-bold">Round_Trip_Time</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-black text-slate-200">{metrics.effectiveType.toUpperCase()}</div>
            <div className="text-[9px] text-slate-500 uppercase font-bold">Modulation_Type</div>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-slate-800 flex items-center gap-4">
           <div className="flex-1 h-8 flex items-end gap-1">
             {[0.4, 0.7, 0.5, 0.9, 0.6, 0.8, 0.4].map((h, i) => (
               <div key={i} className="flex-1 bg-indigo-500/20 rounded-t-sm animate-pulse" style={{ height: `${h * 100}%`, animationDelay: `${i * 0.1}s` }} />
             ))}
           </div>
           <div className="text-[10px] text-slate-500 font-bold">BUFFER_HEALTH</div>
        </div>
      </div>

      <style>{`
        @keyframes radar {
          from { transform: translateX(-50%) rotate(0deg); }
          to { transform: translateX(-50%) rotate(360deg); }
        }
        .animate-radar { animation: radar 4s linear infinite; }
      `}</style>
    </div>
  );
};

export default NetworkDashboard;
