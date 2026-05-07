export interface Celebrity {
  id: string;
  name: string;
  imageUrl: string;
  traits: {
    gender: 'male'|'female'|'non-binary';
    hair: 'blonde'|'brown'|'black'|'red'|'grey'|'bald';
    industry: 'music'|'acting'|'sports'|'politics'|'business'|'tech';
    hasGlasses: boolean;
    hasFacialHair: boolean;
    hasAwards: boolean; // Oscar, Grammy, etc.
    era: 'classic'|'modern'; // Modern = active now, Classic = peak in 20th century
  };
}

export type BoardState = Record<string, boolean>; // id -> isDown

export interface Game {
  id: string;
  status: 'waiting'|'selecting'|'playing'|'finished';
  player1: string;
  player2?: string;
  p1Ready?: boolean;
  p2Ready?: boolean;
  p1SecretId?: string; // Stored in game for local mode simplicity, or we use separate docs
  p2SecretId?: string;
  turn: string; // uid or 'p1'/'p2'
  boards: {
    p1: BoardState;
    p2: BoardState;
  };
  winner?: string;
  createdAt: any;
  updatedAt: any;
}

export interface PrivateState {
  secretCharId: string;
}
