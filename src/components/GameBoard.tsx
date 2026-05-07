import { Celebrity, BoardState } from "../types";
import { CELEBRITIES } from "../constants/celebrities";
import CelebCard from "./CelebCard";

interface GameBoardProps {
  boardState: BoardState;
  onToggle: (id: string) => void;
  secretCharId?: string;
}

export default function GameBoard({ boardState, onToggle, secretCharId }: GameBoardProps) {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 p-4 bg-zinc-900 border-x border-zinc-800">
      {CELEBRITIES.map((celeb) => (
        <CelebCard
          key={celeb.id}
          celeb={celeb}
          isDown={!!boardState[celeb.id]}
          onToggle={() => onToggle(celeb.id)}
          isSecret={celeb.id === secretCharId}
        />
      ))}
    </div>
  );
}
