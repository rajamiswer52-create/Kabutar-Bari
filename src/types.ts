export interface Pigeon {
  id: string;
  name: string;
  type: string;
  stamina: number;
  speed: number;
  experience: number;
  isReady: boolean;
  image?: string;
  trainingUntil?: number;
  trainingType?: 'speed' | 'stamina';
}

export interface GameState {
  coins: number;
  pigeons: Pigeon[];
  wins: number;
  losses: number;
}
