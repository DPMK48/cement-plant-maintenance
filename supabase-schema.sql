-- ============================================================
-- Cement Plant Maintenance Dashboard — Supabase Schema
-- ============================================================
-- Run this in Supabase SQL Editor (https://supabase.com → SQL Editor)
-- ============================================================

-- Assets table: core asset data for each monitored equipment
CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  criticality NUMERIC NOT NULL,
  recommendation TEXT NOT NULL,
  baseline_vibration NUMERIC NOT NULL,
  baseline_temperature NUMERIC NOT NULL,
  baseline_current NUMERIC NOT NULL,
  deviation_vibration NUMERIC NOT NULL,
  deviation_temperature NUMERIC NOT NULL,
  deviation_current NUMERIC NOT NULL,
  current_health NUMERIC NOT NULL,
  velocity NUMERIC NOT NULL,
  risk NUMERIC NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('CRITICAL', 'URGENT', 'WATCH', 'HEALTHY')),
  trend_days INTEGER NOT NULL DEFAULT 0,
  plant_name TEXT NOT NULL DEFAULT 'Obajana',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Health history table: daily health readings per asset (30-day window)
CREATE TABLE IF NOT EXISTS asset_health_history (
  id SERIAL PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  day INTEGER NOT NULL,
  date DATE NOT NULL,
  health NUMERIC NOT NULL
);

-- Index for fast lookups by asset_id
CREATE INDEX IF NOT EXISTS idx_health_history_asset_id ON asset_health_history(asset_id);

-- Enable Row Level Security
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_health_history ENABLE ROW LEVEL SECURITY;

-- Public read access policies (dashboard is read-only for viewers)
CREATE POLICY "Allow public read on assets"
  ON assets FOR SELECT
  USING (true);

CREATE POLICY "Allow public read on health history"
  ON asset_health_history FOR SELECT
  USING (true);
