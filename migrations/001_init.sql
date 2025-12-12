-- migrations/001_init.sql
-- Initial schema for Diagnostic Lab Slot Booking

CREATE TABLE labs (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE lab_tests (
  id SERIAL PRIMARY KEY,
  lab_id INT REFERENCES labs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  duration_minutes INT NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE slots (
  id SERIAL PRIMARY KEY,
  lab_test_id INT REFERENCES lab_tests(id) ON DELETE CASCADE,
  start_time timestamptz NOT NULL,
  capacity INT NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Booking status enum
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'booking_status') THEN
    CREATE TYPE booking_status AS ENUM ('PENDING', 'CONFIRMED', 'FAILED');
  END IF;
END $$;

CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  slot_id INT REFERENCES slots(id) ON DELETE CASCADE,
  user_meta JSONB,
  status booking_status NOT NULL DEFAULT 'PENDING',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ix_bookings_slot_status ON bookings (slot_id, status);
