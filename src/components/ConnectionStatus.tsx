import React from 'react';
import type { ConnectionStatus } from '../hooks/useBackendHealth';

interface ConnectionStatusProps {
  status: ConnectionStatus;
  lastCheck: Date | null;
  error?: string | null;
  onRetry?: () => void;
}

export const ConnectionStatusIndicator: React.FC<ConnectionStatusProps> = ({
  status,
  lastCheck,
  error,
  onRetry,
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return {
          icon: '✓',
          text: 'Connected',
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
        };
      case 'disconnected':
        return {
          icon: '⚠',
          text: 'Disconnected',
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
        };
      case 'error':
        return {
          icon: '✕',
          text: 'Error',
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
        };
      case 'checking':
        return {
          icon: '⟳',
          text: 'Checking...',
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div className="space-y-1">
      <div
        className={`flex items-center justify-between px-3 py-2 text-[10px] border ${config.borderColor} ${config.bgColor} rounded-lg`}
      >
        <div className="flex items-center gap-2">
          <span className={`font-bold ${config.color} ${status === 'checking' ? 'animate-spin' : ''}`}>
            {config.icon}
          </span>
          <span className={`font-medium ${config.color}`}>{config.text}</span>
        </div>
        
        {status !== 'connected' && status !== 'checking' && onRetry && (
          <button
            onClick={onRetry}
            className="text-[9px] px-2 py-1 rounded border border-gray-300 hover:bg-gray-100 transition-colors"
          >
            Retry
          </button>
        )}
        
        {lastCheck && status === 'connected' && (
          <span className="text-gray-400 text-[9px]">
            {lastCheck.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>
      
      {/* Show error message if present */}
      {error && status !== 'connected' && (
        <div className="text-[9px] text-red-600 px-2 leading-tight">
          {error}
        </div>
      )}
    </div>
  );
};
