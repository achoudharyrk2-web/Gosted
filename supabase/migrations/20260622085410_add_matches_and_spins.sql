/*
# Add tournament_matches and daily_spins tables

1. New Tables
- `tournament_matches` - Tracks player registrations for tournaments with room details
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `tournament_id` (uuid, references tournaments)
  - `seats_booked` (integer, number of seats)
  - `player_usernames` (text[], array of FF usernames)
  - `entry_fee_paid` (numeric)
  - `room_id` (text, nullable)
  - `room_password` (text, nullable)
  - `status` (text: upcoming/live/completed)
  - `created_at` (timestamp)
- `daily_spins` - Tracks daily spin wheel usage
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `last_spin_date` (date)
  - `spins_used_today` (integer)
  - `total_winnings` (numeric)
  - `created_at` (timestamp)

2. Security
- Enable RLS on both tables
- Owner-scoped policies for authenticated users
*/

CREATE TABLE IF NOT EXISTS tournament_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  seats_booked integer NOT NULL DEFAULT 1,
  player_usernames text[] DEFAULT '{}',
  entry_fee_paid numeric NOT NULL DEFAULT 0,
  room_id text,
  room_password text,
  status text NOT NULL DEFAULT 'upcoming',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS daily_spins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  last_spin_date date,
  spins_used_today integer NOT NULL DEFAULT 0,
  total_winnings numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tournament_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_spins ENABLE ROW LEVEL SECURITY;

-- tournament_matches policies
DROP POLICY IF EXISTS "select_own_matches" ON tournament_matches;
CREATE POLICY "select_own_matches" ON tournament_matches FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_matches" ON tournament_matches;
CREATE POLICY "insert_own_matches" ON tournament_matches FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_matches" ON tournament_matches;
CREATE POLICY "update_own_matches" ON tournament_matches FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- daily_spins policies
DROP POLICY IF EXISTS "select_own_spins" ON daily_spins;
CREATE POLICY "select_own_spins" ON daily_spins FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_spins" ON daily_spins;
CREATE POLICY "insert_own_spins" ON daily_spins FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_spins" ON daily_spins;
CREATE POLICY "update_own_spins" ON daily_spins FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
