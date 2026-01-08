
import React, { useMemo, useState, useEffect } from 'react';

const GRID_SIZE = 8;

const Heatmap3D: React.FC = () => {
  // Generate random "interference" nodes
  const [nodes, setNodes] = useState<number[]>([]);

  useEffect(() => {
    const generateNodes = () => {
      const newNodes = Array.from({ length: GRID_SIZE * GRID_SIZE }, () => Math.random());
      setNodes(newNodes);
    };

    generateNodes();
    const interval = setInterval(generateNodes, 3000);
    return () => clearInterval(interval);
  }, []);

  const getCellColor = (val: number) => {
    if (val > 0.8) return 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.6)]';
    if (val > 0.5) return 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]';
    return 'bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.4)]';
  };

  return (
    <div className="glass p-8 rounded-2xl relative overflow-hidden group min-h-[400px] flex flex-col">
      <div className="flex items-center justify-between mb-8 relative z-10">
        <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Signal_Topology::3D_Mapping</h3>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-indigo-400 font-bold uppercase">Isometric_Projection</span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center relative perspective-1000">
        {/* Isometric Grid Container */}
        <div 
          className="grid gap-2 transition-transform duration-1000 ease-in-out"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            transform: 'rotateX(55deg) rotateZ(-45deg)',
            transformStyle: 'preserve-3d'
          }}
        >
          {nodes.map((val, i) => (
            <div 
              key={i} 
              className="relative w-8 h-8 sm:w-10 sm:h-10 transition-all duration-700"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Base Cell */}
              <div className="absolute inset-0 bg-slate-800/40 border border-white/5" />
              
              {/* Signal Pillar */}
              <div 
                className={`absolute inset-0 transition-all duration-1000 ease-out ${getCellColor(val)}`}
                style={{ 
                  transform: `translateZ(${val * 60}px)`,
                  opacity: 0.2 + (val * 0.8)
                }}
              >
                {/* Pillar Sides (simplified) */}
                <div className="absolute top-0 left-0 w-full h-full bg-inherit opacity-30 origin-bottom -rotate-x-90 translate-y-full" />
                <div className="absolute top-0 left-0 w-full h-full bg-inherit opacity-30 origin-left rotate-y-90 -translate-x-full" />
              </div>

              {/* Top Face Cap */}
              <div 
                className={`absolute inset-0 border border-white/20 transition-all duration-1000 ${getCellColor(val)}`}
                style={{ transform: `translateZ(${val * 60}px)` }}
              />
            </div>
          ))}
        </div>

        {/* HUD Data Floaties */}
        <div className="absolute top-4 left-4 border-l border-cyan-500/50 pl-2 pointer-events-none">
          <div className="text-[8px] text-cyan-400 font-bold uppercase">X_Coord: {Math.floor(Math.random() * 100)}</div>
          <div className="text-[8px] text-cyan-400 font-bold uppercase">Y_Coord: {Math.floor(Math.random() * 100)}</div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/5 pt-6 relative z-10">
        <div className="text-center">
          <div className="text-[14px] font-black text-white tracking-tighter">1.2ms</div>
          <div className="text-[8px] text-slate-500 uppercase font-bold">Jitter</div>
        </div>
        <div className="text-center">
          <div className="text-[14px] font-black text-white tracking-tighter">84%</div>
          <div className="text-[8px] text-slate-500 uppercase font-bold">Stability</div>
        </div>
        <div className="text-center">
          <div className="text-[14px] font-black text-white tracking-tighter">0.02%</div>
          <div className="text-[8px] text-slate-500 uppercase font-bold">Packet_Loss</div>
        </div>
      </div>

      <style>{`
        .perspective-1000 {
          perspective: 1200px;
        }
        .-rotate-x-90 {
          transform: rotateX(-90deg);
        }
        .rotate-y-90 {
          transform: rotateY(90deg);
        }
      `}</style>
    </div>
  );
};

export default Heatmap3D;
