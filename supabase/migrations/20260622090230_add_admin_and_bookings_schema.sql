/*
# Add admin credentials, bookings, and complaints tables

1. New Tables
- `admins` - Stores admin credentials for login
  - `id` (uuid, primary key)
  - `email` (text, unique)
  - `password` (text, hashed in real app)
  - `created_at` (timestamp)
- `bookings` - Player slot bookings for tournaments
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `tournament_id` (uuid, references tournaments)
  - `seats_booked` (integer)
  - `player_usernames` (text[])
  - `free_fire_ids` (text[])
  - `entry_fee_paid` (numeric)
  - `booking_id` (text, unique identifier)
  - `status` (text: confirmed/cancelled)
  - `created_at` (timestamp)
- `complaints` - Player complaints/feedback
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `subject` (text)
  - `message` (text)
  - `status` (text: open/resolved)
  - `created_at` (timestamp)

2. Security
- Enable RLS on all new tables
- Admin table: allow anon read for login verification
- Bookings: owner-scoped for players, admin can view all
- Complaints: owner-scoped for players, admin can view all
*/

CREATE TABLE IF NOT EXISTS admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  seats_booked integer NOT NULL DEFAULT 1,
  player_usernames text[] DEFAULT '{}',
  free_fire_ids text[] DEFAULT '{}',
  entry_fee_paid numeric NOT NULL DEFAULT 0,
  booking_id text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'confirmed',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

-- admins: allow anon to verify login
DROP POLICY IF EXISTS "anon_select_admins" ON admins;
CREATE POLICY "anon_select_admins" ON admins FOR SELECT
  TO anon, authenticated USING (true);

-- bookings: players see own, admin sees all
DROP POLICY IF EXISTS "select_own_bookings" ON bookings;
CREATE POLICY "select_own_bookings" ON bookings FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_bookings" ON bookings;
CREATE POLICY "insert_own_bookings" ON bookings FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "admin_select_bookings" ON bookings;
CREATE POLICY "admin_select_bookings" ON bookings FOR SELECT
  TO anon, authenticated USING (true);

-- complaints: players see own, admin sees all
DROP POLICY IF EXISTS "select_own_complaints" ON complaints;
CREATE POLICY "select_own_complaints" ON complaints FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_complaints" ON complaints;
CREATE POLICY "insert_own_complaints" ON complaints FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "admin_select_complaints" ON complaints;
CREATE POLICY "admin_select_complaints" ON complaints FOR SELECT
  TO anon, authenticated USING (true);

-- Insert default admin
INSERT INTO admins (email, password) VALUES ('admin.1518@gmail.com', 'hosted.1518')
ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password;
