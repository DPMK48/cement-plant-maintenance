import React, { useState, useEffect } from 'react';
import { useAssets } from '../hooks/useAssets';
import { Wifi, WifiOff, Loader2 } from 'lucide-react';

export const SystemStatus: React.FC<{ networkOnline: boolean }> = ({ networkOnline }) => {
  const { assets, loading } = useAssets();
  const [syncLogs, setSyncLogs] = useState<{time: string, event: string, records: number, status: string}[]>([]);
  const [bufferedCount, setBufferedCount] = useState(0);

  useEffect(() => {
    // Generate sync logs
    const logs = [];
    const now = new Date();
    for (let i = 0; i < 10; i++) {
      const d = new Date(now.getTime() - i * 5 * 60000); // 5 mins apart
      
      const isEventOffline = !networkOnline;
      
      logs.push({
        time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        event: isEventOffline ? "Data buffered locally" : "Data synced to cloud",
        records: Math.floor(Math.random() * 50) + 10,
        status: isEventOffline ? "Buffered" : "Success"
      });
    }
    setSyncLogs(logs);
    
    if (!networkOnline) {
      setBufferedCount(Math.floor(Math.random() * 2000) + 500);
    } else {
      setBufferedCount(0);
    }
  }, [networkOnline]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-3 text-gray-500 text-lg">Loading system status...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold flex items-center">
          System Status - Edge Architecture
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Network Status */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
          <h2 className="text-lg font-bold mb-4">Network Connectivity</h2>
          
          {networkOnline ? (
            <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg mb-4 flex items-center">
              <Wifi className="w-6 h-6 mr-3" />
              <div className="font-bold text-lg">Plant network is ONLINE</div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg mb-4 flex items-center">
              <WifiOff className="w-6 h-6 mr-3" />
              <div>
                <div className="font-bold text-lg">Plant network is OFFLINE</div>
                <div className="text-sm mt-1">No alerts are being missed. System running locally.</div>
              </div>
            </div>
          )}

          <ul className="space-y-3 mt-6">
            <li className="flex justify-between border-b pb-2">
              <span className="text-gray-600">Cloud dashboard</span>
              <span className={`font-semibold ${networkOnline ? 'text-green-600' : 'text-red-500'}`}>
                {networkOnline ? 'Connected' : 'Disconnected'}
              </span>
            </li>
            <li className="flex justify-between border-b pb-2">
              <span className="text-gray-600">Data sync</span>
              <span className={`font-semibold ${networkOnline ? 'text-blue-600' : 'text-orange-500'}`}>
                {networkOnline ? 'Active' : 'Paused'}
              </span>
            </li>
            <li className="flex justify-between border-b pb-2">
              <span className="text-gray-600">Buffer</span>
              <span className="font-semibold text-gray-800">
                {networkOnline ? 'Empty (all data synced)' : 'Collecting (data stored locally)'}
              </span>
            </li>
            <li className="flex justify-between border-b pb-2">
              <span className="text-gray-600">Edge nodes</span>
              <span className="font-semibold text-gray-800">
                {networkOnline ? 'Latency < 200ms' : 'Still running and making decisions'}
              </span>
            </li>
          </ul>
        </div>

        {/* Buffer Status */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
          <h2 className="text-lg font-bold mb-4">Offline Buffer Status</h2>
          
          <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
            <div className="text-sm text-gray-500 font-medium uppercase tracking-wide">Buffered Records</div>
            <div className={`text-4xl font-bold ${networkOnline ? 'text-green-600' : 'text-orange-500'} mt-1`}>
              {bufferedCount}
            </div>
            <div className="text-sm text-gray-600 mt-2">
              {networkOnline ? 'Buffer is clear. All data synced.' : 'Accumulating data while offline...'}
            </div>
          </div>

          <table className="w-full text-sm text-left border-t border-gray-200">
            <tbody>
              <tr className="border-b">
                <td className="py-3 text-gray-600 font-medium">Storage Capacity</td>
                <td className="py-3 font-semibold text-right">50,000 records (~30 days)</td>
              </tr>
              <tr className="border-b">
                <td className="py-3 text-gray-600 font-medium">Current Usage</td>
                <td className="py-3 font-semibold text-right">{bufferedCount} records</td>
              </tr>
              <tr className="border-b">
                <td className="py-3 text-gray-600 font-medium">Auto-Sync</td>
                <td className="py-3 font-semibold text-right text-green-600">Yes - when network restores</td>
              </tr>
              <tr>
                <td className="py-3 text-gray-600 font-medium">Data Integrity</td>
                <td className="py-3 font-semibold text-right">Timestamped, ordered, verified</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Edge Node Status */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
        <h2 className="text-lg font-bold mb-4">Edge Node Status</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-4 py-3">Node ID</th>
                <th className="px-4 py-3">Asset Name</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">CPU</th>
                <th className="px-4 py-3">Memory</th>
                <th className="px-4 py-3">Last Heartbeat</th>
                <th className="px-4 py-3 text-right">Buffered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {assets.map((asset, i) => {
                const isOnline = networkOnline;
                return (
                  <tr key={asset.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-600">EDGE-00{i+1}</td>
                    <td className="px-4 py-3 font-medium">{asset.name}</td>
                    <td className="px-4 py-3 font-bold text-green-600">
                      {isOnline ? 'Active' : 'Active (Local)'}
                    </td>
                    <td className="px-4 py-3">{Math.floor(Math.random() * 30 + 15)}%</td>
                    <td className="px-4 py-3">{Math.floor(Math.random() * 35 + 30)}%</td>
                    <td className="px-4 py-3 text-gray-500">Just now</td>
                    <td className="px-4 py-3 text-right font-mono">
                      {isOnline ? 0 : Math.floor(Math.random() * 200)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Sync Log */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
          <h2 className="text-lg font-bold mb-4">Recent Sync Activity</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-4 py-2">Time</th>
                  <th className="px-4 py-2">Event</th>
                  <th className="px-4 py-2">Records</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {syncLogs.map((log, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-gray-500 whitespace-nowrap">{log.time}</td>
                    <td className="px-4 py-2">{log.event}</td>
                    <td className="px-4 py-2 font-mono">{log.records}</td>
                    <td className={`px-4 py-2 font-semibold ${log.status === 'Success' ? 'text-green-600' : 'text-orange-500'}`}>
                      {log.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
