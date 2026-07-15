import { supabase } from './lib/supabase';

// ─── Types ────────────────────────────────────────────────────────────
export interface Asset {
  id: string;
  name: string;
  shortName: string;
  criticality: number;
  recommendation: string;
  baselines: {
    vibration: number;
    temperature: number;
    current: number;
  };
  deviations: {
    vibration: number;
    temperature: number;
    current: number;
  };
  history: { day: number; date: string; health: number }[];
  currentHealth: number;
  velocity: number;
  risk: number;
  status: 'CRITICAL' | 'URGENT' | 'WATCH' | 'HEALTHY';
  trendDays: number;
}

// ─── Supabase → App mapping ──────────────────────────────────────────

interface SupabaseAssetRow {
  id: string;
  name: string;
  short_name: string;
  criticality: number;
  recommendation: string;
  baseline_vibration: number;
  baseline_temperature: number;
  baseline_current: number;
  deviation_vibration: number;
  deviation_temperature: number;
  deviation_current: number;
  current_health: number;
  velocity: number;
  risk: number;
  status: 'CRITICAL' | 'URGENT' | 'WATCH' | 'HEALTHY';
  trend_days: number;
}

interface SupabaseHistoryRow {
  asset_id: string;
  day: number;
  date: string;
  health: number;
}

function mapRowToAsset(row: SupabaseAssetRow, history: { day: number; date: string; health: number }[]): Asset {
  return {
    id: row.id,
    name: row.name,
    shortName: row.short_name,
    criticality: row.criticality,
    recommendation: row.recommendation,
    baselines: {
      vibration: row.baseline_vibration,
      temperature: row.baseline_temperature,
      current: row.baseline_current,
    },
    deviations: {
      vibration: row.deviation_vibration,
      temperature: row.deviation_temperature,
      current: row.deviation_current,
    },
    history,
    currentHealth: row.current_health,
    velocity: row.velocity,
    risk: row.risk,
    status: row.status,
    trendDays: row.trend_days,
  };
}

// ─── Fetch from Supabase ─────────────────────────────────────────────

export async function fetchAssets(): Promise<Asset[]> {
  if (!supabase) {
    console.info('ℹ️ No Supabase connection — using demo data');
    return getDemoData();
  }

  try {
    // Fetch assets
    const { data: assetRows, error: assetsError } = await supabase
      .from('assets')
      .select('*')
      .order('risk', { ascending: false });

    if (assetsError) throw assetsError;
    if (!assetRows || assetRows.length === 0) {
      console.info('ℹ️ No assets found in database — using demo data');
      return getDemoData();
    }

    // Fetch all history in one query
    const { data: historyRows, error: historyError } = await supabase
      .from('asset_health_history')
      .select('*')
      .order('day', { ascending: true });

    if (historyError) throw historyError;

    // Group history by asset_id
    const historyMap = new Map<string, { day: number; date: string; health: number }[]>();
    for (const row of (historyRows as SupabaseHistoryRow[]) || []) {
      if (!historyMap.has(row.asset_id)) {
        historyMap.set(row.asset_id, []);
      }
      historyMap.get(row.asset_id)!.push({
        day: row.day,
        date: row.date,
        health: row.health,
      });
    }

    // Map to Asset objects
    return (assetRows as SupabaseAssetRow[]).map(row =>
      mapRowToAsset(row, historyMap.get(row.id) || [])
    );
  } catch (err) {
    console.error('❌ Failed to fetch from Supabase, falling back to demo data:', err);
    return getDemoData();
  }
}

// ─── Demo Data (fallback) ────────────────────────────────────────────

const generateHistory = (startHealth: number, dropRate: number) => {
  const history = [];
  let current = startHealth;
  
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    
    // add small noise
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

const getStatus = (risk: number): 'CRITICAL' | 'URGENT' | 'WATCH' | 'HEALTHY' => {
  if (risk >= 65) return 'CRITICAL';
  if (risk >= 35) return 'URGENT';
  if (risk >= 15) return 'WATCH';
  return 'HEALTHY';
};

const assetsConfig = [
  {
    id: 'a1',
    name: 'Kiln 1 — Main Drive Bearing',
    shortName: 'K1-MainBrg',
    criticality: 1.00,
    startHealth: 88,
    dropRate: 1.8,
    recommendation: "URGENT: Schedule bearing inspection within 48 hours. Vibration has increased 95% above baseline over 18 days. Trend indicates imminent failure. Recommended: Full vibration spectrum analysis + bearing grease sample. Prepare spare bearing set.",
    baselines: { vibration: 4.1, temperature: 62, current: 132 },
    deviations: { vibration: 95, temperature: 26, current: 10 },
  },
  {
    id: 'a2',
    name: 'Preheater — ID Fan',
    shortName: 'PH-IDFan',
    criticality: 0.95,
    startHealth: 92,
    dropRate: 1.1,
    recommendation: "Schedule inspection within 7 days. Vibration and temperature trending upward. Fan bearing may need re-lubrication or replacement at next planned stop.",
    baselines: { vibration: 3.8, temperature: 58, current: 145 },
    deviations: { vibration: 30, temperature: 15, current: 5 },
  },
  {
    id: 'a3',
    name: 'Raw Mill — Main Gearbox',
    shortName: 'RM-Gearbox',
    criticality: 0.90,
    startHealth: 90,
    dropRate: 0.85,
    recommendation: "Gearbox oil analysis recommended. Current draw increasing suggests rising mechanical load. Schedule inspection within 10 days. Check gear mesh alignment.",
    baselines: { vibration: 4.5, temperature: 65, current: 156 },
    deviations: { vibration: 20, temperature: 12, current: 8 },
  },
  {
    id: 'a4',
    name: 'Crusher 2 — Main Shaft',
    shortName: 'CR2-Shaft',
    criticality: 0.80,
    startHealth: 94,
    dropRate: 0.5,
    recommendation: "Slight vibration drift detected. Monitor closely. No immediate action required but schedule bearing check within 30 days.",
    baselines: { vibration: 5.0, temperature: 58, current: 120 },
    deviations: { vibration: 12, temperature: 8, current: 2 },
  },
  {
    id: 'a5',
    name: 'Cement Mill — Ball Charge Motor',
    shortName: 'CM-Motor',
    criticality: 0.80,
    startHealth: 95,
    dropRate: 0.4,
    recommendation: "Temperature slowly rising above baseline. Monitor for next 2 weeks. May indicate cooling system degradation.",
    baselines: { vibration: 3.3, temperature: 52, current: 110 },
    deviations: { vibration: 10, temperature: 8, current: 2 },
  },
  {
    id: 'a6',
    name: 'Kiln 1 — Cooler Fan',
    shortName: 'K1-Cooler',
    criticality: 0.95,
    startHealth: 93,
    dropRate: 0.05,
    recommendation: "No action required. Asset operating normally.",
    baselines: { vibration: 3.2, temperature: 55, current: 88 },
    deviations: { vibration: 1, temperature: 1, current: 0 },
  },
  {
    id: 'a7',
    name: 'Raw Mill — Separator Motor',
    shortName: 'RM-Sep',
    criticality: 0.85,
    startHealth: 94,
    dropRate: 0.03,
    recommendation: "No action required. Asset operating normally.",
    baselines: { vibration: 3.0, temperature: 50, current: 95 },
    deviations: { vibration: 2, temperature: 1, current: -1 },
  },
  {
    id: 'a8',
    name: 'Cement Mill — Main Drive',
    shortName: 'CM-Drive',
    criticality: 0.90,
    startHealth: 96,
    dropRate: 0.02,
    recommendation: "No action required. Asset operating normally.",
    baselines: { vibration: 3.5, temperature: 60, current: 168 },
    deviations: { vibration: 1, temperature: 0, current: 1 },
  },
  {
    id: 'a9',
    name: 'Coal Mill — Fan Bearing',
    shortName: 'Coal-Fan',
    criticality: 0.75,
    startHealth: 92,
    dropRate: 0.04,
    recommendation: "No action required. Asset operating normally.",
    baselines: { vibration: 2.8, temperature: 48, current: 78 },
    deviations: { vibration: -1, temperature: 2, current: 0 },
  },
  {
    id: 'a10',
    name: 'Packing Machine — Motor',
    shortName: 'Pack-Motor',
    criticality: 0.60,
    startHealth: 97,
    dropRate: 0.01,
    recommendation: "No action required. Asset operating normally.",
    baselines: { vibration: 2.0, temperature: 42, current: 55 },
    deviations: { vibration: 0, temperature: -1, current: 1 },
  }
];

function generateDemoData(): Asset[] {
  return assetsConfig.map(config => {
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
    
    return {
      id: config.id,
      name: config.name,
      shortName: config.shortName,
      criticality: config.criticality,
      recommendation: config.recommendation,
      baselines: config.baselines,
      deviations: config.deviations,
      history,
      currentHealth,
      velocity,
      risk,
      status,
      trendDays
    };
  });
}

// Singleton cache for demo data (keeps it consistent across renders)
let cachedDemoData: Asset[] | null = null;
function getDemoData(): Asset[] {
  if (!cachedDemoData) {
    cachedDemoData = generateDemoData();
  }
  return cachedDemoData;
}

// Export for seed script
export { assetsConfig, generateHistory, calculateRisk, getStatus };
