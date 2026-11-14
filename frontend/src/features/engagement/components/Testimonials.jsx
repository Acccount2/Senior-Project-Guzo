import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Star, Quote, MapPin, Heart, Users, Calendar, Clock, ArrowRight, X, Globe, Camera, UserCheck, Loader, Play, Pause, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { assetBase, userTestimonialsApi, culturalHeritageApi} from '../../../shared/api/api';
const Testimonials = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState(null);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        setLoading(true);
        const response = await userTestimonialsApi.getFeatured();
        if (response.data.success) {
          setTestimonials(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch testimonials:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTestimonials();
  }, []);

  // Auto-advance testimonials
  useEffect(() => {
    if (!isAutoPlaying || testimonials.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % testimonials.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, testimonials.length]);

  const nextSlide = () => {
    if (testimonials.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % testimonials.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    if (testimonials.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    setIsAutoPlaying(false);
  };

  const goToSlide = (index) => {
    if (testimonials.length === 0) return;
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  };

  const openModal = (testimonial) => {
    if (!testimonial) return;
    setModalContent(testimonial);
    setIsModalOpen(true);
    // Pause the autoplay when the modal opens
    if (isAutoPlaying) {
      setIsAutoPlaying(false);
      // We'll use a ref to remember to resume it
    }
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setModalContent(null);
    }, 300); // Wait for animation to complete before clearing content
    document.body.style.overflow = 'unset';
    // Resume autoplay if it was on before opening the modal
    setIsAutoPlaying(true);
  };

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.keyCode === 27) closeModal();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  // Modal component - Fixed animation issue
  const ExperienceModal = () => {
    if (!isModalOpen) return null;

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        onClick={closeModal}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25 }}
          className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative p-6 border-b border-neutral-100">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 w-8 h-8 bg-neutral-100 hover:bg-neutral-200 rounded-full flex items-center justify-center transition-colors"
            >
              <X size={18} />
            </button>
            
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-success-600 to-success-800 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                {modalContent?.name?.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-neutral-900">{modalContent?.name}</h2>
                <div className="flex items-center gap-2 text-neutral-600">
                  <MapPin size={16} />
                  <span>{modalContent?.location}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-1">
                {Array(modalContent?.rating || 0).fill(0).map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <span className="text-neutral-600">•</span>
              <div className="flex items-center gap-1 text-neutral-600">
                <Calendar size={16} />
                <span>{modalContent?.fullExperience?.duration}</span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
            <div className="p-6 space-y-6">
              {/* Trip Overview */}
              <div>
                <h3 className="text-xl font-bold text-neutral-900 mb-3">{modalContent?.trip}</h3>
                <p className="text-neutral-700 leading-relaxed">{modalContent?.fullExperience?.detailedReview}</p>
              </div>

              {/* Highlights */}
              <div>
                <h4 className="font-semibold text-neutral-900 mb-4 flex items-center gap-2">
                  <Sparkles size={18} className="text-success-600" />
                  Trip Highlights
                </h4>
                <div className="flex flex-wrap gap-2">
                  {modalContent?.fullExperience?.highlights?.map((highlight, index) => (
                    <div key={index} className="flex items-center gap-2 text-neutral-700">
                      <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                      {highlight}
                    </div>
                  ))}
                </div>
              </div>

              {/* Traveler Tips */}
              <div className="bg-success-50 rounded-xl p-4">
                <h4 className="font-semibold text-neutral-900 mb-2 flex items-center gap-2">
                  <UserCheck size={18} />
                  Traveler Tips
                </h4>
                <p className="text-neutral-700">{modalContent?.fullExperience?.travelerTips}</p>
              </div>

              {/* Accommodation */}
              {/* <div>
                <h4 className="font-semibold text-neutral-900 mb-2">Accommodation</h4>
                <p className="text-neutral-700">{modalContent?.fullExperience?.accommodation}</p>
              </div> */}

              {/* Photo Gallery Placeholder */}
              {modalContent?.fullExperience?.photos && modalContent.fullExperience.photos.length > 0 && (
                <div>
                  <h4 className="font-semibold text-neutral-900 mb-3 flex items-center gap-2">
                    <Camera size={18} className="text-success-600" />
                    Travel Memories
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {modalContent.fullExperience.photos.map((photo, index) => (
                      <img key={index} src={photo.url} alt={photo.alt || modalContent.title} className="aspect-square w-full object-cover rounded-lg border" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <section id="reviews" className="relative py-24 bg-gradient-to-br from-neutral-50 to-white overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-success-200/20 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-info-200/15 rounded-full blur-3xl -z-10" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-5 py-2 bg-success-100 rounded-full text-sm font-medium text-success-800 mb-6"
          >
            <Quote size={16} />
            Traveler Stories
          </motion.div>

          <motion.h3
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4"
          >
            Experiences from
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-success-600 to-black"> Our Explorers</span>
          </motion.h3>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-neutral-600 max-w-3xl mx-auto"
          >
            Discover why travelers are falling in love with Ethiopia through their authentic stories.
          </motion.p>
        </div>

        {loading && (
          <div className="flex justify-center items-center h-96">
            <Loader className="animate-spin text-success-600" size={48} />
          </div>
        )}

        {!loading && testimonials.length === 0 && (
          <div className="text-center py-16">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xl text-neutral-500"
            >No traveler stories to show right now. Be the first to share your adventure!</motion.p>
          </div>
        )}

        {/* Main Featured Testimonial */}
        <div className="mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="bg-white rounded-3xl shadow-xl overflow-hidden max-w-4xl mx-auto border border-neutral-100"
          >
            {testimonials.length > 0 && <div className="grid grid-cols-1 lg:grid-cols-1 gap-0">
              {/* Image */}
              <div className="relative h-80 lg:h-full">
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                
                {/* Floating Info */}
                <div className="absolute bottom-6 left-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-neutral-900">
                    <MapPin size={12} />
                    {testimonials[currentSlide]?.location}
                  </div>
                </div>
              </div>
              
              {/* Content */}
              <div className="p-8 lg:p-10 flex flex-col justify-center">
                <div className="relative">
                  <Quote className="relative -top-2 -left-2 text-success-200" size={32} />
                  
                  <div className="flex items-center gap-1 mb-4">
                    {Array(testimonials[currentSlide]?.rating || 0).fill(0).map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  
                  <h4 className="text-2xl font-bold text-neutral-900 mb-4 leading-tight">
                    {testimonials[currentSlide]?.title}
                  </h4>
                  
                  <p className="text-neutral-600 leading-relaxed mb-6">
                    {testimonials[currentSlide]?.text}
                  </p>
                  
                  <div className="mb-6">
                    <h5 className="font-semibold text-neutral-900">{testimonials[currentSlide]?.name}</h5>
                    <p className="text-sm text-neutral-500">{testimonials[currentSlide]?.trip}</p>
                  </div>
                  
                  {/* Navigation */}
                  <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                    <div className="flex items-center gap-2">
                      {testimonials.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => goToSlide(index)}
                          className={`w-2 h-2 rounded-full transition-all duration-300 ${
                            index === currentSlide 
                              ? 'w-8 bg-success-600' 
                              : 'bg-neutral-300 hover:bg-neutral-400'
                          }`}
                        />
                      ))}
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {/* Read Full Experience Button */}
                      {/* <button 
                        onClick={() => openModal(testimonials[currentSlide])}
                        className="flex items-center gap-2 px-4 py-2 bg-success-600 hover:bg-success-700 text-white rounded-full transition-colors font-medium"
                      >
                        Read Full Experience
                        <ArrowRight size={16} />
                      </button> */}
                      
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={prevSlide}
                          className="w-10 h-10 bg-neutral-100 hover:bg-neutral-200 rounded-full flex items-center justify-center transition-colors"
                        >
                          <ChevronLeft size={18} className="text-neutral-600" />
                        </button>
                        <button 
                          onClick={nextSlide}
                          className="w-10 h-10 bg-success-600 hover:bg-success-700 text-white rounded-full flex items-center justify-center transition-colors"
                        >
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>}
          </motion.div>
        </div>

        {/* All Testimonials - Horizontal Scroll with Arrows */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mb-16"
        >
          {(() => {
            const scrollRef = useRef(null);
            const scrollBy = (dx) => {
              if (!scrollRef.current) return;
              scrollRef.current.scrollBy({ left: dx, behavior: 'smooth' });
            };
            return (
              <div className="relative">
                <button
                  type="button"
                  aria-label="Scroll left"
                  onClick={() => scrollBy(-320)}
                  className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 items-center justify-center rounded-full bg-white/80 hover:bg-white shadow border border-neutral-200"
                >
                  <ChevronLeft size={18} className="text-neutral-700" />
                </button>
                <div ref={scrollRef} className="overflow-x-auto overflow-y-hidden pb-2">
                  <div className="flex gap-6 snap-x snap-mandatory">
                    {testimonials.length > 0 && testimonials.map((testimonial, index) => (
                      <motion.div 
                        key={index}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`group cursor-pointer bg-white rounded-2xl p-5 shadow-lg hover:shadow-xl transform transition-all duration-300 border snap-start shrink-0 w-72 md:w-80 lg:w-96 ${
                          index === currentSlide 
                            ? 'border-success-600 shadow-success-100 ring-2 ring-success-200' 
                            : 'border-neutral-100 hover:border-success-200'
                        }`}
                        onClick={() => {
                          goToSlide(index);
                        }}
                      >
                        <div className="flex items-center mb-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-success-600 to-success-800 rounded-full flex items-center justify-center text-white font-bold mr-3">
                            {testimonial.name.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-neutral-900 text-sm">{testimonial.name}</h4>
                            <p className="text-xs text-neutral-500">{testimonial.location}</p>
                          </div>
                        </div>
                        
                        <h5 className="font-bold text-neutral-900 mb-2 text-sm group-hover:text-success-600 transition-colors line-clamp-1">
                          {testimonial.title}
                        </h5>
                        
                        <p className="text-neutral-600 text-sm line-clamp-2 leading-relaxed mb-3">
                          {testimonial.text}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-neutral-500">{testimonial.trip}</span>
                          
                          <div className="flex items-center gap-2">
                            {/* <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                goToSlide(index);
                              }}
                              className="text-xs text-success-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1 hover:bg-success-50 rounded"
                            >
                              View
                            </button> */}
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                openModal(testimonial);
                              }}
                              className="flex items-center gap-1 text-xs text-neutral-500 hover:text-success-600 transition-colors"
                            >
                              <span>Read more</span>
                              <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Scroll right"
                  onClick={() => scrollBy(320)}
                  className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 items-center justify-center rounded-full bg-white/80 hover:bg-white shadow border border-neutral-200"
                >
                  <ChevronRight size={18} className="text-neutral-700" />
                </button>
              </div>
            );
          })()}
        </motion.div>
        
        {/* Trust Indicator */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-8 px-8 py-6 bg-white rounded-2xl shadow-lg border border-neutral-100">
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">4.9/5</div>
              <div className="text-sm text-neutral-600">Average Rating</div>
            </div>
            <div className="w-px h-12 bg-neutral-200"></div>
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">2,500+</div>
              <div className="text-sm text-neutral-600">Happy Travelers</div>
            </div>
            <div className="w-px h-12 bg-neutral-200"></div>
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">99%</div>
              <div className="text-sm text-neutral-600">Recommend Us</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Modal with AnimatePresence */}
      <AnimatePresence>
        {isModalOpen && <ExperienceModal />}
      </AnimatePresence>
    </section>
  );
};

export default Testimonials;




// Additional Modern Sections
const CulturalHighlights = () => {
  const navigate = useNavigate();
  const [highlights, setHighlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeHighlight, setActiveHighlight] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    const fetchHighlights = async () => {
      try {
        const response = await culturalHeritageApi.getAll({ featured: true, limit: 4 });
        setHighlights(response.culturalHeritage || []);
      } catch (error) {
        console.error("Failed to fetch cultural highlights:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHighlights();
  }, []);

  // Auto-advance highlights
  useEffect(() => {
    if (!isAutoPlaying || highlights.length === 0) return;
    
    const interval = setInterval(() => {
      setActiveHighlight(prev => (prev + 1) % highlights.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, highlights.length]);

  const handleLearnMore = (highlight) => {
    navigate(`/cultural-heritage/${highlight._id}`);
  };

  // Enhanced cultural highlights data with additional details
  const enhancedHighlights = highlights.map((highlight, index) => ({
    ...highlight,
    phase: getCulturalPhase(highlight.category),
    duration: getDuration(highlight.category),
    landmarks: getLandmarks(highlight),
    color: getColorScheme(index)
  }));

  function getCulturalPhase(category) {
    const phases = {
      'historical': 'Ancient Legacy',
      'religious': 'Spiritual Heritage',
      'cultural': 'Living Traditions',
      'festival': 'Celebratory Spirit',
      'artisan': 'Artistic Mastery'
    };
    return phases[category] || 'Cultural Treasure';
  }

  function getDuration(category) {
    const durations = {
      'historical': 'Full Day Exploration',
      'religious': 'Spiritual Journey',
      'cultural': 'Cultural Immersion',
      'festival': 'Seasonal Celebration',
      'artisan': 'Hands-on Experience'
    };
    return durations[category] || 'Cultural Experience';
  }

  function getLandmarks(highlight) {
    // Extract key features from the highlight data
    const features = [];
    if (highlight.location) features.push(highlight.location);
    if (highlight.category) features.push(`${highlight.category} sites`);
    if (highlight.significance) features.push('Historical significance');
    if (features.length === 0) return ['Cultural immersion', 'Local traditions', 'Authentic experience'];
    return features.slice(0, 3);
  }

  function getColorScheme(index) {
    const schemes = [
      'from-warning-500 to-orange-600',
      'from-purple-500 to-indigo-600',
      'from-success-500 to-primary-600',
      'from-info-500 to-cyan-600'
    ];
    return schemes[index % schemes.length];
  }

  return (
    <section className="py-14 bg-gradient-to-br from-neutral-900 to-neutral-800 text-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[url('/ethiopia.jpg')] bg-cover bg-center"></div>
      </div>
      
      <div className="max-w-6xl mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-5 py-2 bg-success-800/30 rounded-full text-sm font-medium text-success-200 mb-6"
          >
            <Users size={16} />
            Cultural Heritage
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-3xl md:text-4xl font-bold mb-4"
          >
            Cultural <span className="text-success-400">Odyssey</span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-neutral-300 max-w-2xl mx-auto"
          >
            Journey through Ethiopia's living heritage, from ancient traditions to vibrant contemporary culture
          </motion.p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-96">
            <Loader className="animate-spin text-success-400" size={48} />
          </div>
        ) : enhancedHighlights.length > 0 ? (
          <>
            {/* Main Cultural Experience Display */}
            <div className="grid lg:grid-cols-2 gap-12 items-center mb-12">
              {/* Image Side */}
              <div className="relative">
                <div className="rounded-3xl overflow-hidden shadow-2xl">
                  <img 
                    src={
                      enhancedHighlights[activeHighlight]?.images?.[0]?.url?.startsWith('http')
                        ? enhancedHighlights[activeHighlight].images[0].url
                        : `${assetBase}${enhancedHighlights[activeHighlight]?.images?.[0]?.url}`
                    }
                    alt={enhancedHighlights[activeHighlight]?.title}
                    className="w-full h-[400px] object-cover transition-transform duration-1000"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t  opacity-40`}></div>
                </div>
                
                {/* Play/Pause Controls */}
                <div className="absolute bottom-6 left-6 flex items-center gap-3">
                  <button 
                    onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                    className="bg-white/20 backdrop-blur-sm hover:bg-white/30 p-3 rounded-full transition-all duration-300"
                  >
                    {isAutoPlaying ? <Pause size={20} /> : <Play size={20} />}
                  </button>
                  <span className="text-sm font-medium text-white/90">
                    {isAutoPlaying ? 'Auto-playing' : 'Paused'}
                  </span>
                </div>
              </div>

              {/* Content Side */}
              <div className="space-y-6">
                <div className="inline-block px-4 py-2 bg-success-500/20 border border-success-400/30 rounded-full text-success-300 text-sm font-medium">
                  {enhancedHighlights[activeHighlight]?.phase}
                </div>
                
                <h3 className="text-2xl md:text-3xl font-bold leading-tight">
                  {enhancedHighlights[activeHighlight]?.title}
                </h3>
                
                <p className="text-lg text-neutral-300 leading-relaxed">
                  {enhancedHighlights[activeHighlight]?.subtitle || enhancedHighlights[activeHighlight]?.description?.substring(0, 200) + '...'}
                </p>

                <div className="space-y-3">
                  <h4 className="font-semibold text-success-400 flex items-center gap-2">
                    <Globe size={18} />
                    Cultural Features:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {enhancedHighlights[activeHighlight]?.landmarks?.map((landmark, idx) => (
                      <span key={idx} className="px-3 py-1 bg-white/10 rounded-full text-sm border border-white/20">
                        {landmark}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/20">
                  <span className="text-success-300 font-semibold">
                    {enhancedHighlights[activeHighlight]?.duration}
                  </span>
                  <button 
                    onClick={() => handleLearnMore(enhancedHighlights[activeHighlight])}
                    className="bg-success-500 hover:bg-success-600 px-6 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105"
                  >
                    Explore This Culture
                  </button>
                </div>
              </div>
            </div>

            {/* Cultural Navigation Dots */}
            <div className="flex justify-center items-center gap-3">
              {enhancedHighlights.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setActiveHighlight(index);
                    setIsAutoPlaying(false);
                  }}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    activeHighlight === index 
                      ? 'bg-success-400 w-8' 
                      : 'bg-white/30 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>

            {/* Progress Bar */}
            <div className="mt-6 w-full bg-white/20 rounded-full h-1">
              <div 
                className="bg-success-400 h-1 rounded-full transition-all duration-1000 ease-linear"
                style={{ 
                  width: isAutoPlaying ? `${((activeHighlight + 1) / enhancedHighlights.length) * 100}%` : '0%' 
                }}
              />
            </div>

            {/* All Cultural Highlights Grid */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16"
            >
              {enhancedHighlights.map((highlight, index) => (
                <motion.div 
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`group cursor-pointer bg-white/5 backdrop-blur-sm rounded-2xl p-4 border transition-all duration-300 ${
                    index === activeHighlight 
                      ? 'border-success-400 ring-2 ring-success-400/20' 
                      : 'border-white/10 hover:border-success-300/30'
                  }`}
                  onClick={() => {
                    setActiveHighlight(index);
                    setIsAutoPlaying(false);
                  }}
                >
                  <div className="relative h-32 mb-3 rounded-xl overflow-hidden">
                    <img 
                      src={
                        highlight?.images?.[0]?.url?.startsWith('http')
                          ? highlight.images[0].url
                          : `${assetBase}${highlight?.images?.[0]?.url}`
                      }
                      alt={highlight.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${highlight.color} opacity-30`}></div>
                  </div>
                  
                  <div className="space-y-2">
                    <span className="inline-block px-2 py-1 bg-success-500/20 text-success-300 text-xs font-medium rounded-full">
                      {highlight.phase}
                    </span>
                    
                    <h4 className="font-bold text-white text-sm line-clamp-1 group-hover:text-success-300 transition-colors">
                      {highlight.title}
                    </h4>
                    
                    <p className="text-neutral-300 text-xs line-clamp-2 leading-relaxed">
                      {highlight.subtitle || highlight.description?.substring(0, 80) + '...'}
                    </p>
                    
                    <div className="flex items-center justify-between pt-2">
                      <button className="text-success-300 text-xs font-medium" onClick={() => handleLearnMore(enhancedHighlights[activeHighlight])}>
                        View Details
                      </button>
                      <ArrowRight size={14} className="text-success-300 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </>
        ) : (
          <div className="text-center py-16">
            <p className="text-neutral-400 text-lg">No cultural highlights available at the moment.</p>
          </div>
        )}

        {/* CTA */}
        {/* <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-center mt-12"
        >
          <button 
            onClick={() => navigate('/cultural-heritage')}
            className="inline-flex items-center gap-3 bg-transparent border-2 border-success-400 text-success-300 hover:bg-success-400 hover:text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 group"
          >
            Explore All Cultural Tours
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div> */}
      </div>
    </section>
  );
};

export { Testimonials, CulturalHighlights };