'use client';

import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

interface ConnectionStatusProps {
    isConnected: boolean;
    onRefresh?: () => void;
    className?: string;
}

export default function ConnectionStatus({
    isConnected,
    onRefresh,
    className = ''
}: ConnectionStatusProps) {
    return (
        <div className={`flex items-center gap-2 ${className}`}>
            {isConnected ? (
                <>
                    <div className="flex items-center gap-1 text-green-600">
                        <Wifi className="w-4 h-4" />
                        <span className="text-xs font-medium">Live</span>
                    </div>
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                </>
            ) : (
                <>
                    <div className="flex items-center gap-1 text-red-600">
                        <WifiOff className="w-4 h-4" />
                        <span className="text-xs font-medium">Offline</span>
                    </div>
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                </>
            )}

            {onRefresh && (
                <button
                    onClick={onRefresh}
                    className="p-1 hover:bg-gray-100 rounded transition-colors"
                    title="Refresh orders"
                >
                    <RefreshCw className="w-4 h-4 text-gray-600" />
                </button>
            )}
        </div>
    );
}