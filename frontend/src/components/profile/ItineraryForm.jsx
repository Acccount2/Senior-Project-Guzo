// EnhancedItineraryForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Calendar, 
  Users, 
  MapPin, 
  DollarSign, 
  Filter,
  Sparkles,
  Globe,
  Hotel,
  Car,
  Zap,
  Mountain,
  Utensils,
  Camera,
  ShoppingBag,
  Heart,
  Landmark,
  TrendingUp
} from 'lucide-react';

// Modern Card Component
const Card = ({ children, className = '', hover = false, ...props }) => (
  <div 
    className={`bg-white rounded-2xl border border-neutral-100 shadow-sm transition-all duration-300 ${
      hover ? 'hover:shadow-lg hover:border-neutral-200' : ''
    } ${className}`}
    {...props}
  >
    {children}
  </div>
);

// Modern Button Component
const Button = ({ children, variant = 'primary', size = 'md', className = '', ...props }) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variants = {
    primary: 'bg-gradient-to-r from-success-600 to-success-700 text-white hover:from-success-700 hover:to-success-800 focus:ring-success-500 shadow-lg hover:shadow-xl',
    secondary: 'bg-white text-neutral-700 border-2 border-neutral-200 hover:border-success-300 hover:bg-success-50 focus:ring-success-400 shadow-sm',
    ghost: 'bg-transparent text-neutral-600 hover:bg-neutral-100 focus:ring-neutral-400'
  };
  
  const sizes = {
    sm: 'px-4 py-2.5 text-sm gap-2',
    md: 'px-6 py-3.5 text-base gap-3',
    lg: 'px-8 py-4 text-lg gap-4'
  };
  
  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// Modern Input Component
const Input = ({ className = '', icon, label, ...props }) => (
  <div className="space-y-2">
    {label && (
      <label className="block text-sm font-semibold text-neutral-700">
        {label}
      </label>
    )}
    <div className="relative">
      {icon && (
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400">
          {icon}
        </div>
      )}
      <input
        className={`w-full bg-white border-2 border-neutral-200 rounded-xl focus:ring-2 focus:ring-success-500 focus:border-success-500 transition ${
          icon ? 'pl-12 pr-4' : 'px-4'
        } py-3.5 ${className}`}
        {...props}
      />
    </div>
  </div>
);

// Modern Select Component
const Select = ({ className = '', icon, label, children, ...props }) => (
  <div className="space-y-2">
    {label && (
      <label className="block text-sm font-semibold text-neutral-700">
        {label}
      </label>
    )}
    <div className="relative">
      {icon && (
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400 z-10">
          {icon}
        </div>
      )}
      <select
        className={`w-full bg-white border-2 border-neutral-200 rounded-xl focus:ring-2 focus:ring-success-500 focus:border-success-500 transition appearance-none ${
          icon ? 'pl-12 pr-10' : 'px-4 pr-10'
        } py-3.5 ${className}`}
        {...props}
      >
        {children}
      </select>
      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 pointer-events-none">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  </div>
);

// Interest Chip Component
const InterestChip = ({ interest, icon, selected, onChange }) => {
  const icons = {
    Adventure: <Mountain className="h-4 w-4" />,
    Culture: <Landmark className="h-4 w-4" />,
    Food: <Utensils className="h-4 w-4" />,
    Nature: <Sparkles className="h-4 w-4" />,
    History: <Landmark className="h-4 w-4" />,
    Shopping: <ShoppingBag className="h-4 w-4" />,
    Relaxation: <Heart className="h-4 w-4" />,
    Photography: <Camera className="h-4 w-4" />
  };

  return (
    <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
      selected 
        ? 'border-success-500 bg-success-50 text-success-700 shadow-md' 
        : 'border-neutral-200 bg-white text-neutral-600 hover:border-success-300 hover:bg-success-50'
    }`}>
      <input
        type="checkbox"
        checked={selected}
        onChange={onChange}
        className="sr-only"
      />
      <div className={`p-2 rounded-lg ${
        selected ? 'bg-success-100 text-success-600' : 'bg-neutral-100 text-neutral-400'
      }`}>
        {icons[interest]}
      </div>
      <span className="font-medium text-sm">{interest}</span>
    </label>
  );
};

const ItineraryForm = ({ itineraryId: propItineraryId, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    destinations: [],
    travelers: '1',
    interests: [],
    budget: 1000,
    pace: 'moderate',
    accommodation: 'hotel',
    transportation: 'mixed'
  });
  
  const [allDestinations, setAllDestinations] = useState([]);
  const [destinationSearch, setDestinationSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const itineraryIdFromURL = searchParams.get('itineraryId');
  const itineraryId = propItineraryId || itineraryIdFromURL;

  useEffect(() => {
    fetchAllDestinations();
    if (itineraryId) {
      fetchItineraryData(itineraryId);
    }
  }, [itineraryId]);

  const fetchItineraryData = async (id) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/itineraries/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch itinerary data');
      const data = await response.json();
      if (data.success && data.data) {
        const itineraryData = data.data;
        const formattedStartDate = itineraryData.startDate ? new Date(itineraryData.startDate).toISOString().split('T')[0] : '';
        const formattedEndDate = itineraryData.endDate ? new Date(itineraryData.endDate).toISOString().split('T')[0] : '';

        setFormData(prev => ({
          ...prev,
          name: itineraryData.name || prev.name,
          startDate: formattedStartDate,
          endDate: formattedEndDate,
          destinations: itineraryData.destinations ? itineraryData.destinations.map(d => d._id) : [],
          travelers: itineraryData.travelers || prev.travelers,
          interests: itineraryData.interests || prev.interests,
          budget: itineraryData.budget || 0,
          pace: itineraryData.pace || prev.pace,
          accommodation: itineraryData.accommodation || prev.accommodation,
          transportation: itineraryData.transportation || prev.transportation,
        }));
        if (itineraryData.destinations) {
          setAllDestinations(itineraryData.destinations);
        }
      }
    } catch (err) {
      setError('Could not load itinerary data.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllDestinations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/destinations?limit=200`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch destinations');
      const data = await response.json();
      setAllDestinations(data.data || []);
    } catch (err) {
      setError('Could not load destinations. Please try again later.');
    }
  };

  const handleInputChange = (field, value) => {
    let newValue = value;

    if (field === "interests") {
      newValue = Array.isArray(value)
        ? value.map(v => v.toLowerCase())
        : [String(value).toLowerCase()];
    }

    setFormData(prev => ({
      ...prev,
      [field]: newValue
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const submissionData = {
      ...formData,
    };
    
    try {
      const token = localStorage.getItem('token');
      const url = itineraryId 
        ? `${import.meta.env.VITE_API_BASE_URL}/itineraries/${itineraryId}`
        : `${import.meta.env.VITE_API_BASE_URL}/itineraries`;

      const response = await fetch(url, {
        method: itineraryId ? 'PUT' : 'POST', 
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(submissionData)
      });
      
      if (!response.ok) {
        throw new Error(`Failed to ${itineraryId ? 'update' : 'create'} itinerary`);
      }
      const data = await response.json();
      if (itineraryId && onUpdate) {
        onUpdate();
      } else {
        navigate(`/itinerary-builder/${data.data._id}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateDuration = () => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }
    return 0;
  };

  const filteredDestinations = allDestinations.filter(dest =>
    dest.name.toLowerCase().includes(destinationSearch.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="p-8">
        {/* Header */}
        <div className="text-center mb-4">
          {/* <div className="w-16 h-10 bg-gradient-to-r from-success-500 to-success-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Sparkles className="h-8 w-8 text-white" />
          </div> */}
          <h2 className="text-3xl font-bold text-neutral-900 mb-2">
            {itineraryId ? 'Edit Your Journey' : 'Craft Your Perfect Journey'}
          </h2>
          <p className="text-neutral-600 text-lg">
            {itineraryId ? 'Update your travel plans and preferences' : 'Tell us about your dream trip and we\'ll make it happen'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information Section */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-neutral-900 flex items-center gap-3">
              <div className="w-2 h-2 bg-success-500 rounded-full"></div>
              Basic Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Trip Name *"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
                placeholder="e.g., Summer Europe Adventure"
                className="text-lg"
              />
              
              <Input
                label="Number of Travelers *"
                icon={<Users className="h-5 w-5" />}
                type="number"
                value={formData.travelers}
                onChange={(e) => handleInputChange('travelers', parseInt(e.target.value))}
                min="1"
                max="20"
                required
              />
            </div>
          </div>

          {/* Dates Section */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-neutral-900 flex items-center gap-3">
              <div className="w-2 h-2 bg-success-500 rounded-full"></div>
              Travel Dates
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Start Date *"
                icon={<Calendar className="h-5 w-5" />}
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={formData.startDate}
                onChange={(e) => handleInputChange('startDate', e.target.value)}
                required
              />
              
              <Input
                label="End Date *"
                icon={<Calendar className="h-5 w-5" />}
                type="date"
                min={formData.startDate || new Date().toISOString().split('T')[0]}
                value={formData.endDate}
                onChange={(e) => handleInputChange('endDate', e.target.value)}
                required
              />
            </div>

            {calculateDuration() > 0 && (
              <div className="bg-gradient-to-r from-success-50 to-info-50 p-4 rounded-xl border border-success-200">
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-6 w-6 text-success-600" />
                  <div>
                    <p className="text-success-800 font-semibold">
                      Perfect {calculateDuration()}-day journey planned!
                    </p>
                    <p className="text-success-600 text-sm">
                      We'll optimize your {calculateDuration()} days for the best experience
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Destinations Section */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-neutral-900 flex items-center gap-3">
              <div className="w-2 h-2 bg-success-500 rounded-full"></div>
              Destinations
            </h3>
            
            <div className="space-y-4">
              {/* <Input
                label="Search Destinations"
                icon={<MapPin className="h-5 w-5" />}
                value={destinationSearch}
                onChange={(e) => setDestinationSearch(e.target.value)}
                placeholder="Type to search destinations..."
              /> */}
              
              <Select
                label="Select Destinations *"
                icon={<Globe className="h-5 w-5" />}
                multiple
                value={formData.destinations}
                onChange={(e) => {
                  const selected = Array.from(e.target.selectedOptions, option => option.value);
                  handleInputChange('destinations', selected);
                }}
                className="min-h-[120px]"
                required
              >
                {filteredDestinations.map(dest => (
                  <option key={dest._id} value={dest._id} className="p-2">
                    {dest.name} {dest.city && `- ${dest.city}`}
                  </option>
                ))}
              </Select>
              
              <div className="flex items-center gap-2 text-sm text-neutral-500">
                <Filter className="h-4 w-4" />
                <span>Hold Command (Mac) or Ctrl (Windows) to select multiple destinations</span>
              </div>
              
              {formData.destinations.length > 0 && (
                <div className="bg-info-50 p-3 rounded-lg">
                  <p className="text-info-800 text-sm font-medium">
                    Selected {formData.destinations.length} destination{formData.destinations.length > 1 ? 's' : ''}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Budget Section */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-neutral-900 flex items-center gap-3">
              <div className="w-2 h-2 bg-success-500 rounded-full"></div>
              Budget & Preferences
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Budget per Person (ETB)"
                icon={<DollarSign className="h-5 w-5" />}
                type="number"
                value={formData.budget}
                onChange={(e) => handleInputChange('budget', parseInt(e.target.value))}
                min="0"
                placeholder="e.g., 5000"
              />
              
              <Select
                label="Travel Pace"
                icon={<Zap className="h-5 w-5" />}
                value={formData.pace}
                onChange={(e) => handleInputChange('pace', e.target.value)}
              >
                <option value="relaxed"> Relaxed & Leisurely</option>
                <option value="moderate"> Moderate & Balanced</option>
                <option value="adventurous"> Adventurous & Fast-paced</option>
              </Select>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* <Select
                label="Accommodation Style"
                icon={<Hotel className="h-5 w-5" />}
                value={formData.accommodation}
                onChange={(e) => handleInputChange('accommodation', e.target.value)}
              >
                <option value="budget"> Budget Friendly</option>
                <option value="hostel"> Hostel & Social</option>
                <option value="hotel"> Comfortable Hotel</option>
                <option value="luxury"> Luxury & Premium</option>
              </Select>
               */}
              {/* <Select
                label="Transportation"
                icon={<Car className="h-5 w-5" />}
                value={formData.transportation}
                onChange={(e) => handleInputChange('transportation', e.target.value)}
              >
                <option value="public">🚌 Public Transport</option>
                <option value="mixed">🚗 Mixed & Flexible</option>
                <option value="private">🚙 Private & Convenient</option>
              </Select> */}
            </div>
          </div>

          {/* Interests Section */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-neutral-900 flex items-center gap-3">
              <div className="w-2 h-2 bg-success-500 rounded-full"></div>
              Your Interests
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['Adventure', 'Culture', 'Food', 'Nature', 'History', 'Shopping', 'Relaxation', 'Photography'].map(interest => (
                <InterestChip
                  key={interest}
                  interest={interest}
                  selected={formData.interests.includes(interest.toLowerCase())}
                  onChange={(e) => {
                    const newInterests = e.target.checked
                      ? [...formData.interests, interest.toLowerCase()]
                      : formData.interests.filter(i => i !== interest.toLowerCase());
                    handleInputChange('interests', newInterests);
                  }}
                />
              ))}
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-danger-50 border-2 border-danger-200 text-danger-700 px-4 py-3 rounded-xl">
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading || formData.destinations.length === 0}
            className="w-full text-lg py-4"
            size="lg"
          >
            {loading ? (
              <>
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                {itineraryId ? 'Updating Your Journey...' : 'Creating Your Journey...'}
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                {itineraryId ? 'Update Journey' : 'Create My Journey'}
              </>
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default ItineraryForm;