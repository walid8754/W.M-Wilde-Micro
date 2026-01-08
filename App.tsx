
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Scanner, { ScannerHandle } from './components/Scanner';
import WifiCard from './components/WifiCard';
import NetworkDashboard from './components/NetworkDashboard';
import SecurityReportCard from './components/SecurityReportCard';
import Heatmap3D from './components/Heatmap3D';
import NetworkRecon from './components/NetworkRecon';
import { parseWifiFromImage, auditNetworkSecurity } from './services/geminiService';
import { WifiCredentials, ScanHistoryItem } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'scan' | 'recon' | 'analyze'>('scan');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentResult, setCurrentResult] = useState<WifiCredentials | null>(null);
  const [currentReport, setCurrentReport] = useState<any | null>(null);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [zenMode, setZenMode] = useState(false);
  
  const scannerRef = useRef<ScannerHandle>(null);

  useEffect(() => {
    const saved = localStorage.getItem('wifi_scan_history');
    if (saved) {
      try { setHistory(JSON.parse(saved)); } catch (e) { console.error(e); }
    }
  }, []);

  const saveToHistory = useCallback((creds: WifiCredentials, report?: any) => {
    const newItem: ScanHistoryItem = {
      ...creds, id: Math.random().toString(36).substr(2, 9), timestamp: Date.now(), securityReport: report
    };
    setHistory(prev => {
      const isDuplicate = prev.slice(0, 3).some(item => item.ssid === creds.ssid && item.password === creds.password);
      if (isDuplicate) return prev;
      const updated = [newItem, ...prev].slice(0, 20);
      localStorage.setItem('wifi_scan_history', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const handleCapture = async (base64Image: string) => {
    setIsProcessing(true);
    setError(null);
    setCurrentResult(null);
    setCurrentReport(null);

    try {
      const result = await parseWifiFromImage(base64Image);
      if (result && result.ssid) {
        setCurrentResult(result);
        const report = await auditNetworkSecurity(result);
        setCurrentReport(report);
        saveToHistory(result, report);
      } else {
        setError("HUD: TARGETING_FAIL::LOW_CONTRAST");
      }
    } catch (err) {
      setError("HUD: SYSTEM_EXCEPTION::COSMIC_NOISE_DETECTED");
    } finally {
      setIsProcessing(false);
    }
  };

  const triggerGlobalScan = () => {
    if (scannerRef.current) {
      scannerRef.current.capture();
    }
  };

  return (
    <div className={`min-h-screen w-full relative transition-all duration-1000 ${zenMode ? 'grayscale brightness-50 contrast-125' : ''}`}>
      {/* HUD Header */}
      <header className="glass sticky top-0 z-[60] border-b border-white/5 h-20 flex items-center shadow-lg">
        <div className="max-w-5xl mx-auto w-full px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 border border-indigo-500/50 rounded-lg flex items-center justify-center bg-indigo-500/10 shadow-[0_0_10px_rgba(99,102,241,0.3)]">
              <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" /></svg>
            </div>
            <div>
              <div className="text-xl font-black text-slate-100 tracking-tighter leading-none">NetWise AI</div>
              <div className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.3em] mt-1">Cosmic_HUD::v2.5</div>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <button 
              onClick={() => setZenMode(!zenMode)}
              className={`hidden sm:block text-[10px] font-black px-3 py-1.5 rounded-lg border transition-all ${zenMode ? 'bg-indigo-500 text-white border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'bg-white/5 text-slate-400 border-white/10 hover:border-indigo-400/50'}`}
            >
              {zenMode ? 'STILLNESS_ACTIVE' : 'ZEN_MODE'}
            </button>
            <div className="flex glass p-1 rounded-xl border border-white/10">
              <button onClick={() => setActiveTab('scan')} className={`px-3 sm:px-4 py-1.5 text-[10px] font-black rounded-lg transition-all ${activeTab === 'scan' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>SCAN</button>
              <button onClick={() => setActiveTab('recon')} className={`px-3 sm:px-4 py-1.5 text-[10px] font-black rounded-lg transition-all ${activeTab === 'recon' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>RECON</button>
              <button onClick={() => setActiveTab('analyze')} className={`px-3 sm:px-4 py-1.5 text-[10px] font-black rounded-lg transition-all ${activeTab === 'analyze' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>DECODE</button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 pb-48 relative z-10">
        {activeTab === 'scan' ? (
          <div className="space-y-16">
            <div className="text-center">
              <h2 className="text-4xl font-black text-white tracking-tighter mb-3 animate-in fade-in slide-in-from-bottom-4 duration-700">Initialize Scanning</h2>
              <p className="text-slate-500 text-sm max-w-lg mx-auto font-medium opacity-80 uppercase tracking-widest text-[10px] mb-8">Extracting network signatures from the local electromagnetic environment.</p>
              
              <button 
                onClick={triggerGlobalScan}
                disabled={isProcessing}
                className={`group relative overflow-hidden px-8 py-4 rounded-2xl border transition-all duration-500 ${isProcessing ? 'border-indigo-500/20 bg-indigo-500/10 text-indigo-400 animate-pulse' : 'border-indigo-400/50 bg-indigo-500/10 text-indigo-100 hover:bg-indigo-500/20 hover:border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_30px_rgba(99,102,241,0.4)]'}`}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-rose-500 animate-ping' : 'bg-cyan-400 animate-pulse'}`} />
                  <span className="text-xs font-black uppercase tracking-[0.3em]">
                    {isProcessing ? 'PROCESSING_SIGNAL...' : 'INITIATE_SPECTRAL_SCAN'}
                  </span>
                </div>
              </button>
            </div>
            
            <Scanner ref={scannerRef} onCapture={handleCapture} isProcessing={isProcessing} />

            {error && (
              <div className="glass p-4 rounded-xl border border-rose-500/30 text-rose-500 text-[11px] font-black flex gap-3 animate-pulse shadow-lg shadow-rose-500/10">
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                {error}
              </div>
            )}

            {(currentResult || isProcessing) && (
              <div className="space-y-8 animate-in fade-in zoom-in-95 duration-700">
                {currentResult && <WifiCard credentials={currentResult} />}
                {currentReport && <SecurityReportCard report={currentReport} ssid={currentResult?.ssid || ''} />}
              </div>
            )}

            {history.length > 0 && (
              <div className="pt-16 border-t border-white/10 mt-12">
                <div className="flex items-center justify-between mb-10">
                  <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em]">Scan_Logs::Archive</h3>
                  <span className="text-[10px] font-mono text-slate-600">{history.length}/20 NODES</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {history.map(item => <WifiCard key={item.id} credentials={item} timestamp={item.timestamp} />)}
                </div>
              </div>
            )}
          </div>
        ) : activeTab === 'recon' ? (
          <div className="space-y-16">
            <div className="text-center">
              <h2 className="text-4xl font-black text-white tracking-tighter mb-3">Network Recon</h2>
              <p className="text-slate-500 text-sm max-w-lg mx-auto font-medium opacity-80 uppercase tracking-widest text-[10px]">Active surveillance and defensive auditing of neighboring transmissions.</p>
            </div>
            <NetworkRecon />
          </div>
        ) : (
          <div className="space-y-16 animate-in fade-in duration-700">
            <div className="text-center">
              <h2 className="text-4xl font-black text-white tracking-tighter mb-3">Deep Analysis</h2>
              <p className="text-slate-500 text-sm max-w-lg mx-auto font-medium opacity-80 uppercase tracking-widest text-[10px]">Real-time spectral analysis and modulation telemetry.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <Heatmap3D />
              </div>
              <div className="space-y-8">
                <NetworkDashboard />
              </div>
            </div>
            
            <div className="glass p-10 rounded-2xl border border-white/5 relative overflow-hidden group">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-30 group-hover:opacity-100 transition-opacity" />
               <div className="flex items-center justify-between mb-8">
                 <h3 className="text-lg font-black text-slate-200 uppercase tracking-widest">Ethical_Protocol_Checklist</h3>
                 <span className="text-[10px] text-indigo-400 font-bold px-2 py-1 border border-indigo-400/20 rounded">STATUS: COMPLIANT</span>
               </div>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                 {[
                   "Mandatory Stillness during high traffic",
                   "Gradual Mercy in notification frequency",
                   "Zen Mode active for deep focus",
                   "Interference shielding validated",
                   "Quantum-safe encryption preferred",
                   "Spectral signal health verified",
                   "Cosmic harmony sync complete"
                 ].map((item, i) => (
                   <div key={i} className="flex items-center gap-4 text-[11px] text-slate-400 font-bold uppercase hover:text-slate-200 transition-colors cursor-default">
                     <div className="w-6 h-6 rounded-lg border border-indigo-500/30 flex items-center justify-center text-indigo-400 bg-indigo-500/5 shadow-inner">
                       <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                     </div>
                     {item}
                   </div>
                 ))}
               </div>
            </div>
          </div>
        )}
      </main>

      {/* Futuristic Background Elements */}
      <div className="fixed bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent pointer-events-none" />
      <div className="fixed top-20 left-10 w-px h-full bg-gradient-to-b from-indigo-500/20 via-transparent to-transparent pointer-events-none" />
      <div className="fixed top-20 right-10 w-px h-full bg-gradient-to-b from-cyan-500/20 via-transparent to-transparent pointer-events-none" />
      
      {/* Scroll indicator for deep pages */}
      <div className="fixed bottom-8 right-8 flex flex-col items-center gap-2 opacity-30 hover:opacity-100 transition-opacity pointer-events-none">
        <span className="text-[8px] font-black text-slate-500 rotate-90 mb-4 tracking-widest">SCROLL_TELEMETRY</span>
        <div className="w-0.5 h-16 bg-gradient-to-b from-indigo-500 to-transparent rounded-full" />
      </div>
    </div>
  );
};

export default App;
