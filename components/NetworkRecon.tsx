
import React, { useState, useEffect } from 'react';
import { auditNetworkSecurity } from '../services/geminiService';
import { WifiCredentials, SecurityReport } from '../types';

interface DiscoveryNode {
  ssid: string;
  signal: number;
  channel: number;
  security: 'WPA3' | 'WPA2' | 'OPEN';
  integrity: number;
}

const MOCK_NETWORKS: DiscoveryNode[] = [
  { ssid: "Cosmic_Gateway_X1", signal: -42, channel: 149, security: 'WPA3', integrity: 98 },
  { ssid: "Nebula_Guest_2.4", signal: -68, channel: 6, security: 'WPA2', integrity: 65 },
  { ssid: "ORBIT_IoT_DEVICES", signal: -55, channel: 11, security: 'WPA2', integrity: 72 },
  { ssid: "Unknown_Pulse_0xFA", signal: -82, channel: 44, security: 'OPEN', integrity: 12 },
  { ssid: "Saturn_Ring_Mesh", signal: -35, channel: 1, security: 'WPA3', integrity: 95 },
];

const NetworkRecon: React.FC = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [discoveredNodes, setDiscoveredNodes] = useState<DiscoveryNode[]>([]);
  const [nmapLog, setNmapLog] = useState<string[]>([]);
  const [isNmapActive, setIsNmapActive] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState<{ ssid: string; report: SecurityReport } | null>(null);

  const startWideScan = () => {
    setIsScanning(true);
    setDiscoveredNodes([]);
    setTimeout(() => {
      setDiscoveredNodes(MOCK_NETWORKS);
      setIsScanning(false);
    }, 3000);
  };

  const runNmapDiagnostic = () => {
    setIsNmapActive(true);
    setNmapLog([]);
    const lines = [
      "Starting Nmap 7.92 ( https://nmap.org )",
      "Nmap scan report for internal-uplink (192.168.1.1)",
      "Host is up (0.0012s latency).",
      "Not shown: 997 closed ports",
      "PORT     STATE SERVICE",
      "80/tcp   open  http (Nginx/1.18.0)",
      "443/tcp  open  https",
      "22/tcp   open  ssh (OpenSSH 8.2p1)",
      "Service detection complete. 0 vulnerabilities found.",
      "Recon finished: 1 IP address (1 host up) scanned in 2.14 seconds"
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < lines.length) {
        setNmapLog(prev => [...prev, `[LOG]::${lines[i]}`]);
        i++;
      } else {
        clearInterval(interval);
        setIsNmapActive(false);
      }
    }, 400);
  };

  const performAudit = async (node: DiscoveryNode) => {
    const creds: WifiCredentials = { ssid: node.ssid, securityType: node.security as any };
    const report = await auditNetworkSecurity(creds);
    setSelectedAudit({ ssid: node.ssid, report });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Nearby Transmissions */}
        <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col min-h-[500px]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Nearby_Transmissions</h3>
              <p className="text-[9px] text-indigo-400 font-bold uppercase mt-1">Wide_Spectrum_Scan</p>
            </div>
            <button 
              onClick={startWideScan}
              disabled={isScanning}
              className={`px-4 py-2 rounded-lg border text-[10px] font-black transition-all ${isScanning ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' : 'bg-indigo-500 text-white border-indigo-400 shadow-lg shadow-indigo-500/20 hover:scale-105'}`}
            >
              {isScanning ? 'SCANNING...' : 'INITIATE_SCAN'}
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto pr-2 max-h-[400px] custom-scrollbar">
            {isScanning ? (
              <div className="flex flex-col items-center justify-center h-full gap-4">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                <span className="text-[10px] text-slate-500 font-black animate-pulse">HOPPING_FREQUENCIES...</span>
              </div>
            ) : discoveredNodes.length > 0 ? (
              discoveredNodes.map((node, i) => (
                <div key={i} className="glass p-4 rounded-xl border border-white/5 hover:border-indigo-500/30 transition-all group flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping absolute" />
                      <div className="w-2 h-2 bg-cyan-400 rounded-full relative" />
                    </div>
                    <div>
                      <div className="text-[11px] font-black text-slate-200 uppercase tracking-tight">{node.ssid}</div>
                      <div className="flex gap-3 mt-1">
                        <span className="text-[8px] text-slate-500 font-bold uppercase">{node.signal} DBM</span>
                        <span className="text-[8px] text-slate-500 font-bold uppercase">CH {node.channel}</span>
                        <span className="text-[8px] text-indigo-400 font-bold uppercase">{node.security}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => performAudit(node)}
                    className="text-[9px] font-black text-slate-500 hover:text-cyan-400 px-3 py-1 border border-white/10 rounded transition-colors group-hover:border-cyan-400/30"
                  >
                    AUDIT
                  </button>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full opacity-20">
                <svg className="w-12 h-12 text-slate-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" /></svg>
                <span className="text-[9px] font-black uppercase tracking-widest">Awaiting_Uplink_Signal</span>
              </div>
            )}
          </div>
        </div>

        {/* Nmap Simulation Terminal */}
        <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col bg-black/40">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Diagnostic_Terminal</h3>
              <p className="text-[9px] text-cyan-400 font-bold uppercase mt-1">Uplink_Discovery_Audit</p>
            </div>
            <button 
              onClick={runNmapDiagnostic}
              disabled={isNmapActive}
              className="text-[9px] font-black px-3 py-1 bg-white/5 border border-white/10 rounded hover:bg-white/10 transition-all text-slate-400"
            >
              RUN_NMAP_PROBE
            </button>
          </div>

          <div className="flex-1 bg-black/60 rounded-xl border border-white/5 p-4 font-mono text-[10px] overflow-y-auto max-h-[350px] custom-scrollbar text-cyan-500/80 space-y-1">
            {nmapLog.length > 0 ? nmapLog.map((line, i) => (
              <div key={i} className="animate-in slide-in-from-left-2 duration-300">{line}</div>
            )) : (
              <div className="text-slate-700 italic">SYSTEM_IDLE::READY_FOR_PROBE</div>
            )}
            {isNmapActive && <div className="w-2 h-4 bg-cyan-500/50 animate-pulse inline-block align-middle ml-1" />}
          </div>

          <div className="mt-6 flex items-center justify-between text-[8px] font-bold text-slate-600 uppercase tracking-widest">
            <span>PACKET_FILTER: ON</span>
            <span>PROBE_DEPTH: LVL_3</span>
            <span>IPV4_STACK: ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Dynamic Audit Report Display */}
      {selectedAudit && (
        <div className="mt-12 pt-12 border-t border-white/10 animate-in slide-in-from-bottom-8 duration-700">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm font-black text-slate-200 uppercase tracking-[0.4em]">Audit_Report::{selectedAudit.ssid}</h3>
            <button onClick={() => setSelectedAudit(null)} className="text-[10px] text-slate-500 hover:text-white uppercase font-bold">Close_Report</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
            <div className="glass p-6 rounded-xl border border-cyan-500/20 bg-cyan-500/5">
              <div className="flex gap-8 mb-6">
                <div>
                  <div className="text-[9px] text-slate-500 font-black uppercase mb-1">Integrity_Score</div>
                  <div className="text-3xl font-black text-cyan-400">{selectedAudit.report.score}%</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-500 font-black uppercase mb-1">Network_Signature</div>
                  <div className="text-lg font-mono text-slate-300 tracking-wider">{selectedAudit.report.networkDNA}</div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-[9px] text-slate-500 font-black uppercase">Vulnerabilities</div>
                  {selectedAudit.report.vulnerabilities.map((v, i) => (
                    <div key={i} className="text-[10px] text-rose-400 font-bold border-l border-rose-500/40 pl-2">
                      {v.title} <span className="text-[8px] opacity-50 px-1 border border-current rounded ml-1">{v.severity}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="text-[9px] text-slate-500 font-black uppercase">Tactical_Advice</div>
                  {selectedAudit.report.recommendations.map((r, i) => (
                    <div key={i} className="text-[10px] text-indigo-300 font-bold border-l border-indigo-500/40 pl-2 italic">
                      {r}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NetworkRecon;
