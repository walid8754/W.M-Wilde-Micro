
import React, { useState } from 'react';
import { WifiCredentials } from '../types';

interface WifiCardProps {
  credentials: WifiCredentials;
  onCopy?: () => void;
  timestamp?: number;
}

const WifiCard: React.FC<WifiCardProps> = ({ credentials, onCopy, timestamp }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (credentials.password) {
      navigator.clipboard.writeText(credentials.password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      onCopy?.();
    }
  };

  const handleConnect = () => {
    const ssid = credentials.ssid;
    const password = credentials.password || '';
    const type = credentials.securityType === 'None' ? 'nopass' : (credentials.securityType || 'WPA');
    window.location.href = `WIFI:S:${ssid};T:${type};P:${password};;`;
  };

  return (
    <div className="glass rounded-2xl p-6 border border-white/10 hover:border-indigo-500/50 transition-all group relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-colors" />
      
      <div className="flex justify-between items-start mb-6 relative z-10">
        <div>
          <span className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.2em] bg-cyan-400/10 px-2 py-0.5 rounded border border-cyan-400/20">
            {credentials.securityType || 'PROTOCOL_UNKNOWN'}
          </span>
          <h3 className="text-2xl font-black text-slate-100 mt-3 tracking-tighter truncate max-w-[240px]">
            {credentials.ssid}
          </h3>
          {timestamp && (
            <p className="text-[9px] text-slate-500 font-bold uppercase mt-1">
              SCANNED::{new Date(timestamp).toLocaleTimeString()}
            </p>
          )}
        </div>
        <div className="p-3 border border-indigo-500/30 rounded-xl bg-indigo-500/5 group-hover:shadow-[0_0_15px_rgba(99,102,241,0.2)] transition-shadow">
          <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" /></svg>
        </div>
      </div>

      {credentials.password ? (
        <div className="space-y-4 relative z-10">
          <div className="flex items-center bg-black/40 rounded-xl p-4 border border-white/5">
            <div className="flex-1">
              <div className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1">Encrypted_Payload</div>
              <p className="text-indigo-400 font-mono text-lg tracking-tight select-all">{credentials.password}</p>
            </div>
            <button 
              onClick={handleCopy}
              className={`ml-2 p-2.5 rounded-lg border transition-all ${copied ? 'text-cyan-400 border-cyan-400/30 bg-cyan-400/10' : 'text-slate-500 border-white/10 hover:border-indigo-400/50 hover:text-indigo-400'}`}
            >
              {copied ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>}
            </button>
          </div>

          <button
            onClick={handleConnect}
            className="w-full flex items-center justify-center gap-2 py-4 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/50 text-indigo-100 font-black rounded-xl transition-all shadow-lg active:scale-[0.98] uppercase tracking-widest text-xs"
          >
            <svg className="w-4 h-4 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            Establish_Uplink
          </button>
        </div>
      ) : (
        <div className="py-3 px-4 bg-amber-500/5 border border-amber-500/20 text-amber-500 rounded-xl text-[10px] font-bold uppercase tracking-widest">
          ALERT::NO_ENCRYPTION_PAYLOAD_DETECTED
        </div>
      )}
    </div>
  );
};

export default WifiCard;
