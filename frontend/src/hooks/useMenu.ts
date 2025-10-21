import { useEffect, useState } from 'react';
import { MenuCategory } from '@/services/menuService';
import { menuService } from '@/services/menuService';

export function useMenu(tenantId: string | null) {
  const [menu, setMenu] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tenantId) {
      setLoading(false);
      return;
    }

    const fetchMenu = async () => {
      try {
        setLoading(true);
        const data = await menuService.getFullMenu(tenantId);
        setMenu(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch menu');
        setMenu([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, [tenantId]);

  return { menu, loading, error, refetch: () => {} };
}

