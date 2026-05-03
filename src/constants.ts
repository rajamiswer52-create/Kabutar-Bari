import { Pigeon } from './types';

export const PIGEON_TYPES = [
  { name: 'Highflier', baseStamina: 80, baseSpeed: 40, cost: 200, color: 'bg-blue-500' },
  { name: 'Racer', baseStamina: 50, baseSpeed: 90, cost: 300, color: 'bg-red-500' },
  { name: 'Fancy', baseStamina: 60, baseSpeed: 50, cost: 150, color: 'bg-purple-500' },
  { name: 'Local', baseStamina: 40, baseSpeed: 40, cost: 80, color: 'bg-green-500' },
];

export const INITIAL_PIGEONS: Pigeon[] = [
  {
    id: '1',
    name: 'Shera',
    type: 'Highflier',
    stamina: 85,
    speed: 45,
    experience: 10,
    isReady: true,
  },
  {
    id: '2',
    name: 'Badal',
    type: 'Local',
    stamina: 45,
    speed: 42,
    experience: 5,
    isReady: true,
  }
];

export const MAX_STAMINA = 100;
export const MAX_SPEED = 100;

export const TRAINING_COST = 100;
export const TRAINING_DURATION = 30000; // 30 seconds
export const TRAINING_BOOST = 15;
