import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Tournament = {
  id: string;
  title: string;
  game_mode: string;
  entry_fee: number;
  prize_pool: number;
  max_players: number;
  registered_players: number;
  start_time: string;
  status: 'upcoming' | 'live' | 'completed';
  image_url?: string;
  created_at: string;
};

export type Profile = {
  id: string;
  username: string;
  display_name?: string;
  avatar_url?: string;
  rank?: string;
  kd_ratio?: number;
  matches_played?: number;
  wins?: number;
  created_at: string;
};

export type Wallet = {
  id: string;
  user_id: string;
  balance: number;
  diamonds: number;
  created_at: string;
};

export type LeaderboardEntry = {
  id: string;
  user_id: string;
  username: string;
  points: number;
  wins: number;
  matches: number;
  rank: number;
  created_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'tournament' | 'wallet' | 'system';
  read: boolean;
  created_at: string;
};
