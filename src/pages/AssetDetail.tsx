import React, { useState } from 'react';
import { useAssets } from '../hooks/useAssets';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, ReferenceLine } from 'recharts';
import { Loader2 } from 'lucide-react';

export const AssetDetail: React.FC<{ selectedPlant: string }> = ({ selectedPlant }) => {
  const { assets, loading } = useAssets();
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  
  // Set default selection once data loads
  const effectiveId = selectedAssetId || (assets.length > 0 ? assets[0].id : null);
  const asset = assets.find(a => a.id === effectiveId);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-3 text-gray-500 text-lg">Loading asset data...</span>
      </div>
    );
  }

  if (!asset) {
    return <div className="text-gray-500 text-center py-12">No assets found.</div>;
  }
  
  const healthDelta = (asset.currentHealth - (asset.history.length >= 8 ? asset.history[asset.history.length - 8].health : asset.currentHealth)).toFixed(1);
  const isDeclining = asset.velocity > 0;
  
  const barData = [
    { 
      name: 'Vibration (mm/s)', 
      Baseline: asset.baselines.vibration, 
      Current: asset.baselines.vibration * (1 + asset.deviations.vibration / 100)
    },
    { 
      name: 'Temp (°C)', 
      Baseline: asset.baselines.temperature, 
      Current: asset.baselines.temperature * (1 + asset.deviations.temperature / 100)
    },
    { 
      name: 'Current (A)', 
      Baseline: asset.baselines.current, 
      Current: asset.baselines.current * (1 + asset.deviations.current / 100)
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Selector */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-4">
        <label className="font-semibold text-gray-700">Select Asset:</label>
        <select 
          className="border border-gray-300 rounded p-2 flex-1 max-w-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={effectiveId || ''}
          onChange={(e) => setSelectedAssetId(e.target.value)}
        >
          {assets.map(a => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-500 font-medium">Health Index</div>
          <div className="text-3xl font-bold">{asset.currentHealth}%</div>
          <div className={`text-sm ${Number(healthDelta) < 0 ? 'text-red-500' : 'text-green-500'}`}>
            {Number(healthDelta) > 0 ? '+' : ''}{healthDelta}% in 7 days
          </div>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-500 font-medium">Risk Score</div>
          <div className="text-3xl font-bold">{asset.risk}%</div>
          <div className="text-sm font-medium text-gray-600">Level: {asset.status}</div>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-500 font-medium">Failure Velocity</div>
          <div className="text-3xl font-bold">{asset.velocity} <span className="text-lg">pts/d</span></div>
          <div className={`text-sm ${isDeclining ? 'text-red-500' : 'text-green-500'}`}>
            {isDeclining ? 'Declining' : 'Stable'}
          </div>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-500 font-medium">Criticality Factor</div>
          <div className="text-3xl font-bold">{asset.criticality.toFixed(2)}</div>
          <div className="text-sm text-gray-600 font-medium">
            {asset.criticality >= 0.9 ? 'HIGH' : asset.criticality >= 0.8 ? 'MEDIUM' : 'STANDARD'}
          </div>
        </div>
      </div>

      {/* Trend Chart */}
      <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold mb-4">30-Day Health Trend</h2>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={asset.history} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tick={{fontSize: 12}} />
              <YAxis domain={[0, 105]} />
              <Tooltip />
              
              <ReferenceLine y={20} stroke="#dc3545" strokeDasharray="3 3" label={{ position: 'top', value: 'Critical Threshold', fill: '#dc3545', fontSize: 12 }} />
              <ReferenceLine y={40} stroke="#fd7e14" strokeDasharray="3 3" label={{ position: 'top', value: 'Urgent Threshold', fill: '#fd7e14', fontSize: 12 }} />
              <ReferenceLine y={65} stroke="#ffc107" strokeDasharray="3 3" label={{ position: 'top', value: 'Watch Threshold', fill: '#ffc107', fontSize: 12 }} />
              
              <Line 
                type="monotone" 
                dataKey="health" 
                stroke="#0d6efd" 
                strokeWidth={3}
                dot={{ r: 3 }}
                activeDot={{ r: 6 }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-3 space-y-6">
          <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold mb-4">Sensor Readings vs Baseline</h2>
            <table className="w-full text-sm text-left mb-6">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-4 py-2">Sensor Name</th>
                  <th className="px-4 py-2">Current Reading</th>
                  <th className="px-4 py-2">Asset Baseline</th>
                  <th className="px-4 py-2">Deviation</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="px-4 py-2 font-medium">Vibration</td>
                  <td className="px-4 py-2">{(asset.baselines.vibration * (1 + asset.deviations.vibration / 100)).toFixed(2)} mm/s</td>
                  <td className="px-4 py-2">{asset.baselines.vibration} mm/s</td>
                  <td className={`px-4 py-2 font-bold ${asset.deviations.vibration > 15 ? 'text-red-500' : 'text-gray-700'}`}>
                    {asset.deviations.vibration > 0 ? '+' : ''}{asset.deviations.vibration}%
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2 font-medium">Temperature</td>
                  <td className="px-4 py-2">{(asset.baselines.temperature * (1 + asset.deviations.temperature / 100)).toFixed(1)} °C</td>
                  <td className="px-4 py-2">{asset.baselines.temperature} °C</td>
                  <td className={`px-4 py-2 font-bold ${asset.deviations.temperature > 10 ? 'text-red-500' : 'text-gray-700'}`}>
                    {asset.deviations.temperature > 0 ? '+' : ''}{asset.deviations.temperature}%
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium">Motor Current</td>
                  <td className="px-4 py-2">{(asset.baselines.current * (1 + asset.deviations.current / 100)).toFixed(1)} A</td>
                  <td className="px-4 py-2">{asset.baselines.current} A</td>
                  <td className={`px-4 py-2 font-bold ${asset.deviations.current > 5 ? 'text-red-500' : 'text-gray-700'}`}>
                    {asset.deviations.current > 0 ? '+' : ''}{asset.deviations.current}%
                  </td>
                </tr>
              </tbody>
            </table>
            
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend verticalAlign="top" height={36}/>
                  <Bar dataKey="Baseline" fill="#adb5bd" />
                  <Bar dataKey="Current" fill="#dc3545" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        <div className="col-span-2 space-y-6">
          <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold mb-4">Asset Info</h2>
            <table className="w-full text-sm text-left mb-6">
              <tbody>
                <tr className="border-b"><td className="py-2 text-gray-600">Asset Name</td><td className="py-2 font-medium">{asset.name}</td></tr>
                <tr className="border-b"><td className="py-2 text-gray-600">Criticality</td><td className="py-2 font-medium">{asset.criticality.toFixed(2)}</td></tr>
                <tr className="border-b"><td className="py-2 text-gray-600">Alert Level</td><td className={`py-2 font-bold ${asset.risk >= 65 ? 'text-red-600' : asset.risk >= 35 ? 'text-orange-600' : asset.risk >= 15 ? 'text-yellow-600' : 'text-green-600'}`}>{asset.status}</td></tr>
                <tr className="border-b"><td className="py-2 text-gray-600">Trend Days</td><td className="py-2 font-medium">{asset.trendDays > 0 ? `${asset.trendDays} days declining` : 'Stable'}</td></tr>
                <tr><td className="py-2 text-gray-600">Plant Name</td><td className="py-2 font-medium">{selectedPlant} Cement Plant</td></tr>
              </tbody>
            </table>

            <h2 className="text-lg font-bold mb-2">RECOMMENDATION</h2>
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded mb-6 text-blue-900 font-medium">
              {asset.recommendation}
            </div>

            <div className="text-center mt-8">
              <h3 className="font-bold text-gray-700 mb-2">Health Index</h3>
              <div className="relative inline-block w-48 h-24 overflow-hidden">
                {/* CSS semi-circle gauge */}
                <div 
                  className="absolute w-48 h-48 rounded-full border-[24px] border-b-transparent border-r-transparent rotate-45 transform origin-center transition-all duration-1000"
                  style={{ 
                    borderColor: asset.currentHealth < 40 ? '#dc3545' : asset.currentHealth < 65 ? '#fd7e14' : asset.currentHealth < 80 ? '#ffc107' : '#28a745',
                    borderBottomColor: 'transparent',
                    borderRightColor: 'transparent',
                    transform: `rotate(${ -45 + (asset.currentHealth/100) * 180 }deg)`
                  }}
                ></div>
                <div className="absolute w-48 h-48 rounded-full border-[24px] border-gray-200 border-b-transparent border-r-transparent -rotate-45 -z-10"></div>
                <div className="absolute bottom-0 w-full text-center text-3xl font-bold">{asset.currentHealth}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
