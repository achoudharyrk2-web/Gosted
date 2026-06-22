/*
# Update profiles table with complete player stats

1. Modified Tables
- `profiles` - Add new columns for complete player profile:
  - `free_fire_id` (text, nullable) - Player's Free Fire ID
  - `game_level` (integer, default 1) - Player's game level
  - `win_rate` (numeric, default 0) - Win rate percentage
  - `total_earnings` (numeric, default 0) - Total earnings in ₹
  - `avatar_url` (text, nullable) - Profile picture URL
  - `member_since` (date, default now()) - Join date

2. Important Notes
- All columns added with defaults to avoid breaking existing data
- Existing profiles will show default values for new columns
*/

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS free_fire_id text,
  ADD COLUMN IF NOT EXISTS game_level integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS win_rate numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_earnings numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS member_since date NOT NULL DEFAULT CURRENT_DATE;
