import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await axios.get('/api/events');
        if (Array.isArray(res.data)) {
          setEvents(res.data);
        } else {
          setEvents([]);
        }
      } catch (err) {
        setEvents([
          { _id: 1, title: 'AI Workshop', date: '2025-10-15', description: 'Intro to neural networks and computer vision.' },
          { _id: 2, title: 'Guest Lecture', date: '2025-11-02', description: 'Industry experts talk about the future of GenAI.' },
          { _id: 3, title: 'Hackathon', date: '2025-12-01', description: 'Annual AI Wings Hackathon. Build the future.' }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="min-h-screen bg-[#051F20] pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16">
          <h1 className="font-heading text-5xl font-bold text-[#DAF1DE] inline-block relative">
            Events & Activities
            <div className="absolute -bottom-3 left-0 w-2/3 h-1.5 bg-[#8EB69B] rounded-full"></div>
          </h1>
          <p className="font-body text-xl text-[#8EB69B] mt-8">Discover what's happening in the AI Wings community.</p>
        </div>

        {loading ? (
          <div className="text-[#8EB69B] text-xl font-heading animate-pulse">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="bg-[#163832] border border-[#235347] rounded-xl p-12 text-center text-[#DAF1DE] text-xl font-heading">
            No upcoming events at this time. Check back later!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((ev) => (
              <div key={ev._id || ev.id || ev.title} className="bg-[#163832] border border-[#235347] rounded-xl p-8 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(142,182,155,0.15)] hover:-translate-y-2 group flex flex-col h-full">
                <div className="text-[#8EB69B] font-mono text-sm mb-4 font-semibold tracking-wider uppercase">
                  {new Date(ev.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </div>
                <h3 className="font-heading text-2xl font-bold text-[#DAF1DE] mb-4 group-hover:text-white transition-colors">{ev.title}</h3>
                <p className="font-body text-[#DAF1DE] opacity-80 leading-relaxed flex-grow">
                  {ev.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
