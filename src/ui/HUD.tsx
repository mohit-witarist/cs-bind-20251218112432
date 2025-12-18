import { useGameStore } from "../state/useGameStore";
import { Crosshair, Shield, Heart, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const HUD = () => {
  const { ammo, health, killFeed, isDead } = useGameStore();

  return (
    <div className="fixed inset-0 pointer-events-none select-none">
      {/* Crosshair */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-1 h-1 bg-green-400 rounded-full" />
        <div className="absolute w-6 h-[2px] bg-green-400 opacity-50" />
        <div className="absolute h-6 w-[2px] bg-green-400 opacity-50" />
      </div>

      {/* Bottom Left: Health/Armor */}
      <div className="absolute bottom-10 left-10 flex gap-6">
        <div className="flex items-center gap-3 bg-black/50 px-6 py-3 rounded-md border-l-4 border-red-500">
          <Heart className="text-red-500 fill-red-500" size={24} />
          <span className="text-4xl font-mono text-white font-bold">{health}</span>
        </div>
        <div className="flex items-center gap-3 bg-black/50 px-6 py-3 rounded-md border-l-4 border-blue-500">
          <Shield className="text-blue-500 fill-blue-500" size={24} />
          <span className="text-4xl font-mono text-white font-bold">100</span>
        </div>
      </div>

      {/* Bottom Right: Ammo */}
      <div className="absolute bottom-10 right-10 flex items-center gap-4 bg-black/50 px-8 py-3 rounded-md border-r-4 border-yellow-500">
        <div className="text-right">
          <div className="text-yellow-500 text-xs font-bold uppercase tracking-widest">Ammo</div>
          <div className="text-4xl font-mono text-white font-bold">
            {ammo}<span className="text-2xl text-white/50">/30</span>
          </div>
        </div>
        <Zap className="text-yellow-500" size={32} />
      </div>

      {/* Top Right: Kill Feed */}
      <div className="absolute top-10 right-10 flex flex-col gap-2 items-end">
        <AnimatePresence>
          {killFeed.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="bg-black/60 px-4 py-1 text-sm font-mono text-white rounded border border-white/10"
            >
              {msg}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Death Screen */}
      <AnimatePresence>
        {isDead && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-red-900/40 flex flex-col items-center justify-center backdrop-blur-sm"
          >
            <h1 className="text-8xl font-black text-white italic tracking-tighter">WASTED</h1>
            <p className="text-white font-mono mt-4 animate-pulse uppercase tracking-[0.5em]">Respawning in 3s...</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions */}
      <div className="absolute top-10 left-10 text-white/40 text-xs font-mono">
        BLOCK-STRIKE v1.0<br/>
        WASD: MOVE | SPACE: JUMP | CLICK: SHOOT<br/>
        ESC: RELEASE MOUSE
      </div>
    </div>
  );
};
