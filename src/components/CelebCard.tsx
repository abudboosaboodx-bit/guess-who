import React from "react";
import { motion } from "motion/react";
import { Celebrity } from "../types";
import { User } from "lucide-react";

interface CelebCardProps {
  celeb: Celebrity;
  isDown: boolean;
  onToggle: () => void;
  isSecret?: boolean;
  key?: React.Key;
}

export default function CelebCard({ celeb, isDown, onToggle, isSecret }: CelebCardProps) {
  return (
    <motion.div
      layout
      onClick={onToggle}
      className={`relative aspect-[3/4] cursor-pointer bg-zinc-800 border-2 transition-all p-1.5 ${
        isDown 
          ? 'border-zinc-800 opacity-30 grayscale' 
          : 'border-zinc-700 hover:border-zinc-500'
      } ${isSecret ? 'border-rose-500 ring-2 ring-rose-500/20' : ''}`}
      animate={{
        rotateX: isDown ? -10 : 0,
        scale: isDown ? 0.95 : 1,
      }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      {/* Photo Container */}
      <div className="w-full h-[70%] bg-zinc-700 overflow-hidden relative">
        <img
          src={celeb.imageUrl}
          alt={celeb.name}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
        {isDown && (
          <div className="absolute inset-0 bg-rose-600/20 flex items-center justify-center">
            <span className="text-4xl font-black text-rose-600 rotate-45 select-none">X</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="mt-2 text-left">
        <h3 className="text-[10px] sm:text-xs font-black uppercase truncate tracking-tight">{celeb.name}</h3>
        <div className="mt-1 flex flex-wrap gap-0.5">
          <span className="text-[7px] border border-zinc-600 px-1 text-zinc-400 font-mono uppercase">{celeb.traits.industry}</span>
          <span className="text-[7px] border border-zinc-600 px-1 text-zinc-400 font-mono uppercase">{celeb.traits.era}</span>
        </div>
      </div>
      
      {isSecret && (
        <div className="absolute -top-2 -right-2 bg-rose-600 text-white text-[8px] font-black px-2 py-0.5 uppercase tracking-widest skew-x-[-10deg] shadow-lg">
          TARGET_ASSET
        </div>
      )}
    </motion.div>
  );
}
