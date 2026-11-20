// Tour detail screen. It loads a single tour together with its packages,
// upcoming departures and reviews, lets the signed in user save or share the
// tour, and routes the user into the booking flow once a departure is chosen.
import React, { useEffect, useState } from "react";
import { assetBase } from "../../shared/api/api";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  Heart,
  Share2,
  Calendar,
  Users,
  ChevronDown,
  Check,
  Star,
  MapPin,
  Clock,
  Shield,
  Award,
  Sparkles,
  ArrowLeft,
  ChevronRight,
  Image as ImageIcon
} from "lucide-react";
import { toursApi, favoritesApi, reviewsApi } from "../../shared/api/api";
import { useAuth } from "../../shared/context/AuthContext";
import SharePopup from '../../shared/ui/SharePopup';
import toast from "react-hot-toast";
import ReviewList from "./components/ReviewList";
import ReviewForm from "./components/ReviewForm";

const TourDetail = () => {
  const { id: tourId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const packageId = searchParams.get('packageId');

  const { user, addTourToFavorites, removeTourFromFavorites } = useAuth();
  const [tour, setTour] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedDeparture, setSelectedDeparture] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [showSharePopup, setShowSharePopup] = useState(false);
  const [shareData, setShareData] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [providerName, setProviderName] = useState("");
  const API_BASE = import.meta.env.VITE_API_BASE_URL || assetBase;

  // Loads the tour by id and selects a package plus its first upcoming departure
  const fetchTour = async () => {
    try {
      setLoading(true);
      const response = await toursApi.getById(tourId);

      if (response && response.success && response.data) {
        const fetchedTour = response.data;
        setTour(fetchedTour);

        // Checks whether a departure date is today or later
        const isValidDeparture = (dateString) => {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const departureDate = new Date(dateString);
          departureDate.setHours(0, 0, 0, 0);
          return departureDate >= today;
        };

        if (packageId && fetchedTour.packages && fetchedTour.packages.length > 0) {
          const pkg = fetchedTour.packages.find(p => p._id === packageId);
          if (pkg) {
            setSelectedPackage(pkg);

            if (pkg.departures && pkg.departures.length > 0) {
              const validDepartures = pkg.departures.filter(d => isValidDeparture(d.date));
              if (validDepartures.length > 0) {
                setSelectedDeparture(validDepartures[0]);
              } else {
                setSelectedDeparture(null);
              }
            }
          }
        } else if (fetchedTour.packages && fetchedTour.packages.length > 0) {
          const firstPkg = fetchedTour.packages[0];
          setSelectedPackage(firstPkg);

          if (firstPkg.departures && firstPkg.departures.length > 0) {
            const validDepartures = firstPkg.departures.filter(d => isValidDeparture(d.date));
            if (validDepartures.length > 0) {
              setSelectedDeparture(validDepartures[0]);
            } else {
              setSelectedDeparture(null);
            }
          }
        }
      } else if (response && !response.success) {
        setError(response.message || 'Failed to load tour details');
      } else {
        setError('Failed to load tour details');
      }
    } catch (err) {
      setError('Failed to load tour details');
      console.error('Error fetching tour:', err);
    } finally {
      setLoading(false);
    }
  };

  // Reloads the tour whenever the id, the package or the user changes
  useEffect(() => {
    fetchTour();
  }, [tourId, packageId, user]);

  // Derives the provider name from whichever field the API has populated
  useEffect(() => {
    const tProv = tour?.provider || tour?.tourProvider;
    const pProv = selectedPackage?.provider;

    const fromTourObj =
      (typeof tProv === 'object' && (
        tProv.name || tProv.companyName || tProv.displayName || tProv.title || tProv.fullName
      )) || "";
    const fromPkgObj =
      (typeof pProv === 'object' && (
        pProv.name || pProv.companyName || pProv.displayName || pProv.title || pProv.fullName
      )) || "";
    const fromTourStr = typeof tour?.provider === 'string' ? tour.provider : "";
    const fromPkgStr = typeof selectedPackage?.provider === 'string' ? selectedPackage.provider : "";

    const name =
      fromTourObj ||
      fromPkgObj ||
      tour?.providerName ||
      selectedPackage?.providerName ||
      fromTourStr ||
      fromPkgStr ||
      "";
    setProviderName(name);
  }, [tour, selectedPackage]);

  // Loads the reviews that belong to this tour
  const fetchReviews = async () => {
    if (!tourId) return;
    try {
      setReviewsLoading(true);
      const response = await reviewsApi.getForTour(tourId);
      if (response.success) {
        setReviews(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
      toast.error("Could not load reviews.");
    } finally {
      setReviewsLoading(false);
    }
  };

  // Loads reviews first and then reloads the tour so its rating stays fresh
  useEffect(() => {
    const loadReviews = async () => {
      await fetchReviews();
      await fetchTour();
    };
    loadReviews();
  }, [tourId, user]);

  // Closes the date picker whenever the user clicks outside of its container
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.date-picker-container')) {
        setShowDatePicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keeps the favorite flag in sync with the signed in user
  useEffect(() => {
    if (user && tour) {
      setIsFavorited(favoritesApi.isTourFavorite(user, tour._id));
    }
  }, [user, tour]);

  // Toggles the tour favorite state for the signed in user
  const handleLike = async () => {
    if (!user) return toast.error("Please login to add favorites");
    if (!tour) return;

    try {
      setFavoriteLoading(true);
      if (isFavorited) {
        await removeTourFromFavorites(tour._id);
        setIsFavorited(false);
        toast.success("Removed from favorites");
      } else {
        await addTourToFavorites(tour._id);
        setIsFavorited(true);
        toast.success("Added to favorites");
      }
    } catch (err) {
      console.error('Favorite error:', err);
      toast.error("Failed to update favorites");
    } finally {
      setFavoriteLoading(false);
    }
  };

  // Opens the share popup with the current tour link and blurb
  const handleShare = () => {
    if (!tour || !selectedPackage) return;

    const shareUrl = window.location.href;
    const shareText = `Check out this amazing tour package: ${tour.title} - ${selectedPackage.name} - ${selectedPackage.description?.substring(0, 120) || tour.description?.substring(0, 120)}... 🎯 #Guzo`;

    setShareData({
      title: `${tour.title} - ${selectedPackage.name} | Tour Package`,
      text: shareText,
      url: shareUrl
    });
    setShowSharePopup(true);
  };

  // Validates login and departure then moves the user to the booking page
  const handleBookNow = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!selectedDeparture) {
      toast.error("Please select a departure date.");
      return;
    }

    navigate(`/booking/${selectedDeparture._id}`);
  };

  // Returns the user to the tours list
  const handleBackToTours = () => {
    navigate('/destinations/tours');
  };

  // Formats a date string for the departure picker
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Checks whether the departure is at least three days away
  const isValidDeparture = (dateString) => {
    const today = new Date();
    const departureDate = new Date(dateString);

    const diffTime = departureDate.getTime() - today.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);

    return diffDays >= 3;
  };

  // Maps the remaining slots to a label and its colour classes
  const getAvailabilityStatus = (slots) => {
    if (slots === 0) return { text: 'Sold Out', class: 'text-danger-600 bg-danger-50 border-danger-200' };
    if (slots <= 5) return { text: 'Few Spots', class: 'text-orange-600 bg-orange-50 border-orange-200' };
    return { text: 'Available', class: 'text-success-600 bg-success-50 border-success-200' };
  };

  // Builds the image list and falls back to the single image url when needed
  const getImages = () => {
    if (!tour) return [];
    const images = tour.images || [];
    if (images.length === 0 && tour.imageUrl) {
      return [{ url: tour.imageUrl, alt: tour.title }];
    }
    return images;
  };

  const images = getImages();

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-neutral-200 rounded w-48 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-96 bg-neutral-200 rounded-2xl"></div>
                <div className="h-32 bg-neutral-200 rounded-xl"></div>
              </div>
              <div className="h-96 bg-neutral-200 rounded-2xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-neutral-50 pt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
            <div className="w-16 h-16 bg-danger-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-danger-500" />
            </div>
            <h2 className="text-2xl font-bold text-neutral-900 mb-4">Tour Not Found</h2>
            <p className="text-neutral-600 mb-6">{error}</p>
            <button
              onClick={handleBackToTours}
              className="bg-gradient-to-r from-success-600 to-primary-600 hover:from-success-700 hover:to-primary-700 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Browse All Tours
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!tour || !selectedPackage) {
    return (
      <div className="min-h-screen bg-neutral-50 pt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
            <p className="text-neutral-600 mb-6">Tour or selected package not found.</p>
            <button
              onClick={handleBackToTours}
              className="bg-gradient-to-r from-success-600 to-primary-600 hover:from-success-700 hover:to-primary-700 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Back to Tours
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 pt-20">
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <button
              onClick={handleBackToTours}
              className="inline-flex items-center text-success-600 hover:text-success-800 font-medium transition-colors mb-4 group"
            >
              <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
              Back to Tours
            </button>

            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className="px-3 py-1 bg-success-100 text-success-800 text-sm font-medium rounded-full">
                    {tour.category?.name || 'Adventure'}
                  </span>
                  <div className="flex items-center gap-1 text-warning-600">
                    <Star className="w-5 h-5 fill-current" />
                    <span className="font-semibold">{tour.rating ? tour.rating.toFixed(1) : "New"}</span>
                    <span className="text-neutral-500">({tour.reviewCount || 0} reviews)</span>
                  </div>
                </div>

                <h2 className="text-3xl font-bold text-neutral-900 mb-1 leading-tight">
                  {tour.title}
                </h2>
                {providerName && (
                  <div className="text-sm text-neutral-600 mb-2 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-success-600" />
                    <span>
                      Provided by {providerName}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-4 text-neutral-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    <span>{tour.destination?.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    <span>{selectedPackage.duration}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleShare}
                      disabled={shareLoading}
                      className="flex items-center gap-2 px-4 py-3 bg-white border border-neutral-300 hover:border-neutral-400 text-neutral-700 rounded-xl font-medium transition-all duration-200 hover:shadow-md active:scale-95 disabled:opacity-50"
                    >
                      {shareLoading ? (
                        <div className="animate-spin h-5 w-5 border-2 border-neutral-400 border-t-transparent rounded-full" />
                      ) : (
                        <Share2 className="w-5 h-5" />
                      )}
                      Share
                    </button>
                    <button
                      onClick={handleLike}
                      disabled={favoriteLoading}
                      className={`flex items-center gap-2 px-4 py-3 border rounded-xl font-medium transition-all duration-200 hover:shadow-md active:scale-95 disabled:opacity-50 ${isFavorited
                        ? 'bg-danger-500 border-danger-500 text-white hover:bg-danger-600'
                        : 'bg-white border-neutral-300 text-neutral-700 hover:border-danger-300 hover:text-danger-500'
                        }`}
                    >
                      {favoriteLoading ? (
                        <div className="animate-spin h-5 w-5 border-2 border-current border-t-transparent rounded-full" />
                      ) : (
                        <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
                      )}
                      {isFavorited ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
              {images.length > 0 ? (
                <div className="relative">
                  <div className="aspect-w-16 aspect-h-9 bg-neutral-100">
                    <img
                      src={images[currentImageIndex]?.url?.startsWith("http") ? images[currentImageIndex].url : `${API_BASE}${images[currentImageIndex].url}`}
                      alt={images[currentImageIndex]?.alt || tour.title}
                      className="w-full h-96 object-cover"
                    />
                  </div>

                  {images.length > 1 && (
                    <>
                      <button
                        onClick={() => setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110"
                      >
                        <ChevronRight className="w-6 h-6 text-neutral-700 rotate-180" />
                      </button>
                      <button
                        onClick={() => setCurrentImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110"
                      >
                        <ChevronRight className="w-6 h-6 text-neutral-700" />
                      </button>

                      <div className="p-4 bg-white border-t border-neutral-200">
                        <div className="flex gap-2 overflow-x-auto">
                          {images.map((image, index) => (
                            <button
                              key={index}
                              onClick={() => setCurrentImageIndex(index)}
                              className={`flex-shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${index === currentImageIndex ? 'border-success-500' : 'border-transparent hover:border-neutral-300'
                                }`}
                            >
                              <img
                                src={image.url?.startsWith("http") ? image.url : `${API_BASE}${image.url}`}
                                alt={image.alt || `${tour.title} ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="w-full h-96 bg-gradient-to-br from-neutral-100 to-neutral-200 rounded-2xl flex items-center justify-center">
                  <div className="text-center text-neutral-400">
                    <ImageIcon className="w-16 h-16 mx-auto mb-4" />
                    <p>No images available</p>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-8">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-success-500 to-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-neutral-900 mb-2">{selectedPackage.name}</h2>
                  <p className="text-md text-neutral-600 leading-relaxed">{selectedPackage.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="text-center p-4 bg-neutral-50 rounded-xl">
                  <Clock className="w-8 h-8 text-success-600 mx-auto mb-2" />
                  <div className="font-semibold text-neutral-900">{selectedPackage.duration}</div>
                  <div className="text-sm text-neutral-500">Duration</div>
                </div>
                {selectedPackage.difficulty && (
                  <div className="text-center p-4 bg-neutral-50 rounded-xl">
                    <Award className="w-8 h-8 text-success-600 mx-auto mb-2" />
                    <div className="font-semibold text-neutral-900">{selectedPackage.difficulty}</div>
                    <div className="text-sm text-neutral-500">Difficulty</div>
                  </div>
                )}
                {selectedPackage.maxGroupSize && (
                  <div className="text-center p-4 bg-neutral-50 rounded-xl">
                    <Users className="w-8 h-8 text-success-600 mx-auto mb-2" />
                    <div className="font-semibold text-neutral-900">{selectedPackage.maxGroupSize}</div>
                    <div className="text-sm text-neutral-500">Group Size</div>
                  </div>
                )}
                <div className="text-center p-4 bg-neutral-50 rounded-xl">
                  <MapPin className="w-8 h-8 text-success-600 mx-auto mb-2" />
                  <div className="font-semibold text-neutral-900">{tour.destination?.name}</div>
                  <div className="text-sm text-neutral-500">Location</div>
                </div>
              </div>

              {selectedPackage.highlights && selectedPackage.highlights.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-neutral-900 mb-4">Experience Highlights</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selectedPackage.highlights.map((highlight, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-success-50 rounded-lg">
                        <div className="w-6 h-6 bg-success-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-neutral-700">{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {selectedPackage.itinerary && selectedPackage.itinerary.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-8">
                <h3 className="text-2xl font-bold text-neutral-900 mb-6">Detailed Itinerary</h3>
                <div className="space-y-6">
                  {selectedPackage.itinerary.map((day, index) => (
                    <div key={index} className="flex gap-6 p-6 bg-neutral-50 rounded-xl hover:bg-neutral-100 transition-colors">
                      <div className="flex flex-col items-center flex-shrink-0">
                        <div className="w-12 h-12 bg-success-500 text-white rounded-full flex items-center justify-center font-bold text-lg">
                          {day.day}
                        </div>
                        <div className="flex-1 w-0.5 bg-success-200 mt-2"></div>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xl font-semibold text-neutral-900 mb-2">{day.title}</h4>
                        <p className="text-neutral-600 mb-4 leading-relaxed">{day.description}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          {day.activities && day.activities.length > 0 && (
                            <div>
                              <span className="font-semibold text-neutral-700">Activities:</span>
                              <p className="text-neutral-600 mt-1">{day.activities.join(", ")}</p>
                            </div>
                          )}
                          {day.accommodation && (
                            <div>
                              <span className="font-semibold text-neutral-700">Accommodation:</span>
                              <p className="text-neutral-600 mt-1">{day.accommodation}</p>
                            </div>
                          )}
                          {day.meals && day.meals.length > 0 && (
                            <div className="md:col-span-2">
                              <span className="font-semibold text-neutral-700">Meals:</span>
                              <p className="text-neutral-600 mt-1">{day.meals.join(", ")}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {selectedPackage.inclusions && selectedPackage.inclusions.length > 0 && (
                <div className="bg-success-50 rounded-2xl shadow-sm border border-neutral-200 p-6">
                  <h4 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-success-500 rounded-lg flex items-center justify-center">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                    What's Included
                  </h4>
                  <ul className="space-y-3">
                    {selectedPackage.inclusions.map((inclusion, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-neutral-700">
                        <div className="w-5 h-5 bg-success-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Check className="w-3 h-3 text-success-600" />
                        </div>
                        {inclusion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedPackage.exclusions && selectedPackage.exclusions.length > 0 && (
                <div className="bg-danger-50 rounded-2xl shadow-sm border border-neutral-200 p-6">
                  <h4 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-danger-500 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold">×</span>
                    </div>
                    Not Included
                  </h4>
                  <ul className="space-y-3">
                    {selectedPackage.exclusions.map((exclusion, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-neutral-700">
                        <div className="w-5 h-5 bg-danger-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-danger-600 font-bold text-sm">×</span>
                        </div>
                        {exclusion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {(() => {
              const pd = selectedPackage?.packageDetails;
              if (!pd) return null;
              const hasAny = (
                pd.meetingPoint || pd.startTime || pd.endTime || pd.ageRestriction ||
                pd.fitnessLevel || pd.weatherConsiderations ||
                (Array.isArray(pd.specialRequirements) && pd.specialRequirements.length > 0) ||
                pd.cancellationPolicy || pd.bookingDeadline
              );
              if (!hasAny) return null;
              const infoItems = [
                pd.meetingPoint ? { label: 'Meeting Point', value: pd.meetingPoint } : null,
                (pd.startTime || pd.endTime) ? { label: 'Start / End Time', value: [pd.startTime, pd.endTime].filter(Boolean).join(' — ') } : null,
                pd.ageRestriction ? { label: 'Age Restriction', value: pd.ageRestriction } : null,
                pd.fitnessLevel ? { label: 'Fitness Level', value: pd.fitnessLevel } : null,
              ].filter(Boolean);
              return (
                <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-neutral-900">Additional Information</h3>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-600 border border-neutral-200">Package</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {infoItems.map((it, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/70">
                        <div className="text-xs uppercase tracking-wide text-neutral-500">{it.label}</div>
                        <div className="mt-1 text-neutral-900 font-medium">{it.value}</div>
                      </div>
                    ))}
                    {pd.weatherConsiderations && (
                      <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/70 md:col-span-2">
                        <div className="text-xs uppercase tracking-wide text-neutral-500">Weather Considerations</div>
                        <div className="mt-1 text-neutral-900 font-medium">{pd.weatherConsiderations}</div>
                      </div>
                    )}
                    {Array.isArray(pd.specialRequirements) && pd.specialRequirements.length > 0 && (
                      <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/70 md:col-span-2">
                        <div className="text-xs uppercase tracking-wide text-neutral-500">Special Requirements</div>
                        <div className="mt-1 text-neutral-900 font-medium flex flex-wrap gap-2">
                          {pd.specialRequirements.map((req, i) => (
                            <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 border border-primary-200 text-xs">{req}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {pd.cancellationPolicy && (
                      <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/70 md:col-span-2">
                        <div className="text-xs uppercase tracking-wide text-neutral-500">Cancellation Policy</div>
                        <div className="mt-1 text-neutral-900 font-medium">{pd.cancellationPolicy}</div>
                      </div>
                    )}
                    {pd.bookingDeadline && (
                      <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/70">
                        <div className="text-xs uppercase tracking-wide text-neutral-500">Booking Deadline</div>
                        <div className="mt-1 text-neutral-900 font-medium">{pd.bookingDeadline}</div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-medium text-neutral-900">Traveler Experiences</h3>
                  <p className="text-neutral-600 mt-2">See what others are saying about this tour</p>
                </div>
                <div className="flex items-center gap-2 bg-warning-50 px-4 py-2 rounded-full">
                  <Star className="w-5 h-5 text-warning-600 fill-current" />
                  <span className="font-semibold text-warning-700">{tour.rating ? tour.rating.toFixed(1) : "New"}</span>
                  <span className="text-warning-600">({tour.reviewCount || 0} reviews)</span>
                </div>
              </div>

              {reviewsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin h-8 w-8 border-2 border-success-600 border-t-transparent rounded-full mx-auto"></div>
                </div>
              ) : (
                <ReviewList reviews={reviews} />
              )}
              {user && <ReviewForm tourId={tourId} onReviewSubmit={async () => {
                await fetchReviews();
                await fetchTour();
              }}
              />}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white rounded-2xl shadow-lg border border-neutral-200 overflow-hidden">
                <div className="bg-success-100 p-6 text-grey-700">
                  <div className="text-2xl font-bold mb-1">ETB {selectedPackage.price}</div>
                  <p className="text-grey-600">per person</p>
                </div>

                <div className="p-6">
                  <div className="mb-6 date-picker-container">
                    <label className="block text-sm font-semibold text-neutral-900 mb-3">
                      Select Departure Date
                    </label>

                    {selectedPackage.departures && selectedPackage.departures.length > 0 ? (
                      (() => {
                        const validDepartures = selectedPackage.departures.filter((departure) => {
                          const today = new Date();
                          today.setHours(0, 0, 0, 0);
                          const departureDate = new Date(departure.date);
                          departureDate.setHours(0, 0, 0, 0);
                          return departureDate >= today;
                        });

                        return validDepartures.length > 0 ? (
                          <div className="relative">
                            <button
                              onClick={() => setShowDatePicker(!showDatePicker)}
                              className="w-full p-4 border-2 border-neutral-200 rounded-xl bg-white hover:border-success-500 focus:border-success-500 transition-all duration-200 flex items-center justify-between group"
                            >
                              <div className="flex items-center space-x-3">
                                <Calendar className="h-5 w-5 text-neutral-500 group-hover:text-success-600 transition-colors" />
                                <div className="text-left">
                                  {selectedDeparture ? (
                                    <>
                                      <div className="font-semibold text-neutral-800">
                                        {formatDate(selectedDeparture.date)}
                                      </div>
                                      <div className={`text-xs px-2 py-1 rounded-full border ${getAvailabilityStatus(selectedDeparture.slots_available).class}`}>
                                        {getAvailabilityStatus(selectedDeparture.slots_available).text}
                                      </div>
                                    </>
                                  ) : (
                                    <span className="text-neutral-500">Choose departure date</span>
                                  )}
                                </div>
                              </div>
                              <ChevronDown
                                className={`h-5 w-5 text-neutral-400 transition-transform duration-200 ${showDatePicker ? 'rotate-180' : ''
                                  }`}
                              />
                            </button>

                            {showDatePicker && (
                              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-neutral-200 rounded-xl shadow-2xl z-50 max-h-80 overflow-y-auto">
                                <div className="p-2">
                                  {validDepartures.map((departure) => {
                                    const availability = getAvailabilityStatus(departure.slots_available);
                                    const isSelected = selectedDeparture?._id === departure._id;
                                    const isDisabled = departure.slots_available <= 0;

                                    return (
                                      <button
                                        key={departure._id}
                                        onClick={() => {
                                          if (!isDisabled) {
                                            setSelectedDeparture(departure);
                                            setShowDatePicker(false);
                                          }
                                        }}
                                        disabled={isDisabled}
                                        className={`w-full p-4 rounded-lg text-left transition-all duration-200 mb-2 last:mb-0 ${isSelected
                                          ? 'bg-success-50 border-2 border-success-500'
                                          : isDisabled
                                            ? 'bg-neutral-100 border border-neutral-200 cursor-not-allowed opacity-60'
                                            : 'bg-white border border-neutral-200 hover:border-success-500 hover:bg-success-50'
                                          }`}
                                      >
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center space-x-3">
                                            <Calendar className={`h-5 w-5 ${isSelected ? 'text-success-600' :
                                              isDisabled ? 'text-neutral-400' : 'text-neutral-500'
                                              }`} />
                                            <div>
                                              <div className={`font-semibold ${isSelected ? 'text-success-800' :
                                                isDisabled ? 'text-neutral-500' : 'text-neutral-800'
                                                }`}>
                                                {formatDate(departure.date)}
                                              </div>
                                              <div className="flex items-center space-x-2 mt-1">
                                                <div className={`text-xs px-2 py-1 rounded-full border ${availability.class}`}>
                                                  {availability.text}
                                                </div>
                                                <div className="flex items-center text-xs text-neutral-500">
                                                  <Users className="h-3 w-3 mr-1" />
                                                  {departure.slots_available} slots
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                          {isSelected && (
                                            <Check className="h-5 w-5 text-success-600" />
                                          )}
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-center p-4 bg-danger-50 border border-danger-200 rounded-xl">
                            <Calendar className="h-8 w-8 text-danger-400 mx-auto mb-2" />
                            <p className="text-danger-600 font-medium">No available departures</p>
                            <p className="text-danger-500 text-sm mt-1">Please check back later</p>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="text-center p-4 bg-danger-50 border border-danger-200 rounded-xl">
                        <Calendar className="h-8 w-8 text-danger-400 mx-auto mb-2" />
                        <p className="text-danger-600 font-medium">No available departures</p>
                        <p className="text-danger-500 text-sm mt-1">Please check back later</p>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleBookNow}
                    disabled={!selectedDeparture || selectedDeparture.slots_available <= 0}
                    className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all duration-200 mb-4 ${!selectedDeparture || selectedDeparture.slots_available <= 0
                      ? 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-success-500 to-primary-600 hover:from-success-600 hover:to-primary-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                      }`}
                  >
                    {!user ? "Login to Book" :
                      !selectedDeparture ? "Select a Date" :
                        selectedDeparture.slots_available <= 0 ? "Fully Booked" : "Book Now"}
                  </button>

                  {!user && (
                    <p className="text-sm text-neutral-500 text-center">
                      Please log in to book this tour
                    </p>
                  )}

                  <div className="border-t pt-4 mt-4">
                    <div className="flex items-center justify-center gap-4 text-xs text-neutral-500">
                      <div className="flex items-center gap-1">
                        <Shield className="w-4 h-4" />
                        <span>Secure Booking</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Award className="w-4 h-4" />
                        <span>Best Price</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6">
                <h4 className="font-normal text-neutral-900 mb-4">Tour Details</h4>
                <div className="space-y-3">
                  {tour.destination && (
                    <div className="flex justify-between items-center">
                      <span className="font-light text-neutral-600">Destination</span>
                      <span className="font-light text-neutral-800">{tour.destination.name}</span>
                    </div>
                  )}
                  {tour.category && (
                    <div className="flex justify-between items-center">
                      <span className="font-light text-neutral-600">Category</span>
                      <span className="font-light text-neutral-800">{typeof tour.category === 'object' ? tour.category.name : tour.category}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="font-light text-neutral-600">Duration</span>
                    <span className="font-light text-neutral-800">{selectedPackage.duration}</span>
                  </div>
                  {selectedPackage.maxGroupSize && (
                    <div className="flex justify-between items-center">
                      <span className="font-light text-neutral-600">Group Size</span>
                      <span className="font-light text-neutral-800">{selectedPackage.maxGroupSize} people</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-gradient-to-br from-info-50 to-cyan-50 rounded-2xl border border-info-200 p-6">
                <h4 className="font-semibold text-info-900 mb-2">Need Help?</h4>
                <p className="text-info-700 text-sm mb-4">
                  Our travel experts are here to assist you
                </p>
                <button className="w-full bg-white text-info-600 border border-info-300 hover:bg-info-50 py-3 rounded-xl font-medium transition-colors">
                  Contact Support
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <SharePopup
        isOpen={showSharePopup}
        onClose={() => setShowSharePopup(false)}
        shareData={shareData}
      />
    </div>
  );
};

export default TourDetail;
