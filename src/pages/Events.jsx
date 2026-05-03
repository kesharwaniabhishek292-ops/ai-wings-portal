import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await axios.get('/api/events');
        if (Array.isArray(res.data)) {
          // Events are sorted by backend
          setEvents(res.data);
        } else {
          setEvents([]);
        }
      } catch (err) {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const formatDate = (dateString) => {
    const options = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-GB', options).toUpperCase();
  };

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
            No events yet
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {events.map((ev) => (
              <div 
                key={ev._id || ev.id || ev.title} 
                onClick={() => setSelectedEvent(ev)}
                className="bg-[#163832] border border-[#235347] rounded-xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_15px_rgba(142,182,155,0.5)] hover:-translate-y-2 hover:border-[#8EB69B] group flex flex-col h-full cursor-pointer"
              >
                {/* Cover Image */}
                <div className="w-full h-[200px] bg-[#0B2B26] border-b border-[#235347] relative">
                  {ev.imagePaths && ev.imagePaths.length > 0 ? (
                    <img 
                      src={`http://localhost:5000/uploads/${ev.imagePaths[0]}`} 
                      alt={ev.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-6 text-center">
                      <span className="font-heading text-xl text-[#8EB69B] opacity-50 font-bold">{ev.title}</span>
                    </div>
                  )}
                  {/* Badge */}
                  <div className="absolute top-4 right-4 bg-[#051F20]/80 backdrop-blur text-[#8EB69B] text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider border border-[#235347]">
                    {ev.isUpcoming !== false ? 'Upcoming' : 'Past'}
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-8 flex flex-col flex-grow">
                  <div className="text-[#8EB69B] font-mono text-sm mb-4 font-semibold tracking-wider uppercase">
                    {formatDate(ev.date)}
                  </div>
                  <h3 className="font-heading text-2xl font-bold text-[#DAF1DE] mb-4 group-hover:text-white transition-colors">{ev.title}</h3>
                  <p className="font-body text-[#DAF1DE] opacity-80 leading-relaxed flex-grow line-clamp-3 mb-6">
                    {ev.description}
                  </p>
                  <div className="text-[#8EB69B] font-bold text-sm uppercase tracking-widest mt-auto group-hover:text-[#DAF1DE] transition-colors flex items-center gap-2">
                    View Details
                    <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 backdrop-blur-sm bg-black/60 py-8" onClick={() => setSelectedEvent(null)}>
          <div 
            className="bg-[#0B2B26] border border-[#8EB69B] rounded-2xl p-8 md:p-12 max-w-4xl w-full max-h-full overflow-y-auto relative shadow-[0_0_30px_rgba(142,182,155,0.2)] animate-[popIn_0.3s_ease-out] custom-scrollbar"
            onClick={e => e.stopPropagation()}
          >
            <button 
              className="absolute top-4 right-4 bg-[#163832] rounded-full p-2 text-[#8EB69B] hover:text-[#DAF1DE] hover:bg-[#235347] transition-colors"
              onClick={() => setSelectedEvent(null)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <div className="text-[#8EB69B] font-mono text-sm mb-4 font-semibold tracking-wider uppercase">
              {formatDate(selectedEvent.date)}
            </div>
            <h2 className="font-heading text-3xl font-bold text-[#DAF1DE] mb-6 pr-8">{selectedEvent.title}</h2>
            <div className="w-16 h-1 bg-[#8EB69B] rounded-full mb-8"></div>
            <p className="font-body text-[#DAF1DE] text-lg leading-relaxed whitespace-pre-wrap mb-10">
              {selectedEvent.description}
            </p>

            {/* Images Grid */}
            {selectedEvent.imagePaths && selectedEvent.imagePaths.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-heading text-xl text-[#8EB69B] font-bold border-t border-[#235347] pt-6">Event Gallery</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {selectedEvent.imagePaths.map((imgPath, idx) => (
                    <div 
                      key={idx} 
                      className="aspect-square rounded-xl overflow-hidden border border-[#235347] cursor-pointer hover:border-[#8EB69B] group relative"
                      onClick={() => setLightboxImage(`http://localhost:5000/uploads/${imgPath}`)}
                    >
                      <img 
                        src={`http://localhost:5000/uploads/${imgPath}`} 
                        alt={`Event gallery image ${idx + 1}`} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                        <svg className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity transform scale-50 group-hover:scale-100 duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxImage && (
        <div 
          className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4 backdrop-blur-md"
          onClick={() => setLightboxImage(null)}
        >
          <button 
            className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors p-2"
            onClick={() => setLightboxImage(null)}
          >
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          <img 
            src={lightboxImage} 
            alt="Fullscreen event photo" 
            className="max-w-full max-h-full object-contain rounded animate-[popIn_0.2s_ease-out]"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
