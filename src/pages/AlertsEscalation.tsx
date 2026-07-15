import React from 'react';
import { useAssets } from '../hooks/useAssets';
import { AlertCircle, AlertTriangle, Info, CheckCircle, Loader2 } from 'lucide-react';

const getAlertIcon = (risk: number) => {
  if (risk >= 65) return <AlertCircle className="w-5 h-5 text-red-600 mr-2" />;
  if (risk >= 35) return <AlertTriangle className="w-5 h-5 text-orange-600 mr-2" />;
  if (risk >= 15) return <Info className="w-5 h-5 text-yellow-600 mr-2" />;
  return <CheckCircle className="w-5 h-5 text-green-600 mr-2" />;
};

const getRiskColor = (risk: number) => {
  if (risk >= 65) return 'bg-red-100 border-red-500 text-red-900';
  if (risk >= 35) return 'bg-orange-100 border-orange-500 text-orange-900';
  if (risk >= 15) return 'bg-yellow-100 border-yellow-500 text-yellow-900';
  return 'bg-green-100 border-green-500 text-green-900';
};

export const AlertsEscalation: React.FC = () => {
  const { assets, loading } = useAssets();
  const activeAlerts = [...assets].filter(a => a.risk >= 20).sort((a, b) => b.risk - a.risk);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-3 text-gray-500 text-lg">Loading alerts...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold flex items-center">
          <AlertTriangle className="mr-2 text-red-500" /> Alerts & Escalation Workflow
        </h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
        <h2 className="text-lg font-bold mb-4">Escalation Workflow Tiers</h2>
        <div className="overflow-x-auto border rounded-lg">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#1a1a2e] text-white">
              <tr>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3">Risk Trigger</th>
                <th className="px-4 py-3">Health Range</th>
                <th className="px-4 py-3">Action Required</th>
                <th className="px-4 py-3">Notified</th>
                <th className="px-4 py-3">Deadline</th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-[#d4edda] border-b">
                <td className="px-4 py-3 font-bold text-green-800">GREEN</td>
                <td className="px-4 py-3">Risk 0–15%</td>
                <td className="px-4 py-3">Health 90–100%</td>
                <td className="px-4 py-3">Log only. Continue monitoring.</td>
                <td className="px-4 py-3">Dashboard log only</td>
                <td className="px-4 py-3 text-gray-500">N/A</td>
              </tr>
              <tr className="bg-[#fff9e6] border-b">
                <td className="px-4 py-3 font-bold text-yellow-800">YELLOW</td>
                <td className="px-4 py-3">Risk 15–35%</td>
                <td className="px-4 py-3">Health 75–89%</td>
                <td className="px-4 py-3">Plan maintenance within 30 days.</td>
                <td className="px-4 py-3">Shift Supervisor</td>
                <td className="px-4 py-3 font-semibold">30 days</td>
              </tr>
              <tr className="bg-[#fff3cd] border-b">
                <td className="px-4 py-3 font-bold text-orange-800">ORANGE</td>
                <td className="px-4 py-3">Risk 35–65%</td>
                <td className="px-4 py-3">Health 50–74%</td>
                <td className="px-4 py-3">Schedule urgent maintenance within 7 days.</td>
                <td className="px-4 py-3">Maintenance Manager</td>
                <td className="px-4 py-3 font-semibold">7 days</td>
              </tr>
              <tr className="bg-[#ffe0e0]">
                <td className="px-4 py-3 font-bold text-red-800">RED</td>
                <td className="px-4 py-3">Risk 65%+</td>
                <td className="px-4 py-3">Health below 50%</td>
                <td className="px-4 py-3">Immediate inspection. Prepare for shutdown.</td>
                <td className="px-4 py-3 font-bold">Plant Mgr + Safety Officer</td>
                <td className="px-4 py-3 font-bold text-red-600">24 hours</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>



      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
        <h2 className="text-lg font-bold mb-4 flex items-center">Active Alerts</h2>
        {activeAlerts.length > 0 ? (
          <div className="space-y-3">
            {activeAlerts.map(asset => (
              <div key={asset.id} className={`border-l-4 p-4 rounded shadow-sm flex items-start ${getRiskColor(asset.risk)}`}>
                <div className="mt-0.5">{getAlertIcon(asset.risk)}</div>
                <div className="ml-2 flex-1">
                  <div className="font-bold text-lg mb-1">{asset.status} - {asset.name}</div>
                  <div className="grid grid-cols-4 gap-2 text-sm mt-2">
                    <div>Risk: <span className="font-semibold">{asset.risk}%</span></div>
                    <div>Health: <span className="font-semibold">{asset.currentHealth}%</span></div>
                    <div>Velocity: <span className="font-semibold">{asset.velocity} pts/day</span></div>
                    <div>Trend: <span className="font-semibold">{asset.trendDays} days</span></div>
                  </div>
                </div>
                <button className="bg-white text-gray-800 border border-gray-300 px-3 py-1 rounded text-sm font-medium hover:bg-gray-50 transition-colors">
                  Acknowledge
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-green-50 text-green-800 p-4 rounded border border-green-200 flex items-center">
            <CheckCircle className="w-5 h-5 mr-2" />
            <span className="font-medium">No active alerts. All assets operating normally.</span>
          </div>
        )}
      </div>
    </div>
  );
};
