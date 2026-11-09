import React, { useState, useEffect, useRef } from 'react';
import { 
  Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin, 
  ArrowRight, Send, Heart, Globe, Shield, Award, Users,
  ChevronDown, ChevronUp
} from 'lucide-react';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openSections, setOpenSections] = useState({});
  const [showToTop, setShowToTop] = useState(false);
  const [footerInView, setFooterInView] = useState(false);
  const footerRef = useRef(null);

  const toggleSection = (section) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  useEffect(() => {
    const handleScroll = () => {
      const threshold = Math.max(0, window.innerHeight * 0.7);
      setShowToTop(window.scrollY > threshold);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]) setFooterInView(entries[0].isIntersecting);
    }, { root: null, threshold: 0 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Here you would typically send to your backend
    console.log('Newsletter subscription:', email);
    setEmail('');
    setIsSubmitting(false);
    
    // Show success message (you can add a toast notification)
    alert('Thank you for subscribing to our newsletter!');
  };

  const footerSections = [
    {
      title: 'Discover Ethiopia',
      links: [
        { label: 'Cultural Heritage', href: '/cultural-heritage', icon: Award },
        { label: 'Historical Sites', href: '/historical-sites', icon: Shield },
        { label: 'Natural Wonders', href: '/natural-wonders', icon: Globe },
        { label: 'Festivals & Events', href: '/festivals', icon: Users },
        { label: 'Culinary Tours', href: '/culinary-tours', icon: Heart }
      ]
    },
    {
      title: 'Travel Services',
      links: [
        { label: 'Book a Tour', href: '/destinations/tours', icon: ArrowRight },
        { label: 'Custom Itineraries', href: '/custom-trips', icon: MapPin },
        { label: 'Travel Guides', href: '/guides', icon: Users },
      ]
    },
    {
      title: 'Support',
      links: [
        { label: 'Help Center', href: '/help', icon: Shield },
        { label: 'Safety Guidelines', href: '/safety', icon: Award },
        { label: 'Travel Insurance', href: '/insurance', icon: Heart },
        { label: '24/7 Support', href: '/support', icon: Users },
      ]
    },
    
  ];

  const socialLinks = [
    { 
      icon: Facebook, 
      href: 'https://facebook.com/guzo', 
      label: 'Facebook',
      color: 'hover:text-info-400'
    },
    { 
      icon: Twitter, 
      href: 'https://twitter.com/guzo', 
      label: 'Twitter',
      color: 'hover:text-info-300'
    },
    { 
      icon: Instagram, 
      href: 'https://instagram.com/guzo', 
      label: 'Instagram',
      color: 'hover:text-pink-400'
    }
    // { 
    //   icon: Youtube, 
    //   href: 'https://youtube.com/guzo', 
    //   label: 'Youtube',
    //   color: 'hover:text-danger-400'
    // }
  ];

  const contactInfo = [
    {
      icon: Phone,
      label: '+251 911 234 567',
      href: 'tel:+251911234567'
    },
    {
      icon: Mail,
      label: 'hello@guzo.com',
      href: 'mailto:hello@guzo.com'
    },
    {
      icon: MapPin,
      label: 'Addis Ababa, Ethiopia',
      href: 'https://maps.google.com/?q=Addis+Ababa,Ethiopia'
    }
  ];

  const trustBadges = [
    { label: 'Tourism Agency', icon: Shield },
    { label: 'Sustainable Tourism', icon: Globe },
    { label: '24/7 Customer Support', icon: Users },
    { label: 'Best Price Guarantee', icon: Award }
  ];

  return (
    <footer className="bg-gradient-to-br from-neutral-900 via-success-900 to-neutral-800 text-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Newsletter Section */}
        <div className="border-b border-success-700/30 pb-12 pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-success-400 to-white bg-clip-text text-transparent">
                Stay Inspired with Ethiopia
              </h3>
              <p className="text-success-100 text-lg">
                Get exclusive travel insights, cultural stories, and special offers.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="/destinations"
                className="px-6 py-3 bg-gradient-to-r from-success-500 to-success-600 hover:from-success-600 hover:to-success-700 text-white rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-2 text-center justify-center"
                aria-label="Explore destinations"
              >
                Explore Destinations
                <ArrowRight size={16} />
              </a>
              <a
                href="/destinations/tours"
                className="px-6 py-3 bg-success-800/50 border border-success-600 hover:border-success-500 text-white rounded-xl font-semibold transition-all duration-300 backdrop-blur-sm flex items-center gap-2 text-center justify-center"
                aria-label="Plan my trip"
              >
                Plan My Trip
                <MapPin size={16} />
              </a>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 py-12 ">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-success-500 to-success-600 rounded-xl flex items-center justify-center">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-success-400 to-white bg-clip-text text-transparent">
                Guzo
              </span>
            </div>
            
            <p className="text-success-100 mb-6 leading-relaxed">
              Discover the ancient wonders, vibrant cultures, and breathtaking landscapes of Ethiopia. 
              Your journey to the cradle of humanity starts here.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3 mb-6">
              {contactInfo.map((contact, index) => {
                const Icon = contact.icon;
                return (
                  <a
                    key={index}
                    href={contact.href}
                    className="flex items-center gap-3 text-success-200 hover:text-white transition-colors group"
                  >
                    <Icon className="w-4 h-4 text-success-400 group-hover:scale-110 transition-transform" />
                    <span className="text-sm">{contact.label}</span>
                  </a>
                );
              })}
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-4">
              {trustBadges.map((badge, index) => {
                const Icon = badge.icon;
                return (
                  <div key={index} className="flex items-center gap-2 text-xs text-success-200">
                    <Icon className="w-3 h-3 text-success-400" />
                    <span>{badge.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Sections */}
          {footerSections.map((section, index) => (
            <div key={index}>
              {/* Mobile Accordion Header */}
              <button
                className="lg:hidden w-full flex items-center justify-between py-4 text-left"
                onClick={() => toggleSection(section.title)}
              >
                <h3 className="font-semibold text-success-300">{section.title}</h3>
                {openSections[section.title] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {/* Desktop Title */}
              <h3 className="hidden lg:block font-semibold text-success-300 mb-6">{section.title}</h3>
              
              {/* Links (rendered as non-clickable labels), except Help Center which links to /help */}
              <ul className={`space-y-3 ${openSections[section.title] ? 'block' : 'hidden lg:block'}`}>
                {section.links.map((link, linkIndex) => {
                  const Icon = link.icon;
                  return (
                    <li key={linkIndex}>
                      {link.label === 'Help Center' ? (
                        <a
                          href="/help"
                          className="flex items-center gap-3 text-success-100 hover:text-white transition-all duration-300 group py-1"
                        >
                          <Icon className="w-3 h-3 text-success-400 group-hover:scale-110 transition-transform" />
                          <span className="group-hover:translate-x-1 transition-transform">Help</span>
                        </a>
                      ) : (
                        <div
                          className="flex items-center gap-3 text-success-100 hover:text-white transition-all duration-300 group py-1 select-none"
                        >
                          <Icon className="w-3 h-3 text-success-400 group-hover:scale-110 transition-transform" />
                          <span className="group-hover:translate-x-1 transition-transform">
                            {link.label}
                          </span>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Section */}
        <div className="border-t border-success-700/30 py-8">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
            {/* Copyright */}
            <div className="text-success-200 text-sm">
              <p>© 2025 Guzo.com. All rights reserved. | Made with <Heart className="inline w-3 h-3 text-danger-400" /> in Ethiopia</p>
            </div>

            {/* Legal Links */}
            <div className="flex flex-wrap gap-5 text-sm">
              <a href="/privacy" className="text-success-200 hover:text-white transition-colors">
                Privacy Policy
              </a>
              <a href="/terms" className="text-success-200 hover:text-white transition-colors">
                Terms of Service
              </a>
              {/* <a href="/cookies" className="text-success-200 hover:text-white transition-colors">
                Cookie Policy
              </a>
              <a href="/accessibility" className="text-success-200 hover:text-white transition-colors">
                Accessibility
              </a> */}
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-4">
              {socialLinks.map((social, index) => {
                const Icon = social.icon;
                return (
                  <a
                    key={index}
                    href={social.href}
                    aria-label={social.label}
                    className={`p-2 bg-success-800/50 rounded-lg text-success-200 ${social.color} transition-all duration-300 transform hover:scale-110 backdrop-blur-sm border border-success-700/30`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div ref={footerRef} />

      {/* Floating Action Button */}
      {showToTop && !footerInView && (
        <div className="fixed z-50 right-6 bottom-24 sm:bottom-6 sm:right-24">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="p-3 bg-gradient-to-r from-success-500 to-success-600 text-white rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300"
            aria-label="Back to top"
          >
            <ChevronUp size={20} />
          </button>
        </div>
      )}
    </footer>
  );
};

export default Footer;