
import React, { useRef, useState, useCallback, useEffect, useImperativeHandle, forwardRef } from 'react';

interface ScannerProps {
  onCapture: (base64Image: string) => void;
  isProcessing: boolean;
}

export interface ScannerHandle {
  capture: () => void;
}

const Scanner = forwardRef<ScannerHandle, ScannerProps>(({ onCapture, isProcessing }, ref) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useImperativeHandle(ref, () => ({
    capture: () => {
      handleCapture();
    }
  }));

  const startCamera = useCallback(async () => {
    setErrorMessage(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("HUD Terminal: Camera API unavailable.");
      }
      const constraints: MediaStreamConstraints = {
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      };
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
      setHasPermission(true);
    } catch (err: any) {
      setHasPermission(false);
      setErrorMessage(err.message || "HUD Access Error.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current && !isProcessing) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        onCapture(canvas.toDataURL('image/jpeg', 0.8).split(',')[1]);
      }
    }
  };

  if (hasPermission === false) {
    return (
      <div className="flex flex-col items-center justify-center p-8 glass rounded-2xl border border-red-500/30 text-center">
        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4 neon-glow border border-red-500/50">
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        </div>
        <h3 className="text-red-400 font-bold text-lg mb-2">SYSTEM HALT: ACCESS DENIED</h3>
        <p className="text-red-400/70 text-xs mb-6 max-w-xs">{errorMessage}</p>
        <button onClick={startCamera} className="px-6 py-2 bg-red-500/20 text-red-500 border border-red-500/50 rounded-lg hover:bg-red-500/40 transition">RE-INITIALIZE</button>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-md mx-auto aspect-[4/3] rounded-3xl overflow-hidden glass ring-1 ring-white/20 shadow-2xl shadow-indigo-500/20">
      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover grayscale brightness-125 contrast-125" />
      <canvas ref={canvasRef} className="hidden" />
      
      {/* HUD OVERLAY */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        {/* Radar circles */}
        <div className="absolute w-full h-full flex items-center justify-center opacity-30">
          <div className="w-[80%] h-[80%] border border-cyan-500/40 rounded-full" />
          <div className="w-[60%] h-[60%] border border-cyan-500/30 rounded-full" />
          <div className="w-[40%] h-[40%] border border-cyan-500/20 rounded-full" />
        </div>
        {/* Crosshair */}
        <div className="w-64 h-48 border border-indigo-400/50 rounded-lg relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-0.5 bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,1)] animate-scan" />
           <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white/10" />
           <div className="absolute top-0 left-1/2 w-[1px] h-full bg-white/10" />
           {/* HUD Data */}
           <div className="absolute top-2 left-2 text-[8px] text-cyan-400/80 font-bold uppercase tracking-widest">Targeting_System::Active</div>
           <div className="absolute bottom-2 right-2 text-[8px] text-indigo-400/80 font-bold uppercase tracking-widest">Spectral_Analysis_Sync</div>
        </div>
        {/* Corner Telemetry */}
        <div className="absolute top-4 left-4 text-[10px] text-indigo-400 font-bold space-y-1">
          <div>LOC: 34.0132° N</div>
          <div>ELV: 0072.4 M</div>
        </div>
        <div className="absolute top-4 right-4 text-[10px] text-cyan-400 font-bold text-right space-y-1">
          <div>FRQ: 2.4/5.0 GHz</div>
          <div>SNR: 42.1 dBm</div>
        </div>
      </div>

      <div className="absolute bottom-6 left-0 right-0 flex justify-center px-4">
        <button
          onClick={handleCapture}
          disabled={isProcessing}
          className={`
            w-16 h-16 rounded-full border-2 flex items-center justify-center transition-all transform active:scale-95
            ${isProcessing ? 'border-gray-500' : 'border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.6)] bg-indigo-500/20 hover:bg-indigo-500/40 backdrop-blur-sm'}
          `}
        >
          {isProcessing ? <div className="w-8 h-8 border-4 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin" /> : <div className="w-6 h-6 bg-white rounded-full opacity-80" />}
        </button>
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan { animation: scan 2.5s ease-in-out infinite; }
      `}</style>
    </div>
  );
});

export default Scanner;
