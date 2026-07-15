/**
 * Utility to generate a static SQL seed file.
 * Run this locally, then copy the output SQL into the Supabase SQL editor.
 * This avoids RLS insert policies on the anon client.
 */

import { writeFileSync } from 'fs';
import { resolve } from 'path';

// ─── Data generation (same logic as the app) ─────────────────────────

const generateHistory = (startHealth: number, dropRate: number) => {
  const history = [];
  let current = startHealth;
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    
    const noise = (Math.random() - 0.5) * 1.5;
    current -= dropRate + (dropRate > 0.1 ? noise : noise * 0.1);
    
    if (current > 100) current = 100;
    if (current < 0) current = 0;
    
    history.push({
      day: 30 - i,
      date: d.toISOString().split('T')[0],
      health: Number(current.toFixed(1))
    });
  }
  
  return history;
};

const calculateRisk = (health: number, criticality: number, velocity: number) => {
  const risk = (100 - health) * criticality * (1 + 0.1 * Math.abs(velocity));
  return Math.min(Math.max(Number(risk.toFixed(1)), 0), 99);
};

const getStatus = (risk: number): string => {
  if (risk >= 65) return 'CRITICAL';
  if (risk >= 35) return 'URGENT';
  if (risk >= 15) return 'WATCH';
  return 'HEALTHY';
};

const assetsConfig = [
  { id: 'a1', name: 'Kiln 1 — Main Drive Bearing', shortName: 'K1-MainBrg', criticality: 1.00, startHealth: 88, dropRate: 1.8,
    recommendation: "URGENT: Schedule bearing inspection within 48 hours. Vibration has increased 95% above baseline over 18 days. Trend indicates imminent failure. Recommended: Full vibration spectrum analysis + bearing grease sample. Prepare spare bearing set.",
    baselines: { vibration: 4.1, temperature: 62, current: 132 }, deviations: { vibration: 95, temperature: 26, current: 10 } },
  { id: 'a2', name: 'Preheater — ID Fan', shortName: 'PH-IDFan', criticality: 0.95, startHealth: 92, dropRate: 1.1,
    recommendation: "Schedule inspection within 7 days. Vibration and temperature trending upward. Fan bearing may need re-lubrication or replacement at next planned stop.",
    baselines: { vibration: 3.8, temperature: 58, current: 145 }, deviations: { vibration: 30, temperature: 15, current: 5 } },
  { id: 'a3', name: 'Raw Mill — Main Gearbox', shortName: 'RM-Gearbox', criticality: 0.90, startHealth: 90, dropRate: 0.85,
    recommendation: "Gearbox oil analysis recommended. Current draw increasing suggests rising mechanical load. Schedule inspection within 10 days. Check gear mesh alignment.",
    baselines: { vibration: 4.5, temperature: 65, current: 156 }, deviations: { vibration: 20, temperature: 12, current: 8 } },
  { id: 'a4', name: 'Crusher 2 — Main Shaft', shortName: 'CR2-Shaft', criticality: 0.80, startHealth: 94, dropRate: 0.5,
    recommendation: "Slight vibration drift detected. Monitor closely. No immediate action required but schedule bearing check within 30 days.",
    baselines: { vibration: 5.0, temperature: 58, current: 120 }, deviations: { vibration: 12, temperature: 8, current: 2 } },
  { id: 'a5', name: 'Cement Mill — Ball Charge Motor', shortName: 'CM-Motor', criticality: 0.80, startHealth: 95, dropRate: 0.4,
    recommendation: "Temperature slowly rising above baseline. Monitor for next 2 weeks. May indicate cooling system degradation.",
    baselines: { vibration: 3.3, temperature: 52, current: 110 }, deviations: { vibration: 10, temperature: 8, current: 2 } },
  { id: 'a6', name: 'Kiln 1 — Cooler Fan', shortName: 'K1-Cooler', criticality: 0.95, startHealth: 93, dropRate: 0.05,
    recommendation: "No action required. Asset operating normally.",
    baselines: { vibration: 3.2, temperature: 55, current: 88 }, deviations: { vibration: 1, temperature: 1, current: 0 } },
  { id: 'a7', name: 'Raw Mill — Separator Motor', shortName: 'RM-Sep', criticality: 0.85, startHealth: 94, dropRate: 0.03,
    recommendation: "No action required. Asset operating normally.",
    baselines: { vibration: 3.0, temperature: 50, current: 95 }, deviations: { vibration: 2, temperature: 1, current: -1 } },
  { id: 'a8', name: 'Cement Mill — Main Drive', shortName: 'CM-Drive', criticality: 0.90, startHealth: 96, dropRate: 0.02,
    recommendation: "No action required. Asset operating normally.",
    baselines: { vibration: 3.5, temperature: 60, current: 168 }, deviations: { vibration: 1, temperature: 0, current: 1 } },
  { id: 'a9', name: 'Coal Mill — Fan Bearing', shortName: 'Coal-Fan', criticality: 0.75, startHealth: 92, dropRate: 0.04,
    recommendation: "No action required. Asset operating normally.",
    baselines: { vibration: 2.8, temperature: 48, current: 78 }, deviations: { vibration: -1, temperature: 2, current: 0 } },
  { id: 'a10', name: 'Packing Machine — Motor', shortName: 'Pack-Motor', criticality: 0.60, startHealth: 97, dropRate: 0.01,
    recommendation: "No action required. Asset operating normally.",
    baselines: { vibration: 2.0, temperature: 42, current: 55 }, deviations: { vibration: 0, temperature: -1, current: 1 } },
];

function escapeString(val: string): string {
  return val.replace(/'/g, "''");
}

function generateSQL() {
  let sql = `-- Static Seed Data for Cement Plant Maintenance Dashboard\n`;
  sql += `-- Copy and run this in your Supabase SQL Editor\n\n`;
  
  sql += `BEGIN;\n\n`;
  sql += `DELETE FROM asset_health_history;\n`;
  sql += `DELETE FROM assets;\n\n`;

  const historyInserts: string[] = [];

  for (const config of assetsConfig) {
    const history = generateHistory(config.startHealth, config.dropRate);
    const currentHealth = history[history.length - 1].health;
    const health7DaysAgo = history[history.length - 8].health;
    const velocity = Number(((health7DaysAgo - currentHealth) / 7).toFixed(2));
    const risk = calculateRisk(currentHealth, config.criticality, velocity);
    const status = getStatus(risk);
    let trendDays = 0;
    if (config.dropRate > 0.2) {
      trendDays = Math.floor(Math.random() * 10) + 10;
    }

    sql += `INSERT INTO assets (\n` +
      `  id, name, short_name, criticality, recommendation, \n` +
      `  baseline_vibration, baseline_temperature, baseline_current, \n` +
      `  deviation_vibration, deviation_temperature, deviation_current, \n` +
      `  current_health, velocity, risk, status, trend_days, plant_name\n` +
      `) VALUES (\n` +
      `  '${config.id}', \n` +
      `  '${escapeString(config.name)}', \n` +
      `  '${escapeString(config.shortName)}', \n` +
      `  ${config.criticality}, \n` +
      `  '${escapeString(config.recommendation)}', \n` +
      `  ${config.baselines.vibration}, \n` +
      `  ${config.baselines.temperature}, \n` +
      `  ${config.baselines.current}, \n` +
      `  ${config.deviations.vibration}, \n` +
      `  ${config.deviations.temperature}, \n` +
      `  ${config.deviations.current}, \n` +
      `  ${currentHealth}, \n` +
      `  ${velocity}, \n` +
      `  ${risk}, \n` +
      `  '${status}', \n` +
      `  ${trendDays}, \n` +
      `  'Obajana'\n` +
      `);\n\n`;

    for (const h of history) {
      historyInserts.push(
        `('${config.id}', ${h.day}, '${h.date}', ${h.health})`
      );
    }
  }

  // Insert history in chunks of 50 to keep statements reasonable
  const CHUNK_SIZE = 50;
  for (let i = 0; i < historyInserts.length; i += CHUNK_SIZE) {
    const chunk = historyInserts.slice(i, i + CHUNK_SIZE);
    sql += `INSERT INTO asset_health_history (asset_id, day, date, health) VALUES\n  ` +
      chunk.join(',\n  ') + `;\n\n`;
  }

  sql += `COMMIT;\n`;

  const outputPath = resolve(process.cwd(), 'supabase-seed-data.sql');
  writeFileSync(outputPath, sql);
  console.log(`✅ SQL seed file generated at: ${outputPath}`);
}

generateSQL();
