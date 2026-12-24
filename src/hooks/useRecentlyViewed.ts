import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'kadence_recently_viewed_v1';
const MAX_RECENT = 4;

export function useRecentlyViewed() {
  const [recentIds, setRecentIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recentIds));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [recentIds]);

  const recordProductView = useCallback((productId: string) => {
    setRecentIds((prev) => {
      const deduped = prev.filter((id) => id !== productId);
      return [productId, ...deduped].slice(0, MAX_RECENT);
    });
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentIds([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return { recentIds, recordProductView, clearRecentlyViewed };
}
