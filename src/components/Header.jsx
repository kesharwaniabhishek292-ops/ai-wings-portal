import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    // Check initial scroll position
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Events', path: '/events' },
    { name: 'Alerts', path: '/alerts' },
    { name: 'Team', path: '/team' },
    { name: 'Newsletter', path: '/newsletter' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <header 
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-[#0B2B26] border-b border-[#235347] backdrop-blur-sm' 
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logos & Title */}
          <Link to="/" className="flex items-center gap-3 sm:gap-4">
            <img src="/logo2.png" alt="College Logo" className="h-[36px] w-auto object-contain shrink-0" />
            <div className="w-[1px] h-[30px] bg-[#235347] shrink-0"></div>
            <div className="flex items-center gap-2 sm:gap-3">
              <img src="/logo1.png" alt="AI Wings Club Logo" className="h-[36px] w-auto object-contain shrink-0" />
              <span className="font-heading font-semibold text-[#DAF1DE] text-lg sm:text-xl tracking-wider">
                THE AI WINGS
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path}
                className="font-body text-[#8EB69B] hover:text-[#DAF1DE] font-medium transition-colors duration-200"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Join Us Button */}
          <div className="hidden md:block">
            <Link 
              to="/contact" 
              className="bg-[#8EB69B] text-[#051F20] font-bold py-2 px-5 rounded-lg hover:bg-[#DAF1DE] transition-colors duration-200"
            >
              Join Us
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-[#DAF1DE] hover:text-white focus:outline-none"
              aria-label="Toggle menu"
            >
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <div 
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out bg-[#0B2B26] border-b border-[#235347] shadow-xl ${
          isMobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 border-transparent'
        }`}
      >
        <div className="px-4 pt-2 pb-6 space-y-2 flex flex-col">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-3 rounded-md text-base font-medium font-body text-[#8EB69B] hover:text-[#DAF1DE] hover:bg-[#163832] transition-colors"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-4 pb-2 px-3">
            <Link 
              to="/contact" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-center bg-[#8EB69B] text-[#051F20] font-bold py-3 px-5 rounded-lg hover:bg-[#DAF1DE] transition-colors duration-200"
            >
              Join Us
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
