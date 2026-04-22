import { useState, useEffect } from 'react';
import { getPortfolioSection } from '../services/firestoreService';

export function usePortfolioData(section) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getPortfolioSection(section);
      setData(result);
    } catch (err) {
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
