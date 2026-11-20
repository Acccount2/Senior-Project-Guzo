// Cultural heritage detail screen. It loads one heritage record and shows a
// gallery, metadata, tabbed sections for overview, itinerary and practical info
// together with a share popup.
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useIsPresent } from 'framer-motion';
import {
  ArrowLeft, Calendar, MapPin, Clock, Star, Share2, Heart,
  Camera, Compass, Loader, ChevronDown, ChevronUp,
  Check, Copy, X, Users, Globe, Map
} from 'lucide-react';
import { useCulturalHeritage } from './hooks/useCulturalHeritage';
import { assetBase, culturalHeritageApi } from '../../shared/api/api';

const CulturalHeritageDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  // Gallery selection, like flag, active tab and expandable UI state
  const [selectedImage, setSelectedImage] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedSections, setExpandedSections] = useState({});
  const [showAllHighlights, setShowAllHighlights] = useState(false);
  const [showSharePopup, setShowSharePopup] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  // Heritage payload together with its loading and error states
  const [culturalHeritage, setCulturalHeritage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(null);

  useEffect(() => {
    // Loads the heritage record for the id taken from the route
    const fetchHeritage = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const data = await culturalHeritageApi.getById(id);
        setCulturalHeritage(data);
      } catch (err) {
        setHasError(err.response?.data?.message || "Failed to fetch cultural heritage");
      } finally {
        setIsLoading(false);
      }
    };
    fetchHeritage();
  }, [id]);

  // Shares through the native dialog when available and opens the popup otherwise
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: culturalHeritage.title,
          text: culturalHeritage.subtitle,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      setShowSharePopup(true);
    }
  };

  // Copies the current url to the clipboard and closes the popup after a delay
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopySuccess(true);
      setTimeout(() => {
        setCopySuccess(false);
        setShowSharePopup(false);
      }, 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Toggles a single expandable itinerary section by its key
  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Closes the popup on escape and locks page scroll while it is open
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') setShowSharePopup(false);
    };

    if (showSharePopup) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [showSharePopup]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader className="animate-spin text-success-600 mx-auto mb-4" size={48} />
          <p className="text-neutral-600 font-medium">Loading cultural heritage...</p>
        </div>
      </div>
    );
  }

  if (hasError || !culturalHeritage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <X className="text-neutral-400" size={40} />
          </div>
          <h2 className="text-2xl font-semibold text-neutral-900 mb-2">Cultural Heritage Not Found</h2>
          <p className="text-neutral-500 mb-6">{hasError || 'The requested item could not be found.'}</p>
          <button
            onClick={() => navigate('/cultural-heritage')}
            className="px-6 py-3 bg-success-600 text-white rounded-lg hover:bg-success-700 transition-colors font-medium"
          >
            Browse Cultural Heritage
          </button>
        </div>
      </div>
    );
  }

  // Shows every highlight or only the first four depending on the toggle
  const displayedHighlights = showAllHighlights
    ? culturalHeritage.highlights
    : culturalHeritage.highlights.slice(0, 4);

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-0 w-full bg-white/95 backdrop-blur-md z-50 border-b border-neutral-100"
      >
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors group"
            >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium">Back</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsLiked(!isLiked)}
                className={`p-2 rounded-lg transition-colors ${
                  isLiked 
                    ? 'text-danger-500 bg-danger-50' 
                    : 'text-neutral-400 hover:text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={handleShare}
                className="p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-50 rounded-lg transition-colors"
              >
                <Share2 size={20} />
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <section className="pt-20 pb-16">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {culturalHeritage.images && culturalHeritage.images.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
                <div className="lg:col-span-2">
                  <div className="relative overflow-hidden rounded-2xl bg-neutral-100">
                    <img src={
                        culturalHeritage.images?.[selectedImage]?.url?.startsWith('http') 
                          ? culturalHeritage.images[selectedImage].url 
                          : `${assetBase}${culturalHeritage.images[selectedImage]?.url}`
                      }
                      alt={culturalHeritage.title}
                      className="w-full h-80 lg:h-96 object-cover" />
                    <div className="absolute top-4 right-4 bg-black/20 backdrop-blur-sm rounded-lg p-2">
                      <Camera size={18} className="text-white" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {culturalHeritage.images.slice(0, 4).map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative overflow-hidden rounded-lg bg-neutral-100 transition-all ${
                        selectedImage === index 
                          ? 'ring-2 ring-success-500 ring-offset-2' 
                          : 'hover:opacity-100 opacity-90'
                      }`}
                    >
                      <img src={
                          image.url?.startsWith('http') 
                            ? image.url 
                            : `${assetBase}${image.url}`
                        }
                        alt={`${culturalHeritage.title} ${index + 1}`}
                        className="w-full h-36 object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="inline-flex items-center gap-2 bg-success-100 text-success-700 text-sm font-medium px-3 py-1 rounded-full">
                  <Compass size={14} />
                  {culturalHeritage.category}
                </span>
                {culturalHeritage.featured && (
                  <span className="bg-warning-100 text-warning-700 text-sm font-medium px-3 py-1 rounded-full">
                    Featured
                  </span>
                )}
              </div>

              <h1 className="text-3xl lg:text-4xl font-bold text-neutral-900 mb-3">
                {culturalHeritage.title}
              </h1>
              <p className="text-lg text-neutral-600 mb-6 leading-relaxed">
                {culturalHeritage.subtitle}
              </p>

              {culturalHeritage.tags && culturalHeritage.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {culturalHeritage.tags.map((tag, index) => (
                    <span key={index} className="text-xs text-neutral-500 bg-neutral-100 px-2 py-1 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-4 mb-8">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(culturalHeritage.rating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-neutral-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-semibold text-neutral-900">{culturalHeritage.rating}</span>
                  <span className="text-neutral-500 text-sm">({culturalHeritage.reviewCount} reviews)</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 p-6 bg-neutral-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-lg shadow-sm">
                    <Calendar size={20} className="text-success-600" />
                  </div>
                  <div>
                    <div className="text-sm text-neutral-500">Best Season</div>
                    <div className="font-medium text-neutral-900">{culturalHeritage.season}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-lg shadow-sm">
                    <MapPin size={20} className="text-info-600" />
                  </div>
                  <div>
                    <div className="text-sm text-neutral-500">Location</div>
                    <div className="font-medium text-neutral-900">{culturalHeritage.location}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-lg shadow-sm">
                    <Clock size={20} className="text-purple-600" />
                  </div>
                  <div>
                    <div className="text-sm text-neutral-500">Duration</div>
                    <div className="font-medium text-neutral-900">{culturalHeritage.duration}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-b border-neutral-200 mb-8">
              <nav className="flex space-x-8">
                {['overview', 'itinerary', 'practical'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-4 px-1 border-b-2 font-medium text-sm capitalize transition-colors ${
                      activeTab === tab
                        ? 'border-success-600 text-success-600'
                        : 'border-transparent text-neutral-500 hover:text-neutral-700'
                    }`}
                  >
                    {tab === 'overview' ? 'Overview' :
                     tab === 'itinerary' ? 'Itinerary' :
                     'Practical Info'}
                  </button>
                ))}
              </nav>
            </div>

            <div className="space-y-8">
              {activeTab === 'overview' && (
                <>
                  <section className="prose prose-lg max-w-none">
                    <h2 className="text-2xl font-semibold text-neutral-900 mb-4">Overview</h2>
                    <p className="text-neutral-700 leading-relaxed">
                      {culturalHeritage.overview}
                    </p>
                  </section>

                  <section>
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-semibold text-neutral-900">Key Highlights</h2>
                      {culturalHeritage.highlights.length > 4 && (
                        <button
                          onClick={() => setShowAllHighlights(!showAllHighlights)}
                          className="text-success-600 hover:text-success-700 text-sm font-medium transition-colors"
                        >
                          {showAllHighlights ? 'Show Less' : `Show All (${culturalHeritage.highlights.length})`}
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {displayedHighlights.map((highlight, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-neutral-50 rounded-lg">
                          <div className="w-2 h-2 bg-success-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span className="text-neutral-700">{highlight}</span>
                        </div>
                      ))}
                    </div>
                  </section>

                  {culturalHeritage.culturalSignificance && (
                    <section className="prose prose-lg max-w-none">
                      <h2 className="text-2xl font-semibold text-neutral-900 mb-4">Cultural Significance</h2>
                      <p className="text-neutral-700 leading-relaxed whitespace-pre-line">
                        {culturalHeritage.culturalSignificance}
                      </p>
                    </section>
                  )}

                  {culturalHeritage.historicalContext && (
                    <section className="prose prose-lg max-w-none">
                      <h2 className="text-2xl font-semibold text-neutral-900 mb-4">Historical Context</h2>
                      <p className="text-neutral-700 leading-relaxed whitespace-pre-line">
                        {culturalHeritage.historicalContext}
                      </p>
                    </section>
                  )}
                </>
              )}

              {activeTab === 'itinerary' && culturalHeritage.itinerary && (
                <section>
                  <h2 className="text-2xl font-semibold text-neutral-900 mb-6">Experience Itinerary</h2>
                  <div className="space-y-4">
                    {culturalHeritage.itinerary.map((day, index) => (
                      <div key={index} className="bg-white border border-neutral-200 rounded-xl p-6">
                        <button
                          onClick={() => toggleSection(`day-${index}`)}
                          className="flex items-center justify-between w-full text-left"
                        >
                          <h3 className="text-lg font-semibold text-neutral-900">{day.day}</h3>
                          {expandedSections[`day-${index}`] ? (
                            <ChevronUp size={20} className="text-neutral-400" />
                          ) : (
                            <ChevronDown size={20} className="text-neutral-400" />
                          )}
                        </button>

                        <AnimatePresence>
                          {(expandedSections[`day-${index}`] || index === 0) && (
                            <motion.ul
                              className="mt-4 space-y-2"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                            >
                              {day.activities.map((activity, activityIndex) => (
                                <li key={activityIndex} className="flex items-center gap-3 text-neutral-700">
                                  <div className="w-1.5 h-1.5 bg-success-500 rounded-full flex-shrink-0"></div>
                                  {activity}
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {activeTab === 'practical' && culturalHeritage.practicalInfo && (
                <section>
                  <h2 className="text-2xl font-semibold text-neutral-900 mb-6">Practical Information</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.entries(culturalHeritage.practicalInfo)
                      .filter(([key, value]) => value && key !== '_id')
                      .map(([key, value], index) => (
                        <div key={key} className="bg-neutral-50 rounded-xl p-6">
                          <h4 className="font-semibold text-neutral-900 mb-2 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </h4>
                          <p className="text-neutral-700">{value}</p>
                        </div>
                      ))}
                  </div>
                </section>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <AnimatePresence>
        {showSharePopup && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-50"
              onClick={() => setShowSharePopup(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm"
            >
              <div className="bg-white rounded-2xl shadow-xl mx-4">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-neutral-900">Share</h3>
                    <button
                      onClick={() => setShowSharePopup(false)}
                      className="p-1 hover:bg-neutral-100 rounded-lg transition-colors"
                    >
                      <X size={20} className="text-neutral-500" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-neutral-600 mb-2">Copy link</p>
                      <div className="flex gap-2">
                        <div className="flex-1 bg-neutral-50 rounded-lg p-3 border">
                          <p className="text-neutral-900 text-sm truncate">
                            {window.location.href}
                          </p>
                        </div>
                        <button
                          onClick={copyToClipboard}
                          className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
                            copySuccess
                              ? 'bg-success-500 text-white'
                              : 'bg-success-600 text-white hover:bg-success-700'
                          }`}
                        >
                          {copySuccess ? (
                            <>
                              <Check size={16} />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy size={16} />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CulturalHeritageDetail;
