import React from 'react';
import { useAssets } from '../hooks/useAssets';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, ReferenceLine, ZAxis, Cell } from 'recharts';
import { Loader2 } from 'lucide-react';

export const Analytics: React.FC = () => {
  const { assets, loading } = useAssets();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-3 text-gray-500 text-lg">Loading analytics...</span>
      </div>
    );
  }

  const assetsAtRisk = assets.filter(a => a.risk >= 40).length;
  
  const eventsPrevented = assetsAtRisk * 3;
  const barData = assets.map(a => ({
    name: a.shortName,
    risk: a.risk,
    fill: a.risk >= 65 ? '#dc3545' : a.risk >= 35 ? '#fd7e14' : a.risk >= 15 ? '#ffc107' : '#28a745'
  }));

  const scatterData = assets.map(a => ({
    name: a.shortName,
    health: a.currentHealth,
    risk: a.risk,
    size: a.criticality * 30,
    fill: a.risk >= 65 ? '#dc3545' : a.risk >= 35 ? '#fd7e14' : a.risk >= 15 ? '#ffc107' : '#28a745'
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 shadow-md rounded">
          <p className="font-bold">{data.name}</p>
          <p>Health: {data.health}%</p>
          <p>Risk: {data.risk}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold">Analytics & Business Impact</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
        <h2 className="text-lg font-bold mb-4">Estimated Downtime Avoidance</h2>
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-100 text-center shadow-sm">
            <div className="text-blue-800 text-sm font-semibold uppercase tracking-wider mb-2">Assets at Risk</div>
            <div className="text-4xl font-bold text-blue-900">{assetsAtRisk}</div>
          </div>
          <div className="bg-indigo-50 p-6 rounded-lg border border-indigo-100 text-center shadow-sm">
            <div className="text-indigo-800 text-sm font-semibold uppercase tracking-wider mb-2">Est. Events Prevented/Year</div>
            <div className="text-4xl font-bold text-indigo-900">{eventsPrevented}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
          <h2 className="text-lg font-bold mb-4">Asset Risk Comparison</h2>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" angle={-45} textAnchor="end" tick={{fontSize: 11}} interval={0} height={60} />
                <YAxis domain={[0, 110]} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="risk" radius={[4, 4, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5 flex flex-col">
          <h2 className="text-lg font-bold mb-4">Health vs Risk Scatter Plot</h2>
          <div className="h-[350px] flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid />
                <XAxis type="number" dataKey="health" name="Health" domain={[25, 100]} label={{ value: 'Health Index (%)', position: 'insideBottom', offset: -10 }} />
                <YAxis type="number" dataKey="risk" name="Risk" domain={[-5, 100]} label={{ value: 'Risk Score (%)', angle: -90, position: 'insideLeft' }} />
                <ZAxis type="number" dataKey="size" range={[50, 400]} />
                <Tooltip content={<CustomTooltip />} />
                
                <ReferenceLine x={65} stroke="#666" strokeDasharray="3 3" />
                <ReferenceLine y={40} stroke="#666" strokeDasharray="3 3" />
                
                <Scatter name="Assets" data={scatterData}>
                  {scatterData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="text-xs text-gray-500 mt-4 bg-gray-50 p-2 rounded border">
            <strong>Info:</strong> Bubble size = Asset criticality. Color = Risk level. Top-left quadrant = assets needing immediate attention.
          </div>
        </div>
      </div>
    </div>
  );
};
