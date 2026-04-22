import { useState, useEffect } from 'react';
import { getPortfolioSection } from '~/services/firestoreService';

interface PortfolioDataResult {
  data: any;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function usePortfolioData(section: string): PortfolioDataResult {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getPortfolioSection(section);
      setData(result);
    } catch (err: any) {
      console.error(`Error fetching ${section}:`, err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [section]);

  return { data, loading, error, refetch: fetchData };
}
