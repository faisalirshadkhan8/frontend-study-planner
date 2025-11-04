import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';

export type ConnectionStatus = 'checking' | 'connected' | 'disconnected' | 'error';

interface UseBackendHealthOptions {
  checkOnMount?: boolean;
  checkInterval?: number; // in milliseconds, 0 to disable periodic checks
  onStatusChange?: (status: ConnectionStatus) => void;
}

export function useBackendHealth(options: UseBackendHealthOptions = {}) {
  const { checkOnMount = true, checkInterval = 0, onStatusChange } = options;

  const [status, setStatus] = useState<ConnectionStatus>('checking');
  const [lastCheck, setLastCheck] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setStatus('checking');
    setError(null);

    try {
      const response = await api.health();
      
      if (response.status === 'healthy') {
        setStatus('connected');
        setLastCheck(new Date());
        onStatusChange?.('connected');
      } else {
        setStatus('error');
        setError('Backend returned unhealthy status');
        onStatusChange?.('error');
      }
    } catch (err: any) {
      const message = err?.message || 'Failed to connect to backend';
      setStatus('disconnected');
      setError(message);
      setLastCheck(new Date());
      onStatusChange?.('disconnected');
      console.error('Health check failed:', err);
    }
  }, [onStatusChange]);

  // Check on mount
  useEffect(() => {
    if (checkOnMount) {
      checkHealth();
    }
  }, [checkOnMount, checkHealth]);

  // Periodic health checks
  useEffect(() => {
    if (checkInterval > 0) {
      const intervalId = setInterval(() => {
        checkHealth();
      }, checkInterval);

      return () => clearInterval(intervalId);
    }
  }, [checkInterval, checkHealth]);

  return {
    status,
    lastCheck,
    error,
    checkHealth,
    isConnected: status === 'connected',
    isChecking: status === 'checking',
  } as const;
}
