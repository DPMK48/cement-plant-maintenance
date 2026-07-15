import React, { useState } from 'react';
import { PlantOverview } from './pages/PlantOverview';
import { AssetDetail } from './pages/AssetDetail';
import { AlertsEscalation } from './pages/AlertsEscalation';
import { Analytics } from './pages/Analytics';
import { SystemStatus } from './pages/SystemStatus';
import { LayoutDashboard, Activity, Bell, LineChart, Server, MapPin, Factory } from 'lucide-react';

type Page = 'overview' | 'asset' | 'alerts' | 'analytics' | 'status';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('overview');
  const [networkOnline, setNetworkOnline] = useState(true);
  const [selectedPlant, setSelectedPlant] = useState('Obajana');

  const navItems = [
    { id: 'overview', label: 'Plant Overview', icon: <Factory className="w-5 h-5 mr-3" /> },
    { id: 'asset', label: 'Asset Detail', icon: <Activity className="w-5 h-5 mr-3" /> },
    { id: 'alerts', label: 'Alerts & Escalation', icon: <Bell className="w-5 h-5 mr-3" /> },
    { id: 'analytics', label: 'Analytics', icon: <LineChart className="w-5 h-5 mr-3" /> },
    { id: 'status', label: 'System Status', icon: <Server className="w-5 h-5 mr-3" /> }
  ] as const;

  const renderPage = () => {
    switch (currentPage) {
      case 'overview': return <PlantOverview networkOnline={networkOnline} selectedPlant={selectedPlant} />;
      case 'asset': return <AssetDetail selectedPlant={selectedPlant} />;
      case 'alerts': return <AlertsEscalation />;
      case 'analytics': return <Analytics />;
      case 'status': return <SystemStatus networkOnline={networkOnline} />;
      default: return <PlantOverview networkOnline={networkOnline} selectedPlant={selectedPlant} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans text-gray-800">
      {/* Sidebar */}
      <aside className="w-72 bg-[#1a1a2e] text-gray-300 flex flex-col shadow-xl z-20">
        <div className="p-6 border-b border-gray-700">
          <h1 className="text-xl font-bold text-white flex items-center">
            DCP Reliability System
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center px-4 py-3 rounded-lg text-left transition-colors duration-200 ${
                currentPage === item.id 
                  ? 'bg-blue-600 text-white font-medium shadow-md' 
                  : 'hover:bg-gray-800 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-700 bg-gray-900 bg-opacity-50">
          <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Network Simulation</h3>
          <div className="flex items-center justify-between mb-4">
            <span className="font-medium text-white">Plant Network</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer"
                checked={networkOnline}
                onChange={() => setNetworkOnline(!networkOnline)}
              />
              <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
            </label>
          </div>
          
          {networkOnline ? (
            <div className="text-green-400 text-sm font-medium bg-green-900 bg-opacity-30 p-2 rounded border border-green-800 mb-4 text-center">
              Network: ONLINE
            </div>
          ) : (
            <div className="text-red-400 text-sm font-medium bg-red-900 bg-opacity-30 p-2 rounded border border-red-800 mb-4 text-center">
              Network: OFFLINE — Edge nodes running locally
            </div>
          )}

          <div className="border-t border-gray-700 pt-4 mb-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-2 uppercase tracking-wider">Plant Selection</h3>
            <div className="relative">
              <select 
                className="w-full bg-gray-800 text-white border border-gray-600 rounded p-2 appearance-none focus:outline-none focus:border-blue-500"
                value={selectedPlant}
                onChange={(e) => setSelectedPlant(e.target.value)}
              >
                <option value="Obajana">Obajana</option>
                <option value="Ibese">Ibese</option>
                <option value="Gboko">Gboko</option>
                <option value="Okpella">Okpella</option>
              </select>
              <MapPin className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div className="border-t border-gray-700 pt-4 text-center text-sm text-gray-400">
            {networkOnline ? 'Last Sync: Just now' : 'Last Sync: 3 min ago'}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-gray-100">
        <div className="flex-1 overflow-y-auto p-8 pb-24">
          <div className="max-w-7xl mx-auto">
            {renderPage()}
          </div>
        </div>
        
        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 py-4 px-6 text-center text-sm text-gray-500 shadow-inner z-10">
          <p></p>
        </footer>
      </main>
    </div>
  );
}

export default App;
