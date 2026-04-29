import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await axios.get('/api/alerts');
        if (Array.isArray(res.data)) {
          setAlerts(res.data);
        } else {
          setAlerts([]);
        }
      } catch (err) {
        setAlerts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  return (
    <div className="min-h-screen bg-[#051F20] pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="max-w-4xl mx-auto">
        <h1 className="font-heading text-5xl font-bold text-[#DAF1DE] mb-12 text-center">Live Alerts</h1>

        {loading ? (
          <div className="text-center text-[#8EB69B] text-xl font-heading animate-pulse">Checking for alerts...</div>
        ) : alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center bg-[#163832] border border-[#235347] rounded-2xl p-16">
            <svg className="w-16 h-16 text-[#8EB69B] opacity-50 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <h2 className="text-[#DAF1DE] text-2xl font-heading font-bold">No active alerts</h2>
            <p className="text-[#8EB69B] mt-2 font-body text-center">Everything is running smoothly. Check back later for updates.</p>
          </div>
        ) : (
          <div className="relative border-l-2 border-[#8EB69B] ml-4 md:ml-8 pl-8 space-y-12 py-4">
            {alerts.map((alert) => (
              <div key={alert.id || alert._id} className="relative group">
                {/* Timeline Dot */}
                <div className="absolute -left-[41px] top-4 w-5 h-5 rounded-full bg-[#8EB69B] ring-4 ring-[#051F20] group-hover:scale-125 transition-transform"></div>
                
                {/* Card */}
                <div className="bg-[#0B2B26] border border-[#235347] rounded-xl p-6 md:p-8 hover:border-[#8EB69B] transition-colors shadow-lg">
                  <div className="text-[#8EB69B] font-mono text-sm mb-3">
                    {new Date(alert.date).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                  </div>
                  <h3 className="font-heading text-2xl font-bold text-[#DAF1DE] mb-3">{alert.title}</h3>
                  <p className="font-body text-[#DAF1DE] opacity-90 leading-relaxed text-lg">{alert.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
