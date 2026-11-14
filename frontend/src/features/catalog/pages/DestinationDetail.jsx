import React from 'react';
import { assetBase } from '../../../shared/api/api';
import { useParams, Link } from 'react-router-dom';
import { 
  MapPin, Star, Clock, DollarSign, Calendar, Users, 
  ArrowLeft, Share2, Heart, Camera, Mountain, Award, 
  Check, Copy, ExternalLink
} from 'lucide-react';
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Mousewheel } from 'swiper/modules';
import 'swiper/swiper-bundle.css';
import { destinationsApi, favoritesApi } from '../../../shared/api/api';
import { toursApi } from '../../../shared/api/api';
import { useAuth } from '../../users/context/AuthContext';
import DestinationCard from '../components/DestinationCard';
import LoadingSpinner from '../../../shared/ui/LoadingSpinner';
import TourPackageCard from './TourPackageCard';
import ErrorMessage from '../../../shared/ui/ErrorMessage';
import SharePopup from '../../../shared/ui/SharePopup';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const DestinationDetail = () => {
  const { id } = useParams();
  const { user, addToFavorites, removeFromFavorites } = useAuth();
  const [destination, setDestination] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [tours, setTours] = React.useState([]);
  const [toursLoading, setToursLoading] = React.useState(false);
  const [toursError, setToursError] = React.useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = React.useState(0);
  const [isFavorited, setIsFavorited] = React.useState(false);
  const [favoriteLoading, setFavoriteLoading] = React.useState(false);
  const [shareLoading, setShareLoading] = React.useState(false);
  const [showSharePopup, setShowSharePopup] = React.useState(false);
  const [shareData, setShareData] = React.useState(null);
  const API_BASE = import.meta.env.VITE_API_BASE_URL || assetBase;
  const navigate = useNavigate();
  const fetchDestination = React.useCallback(async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await destinationsApi.getById(id);
      setDestination(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch destination details');
    } finally {
      setLoading(false);
    }
  }, [id, user]);
  const fetchTours = React.useCallback(async () => {
  if (!id) return;
  try {
    setToursLoading(true);
    setToursError(null);
    const response = await toursApi.getAll({ destination: id });
    if (response.success) {
      setTours(response.data);
    } else {
      setTours([]);
      setToursError(response.message);
    }
  } catch (err) {
    setTours([]);
    setToursError(err.response?.data?.message || 'Failed to fetch tours');
  } finally {
    setToursLoading(false);
  }
}, [id]);

  // Handle like/favorite functionality
  const handleLike = async () => {
    if (!user) return toast.error("Please login to add favorites");
    if (!destination) return;

    try {
      setFavoriteLoading(true);
      if (isFavorited) {
        await removeFromFavorites(destination._id);
      } else {
        await addToFavorites(destination._id);
      }
      // Note: addToFavorites and removeFromFavorites in AuthContext already call refreshUser()
      // The useEffect below will update the favorite state when user changes
    } catch (err) {
      toast.error("Failed to update favorites");
    } finally {
      setFavoriteLoading(false);
    }
  };


  // Handle share functionality
  const handleShare = () => {
    if (!destination) return;

    const shareUrl = window.location.href;
    const shareText = `Discover ${destination.name} - ${destination.description.substring(0, 120)}... 🌍 #Guzo`;
    
    setShareData({
      title: `${destination.name} | Guzo`,
      text: shareText,
      url: shareUrl
    });
    setShowSharePopup(true);
  };

  React.useEffect(() => {
    fetchDestination();
  }, [fetchDestination]);

  React.useEffect(() => {
    fetchTours();
  }, [fetchTours]);

  // Update favorite status when user or destination changes
  React.useEffect(() => {
    if (user && destination) {
      setIsFavorited(favoritesApi.isFavorite(user, destination._id));
    }
  }, [user, destination]);


{/*  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-success-100 text-success-800 border-success-200';
      case 'Moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Challenging': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Expert': return 'bg-danger-100 text-danger-800 border-danger-200';
      default: return 'bg-neutral-100 text-neutral-800 border-neutral-200';
    }
  };*/}

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LoadingSpinner text="Loading destination details..." />
        </div>
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="min-h-screen bg-neutral-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorMessage message={error || 'Destination not found'} onRetry={fetchDestination} />
        </div>
      </div>
    );
  }

  const primaryImage = destination.images.find(img => img.isPrimary) || destination.images[0];

  return (
    <div className="min-h-screen bg-neutral-50 text-sm">

      {/* Hero Section */}
      <div className="relative h-[80vh] min-h-[450px] overflow-hidden">
        <img
            src={
              primaryImage?.url?.startsWith('http')
                ? primaryImage.url
                : primaryImage?.url ? `${API_BASE}${primaryImage.url}` : 'https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg'
            }
          alt={primaryImage?.alt || destination.name}
          className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/30 to-black/60" />
        
        {/* Hero Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {destination.category && destination.category.length > 0 && (
                <span className="bg-primary-500/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold border-2 border-primary-400/50 transition-all hover:scale-105">
                  {destination.category.name}
                </span>
              )}
              {destination.features.slice(0, 2).map((feature, index) => (
                <span key={index} className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium border border-white/30">
                  {feature}
                </span>
              ))}
            </div>
            <h1 className="text-3xl md:text-5xl font-black mb-4 leading-tight bg-gradient-to-r from-white to-neutral-200 bg-clip-text text-transparent">
              {destination.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center space-x-2 bg-black/30 backdrop-blur-sm rounded-full px-3 py-1">
                <MapPin className="h-4 w-4 text-primary-400" />
                <span className="font-medium">{destination.location.city}, {destination.location.region}</span>
              </div>
              <div className="flex items-center space-x-2 bg-black/30 backdrop-blur-sm rounded-full px-3 py-1">
                <Star className="h-4 w-4 text-yellow-400 fill-current" />
                <span className="font-medium">{destination.ratingAvg.toFixed(1)} ({destination.ratingCount} reviews)</span>
              </div>


          <div className="flex ml-[1220px] space-x-3">
          <button 
            onClick={handleShare}
            disabled={shareLoading}
            className="bg-white/20 backdrop-blur-sm p-2 rounded-full text-white hover:bg-white/30 transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 group"
            title="Share destination"
          >
            {shareLoading ? (
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <Share2 className="h-6 w-6 group-hover:scale-110 transition-transform" />
            )}
          </button>
          <button 
            onClick={handleLike}
            disabled={favoriteLoading}
            className={`backdrop-blur-sm p-2 rounded-full transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 group ${
              isFavorited 
                ? 'bg-danger-500/90 text-white hover:bg-danger-600/90' 
                : 'bg-white/20 text-white hover:bg-white/30'
            }`}
            title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
          >
            {favoriteLoading ? (
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <Heart className={`h-6 w-6 group-hover:scale-110 transition-transform ${
                isFavorited ? 'fill-current' : ''
              }`} />
            )}
          </button>
        </div>
            </div>
          </div>
        </div>
        
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Info */}
            <div className="bg-white rounded-xl shadow-md border border-neutral-100 p-6 hover:shadow-lg transition-shadow">
              <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center uppercase tracking-wide text-neutral-700">
                <div className="w-1 h-6 bg-primary-500 rounded-full mr-3"></div>
                At a Glance
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center group">
                  <div className="bg-primary-50 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2 group-hover:bg-primary-100 transition-colors">
                    <Calendar className="h-6 w-6 text-primary-600" />
                  </div>
                  <p className="text-xs text-neutral-600 mb-1">Best Time</p>
                  <p className="font-bold text-neutral-900">{destination.bestTimeToVisit}</p>
                </div>
               
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-xl shadow-md border border-neutral-100 p-6 hover:shadow-lg transition-shadow">
              <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center uppercase tracking-wide text-neutral-700">
                <div className="w-1 h-6 bg-primary-500 rounded-full mr-3"></div>
                About This Destination
              </h2>
              <div className="prose prose-sm max-w-none">
                <p className="text-neutral-700 leading-relaxed whitespace-pre-line">
                  {destination.description}
                </p>
              </div>
            </div>

            {/* Features */}
            {destination.features.length > 0 && (
              <div className="bg-white rounded-xl shadow-md border border-neutral-100 p-6 hover:shadow-lg transition-shadow">
                <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center uppercase tracking-wide text-neutral-700">
                  <div className="w-1 h-6 bg-primary-500 rounded-full mr-3"></div>
                  What's Included
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {destination.features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2 p-2 rounded-lg bg-primary-50 hover:bg-primary-100 transition-colors group">
                      <div className="bg-primary-200 p-1 rounded-full group-hover:bg-primary-300 transition-colors">
                        <Award className="h-3 w-3 text-primary-700" />
                      </div>
                      <span className="text-neutral-800 font-medium text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Image Gallery */}
            {destination.images.length > 1 && (
              <div className="bg-white rounded-xl shadow-md border border-neutral-100 p-6 hover:shadow-lg transition-shadow">
                <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center uppercase tracking-wide text-neutral-700">
                  <div className="w-1 h-6 bg-primary-500 rounded-full mr-3"></div>
                  Photo Gallery
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {destination.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className="group relative aspect-video rounded-xl overflow-hidden hover:scale-105 transition-all duration-300 shadow-sm hover:shadow-md"
                    >
                      <img
                        src={
                          image.url?.startsWith('http')
                            ? image.url
                            : `${API_BASE}${image.url}`
                        }
                        alt={image.alt}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-3 left-3 right-3">
                          <div className="flex items-center justify-between">
                            <Camera className="h-4 w-4 text-white" />
                            <span className="text-white text-xs font-medium">{index + 1} / {destination.images.length}</span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Location Info */}
            <div className="bg-white rounded-xl shadow-md border border-neutral-100 p-5 hover:shadow-lg transition-shadow">
              <Link to={`/destinations/locations/${destination.location._id}`} className="group">  
                <h3 className="text-base font-semibold text-success-700 mb-3 group-hover:text-primary-600 transition-colors flex items-center">
                  Location Details
                  <ExternalLink className="h-3 w-3 ml-1 transition-opacity" />
                </h3>
              </Link>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="bg-primary-100 p-1.5 rounded-full">
                    <MapPin className="h-4 w-4 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-bold text-neutral-900 text-sm">{destination.location.city}</p>
                    <p className="text-xs text-neutral-600">{destination.location.address}</p>
                    <p className="text-xs text-neutral-500 font-medium">{destination.location.region} Region</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Rating */}
            <div className="bg-white rounded-xl shadow-md border border-neutral-100 p-5 hover:shadow-lg transition-shadow">
              <h3 className="text-base font-semibold text-neutral-900 mb-3">Visitor Rating</h3>
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-5 w-5 ${
                        star <= Math.round(destination.ratingAvg)
                          ? 'text-yellow-400 fill-current'
                          : 'text-neutral-300'
                      }`}
                    />
                  ))}
                </div>
                <div className="text-2xl font-black text-neutral-900 mb-1">
                  {destination.ratingAvg.toFixed(1)}
                </div>
                <p className="text-xs text-neutral-600">
                  Based on {destination.ratingCount.toLocaleString()} reviews
                </p>
              </div>
            </div>

            {/* Contact CTA */}
            <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl border border-primary-200 p-5 hover:shadow-md transition-shadow">
              <h3 className="text-base font-semibold text-neutral-900 mb-2">Ready to Visit?</h3>
              <p className="text-xs text-neutral-700 mb-4 leading-relaxed">
                Contact us to plan your trip to {destination.name} and create unforgettable memories.
              </p>
              <button className="w-full bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white py-2 px-3 rounded-lg font-semibold transition-all duration-200 hover:scale-105 active:scale-95 shadow-md text-sm"  onClick={() => navigate('/itinerary-builder')}>
                Plan Your Trip
              </button>
            </div>
          </div>
        </div>


      </div>
       {/* Full-width Available Tours Section */}
        
        <div className="bg-success-50 py-14 mt-12">
          <div className="max-w-full mx-auto px-10 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-neutral-900 mb-3">
                Tours & Packages in {destination.name}
              </h2>
              <p className="text-neutral-600 max-w-2xl mx-auto">
                Explore curated experiences that bring you closer to the heart of this incredible destination.
              </p>
            </div>

            {toursLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div>
                <span className="ml-3 text-neutral-600">Finding best experiences...</span>
              </div>
            ) : toursError ? (
              <div className="text-center py-10 bg-danger-50 rounded-xl border border-danger-200">
                <p className="text-danger-600 font-medium mb-3">{toursError}</p>
                <button 
                  onClick={fetchTours}
                  className="bg-danger-500 text-white px-4 py-2 rounded-lg hover:bg-danger-600 transition-colors text-sm font-medium"
                >
                  Try Again
                </button>
              </div>
            ) : tours.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-sm border">
                <Camera className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-neutral-800 mb-2">No Packages Available Yet</h3>
                <p className="text-neutral-500 max-w-md mx-auto">
                  We are currently curating the best experiences for {destination.name}. Please check back soon!
                </p>
              </div>
            ) : (
              <Swiper
                modules={[FreeMode, Mousewheel]}
                spaceBetween={24}
                slidesPerView={'auto'}
                freeMode={true}
                mousewheel={{
                  forceToAxis: true,
                }}
                className="!py-4 !px-1"
              >
                {tours.map((tour) => (
                  <SwiperSlide key={tour._id} className="!w-[90vw] sm:!w-[45vw] md:!w-[35vw] lg:!w-[28vw] xl:!w-[24vw]">
                    <TourPackageCard tour={tour} />
                  </SwiperSlide>
                ))}
              </Swiper>
            )}
          </div>
        </div>
      

        {/* Similar Destinations */}
        {destination.similarDestinations && destination.similarDestinations.length > 0 && (
          <div className="bg-neutral-50 py-14 mt-12">
            <div className="max-w-full mx-auto px-10 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-black text-neutral-900 mb-3">You Might Also Like</h2>
              <p className="text-neutral-600 text-sm max-w-2xl mx-auto">
                Discover more amazing destinations that share similar experiences and adventures.
              </p>
            </div>
            <Swiper
              modules={[FreeMode, Mousewheel]}
              spaceBetween={24}
              slidesPerView={'auto'}
              freeMode={true}
              mousewheel={{
                forceToAxis: true,
              }}
              className="!py-4 !px-1"
            >
              {destination.similarDestinations.map((similarDest) => (
                <SwiperSlide key={similarDest._id} className="!w-[90vw] sm:!w-[45vw] md:!w-[35vw] lg:!w-[28vw] xl:!w-[24vw]">
                  <DestinationCard destination={similarDest} />
                </SwiperSlide>
              ))}
            </Swiper>
            </div>
          </div>
        )}

        <div className=" h-20 bg-neutral-50"></div>
      

      {/* Share Popup */}
      <SharePopup 
        isOpen={showSharePopup}
        onClose={() => setShowSharePopup(false)}
        shareData={shareData}
      />
    </div>
  );
};

export default DestinationDetail;