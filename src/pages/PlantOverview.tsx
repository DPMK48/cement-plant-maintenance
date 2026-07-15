import React, { useState, useEffect } from 'react';
import { useAssets } from '../hooks/useAssets';
import { AlertCircle, AlertTriangle, CheckCircle, Info, Loader2 } from 'lucide-react';

const getRiskColor = (risk: number) => {
  if (risk >= 65) return 'bg-red-100 border-red-500 text-red-800';
  if (risk >= 35) return 'bg-orange-100 border-orange-500 text-orange-800';
  if (risk >= 15) return 'bg-yellow-100 border-yellow-500 text-yellow-800';
  return 'bg-green-100 border-green-500 text-green-800';
};

const getAlertIcon = (risk: number) => {
  if (risk >= 65) return <AlertCircle className="w-5 h-5 text-red-600 mr-2" />;
  if (risk >= 35) return <AlertTriangle className="w-5 h-5 text-orange-600 mr-2" />;
  if (risk >= 15) return <Info className="w-5 h-5 text-yellow-600 mr-2" />;
  return <CheckCircle className="w-5 h-5 text-green-600 mr-2" />;
};

export const PlantOverview: React.FC<{ networkOnline: boolean, selectedPlant: string }> = ({ networkOnline, selectedPlant }) => {
  const { assets, loading } = useAssets();
  const sortedAssets = [...assets].sort((a, b) => b.risk - a.risk);
  
  const criticalCount = assets.filter(a => a.risk >= 65).length;
  const urgentCount = assets.filter(a => a.risk >= 35 && a.risk < 65).length;
  const watchCount = assets.filter(a => a.risk >= 15 && a.risk < 35).length;
  const healthyCount = assets.filter(a => a.risk < 15).length;
  
  const highestRiskAsset = sortedAssets[0];
  const urgentAlerts = sortedAssets.filter(a => a.risk >= 35);

  const [currentTime, setCurrentTime] = useState(new Date().toLocaleString());
  
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleString()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-3 text-gray-500 text-lg">Loading plant data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Info Bar */}
      <div className="grid grid-cols-4 gap-4 bg-gray-50 p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center text-lg font-semibold">{selectedPlant} Cement Plant</div>
        <div className="flex items-center text-gray-600">{currentTime}</div>
        <div className="flex items-center">
          <div className={`w-3 h-3 rounded-full mr-2 ${networkOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className="font-medium">{networkOnline ? 'Network Online' : 'Network Offline'}</span>
        </div>
        <div className="flex items-center font-medium">Edge Nodes: {assets.length}/{assets.length} Active</div>
      </div>

      {/* Fleet Summary Cards */}
      <div className="grid grid-cols-5 gap-4">
        {[
          { label: 'Total Assets', value: assets.length, color: 'text-gray-800' },
          { label: 'Critical', value: criticalCount, color: 'text-red-600' },
          { label: 'Urgent', value: urgentCount, color: 'text-orange-600' },
          { label: 'Watch', value: watchCount, color: 'text-yellow-600' },
          { label: 'Healthy', value: healthyCount, color: 'text-green-600' }
        ].map(stat => (
          <div key={stat.label} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 text-center">
            <div className="text-gray-500 text-sm font-medium mb-1">{stat.label}</div>
            <div className={`text-3xl font-bold ${stat.color}`}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left Column - Table */}
        <div className="col-span-2 bg-white rounded-lg shadow-sm border border-gray-100 p-5">
          <h2 className="text-lg font-bold mb-4">Risk Ranking — Sorted by Priority</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Asset Name</th>
                  <th className="px-4 py-3">Health %</th>
                  <th className="px-4 py-3">Risk %</th>
                  <th className="px-4 py-3">Velocity (pts/day)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Criticality</th>
                </tr>
              </thead>
              <tbody>
                {sortedAssets.map((asset, i) => (
                  <tr key={asset.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{i + 1}</td>
                    <td className="px-4 py-3">{asset.name}</td>
                    <td className="px-4 py-3">{asset.currentHealth}%</td>
                    <td className={`px-4 py-3 font-bold ${
                      asset.risk >= 65 ? 'bg-red-100 text-red-800' :
                      asset.risk >= 35 ? 'bg-orange-100 text-orange-800' :
                      asset.risk >= 15 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {asset.risk}%
                    </td>
                    <td className="px-4 py-3">{asset.velocity}</td>
                    <td className={`px-4 py-3 font-bold ${
                      asset.status === 'CRITICAL' ? 'text-red-600' :
                      asset.status === 'URGENT' ? 'text-orange-600' :
                      asset.status === 'WATCH' ? 'text-yellow-600' :
                      'text-green-600'
                    }`}>
                      {asset.status}
                    </td>
                    <td className="px-4 py-3">{asset.criticality.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column */}
        <div className="col-span-1 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
            <h2 className="text-lg font-bold mb-4">Fleet Health Distribution</h2>
            <div className="flex justify-center items-center h-48">
              {/* Very simple visual representation instead of heavy chart for pie */}
              <div className="w-40 h-40 rounded-full border-[16px] border-gray-200 relative flex items-center justify-center"
                   style={{
                     background: `conic-gradient(
                       #dc3545 0% ${(criticalCount/assets.length)*100}%, 
                       #fd7e14 ${(criticalCount/assets.length)*100}% ${((criticalCount+urgentCount)/assets.length)*100}%, 
                       #ffc107 ${((criticalCount+urgentCount)/assets.length)*100}% ${((criticalCount+urgentCount+watchCount)/assets.length)*100}%, 
                       #28a745 ${((criticalCount+urgentCount+watchCount)/assets.length)*100}% 100%
                     )`
                   }}>
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-xl font-bold">{assets.length}</div>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-2 mt-4 text-sm">
              <span className="flex items-center"><span className="w-3 h-3 bg-red-500 rounded-full mr-1"></span> Critical ({criticalCount})</span>
              <span className="flex items-center"><span className="w-3 h-3 bg-orange-500 rounded-full mr-1"></span> Urgent ({urgentCount})</span>
              <span className="flex items-center"><span className="w-3 h-3 bg-yellow-500 rounded-full mr-1"></span> Watch ({watchCount})</span>
              <span className="flex items-center"><span className="w-3 h-3 bg-green-500 rounded-full mr-1"></span> Healthy ({healthyCount})</span>
            </div>
          </div>
          
          {highestRiskAsset && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
              <h2 className="text-lg font-bold mb-4 border-b pb-2">Highest Risk Asset</h2>
              <div className="text-lg font-semibold text-gray-800 mb-2">{highestRiskAsset.name}</div>
              <div className="grid grid-cols-2 gap-4 mb-2">
                <div className="bg-gray-50 p-3 rounded">
                  <div className="text-sm text-gray-500">Health</div>
                  <div className="text-2xl font-bold text-red-600">{highestRiskAsset.currentHealth}%</div>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <div className="text-sm text-gray-500">Risk Score</div>
                  <div className="text-2xl font-bold text-red-600">{highestRiskAsset.risk}%</div>
                </div>
              </div>
              <div className="text-sm text-gray-600 italic">
                Trending down for {highestRiskAsset.trendDays} days (Velocity: {highestRiskAsset.velocity} pts/day)
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Alerts */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
        <h2 className="text-lg font-bold mb-4">Recent Alerts (Today)</h2>
        {urgentAlerts.length > 0 ? (
          <div className="space-y-3">
            {urgentAlerts.map(asset => (
              <div key={asset.id} className={`border-l-4 p-4 rounded ${getRiskColor(asset.risk)}`}>
                <div className="flex items-center font-bold mb-1 text-lg">
                  {getAlertIcon(asset.risk)} 
                  {asset.status} - {asset.name}
                </div>
                <div>
                  Risk: <span className="font-semibold">{asset.risk}%</span> | 
                  Health: <span className="font-semibold">{asset.currentHealth}%</span> | 
                  Velocity: <span className="font-semibold">{asset.velocity} pts/day</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-gray-500 italic">No urgent alerts at this time.</div>
        )}
      </div>
    </div>
  );
};
