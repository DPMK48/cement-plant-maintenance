import { useState, useEffect } from 'react';
import { fetchAssets, Asset } from '../data';

/**
 * Shared hook for loading assets from Supabase (or demo fallback).
 * Returns { assets, loading, error } so pages can show loading/error states.
 */
export function useAssets() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const data = await fetchAssets();
        if (!cancelled) {
          setAssets(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load assets');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return { assets, loading, error };
}
