import { useEffect, useState } from 'react';
import { Tenant } from '@/services/tenantService';
import { tenantService } from '@/services/tenantService';

export function useTenant(tenantId: string | null) {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tenantId) {
      setLoading(false);
      return;
    }

    const fetchTenant = async () => {
      try {
        setLoading(true);
        const data = await tenantService.getCurrentTenant(tenantId);
        setTenant(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch tenant');
        setTenant(null);
      } finally {
        setLoading(false);
      }
    };

    fetchTenant();
  }, [tenantId]);

  return { tenant, loading, error };
}

