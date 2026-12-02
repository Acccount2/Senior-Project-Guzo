import React, { useState, useEffect, useRef } from "react";
import { Menu, X, ArrowRight, Search, Globe, User, LogOut } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../shared/context/AuthContext";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDarkBackground, setIsDarkBackground] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef(null);

  const navItems = [
    { label: "Destinations", to: "/destinations" },
    { label: "Explore Tours", to: "/destinations/tours" },
    { label: "Recommendations", to: "/recommendations" },
    { label: "About", to: "/about" }
  ];

  // Check if current page has a dark background
  const hasDarkBackground = () => {
    const darkPages = ['/', '/destinations', '/recommendations', '/about', '/destinations/tours']; // Add your dark background pages
    if (darkPages.includes(location.pathname)) return true;
     if (location.pathname.startsWith('/destinations/locations/')) return false;
     if (location.pathname.startsWith('/destinations/tours/')) return false;
    if (location.pathname.startsWith('/destinations/')) return true;
   
    
   

  };

  // Enhanced scroll handler with background detection
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 20);
      
      // More sophisticated background detection
      if (scrollY > 100) {
        // When scrolled, use a more visible navbar
        setIsDarkBackground(false);
      } else {
        // At top of page, use page-based detection
        setIsDarkBackground(hasDarkBackground());
      }
    };

    // Initial background detection
    setIsDarkBackground(hasDarkBackground());
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  // Determine navbar style based on state
  const getNavbarStyle = () => {
    if (scrolled) {
      // When scrolled, always use solid background for better readability
      return {
        background: 'bg-white/95 backdrop-blur-xl',
        text: 'text-neutral-900',
        border: 'border-b border-neutral-100',
        button: 'bg-gradient-to-r from-success-600 to-primary-500 text-white',
        logoGradient: 'from-success-600 to-primary-500' // Green gradient for scrolled state
      };
    }

    if (isDarkBackground) {
      // Transparent on dark backgrounds
      return {
        background: 'bg-transparent',
        text: 'text-white',
        border: '',
        button: 'bg-white/20 backdrop-blur-sm text-white border border-white/30 hover:bg-white/30',
        logoGradient: 'from-white to-success-100' // White gradient for dark backgrounds
      };
    } else {
      // Solid on light backgrounds
      return {
        background: 'bg-white/95 backdrop-blur-xl',
        text: 'text-neutral-900',
        border: 'border-b border-neutral-100',
        button: 'bg-gradient-to-r from-success-600 to-primary-500 text-white',
        logoGradient: 'from-success-600 to-primary-500' // Green gradient for light backgrounds
      };
    }
  };

  const navbarStyle = getNavbarStyle();

  return (
    <nav 
      ref={navRef}
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${navbarStyle.background} ${navbarStyle.border}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 lg:h-20">
          {/* Logo - Fixed gradient issue */}
          <Link 
            to="/" 
            className={`text-xl lg:text-2xl font-bold tracking-tight transition-all duration-500`}
          >
            <span className={`bg-gradient-to-r ${navbarStyle.logoGradient} bg-clip-text text-transparent`}>
              Guzo
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            {navItems.map(item => (
              <Link 
                key={item.label} 
                to={item.to} 
                className={`relative px-4 py-2 text-md font-medium rounded-full transition-all duration-300 group ${
                  scrolled || !isDarkBackground
                    ? 'text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50/80' 
                    : 'text-white/90 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
                <span className={`absolute bottom-1 left-4 right-4 h-0.5 bg-gradient-to-r from-success-500 to-primary-400 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ${
                  scrolled || !isDarkBackground ? '' : 'from-white to-white/80'
                }`}></span>
              </Link>
            ))}
          </div>

          {/* Desktop Auth Section */}
          <div className="hidden lg:flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => navigate("/profile")}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 group ${
                    scrolled || !isDarkBackground
                      ? 'text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50/80' 
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <User size={20} />
                  <span className="text-md font-medium">Profile</span>
                </button>
                <button
                  onClick={logout}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 group ${
                    scrolled || !isDarkBackground
                      ? 'text-danger-600 hover:text-danger-700 hover:bg-danger-50/80' 
                      : 'text-white/90 hover:text-danger-200 hover:bg-white/10'
                  }`}
                >
                  <LogOut size={20} />
                  <span className="text-md font-medium">Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate("/auth")}
                className={`group inline-flex items-center space-x-2 px-6 py-3 rounded-full font-medium text-md transition-all duration-500 ${
                  scrolled || !isDarkBackground
                    ? 'border-white/20 bg-neutral-100 backdrop-blur-lg text-black shadow-lg shadow-neutral-500/25 hover:shadow-xl hover:shadow-success-500/40 hover:scale-105'
                    : 'bg-success-500/20 backdrop-blur-sm text-white border border-white/30 hover:bg-white/30 hover:scale-105 shadow-lg'
                }`}
              >
                <span>Sign In</span>
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform duration-300" />
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)} 
              className={`p-3 rounded-2xl transition-all duration-300 ${
                scrolled || !isDarkBackground
                  ? 'bg-neutral-100/80 text-neutral-700 hover:bg-neutral-200/80' 
                  : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
              }`}
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`lg:hidden transition-all duration-500 overflow-hidden ${
          isMenuOpen 
            ? 'max-h-96 opacity-100' 
            : 'max-h-0 opacity-0'
        }`}>
          <div className={`px-4 py-6 space-y-2 rounded-2xl mt-2 backdrop-blur-xl border ${
            scrolled || !isDarkBackground
              ? 'bg-white/95 border-neutral-200' 
              : 'bg-white/10 border-white/20'
          }`}>
            {navItems.map(item => (
              <Link 
                key={item.label} 
                to={item.to} 
                className={`block px-4 py-3 rounded-xl text-base font-medium transition-all duration-300 ${
                  scrolled || !isDarkBackground
                    ? 'text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50/80'
                    : 'text-white hover:bg-white/20'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            
            <div className="pt-4 border-t border-neutral-200/50">
              {user ? (
                <div className="space-y-2">
                  <button 
                    onClick={() => { navigate("/profile"); setIsMenuOpen(false); }} 
                    className={`flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-base font-medium transition-all duration-300 ${
                      scrolled || !isDarkBackground
                        ? 'text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50/80'
                        : 'text-white hover:bg-white/20'
                    }`}
                  >
                    <User size={20} />
                    <span>Profile</span>
                  </button>
                  <button 
                    onClick={() => { logout(); setIsMenuOpen(false); }} 
                    className={`flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-base font-medium transition-all duration-300 ${
                      scrolled || !isDarkBackground
                        ? 'text-danger-600 hover:text-danger-700 hover:bg-danger-50/80'
                        : 'text-danger-200 hover:bg-white/20'
                    }`}
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => { navigate("/auth"); setIsMenuOpen(false); }} 
                  className={`w-full px-6 py-4 rounded-xl font-medium text-base transition-all duration-300 ${
                    scrolled || !isDarkBackground
                      ? 'bg-gradient-to-r from-success-600 to-primary-500 text-white shadow-lg hover:shadow-xl hover:scale-105'
                      : 'bg-white text-neutral-900 shadow-lg hover:scale-105'
                  }`}
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;