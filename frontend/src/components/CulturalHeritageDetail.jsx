import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useIsPresent } from 'framer-motion';
import {
  ArrowLeft, Calendar, MapPin, Clock, Star, Share2, Heart,
  Camera, Compass, Loader, ChevronDown, ChevronUp,
  Check, Copy, X, Users, Globe, Map
} from 'lucide-react';
import { useCulturalHeritage } from '../hooks/useCulturalHeritage';
import { assetBase, culturalHeritageApi } from '../api/api';

const CulturalHeritageDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedSections, setExpandedSections] = useState({});
  const [showAllHighlights, setShowAllHighlights] = useState(false);
  const [showSharePopup, setShowSharePopup] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const [culturalHeritage, setCulturalHeritage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(null);

  useEffect(() => {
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

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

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
          <Loader className="animate-spin text-green-600 mx-auto mb-4" size={48} />
          <p className="text-gray-600 font-medium">Loading cultural heritage...</p>
        </div>
      </div>
    );
  }

  if (hasError || !culturalHeritage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <X className="text-gray-400" size={40} />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Cultural Heritage Not Found</h2>
          <p className="text-gray-500 mb-6">{hasError || 'The requested item could not be found.'}</p>
          <button
            onClick={() => navigate('/cultural-heritage')}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            Browse Cultural Heritage
          </button>
        </div>
      </div>
    );
  }

  const displayedHighlights = showAllHighlights
    ? culturalHeritage.highlights
    : culturalHeritage.highlights.slice(0, 4);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Navigation Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-0 w-full bg-white/95 backdrop-blur-md z-50 border-b border-gray-100"
      >
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors group"
            >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium">Back</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsLiked(!isLiked)}
                className={`p-2 rounded-lg transition-colors ${
                  isLiked 
                    ? 'text-red-500 bg-red-50' 
                    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={handleShare}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <Share2 size={20} />
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <section className="pt-20 pb-16">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Image Gallery */}
            {culturalHeritage.images && culturalHeritage.images.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
                <div className="lg:col-span-2">
                  <div className="relative overflow-hidden rounded-2xl bg-gray-100">                   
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
                      className={`relative overflow-hidden rounded-lg bg-gray-100 transition-all ${
                        selectedImage === index 
                          ? 'ring-2 ring-green-500 ring-offset-2' 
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

            {/* Content Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="inline-flex items-center gap-2 bg-green-100 text-green-700 text-sm font-medium px-3 py-1 rounded-full">
                  <Compass size={14} />
                  {culturalHeritage.category}
                </span>
                {culturalHeritage.featured && (
                  <span className="bg-amber-100 text-amber-700 text-sm font-medium px-3 py-1 rounded-full">
                    Featured
                  </span>
                )}
              </div>

              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
                {culturalHeritage.title}
              </h1>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                {culturalHeritage.subtitle}
              </p>

              {/* Tags */}
              {culturalHeritage.tags && culturalHeritage.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {culturalHeritage.tags.map((tag, index) => (
                    <span key={index} className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Rating */}
              <div className="flex items-center gap-4 mb-8">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(culturalHeritage.rating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-semibold text-gray-900">{culturalHeritage.rating}</span>
                  <span className="text-gray-500 text-sm">({culturalHeritage.reviewCount} reviews)</span>
                </div>
              </div>

              {/* Quick Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 p-6 bg-gray-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-lg shadow-sm">
                    <Calendar size={20} className="text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Best Season</div>
                    <div className="font-medium text-gray-900">{culturalHeritage.season}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-lg shadow-sm">
                    <MapPin size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Location</div>
                    <div className="font-medium text-gray-900">{culturalHeritage.location}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-lg shadow-sm">
                    <Clock size={20} className="text-purple-600" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Duration</div>
                    <div className="font-medium text-gray-900">{culturalHeritage.duration}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="border-b border-gray-200 mb-8">
              <nav className="flex space-x-8">
                {['overview', 'itinerary', 'practical'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-4 px-1 border-b-2 font-medium text-sm capitalize transition-colors ${
                      activeTab === tab
                        ? 'border-green-600 text-green-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab === 'overview' ? 'Overview' :
                     tab === 'itinerary' ? 'Itinerary' :
                     'Practical Info'}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="space-y-8">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <>
                  <section className="prose prose-lg max-w-none">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-4">Overview</h2>
                    <p className="text-gray-700 leading-relaxed">
                      {culturalHeritage.overview}
                    </p>
                  </section>

                  {/* Highlights */}
                  <section>
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-semibold text-gray-900">Key Highlights</h2>
                      {culturalHeritage.highlights.length > 4 && (
                        <button
                          onClick={() => setShowAllHighlights(!showAllHighlights)}
                          className="text-green-600 hover:text-green-700 text-sm font-medium transition-colors"
                        >
                          {showAllHighlights ? 'Show Less' : `Show All (${culturalHeritage.highlights.length})`}
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {displayedHighlights.map((highlight, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                          <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span className="text-gray-700">{highlight}</span>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Cultural Significance */}
                  {culturalHeritage.culturalSignificance && (
                    <section className="prose prose-lg max-w-none">
                      <h2 className="text-2xl font-semibold text-gray-900 mb-4">Cultural Significance</h2>
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                        {culturalHeritage.culturalSignificance}
                      </p>
                    </section>
                  )}

                  {/* Historical Context */}
                  {culturalHeritage.historicalContext && (
                    <section className="prose prose-lg max-w-none">
                      <h2 className="text-2xl font-semibold text-gray-900 mb-4">Historical Context</h2>
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                        {culturalHeritage.historicalContext}
                      </p>
                    </section>
                  )}
                </>
              )}

              {/* Itinerary Tab */}
              {activeTab === 'itinerary' && culturalHeritage.itinerary && (
                <section>
                  <h2 className="text-2xl font-semibold text-gray-900 mb-6">Experience Itinerary</h2>
                  <div className="space-y-4">
                    {culturalHeritage.itinerary.map((day, index) => (
                      <div key={index} className="bg-white border border-gray-200 rounded-xl p-6">
                        <button
                          onClick={() => toggleSection(`day-${index}`)}
                          className="flex items-center justify-between w-full text-left"
                        >
                          <h3 className="text-lg font-semibold text-gray-900">{day.day}</h3>
                          {expandedSections[`day-${index}`] ? (
                            <ChevronUp size={20} className="text-gray-400" />
                          ) : (
                            <ChevronDown size={20} className="text-gray-400" />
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
                                <li key={activityIndex} className="flex items-center gap-3 text-gray-700">
                                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full flex-shrink-0"></div>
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

              {/* Practical Info Tab */}
              {activeTab === 'practical' && culturalHeritage.practicalInfo && (
                <section>
                  <h2 className="text-2xl font-semibold text-gray-900 mb-6">Practical Information</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.entries(culturalHeritage.practicalInfo)
                      .filter(([key, value]) => value && key !== '_id')
                      .map(([key, value], index) => (
                        <div key={key} className="bg-gray-50 rounded-xl p-6">
                          <h4 className="font-semibold text-gray-900 mb-2 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </h4>
                          <p className="text-gray-700">{value}</p>
                        </div>
                      ))}
                  </div>
                </section>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Share Popup */}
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
                    <h3 className="text-lg font-semibold text-gray-900">Share</h3>
                    <button
                      onClick={() => setShowSharePopup(false)}
                      className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <X size={20} className="text-gray-500" />
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Copy link</p>
                      <div className="flex gap-2">
                        <div className="flex-1 bg-gray-50 rounded-lg p-3 border">
                          <p className="text-gray-900 text-sm truncate">
                            {window.location.href}
                          </p>
                        </div>
                        <button
                          onClick={copyToClipboard}
                          className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
                            copySuccess
                              ? 'bg-green-500 text-white'
                              : 'bg-green-600 text-white hover:bg-green-700'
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