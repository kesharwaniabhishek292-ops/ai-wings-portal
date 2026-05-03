import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const TOTAL_FRAMES = 120;

function drawImageProp(ctx, img, x, y, w, h, offsetX, offsetY) {
  if (arguments.length === 2) {
    x = y = 0;
    w = ctx.canvas.width / (window.devicePixelRatio || 1);
    h = ctx.canvas.height / (window.devicePixelRatio || 1);
  }
  offsetX = typeof offsetX === "number" ? offsetX : 0.5;
  offsetY = typeof offsetY === "number" ? offsetY : 0.5;

  if (!img || !img.width || !img.height) return;

  if (offsetX < 0) offsetX = 0;
  if (offsetY < 0) offsetY = 0;
  if (offsetX > 1) offsetX = 1;
  if (offsetY > 1) offsetY = 1;

  let iw = img.width,
      ih = img.height,
      r = Math.min(w / iw, h / ih),
      nw = iw * r,   
      nh = ih * r,   
      cx, cy, cw, ch, ar = 1;

  if (nw < w) ar = w / nw;                             
  if (Math.abs(ar - 1) < 1e-14 && nh < h) ar = h / nh; 
  nw *= ar;
  nh *= ar;

  cw = iw / (nw / w);
  ch = ih / (nh / h);

  cx = (iw - cw) * offsetX;
  cy = (ih - ch) * offsetY;

  if (cx < 0) cx = 0;
  if (cy < 0) cy = 0;
  if (cw > iw) cw = iw;
  if (ch > ih) ch = ih;

  ctx.drawImage(img, cx, cy, cw, ch,  x, y, w, h);
}

export default function Home() {
  const [loadedFrames, setLoadedFrames] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [introVisible, setIntroVisible] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [events, setEvents] = useState([]);
  const [leaders, setLeaders] = useState([]);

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
      }
    };

    const fetchEvents = async () => {
      try {
        const res = await axios.get('/api/events');
        if (Array.isArray(res.data)) {
          setEvents(res.data);
        } else {
          throw new Error('Not an array');
        }
      } catch (err) {
        setEvents([
          { _id: 1, title: 'AI Workshop', date: '2025-10-15', description: 'Intro to neural networks and computer vision.' },
          { _id: 2, title: 'Guest Lecture', date: '2025-11-02', description: 'Industry experts talk about the future of GenAI.' },
          { _id: 3, title: 'Hackathon', date: '2025-12-01', description: 'Annual AI Wings Hackathon. Build the future.' }
        ]);
      }
    };

    const fetchLeaders = async () => {
      try {
        const res = await axios.get('/api/members');
        if (Array.isArray(res.data)) {
          setLeaders(res.data.filter(m => m.memberType === 'Leader'));
        }
      } catch (err) {
        setLeaders([]);
      }
    };

    fetchAlerts();
    fetchEvents();
    fetchLeaders();
  }, []);
  
  const canvasRef = useRef(null);
  const framesRef = useRef([]);
  const containerRef = useRef(null);
  const currentFrameRef = useRef(1);

  const bgOverlayRef = useRef(null);
  const overlay1Ref = useRef(null);
  const overlay2Ref = useRef(null);
  const overlay3Ref = useRef(null);

  useEffect(() => {
    let loaded = 0;
    const frames = [];
    
    const checkProgress = () => {
      loaded++;
      setLoadedFrames(loaded);
      if (loaded === TOTAL_FRAMES) {
        setTimeout(() => {
          setIsLoaded(true);
        }, 300);
      }
    };

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = `/frames/ezgif-frame-${String(i).padStart(3, '0')}.jpg`;
      img.onload = checkProgress;
      img.onerror = checkProgress;
      frames.push(img);
    }
    framesRef.current = frames;
  }, []);

  useEffect(() => {
    if (isLoaded) {
      setTimeout(() => setIntroVisible(true), 100);
    }
  }, [isLoaded]);

  useEffect(() => {
    if (!isLoaded || !canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    
    let currentFrame = 1;
    let targetFrame = 1;

    const renderFrame = (frameToDraw) => {
      const frameIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, frameToDraw - 1));
      const img = framesRef.current[frameIndex];
      
      if (img && img.complete && img.naturalWidth > 0) {
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.width / dpr;
        const h = canvas.height / dpr;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawImageProp(ctx, img, 0, 0, w, h);
      }
    };

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);
      renderFrame(Math.round(currentFrame));
    };

    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const containerTop = containerRef.current.offsetTop;
      const containerHeight = containerRef.current.offsetHeight;
      const windowHeight = window.innerHeight;
      
      const scrollY = window.scrollY;
      const scrolledPastTop = Math.max(0, scrollY - containerTop);
      const maxScroll = containerHeight - windowHeight;
      
      const scrollFraction = Math.max(0, Math.min(1, scrolledPastTop / maxScroll));
      targetFrame = scrollFraction * (TOTAL_FRAMES - 1) + 1;
    };

    const tick = () => {
      currentFrame += (targetFrame - currentFrame) * 0.12;
      
      renderFrame(Math.round(currentFrame));

      if (bgOverlayRef.current) {
        if (currentFrame <= 30) {
          bgOverlayRef.current.style.opacity = 0.75;
        } else {
          const t = (currentFrame - 30) / 90;
          bgOverlayRef.current.style.opacity = Math.max(0.35, 0.75 - (0.40 * t));
        }
      }

      if (overlay1Ref.current) {
        if (currentFrame <= 10) {
          overlay1Ref.current.style.opacity = '';
        } else {
          overlay1Ref.current.style.opacity = Math.max(0, 1 - (currentFrame - 10)/5);
        }
      }
      
      if (overlay2Ref.current) {
        if (currentFrame < 50 || currentFrame > 110) {
          overlay2Ref.current.style.opacity = 0;
          overlay2Ref.current.style.transform = `translateY(120px) scale(0.85)`;
        } else if (currentFrame <= 62) {
          const t = (currentFrame - 50) / 12;
          const p = 1 - Math.pow(1 - t, 3);
          overlay2Ref.current.style.opacity = p;
          overlay2Ref.current.style.transform = `translateY(${120 * (1 - p)}px) scale(${0.85 + 0.15 * p})`;
        } else if (currentFrame <= 100) {
          overlay2Ref.current.style.opacity = 1;
          overlay2Ref.current.style.transform = `translateY(0px) scale(1)`;
        } else {
          const t = (currentFrame - 100) / 10;
          const p = t * t;
          overlay2Ref.current.style.opacity = 1 - p;
          overlay2Ref.current.style.transform = `translateY(${-40 * p}px) scale(1)`; 
        }
      }
      
      if (overlay3Ref.current) {
        overlay3Ref.current.style.opacity = currentFrame >= 100 ? 1 : currentFrame >= 95 ? (currentFrame - 95)/5 : 0;
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('scroll', handleScroll, { passive: true });

    resizeCanvas();
    handleScroll();
    tick();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isLoaded]);

  if (!isLoaded) {
    const progress = Math.round((loadedFrames / TOTAL_FRAMES) * 100);
    return (
      <div className="w-screen h-screen bg-[#051F20] flex flex-col items-center justify-center">
        <div className="text-[#DAF1DE] font-heading text-2xl mb-4 tracking-widest">LOADING... {progress}%</div>
        <div className="w-64 h-2 bg-[#0B2B26] rounded-full overflow-hidden">
          <div 
            className="h-full bg-[#8EB69B] transition-all duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#051F20] min-h-screen">
      <div ref={containerRef} className="relative w-full h-[600vh]">
        <div className="sticky top-0 left-0 w-full h-screen overflow-hidden">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
          
          {/* Dark Background Overlay */}
          <div 
            ref={bgOverlayRef}
            className={`absolute inset-0 pointer-events-none transition-opacity duration-[1500ms] ease-out ${introVisible ? 'opacity-100' : 'opacity-0'}`}
            style={{ backgroundColor: '#051F20', opacity: 0.75 }}
          />

          {/* Overlay 1: Frame 1-10 */}
          <div 
            ref={overlay1Ref}
            className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-[1500ms] ease-out ${introVisible ? 'opacity-100' : 'opacity-0'}`}
          >
            <h1 className="font-heading text-[72px] text-[#DAF1DE] tracking-wider text-center px-4 leading-tight">
              THE AI WINGS
            </h1>
          </div>

          {/* Overlay 2: Frame 50-110 */}
          <div 
            ref={overlay2Ref}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{ opacity: 0, transform: 'translateY(120px) scale(0.85)' }}
          >
            <img 
              src="/logo1.png" 
              alt="AI Wings Club Logo" 
              className="w-[400px] h-auto object-contain drop-shadow-2xl"
            />
          </div>

          {/* Overlay 3: Frame 100-120 */}
          <div 
            ref={overlay3Ref}
            className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
            style={{ opacity: 0 }}
          >
            <h2 className="font-heading text-5xl text-[#DAF1DE] mb-8 text-center px-4 drop-shadow-lg">
              Explore the Future of AI
            </h2>
            <svg 
              className="w-16 h-16 text-[#DAF1DE] animate-bounce" 
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </div>

      {/* SECTION 1 — About AI Wings */}
      <section className="bg-[#051F20] py-24 relative z-10 border-t border-[#163832]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            {/* Left: Logos */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
              <img src="/logo2.png" alt="College Logo" className="h-32 w-auto object-contain drop-shadow-lg" />
              <div className="hidden sm:block w-[1px] h-32 bg-[#8EB69B]"></div>
              <div className="sm:hidden w-32 h-[1px] bg-[#8EB69B]"></div>
              <img src="/logo1.png" alt="AI Wings Club Logo" className="h-32 w-auto object-contain drop-shadow-lg" />
            </div>
            
            {/* Right: Text */}
            <div>
              <h2 className="font-heading text-4xl font-bold text-[#DAF1DE] mb-2">Who We Are</h2>
              <h3 className="font-heading text-xl text-[#8EB69B] mb-6">The premier AI community on campus</h3>
              <p className="font-body text-[#DAF1DE] leading-relaxed opacity-90 text-lg">
                The AI Wings is a student-led organization dedicated to exploring the frontiers of Artificial Intelligence. We provide a platform for students to learn, build, and innovate with cutting-edge AI technologies through workshops, projects, and industry connections.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — Live Alerts Bar */}
      <section className="bg-[#0B2B26] border-y border-[#235347] overflow-hidden relative z-10 py-4 flex items-center">
        <div className="flex animate-[ticker_25s_linear_infinite] whitespace-nowrap">
          {Array.isArray(alerts) && alerts.length > 0 ? (
            alerts.map((alert, idx) => (
              <div key={idx} className="flex items-center mx-12">
                <div className="w-2.5 h-2.5 rounded-full bg-[#8EB69B] mr-4 animate-pulse"></div>
                <span className="font-body text-[#DAF1DE] text-lg font-medium tracking-wide">{alert.message}</span>
              </div>
            ))
          ) : (
             <div className="flex items-center mx-12 w-full min-w-max">
                <div className="w-2.5 h-2.5 rounded-full bg-[#8EB69B] mr-4 animate-pulse"></div>
                <span className="font-body text-[#DAF1DE] text-lg font-medium tracking-wide">No active alerts at this time. Stay tuned for updates!</span>
             </div>
          )}
        </div>
      </section>

      {/* SECTION 3 — Events Preview */}
      <section className="bg-[#051F20] py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-heading text-4xl font-bold text-[#DAF1DE] inline-block relative">
              Upcoming Events
              <div className="absolute -bottom-3 left-1/4 w-1/2 h-1 bg-[#8EB69B] rounded-full"></div>
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {Array.isArray(events) && events.slice(0, 3).map((ev) => (
              <Link to="/events" key={ev._id || ev.title} className="bg-[#163832] border border-[#235347] rounded-xl overflow-hidden transition-all duration-300 hover:shadow-[0_8px_30px_rgba(142,182,155,0.15)] hover:-translate-y-2 group flex flex-col h-full">
                {ev.imagePaths && ev.imagePaths.length > 0 ? (
                  <img 
                    src={`http://localhost:5000/uploads/${ev.imagePaths[0]}`} 
                    alt={ev.title} 
                    className="w-full h-[220px] object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-[220px] bg-[#0B2B26] border-b border-[#235347] flex items-center justify-center p-6 text-center">
                    <span className="font-heading text-xl text-[#8EB69B] opacity-50 font-bold">{ev.title}</span>
                  </div>
                )}
                <div className="p-6 flex flex-col flex-grow">
                  <div className="text-[#8EB69B] font-mono text-xs font-semibold uppercase tracking-wider mb-2">
                    {ev.isUpcoming !== false ? 'Upcoming Event' : 'Past Event'}
                  </div>
                  <h3 className="font-heading text-xl font-bold text-[#DAF1DE] mb-2 group-hover:text-white transition-colors">{ev.title}</h3>
                  <div className="text-[#8EB69B] font-mono text-sm mt-auto">
                    {new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          
          <div className="mt-16 text-center">
            <Link to="/events" className="inline-block bg-[#8EB69B] text-[#051F20] font-bold py-3 px-8 rounded-lg hover:bg-[#DAF1DE] transition-colors duration-200">
              View All Events →
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 4 — Leaders Preview */}
      <section className="bg-[#0B2B26] py-24 relative z-10 border-t border-[#235347]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-heading text-4xl font-bold text-[#DAF1DE] inline-block relative">
              Meet Our Leaders
              <div className="absolute -bottom-3 left-1/4 w-1/2 h-1 bg-[#8EB69B] rounded-full"></div>
            </h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {(!Array.isArray(leaders) || leaders.length === 0) ? (
              [1, 2, 3].map((num) => (
                <div key={num} className="flex flex-col items-center group">
                  <div className="w-[100px] h-[100px] rounded-full overflow-hidden border-4 border-[#235347] group-hover:border-[#8EB69B] transition-colors duration-300 mb-4 shadow-lg">
                    <img 
                      src={`https://ui-avatars.com/api/?name=Leader+${num}&background=163832&color=DAF1DE`} 
                      alt="Leader" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#DAF1DE] text-center mb-2">Leader {num}</h3>
                  <div className="bg-[#8EB69B] text-[#051F20] font-bold text-[10px] px-3 py-1 rounded-full tracking-wide uppercase text-center">
                    Core Team
                  </div>
                </div>
              ))
            ) : (
              leaders.slice(0, 4).map((leader) => (
                <div key={leader.id || leader._id} className="flex flex-col items-center group">
                  <div className="w-[100px] h-[100px] rounded-full overflow-hidden border-4 border-[#235347] group-hover:border-[#8EB69B] transition-colors duration-300 mb-4 shadow-lg">
                    <img 
                      src={leader.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(leader.name)}&background=163832&color=DAF1DE`} 
                      alt={leader.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(leader.name)}&background=163832&color=DAF1DE`; }}
                    />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#DAF1DE] text-center mb-2">{leader.name}</h3>
                  <div className="bg-[#8EB69B] text-[#051F20] font-bold text-[10px] px-3 py-1 rounded-full tracking-wide uppercase text-center">
                    {leader.role}
                  </div>
                </div>
              ))
            )}
          </div>
          
          <div className="mt-16 text-center">
            <Link to="/team" className="inline-block border border-[#8EB69B] text-[#8EB69B] font-bold py-3 px-8 rounded-lg hover:bg-[#8EB69B] hover:text-[#051F20] transition-colors duration-200">
              Meet The Full Team →
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 5 — Newsletter CTA */}
      <section className="bg-[#0B2B26] py-24 relative z-10 border-t border-[#235347]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-heading text-5xl font-bold text-[#DAF1DE] mb-6">Stay in the Loop</h2>
          <p className="font-body text-xl text-[#8EB69B] mb-12 max-w-2xl mx-auto leading-relaxed">
            Submit your achievement or activity for the club newsletter and keep the community updated on your progress.
          </p>
          <Link to="/newsletter" className="inline-block bg-[#8EB69B] text-[#051F20] font-bold text-lg py-4 px-10 rounded-lg hover:bg-[#DAF1DE] hover:shadow-[0_0_25px_rgba(218,241,222,0.4)] transition-all duration-300">
            Submit Entry
          </Link>
        </div>
      </section>

      {/* SECTION 5 — Footer */}
      <footer className="bg-[#051F20] border-t border-[#235347] py-12 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-4">
            <img src="/logo2.png" alt="College Logo" className="h-12 w-auto opacity-80 hover:opacity-100 transition-opacity drop-shadow-md" />
            <span className="font-heading text-[#DAF1DE] tracking-widest opacity-80 font-medium">
              THE AI WINGS © {new Date().getFullYear()}
            </span>
          </div>
          
          <div className="flex flex-wrap justify-center gap-8">
            <Link to="/" className="font-body text-[#8EB69B] hover:text-[#DAF1DE] font-medium transition-colors">Home</Link>
            <Link to="/events" className="font-body text-[#8EB69B] hover:text-[#DAF1DE] font-medium transition-colors">Events</Link>
            <Link to="/alerts" className="font-body text-[#8EB69B] hover:text-[#DAF1DE] font-medium transition-colors">Alerts</Link>
            <Link to="/contact" className="font-body text-[#8EB69B] hover:text-[#DAF1DE] font-medium transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
