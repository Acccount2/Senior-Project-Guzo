import { itineraryApi } from '../../shared/api/api.js';
import { success } from '../../shared/theme/colors.js';
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import jsPDF from 'jspdf';
import { useParams, useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import { Navigation as SwiperNavigation } from 'swiper/modules';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, useDroppable } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  MapPin, Star, Clock, DollarSign, Trash2, Edit2, Save, Map,
  ArrowLeft, Plus, Navigation, Utensils, Hotel, Car, Package, Search, XCircle,
  Calendar, Users, TrendingUp, Share2, Download, FileText, GripVertical,
  Sun, Sunset, Moon, Filter, X, Route, Eye, EyeOff, ChevronDown,
  Landmark, Mountain, Trees, Coffee, Map as MapIcon, MoreVertical,
  Sparkles, Zap, LayoutGrid, List, Settings
} from 'lucide-react';
import ItineraryForm from './components/ItineraryForm';

// Modern Card Component
const Card = ({ children, className = '', hover = false, ...props }) => (
  <div 
    className={`bg-white rounded-xl border border-neutral-100 shadow-sm transition-all duration-200  ${
      hover ? 'hover:shadow-md hover:border-neutral-200' : ''
    } ${className}`}
    {...props}
  >
    {children}
  </div>
);

// Modern Button Component
const Button = ({ children, variant = 'primary', size = 'md', className = '', ...props }) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variants = {
    primary: 'bg-success-900 text-white hover:bg-neutral-800 focus:ring-neutral-500 shadow-sm',
    secondary: 'bg-white text-neutral-700 border border-neutral-300 hover:bg-neutral-50 focus:ring-neutral-400 shadow-sm',
    ghost: 'bg-transparent text-neutral-600 hover:bg-neutral-100 focus:ring-neutral-400',
    danger: 'bg-danger-600 text-white hover:bg-danger-700 focus:ring-danger-500'
  };
  
  const sizes = {
    sm: 'px-3 py-2 text-sm gap-2',
    md: 'px-4 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-3'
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
const Input = ({ className = '', icon, ...props }) => (
  <div className="relative">
    {icon && (
      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400">
        {icon}
      </div>
    )}
    <input
      className={`w-full bg-white border border-neutral-200 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition ${
        icon ? 'pl-10 pr-4' : 'px-4'
      } py-2.5 ${className}`}
      {...props}
    />
  </div>
);

// Updated DestinationSearch with modern design
const DestinationSearch = ({ onAddDestination, existingDestinations = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(false);

  const categories = [
    { id: 'all', name: 'All', icon: <Package className="h-4 w-4" /> },
    { id: 'culture', name: 'Culture', icon: <Landmark className="h-4 w-4" /> },
    { id: 'adventure', name: 'Adventure', icon: <Mountain className="h-4 w-4" /> },
    { id: 'nature', name: 'Nature', icon: <Trees className="h-4 w-4" /> },
    { id: 'food', name: 'Food', icon: <Coffee className="h-4 w-4" /> }
  ];

  useEffect(() => {
    searchDestinations();
  }, [searchTerm, filterType]);

  const searchDestinations = async () => {
    if (searchTerm.length < 2) {
      setDestinations([]);
      return;
    }

    setLoading(true);
    try {
      const params = { search: searchTerm, ...(filterType !== 'all' && { category: filterType }) };
      const response = await itineraryApi.searchDestinations(params);
      setDestinations(response.data || []);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-neutral-900">Add Destinations</h3>
        <Button variant="ghost" size="sm">
          <Filter className="h-4 w-4" />
          Filter
        </Button>
      </div>
      
      {/* Search Bar */}
      <div className="mb-6">
        <Input
          icon={<Search className="h-4 w-4" />}
          type="text"
          placeholder="Search destinations or tours..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map(category => (
          <button
            key={category.id}
            onClick={() => setFilterType(category.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              filterType === category.id
                ? 'bg-neutral-900 text-white shadow-sm'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            {category.icon}
            {category.name}
          </button>
        ))}
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {destinations.map(destination => (
          <DestinationCard
            key={destination._id}
            destination={destination}
            onAdd={() => onAddDestination(destination)}
            isAdded={existingDestinations.some(d => d._id === destination._id)}
          />
        ))}
        {loading && (
          <div className="col-span-full flex justify-center py-8">
            <div className="animate-spin h-6 w-6 border-2 border-neutral-900 border-t-transparent rounded-full"></div>
          </div>
        )}
        {!loading && searchTerm.length >= 2 && destinations.length === 0 && (
          <div className="col-span-full text-center py-8 text-neutral-500">
            <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No destinations found</p>
          </div>
        )}
      </div>
    </Card>
  );
};

// Updated DestinationCard with modern design
const DestinationCard = ({ destination, onAdd, isAdded }) => {
  const getDurationText = (duration) => {
    if (!duration) return 'Flexible';
    if (duration < 1) return '<1h';
    if (duration === 1) return '1h';
    if (duration < 24) return `${duration}h`;
    return `${Math.ceil(duration / 24)}d`;
  };

  return (
    <Card hover className="overflow-hidden group">
      <div className="h-40 bg-neutral-100 relative overflow-hidden">
        {destination.images?.[0]?.url ? (
          <img
            src={destination.images[0].url}
            alt={destination.name}
            className="w-full h-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-neutral-200 to-neutral-300 flex items-center justify-center">
            <MapPin className="h-8 w-8 text-neutral-400" />
          </div>
        )}
        <div className="absolute top-3 right-3">
          <span className="bg-black/70 text-white px-2 py-1 rounded-md text-xs backdrop-blur-sm">
            {destination.category?.name || 'Destination'}
          </span>
        </div>
      </div>
      
      <div className="p-4">
        <h4 className="font-semibold text-neutral-900 mb-2 line-clamp-1">{destination.name}</h4>
        <p className="text-sm text-neutral-600 mb-3 flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {destination.city || destination.location}
        </p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 text-yellow-400 fill-current" />
            <span className="text-sm font-medium">{destination.rating || '4.5'}</span>
            <span className="text-xs text-neutral-500">({destination.reviewCount || '12'})</span>
          </div>
          <div className="flex items-center gap-1 text-sm text-neutral-600">
            <Clock className="h-3 w-3" />
            {getDurationText(destination.duration)}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-lg font-bold text-neutral-900">
            {destination.price ? `${destination.price.toLocaleString()} ETB` : 'Free'}
          </div>
          <button
            onClick={onAdd}
            disabled={isAdded}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              isAdded
                ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                : 'bg-neutral-900 text-white hover:bg-neutral-800 shadow-sm'
            }`}
          >
            {isAdded ? 'Added' : 'Add'}
          </button>
        </div>
      </div>
    </Card>
  );
};

// Updated MapView with embedded Leaflet map
const MapView = ({ itinerary, isVisible, onClose }) => {
  if (!isVisible) return null;

  const [positions, setPositions] = useState([]); // [{lat, lng, label}]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isCancelled = false;
    const fetchCoords = async () => {
      try {
        const dests = (itinerary?.destinations || []).filter(Boolean);
        const queries = dests.map(d => [d?.name, d?.city, d?.location?.city, d?.location?.address].filter(Boolean).join(', ')).filter(Boolean);
        const results = await Promise.all(queries.map(async (q) => {
          try {
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`;
            const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
            const data = await res.json();
            const top = data?.[0];
            if (top?.lat && top?.lon) {
              return { lat: parseFloat(top.lat), lng: parseFloat(top.lon), label: q };
            }
          } catch {}
          return null;
        }));
        if (!isCancelled) {
          setPositions(results.filter(Boolean));
        }
      } catch (e) {
        if (!isCancelled) setError('Failed to load map locations.');
      } finally {
        if (!isCancelled) setLoading(false);
      }
    };
    fetchCoords();
    return () => { isCancelled = true; };
  }, [itinerary]);

  const FitBounds = ({ points }) => {
    const map = useMap();
    useEffect(() => {
      if (!map || !points || points.length === 0) return;
      if (points.length === 1) {
        map.setView([points[0].lat, points[0].lng], 12);
      } else {
        const bounds = points.map(p => [p.lat, p.lng]);
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    }, [map, points]);
    return null;
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-6xl h-5/6 flex flex-col shadow-xl">
        <div className="flex items-center justify-between p-6 border-b border-neutral-100">
          <h3 className="text-xl font-semibold text-neutral-900">Itinerary Map</h3>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600 transition">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 p-6">
          <div className="rounded-xl w-full h-full overflow-hidden">
            {loading ? (
              <div className="w-full h-full bg-neutral-100 flex items-center justify-center">
                <div className="animate-spin h-8 w-8 border-2 border-neutral-400 border-t-transparent rounded-full"></div>
              </div>
            ) : positions.length === 0 ? (
              <div className="w-full h-full bg-neutral-100 flex items-center justify-center text-neutral-600">
                {error || 'No mappable destinations yet. Add destinations to view the map.'}
              </div>
            ) : (
              <MapContainer style={{ width: '100%', height: '100%' }} center={[9.145, 40.489]} zoom={6} scrollWheelZoom={true}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {positions.map((p, idx) => (
                  <CircleMarker key={`${p.lat}-${p.lng}-${idx}`} center={[p.lat, p.lng]} radius={8} pathOptions={{ color: success[600] }}>
                    <Popup>{p.label}</Popup>
                  </CircleMarker>
                ))}
                {positions.length >= 2 && (
                  <Polyline positions={positions.map(p => [p.lat, p.lng])} pathOptions={{ color: success[600], weight: 4 }} />
                )}
                <FitBounds points={positions} />
              </MapContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Updated BudgetEstimator with modern design
const BudgetEstimator = ({ itinerary }) => {
  const [budgetCap, setBudgetCap] = useState(itinerary?.budget || 0);
  
  const totalCost = itinerary?.totalCost || 0;
  const isOverBudget = budgetCap > 0 && totalCost > budgetCap;
  const budgetPercentage = budgetCap > 0 ? (totalCost / budgetCap) * 100 : 0;

  const costBreakdown = {
    activities: itinerary?.days?.reduce((sum, day) => 
      sum + (day.activities?.reduce((aSum, activity) => aSum + (activity.cost || 0), 0) || 0), 0) || 0,
    // accommodation: itinerary?.days?.reduce((sum, day) => sum + (day.accommodation?.cost || 0), 0) || 0,
    // transportation: itinerary?.days?.reduce((sum, day) => sum + (day.transportation?.cost || 0), 0) || 0,
    packages: itinerary?.days?.reduce((sum, day) => 
      sum + (day.packages?.reduce((pSum, pkg) => {
        const firstDay = itinerary.days.find(d => d.packages.some(p => p._id === pkg._id))?.day;
        return day.day === firstDay ? pSum + (pkg.price || 0) : pSum;
      }, 0) || 0), 0) || 0
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-neutral-900 mb-6">Budget Overview</h3>
      
      {/* Budget Cap Setting */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-neutral-700 mb-3">
          Set Budget Limit
        </label>
        <div className="flex gap-3">
          <Input
            type="number"
            value={budgetCap}
            onChange={(e) => setBudgetCap(Number(e.target.value))}
            placeholder="Enter your budget limit"
            className="flex-1"
          />
          <span className="flex items-center px-4 bg-neutral-100 border border-neutral-200 rounded-lg text-neutral-600">
            ETB
          </span>
        </div>
      </div>

      {/* Budget Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-medium text-neutral-700">Budget Usage</span>
          <span className={`text-sm font-semibold ${isOverBudget ? 'text-danger-600' : 'text-neutral-900'}`}>
            {totalCost.toLocaleString()} / {budgetCap.toLocaleString()} ETB
          </span>
        </div>
        <div className="w-full bg-neutral-100 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${
              isOverBudget ? 'bg-danger-500' : 'bg-success-700'
            }`}
            style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
          ></div>
        </div>
        {isOverBudget && (
          <p className="text-danger-600 text-sm mt-2 flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            {((totalCost - budgetCap) / budgetCap * 100).toFixed(1)}% over budget
          </p>
        )}
      </div>

      {/* Cost Breakdown */}
      <div className="space-y-4">
        <h4 className="font-medium text-neutral-900">Cost Breakdown</h4>
        {Object.entries(costBreakdown).map(([category, cost]) => (
          <div key={category} className="flex justify-between items-center">
            <span className="text-sm text-neutral-600 capitalize">{category}</span>
            <span className="font-medium text-neutral-900">{cost.toLocaleString()} ETB</span>
          </div>
        ))}
        <div className="border-t border-neutral-200 pt-3 flex justify-between items-center font-semibold">
          <span className="text-neutral-900">Total Cost</span>
          <span className="text-neutral-900">{totalCost.toLocaleString()} ETB</span>
        </div>
      </div>
    </Card>
  );
};

// Updated ExportPanel with modern design
const ExportPanel = ({ itinerary, onExport }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const exportOptions = [
    {
      format: 'pdf',
      name: 'Download PDF',
      icon: <FileText className="h-4 w-4 text-success-700" />,
      description: 'Professional document'
    },
    {
      format: 'share',
      name: 'Share Link',
      icon: <Share2 className="h-4 w-4 text-success-700" />,
      description: 'Generate shareable link'
    }
  ];

  return (
    <Card>
      {/* Summary Header */}
      <div 
        className="p-4 cursor-pointer hover:bg-neutral-50 transition rounded-xl"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-neutral-900">Itinerary Summary</h3>
          <ChevronDown className={`h-5 w-5 text-neutral-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
        </div>
        <div className="flex items-center gap-4 mt-2 text-sm text-neutral-600">
          <span>{itinerary?.days?.length || 0} days</span>
          <span>{itinerary?.destinations?.length || 0} destinations</span>
          <span className="font-semibold text-neutral-900">
            {(itinerary?.totalCost || 0).toLocaleString()} ETB
          </span>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-neutral-100 p-4 space-y-4">
          {/* Quick Destinations List */}
          <div>
            <h4 className="font-medium text-neutral-900 mb-3">Destinations</h4>
            <div className="space-y-2">
              {itinerary?.destinations?.map(dest => (
                <div key={dest._id} className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-neutral-900 rounded-full"></div>
                  <span className="text-neutral-700">{dest.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Export Options */}
          <div>
            <h4 className="font-medium text-neutral-900 mb-3">Export Options</h4>
            <div className="space-y-2">
              {exportOptions.map(option => (
                <button
                  key={option.format}
                  onClick={() => onExport(option.format)}
                  className="flex items-center gap-3 p-3 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition text-left w-full"
                >
                  {option.icon}
                  <div className="flex-1">
                    <div className="font-medium text-neutral-900 text-sm">{option.name}</div>
                    <div className="text-xs text-neutral-500">{option.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

// Updated EditActivityForm with modern design
const EditActivityForm = ({ activity, onSave, onCancel }) => {
  const [editedActivity, setEditedActivity] = useState(activity);

  const handleChange = (field, value) => {
    setEditedActivity(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(activity.day, activity._id, editedActivity);
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 mb-3 bg-white rounded-xl border-2 border-neutral-900 shadow-sm space-y-4">
      <Input
        value={editedActivity.name}
        onChange={(e) => handleChange('name', e.target.value)}
        className="font-semibold"
        autoFocus
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          placeholder="Time"
          value={editedActivity.time}
          onChange={(e) => handleChange('time', e.target.value)}
        />
        <Input
          type="number"
          placeholder="Cost (ETB)"
          value={editedActivity.cost}
          onChange={(e) => handleChange('cost', Number(e.target.value))}
        />
      </div>
      <textarea
        placeholder="Add optional notes..."
        value={editedActivity.description || ''}
        onChange={(e) => handleChange('description', e.target.value)}
        rows={2}
        className="w-full px-3 py-2 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent text-sm resize-none"
      />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" type="submit" className="bg-success-700">
          Save
        </Button>
      </div>
    </form>
  );
};

// Updated QuickAddActivityForm with modern design
const QuickAddActivityForm = ({ dayNumber, timeSlot, onCreate, onCancel }) => {
  const [name, setName] = useState('');
  const [cost, setCost] = useState('');
  const [duration, setDuration] = useState('1 hour');
  const [time, setTime] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (timeSlot === 'morning') setTime('09:00 AM');
    else if (timeSlot === 'afternoon') setTime('02:00 PM');
    else if (timeSlot === 'evening') setTime('07:00 PM');
  }, [timeSlot]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(dayNumber, {
      name,
      cost: Number(cost) || 0,
      duration,
      time,
      description,
      type: 'activity'
    });
    onCancel();
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 mb-4 bg-white rounded-xl border-2 border-neutral-900 shadow-sm space-y-7">
      <Input
        placeholder="Activity name (e.g., Museum visit)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoFocus
      />
      <div className="grid grid-cols-2 gap-2">
        <Input
          placeholder="Time (e.g., 09:00 AM)"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
        <Input
          placeholder="Duration (e.g., 2 hours)"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
      </div>
      <textarea 
        placeholder="Add optional notes..."
        value={description} 
        onChange={(e) => setDescription(e.target.value)} 
        rows={2}
        className="w-full px-3 py-2 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent text-sm resize-none"
      />
      <Input
        type="number"
        placeholder="Cost (ETB)"
        value={cost}
        onChange={(e) => setCost(e.target.value)}
      />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
        <Button size="sm" type="submit" className="bg-success-700">Add Activity</Button>
      </div>
    </form>
  );
};

// Updated CreateActivityForm with modern design
const CreateActivityForm = ({ dayNumber, destinationId, onCreate, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    cost: 0,
    duration: '',
    time: '',
    category: '',
    type: 'activity'
  });

  const [timeComponents, setTimeComponents] = useState({ hour: '09', minute: '00', period: 'AM' });

  useEffect(() => {
    const { hour, minute, period } = timeComponents;
    handleChange('time', `${hour}:${minute} ${period}`);
  }, [timeComponents]);

  const activityTypes = [
    { value: 'activity', label: 'Activity', icon: <MapPin className="h-4 w-4" /> },
    { value: 'meal', label: 'Meal', icon: <Utensils className="h-4 w-4" /> },
    { value: 'transport', label: 'Transport', icon: <Car className="h-4 w-4" /> },
    { value: 'cultural', label: 'Cultural', icon: <Landmark className="h-4 w-4" /> }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate(dayNumber, {
      ...formData,
      destination: destinationId,
      category: formData.category.split(',').map(c => c.trim()),
    });
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card className="mt-4 p-6">
      <h4 className="font-semibold text-neutral-900 mb-4">Create New Activity for Day {dayNumber}</h4>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input 
          type="text" 
          placeholder="Activity Name" 
          value={formData.name} 
          onChange={(e) => handleChange('name', e.target.value)} 
        />
        
        <div className="grid grid-cols-2 gap-4">
          <Input 
            type="number" 
            placeholder="Cost" 
            value={formData.cost} 
            onChange={(e) => handleChange('cost', e.target.value)} 
          />
          <Input 
            type="text" 
            placeholder="Duration (e.g., 2 hours)" 
            value={formData.duration} 
            onChange={(e) => handleChange('duration', e.target.value)} 
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <select
              value={timeComponents.hour}
              onChange={(e) => setTimeComponents(p => ({ ...p, hour: e.target.value }))}
              className="w-full px-3 py-2.5 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
                <option key={h} value={String(h).padStart(2, '0')}>
                  {String(h).padStart(2, '0')}
                </option>
              ))}
            </select>
            <span className="font-bold text-neutral-600">:</span>
            <select
              value={timeComponents.minute}
              onChange={(e) => setTimeComponents(p => ({ ...p, minute: e.target.value }))}
              className="w-full px-3 py-2.5 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            >
              {Array.from({ length: 60 }, (_, i) => i).map(m => (
                <option key={m} value={String(m).padStart(2, '0')}>
                  {String(m).padStart(2, '0')}
                </option>
              ))}
            </select>
            <select
              value={timeComponents.period}
              onChange={(e) => setTimeComponents(p => ({ ...p, period: e.target.value }))}
              className="w-full px-3 py-2.5 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            >
              <option value="AM">AM</option>
              <option value="PM">PM</option>
            </select>
          </div>

          <select 
            value={formData.type} 
            onChange={(e) => handleChange('type', e.target.value)}
            className="px-3 py-2.5 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
          >
            {activityTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <Input 
          type="text" 
          placeholder="Categories (comma-separated)" 
          value={formData.category} 
          onChange={(e) => handleChange('category', e.target.value)} 
        />
        
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button type="submit" >Create Activity</Button>
        </div>
      </form>
    </Card>
  );
};

// Updated ActivityCard with modern design
const ActivityCard = ({ activity, isFirstInSlot, onUpdateActivity }) => {
  const [isEditing, setIsEditing] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ 
    id: `activity-${activity._id}`, 
    data: { type: 'activity' } 
  });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const ICONS = {
    activity: <MapPin className="h-4 w-4" />,
    meal: <Utensils className="h-4 w-4" />,
    // transport: <Car className="h-4 w-4" />,
    // accommodation: <Hotel className="h-4 w-4" />,
    cultural: <Landmark className="h-4 w-4" />
  };

  if (isEditing) {
    return <EditActivityForm 
      activity={activity} 
      onSave={onUpdateActivity}
      onCancel={() => setIsEditing(false)} 
    />;
  }

  return (
  <div 
    ref={setNodeRef} 
    style={style} 
    {...attributes} 
    className={`p-4 rounded-xl bg-white border border-neutral-100 shadow-sm mb-3 group transition-all ${
      isDragging ? 'opacity-50 border-neutral-900 shadow-md' : 'hover:shadow-md hover:border-neutral-200'
    }`}
  >
    <div className="flex gap-4 items-start">
      {/* Drag Handle */}
      <div className="flex-shrink-0 pt-1">
        <div
          {...listeners} 
          className="cursor-grab text-neutral-400 hover:text-neutral-600"
        >
          <GripVertical className="h-4 w-4" />
        </div>
      </div>
      
      {/* Activity Content */}
      <div className="flex-1 min-w-0 -mt-1">
        <div className="flex justify-between items-start gap-4">
          <div className="flex-1 flex items-start gap-3 min-w-0">
            <div className="bg-neutral-100 text-neutral-600 rounded-lg w-8 h-8 flex items-center justify-center border border-neutral-200 flex-shrink-0">
              {React.cloneElement(ICONS[activity.type] || ICONS.activity, { className: "h-4 w-4" })}
            </div>
            <h5 className="font-semibold text-neutral-800 text-sm leading-snug">{activity.name}</h5>
          </div>
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setIsEditing(true)}
              className="!p-1.5 !h-7 !w-7 hover:bg-neutral-100"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => removeActivity(activity.day, activity._id)}
              className="!p-1.5 !h-7 !w-7 text-danger-500 hover:text-danger-600 hover:bg-danger-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="pl-11 mt-2 space-y-2">
          <div className="flex items-center gap-4 text-xs text-neutral-500">
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>{activity.time}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5" />
              <span>{activity.cost > 0 ? `${activity.cost.toLocaleString()} ETB` : 'Free'}</span>
            </div>
          </div>
          {activity.description && (
            <p className="text-xs text-neutral-600 pt-1 leading-relaxed">
              {activity.description}
            </p>
          )}
        </div>
      </div>
    </div>
  </div>
);
};

// Updated TimeSlotColumn with modern design
const TimeSlotColumn = ({ day, slotName, activities, icon, isAdding, onAddClick, onAddCancel, onCreateActivity, onUpdateActivity }) => {
  const { setNodeRef } = useDroppable({ id: `slot-${day.day}_${slotName}` });
  
  const slotConfig = {
    morning: { label: 'Morning', color: 'text-success-700', bg: 'bg-neutral-50' },
    afternoon: { label: 'Afternoon', color: 'text-success-700', bg: 'bg-neutral-50' },
    evening: { label: 'Evening', color: 'text-success-700', bg: 'bg-neutral-50' }
  };
  
  const config = slotConfig[slotName] || slotConfig.morning;
  
  return (
    <div ref={setNodeRef} className="flex-1 bg-neutral-50 p-4 rounded-xl min-h-[200px]">
      <h5 className={`font-semibold mb-4 flex items-center gap-2 ${config.color}`}>
        <div className={`p-2 rounded-lg ${config.bg}`}>
          {icon}
        </div>
        {config.label}
      </h5>
      
      {isAdding && (
        <QuickAddActivityForm
          dayNumber={day.day}
          timeSlot={slotName}
          onCreate={onCreateActivity}
          onCancel={onAddCancel}
        />
      )}
      
      <SortableContext items={activities.map(a => `activity-${a._id}`)} id={`slot-${day.day}_${slotName}`}>
        {activities.map((activity, index) => (
          <ActivityCard 
            key={activity._id || `activity-${index}`} 
            activity={{...activity, day: day.day}} 
            isFirstInSlot={index === 0} 
            onUpdateActivity={onUpdateActivity}
          />
        ))}
      </SortableContext>
      
      {!isAdding && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onAddClick}
          className="w-full justify-center mt-2"
        >
          <Plus className="h-4 w-4" />
          Add Activity
        </Button>
      )}
    </div>
  );
};

// Main ItineraryBuilder Component
const ItineraryBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [itinerary, setItinerary] = useState(null);
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [suggestedActivities, setSuggestedActivities] = useState({});
  const [activeTab, setActiveTab] = useState('schedule');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [currentDay, setCurrentDay] = useState(null);
  const [newItineraryName, setNewItineraryName] = useState('');
  const [activeDragId, setActiveDragId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [availablePackages, setAvailablePackages] = useState([]);
  const [showPackageSearch, setShowPackageSearch] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [showDestinationSearch, setShowDestinationSearch] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [addingActivityTo, setAddingActivityTo] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [itineraryToDelete, setItineraryToDelete] = useState(null);
  const [shareData, setShareData] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (id) {
      fetchItinerary({ isInitialLoad: true });
    } else {
      fetchUserItineraries();
    }
  }, [id]);

  const fetchAvailablePackages = async () => {
    try {
      const response = await itineraryApi.getAvailableTours();
      setAvailablePackages(response.data || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchAvailablePackages();
  }, []);

  const fetchUserItineraries = async () => {
    try {
      setLoading(true);
      const response = await itineraryApi.getUserItineraries();
      setItineraries(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchItinerary = async ({ isInitialLoad = false } = {}) => {
    try {
      setLoading(true);
      const response = await itineraryApi.getItineraryById(id);
      await processItineraryData(response.data);

      // A brand new itinerary opens on Edit Details so the traveller can set
      // dates and add destinations before building the day-by-day schedule.
      if (isInitialLoad) {
        const data = response.data;
        const isEmpty = !data?.days?.length && !data?.destinations?.length;
        setActiveTab(isEmpty ? 'edit' : 'schedule');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const processItineraryData = async (itineraryData) => {
    setItinerary(itineraryData);
    
    if (itineraryData.destinations) {
      const activityPromises = itineraryData.destinations.filter(dest => dest && dest._id).map(async (dest) => {
        try {
          const activitiesResponse = await itineraryApi.getSuggestedActivities(dest._id);
          return { [dest._id]: activitiesResponse.data };
        }
        catch (e) { return { [dest._id]: [] }; }
      });

      const results = await Promise.all(activityPromises);
      const newSuggestedActivities = Object.assign({}, ...results);
      setSuggestedActivities(newSuggestedActivities);
    }
  };

  const createNewItinerary = async () => {
    if (!newItineraryName.trim()) {
      setError('Itinerary name is required');
      return;
    }

    try {
      const response = await itineraryApi.createItinerary({ name: newItineraryName });
      const data = response;
      navigate(`/itinerary-builder/${data.data._id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGeneratePlan = async (isSmart = false) => {
    if (!id) return;
    setIsGenerating(true);
    setError('');
    try {
      const response = await itineraryApi.generatePlan(id, isSmart);
      const data = response;
      setItinerary(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteItinerary = (itin) => {
    console.log('Deleting itinerary via API:');
    setItineraryToDelete(itin);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteItinerary = async () => {
  if (!itineraryToDelete) return;
  
  try {
    console.log('Deleting itinerary via API:', itineraryToDelete._id);
    
    // Use your API client instead of raw fetch
    const response = await itineraryApi.deleteItinerary(itineraryToDelete._id);
    
    console.log('Delete response:', response);
    
    if (response.success) {
      fetchUserItineraries(); // Refresh the list
      // Optional: Show success message
      // toast.success('Itinerary deleted successfully');
    } else {
      throw new Error(response.message || 'Failed to delete itinerary');
    }
    
  } catch (err) {
    console.error('Delete itinerary error:', err);
    setError(err.message);
  } finally {
    setShowDeleteConfirm(false);
    setItineraryToDelete(null);
  }
};

  const addActivityToDay = async (dayNumber, activity, customActivity = null) => {
    try {
      const activityData = customActivity ? customActivity : { activityId: activity._id };
      const response = await itineraryApi.addActivity(id, dayNumber, activityData);
      await processItineraryData(response.data);
      setShowActivityForm(false);
    } catch (err) {
      setError('Failed to add activity');
    }
  };

  const addPackageToDay = async (dayNumber, packageId) => {
    try {
      const response = await itineraryApi.addPackage(id, dayNumber, packageId);
      await processItineraryData(response.data);
      await fetchAvailablePackages();
      setShowPackageSearch(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const removePackageFromDay = async (dayNumber, packageId) => {
    try {
      const response = await itineraryApi.removePackage(id, dayNumber, packageId);
      await processItineraryData(response.data);
      await fetchAvailablePackages();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateActivity = async (dayNumber, activityData) => {
    addActivityToDay(dayNumber, null, activityData);
  };

  const removeActivity = async (dayNumber, activityId) => {
    try {
      const response = await itineraryApi.removeActivity(id, dayNumber, activityId);
      await processItineraryData(response.data);
    } catch (err) {
      setError('Failed to remove activity');
    }
  };

  const updateActivity = async (dayNumber, activityId, updatedActivity) => {
    try {
      const response = await itineraryApi.updateActivity(id, dayNumber, activityId, updatedActivity);
      await processItineraryData(response.data);
    } catch (err) {
      setError('Failed to update activity');
    }
  };

  const handleDragStart = (event) => {
    setActiveDragId(event.active.id);
  };

  const handleDragCancel = () => {
    setActiveDragId(null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveDragId(null);

    if (!over) return;

    const activeContainerId = active.data.current?.sortable.containerId;
    const overContainerId = over.data.current?.sortable.containerId || over.id;

    if (!activeContainerId || !overContainerId || active.id === over.id) {
      return;
    }

    setItinerary(prev => {
      if (!prev) return null;

      const [activeDayNum, activeSlot] = activeContainerId.split('_').slice(1);
      const [overDayNum, overSlot] = overContainerId.split('_').slice(1);

      const activeDayIndex = prev.days.findIndex(d => d.day === parseInt(activeDayNum));
      const overDayIndex = prev.days.findIndex(d => d.day === parseInt(overDayNum));

      if (activeDayIndex === -1 || overDayIndex === -1) return prev;

      const newDays = JSON.parse(JSON.stringify(prev.days));

      let activityToMove;
      let sourceActivities;
      newDays[activeDayIndex].activities.forEach(act => {
        if (`activity-${act._id}` === active.id) {
          activityToMove = act;
        }
      });

      if (!activityToMove) return prev;

      sourceActivities = newDays[activeDayIndex].activities.filter(a => `activity-${a._id}` !== active.id);
      newDays[activeDayIndex].activities = sourceActivities;

      const overDay = newDays[overDayIndex];
      const { morning: om, afternoon: op, evening: oe } = categorizeActivitiesByTime(overDay.activities);
      const overSlotActivities = overSlot === 'morning' ? om : overSlot === 'afternoon' ? op : oe;

      let overIndex = over.data.current?.sortable.index;
      if (overIndex === undefined) {
        overIndex = overSlotActivities.length;
      }

      if (activeSlot !== overSlot || activeDayNum !== overDayNum) {
        if (overSlot === 'morning') activityToMove.time = '09:00 AM';
        if (overSlot === 'afternoon') activityToMove.time = '02:00 PM';
        if (overSlot === 'evening') activityToMove.time = '07:00 PM';
      }

      const reorderedSlotActivities = [...overSlotActivities];
      reorderedSlotActivities.splice(overIndex, 0, activityToMove);
      const otherActivities = overDay.activities.filter(a => !overSlotActivities.some(sa => sa._id === a._id));
      overDay.activities = [...otherActivities, ...reorderedSlotActivities];

      updateItineraryOnBackend({ ...prev, days: newDays });
      return { ...prev, days: newDays };
    });
  };

  const handleDragOver = (event) => {
    // Intentionally left empty
  };

  const updateItineraryOnBackend = async (updatedItinerary) => {
    try {
      await itineraryApi.updateItinerary(id, updatedItinerary);
    } catch (err) {
      setError('Could not save changes. Please refresh.');
      fetchItinerary();
    }
  };

  const categorizeActivitiesByTime = (activities) => {
    const get24Hour = (timeStr = '') => {
      const [time, modifier] = timeStr.split(' ');
      let [hours, minutes] = time.split(':');
      hours = parseInt(hours, 10);
      if (modifier === 'PM' && hours < 12) hours += 12;
      if (modifier === 'AM' && hours === 12) hours = 0;
      return hours;
    };

    const morning = activities.filter(a => get24Hour(a.time) < 12);
    const afternoon = activities.filter(a => {
      const hour = get24Hour(a.time);
      return hour >= 12 && hour < 17;
    });
    const evening = activities.filter(a => get24Hour(a.time) >= 17);
    return { morning, afternoon, evening };
  };

  const calculateDailyCost = (day, allDays) => {
    if (!day) return 0;
  
    const getFirstDayForPackage = (packageId) => {
      return allDays.find(d => d.packages.some(p => p._id === packageId))?.day;
    };
  
    const activitiesCost = day.activities?.reduce((sum, activity) => sum + (activity.cost || 0), 0) || 0;
    const packagesCost = day.packages?.reduce((sum, pkg) => {
      const firstDay = getFirstDayForPackage(pkg._id);
      if (day.day === firstDay) {
        return sum + (pkg.price || 0);
      }
      return sum;
    }, 0) || 0;
    return activitiesCost + packagesCost +
           (day.accommodation?.cost || 0) + 
           (day.transportation?.cost || 0);
  };

  const calculateCostDistribution = (itinerary) => {
    if (!itinerary || !itinerary.days) {
      return { activities: 0, accommodation: 0, transportation: 0 };
    }

    let totalActivitiesCost = 0;
    // let totalAccommodationCost = 0;
    // let totalTransportationCost = 0;

    itinerary.days.forEach(day => {
      totalActivitiesCost += day.activities.reduce((sum, activity) => sum + (activity.cost || 0), 0);
      // totalAccommodationCost += day.accommodation?.cost || 0;
      // totalTransportationCost += day.transportation?.cost || 0;
    });

    const totalCost = totalActivitiesCost ;

    if (totalCost === 0) {
      return { activities: 0, accommodation: 0, transportation: 0 };
    }

    return {
      activities: Math.round((totalActivitiesCost / totalCost) * 100),
      // accommodation: Math.round((totalAccommodationCost / totalCost) * 100),
      // transportation: Math.round((totalTransportationCost / totalCost) * 100),
    };
  };

  const exportItinerary = () => {
    if (!itinerary) return;
    
    const itineraryData = {
      title: itinerary.name,
      duration: `${itinerary.days?.length || 0} days`,
      travelers: itinerary.travelers,
      totalCost: itinerary.totalCost,
      days: itinerary.days?.map(day => ({
        day: day.day,
        date: day.date,
        activities: day.activities,
        // accommodation: day.accommodation,
        // transportation: day.transportation,
        dailyCost: calculateDailyCost(day)
      })) || []
    };
    
    const blob = new Blob([JSON.stringify(itineraryData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${itinerary.name.replace(/\s+/g, '_')}_itinerary.json`;
    link.click();
  };

  const addDestinationToItinerary = async (destination) => {
    if (!id) return;
    
    try {
      const response = await itineraryApi.addDestination(id, destination._id);
      setItinerary(response.data);
    } catch (err) {
      setError(err.message);
    }
  };

  const generatePdf = () => {
    if (!itinerary) return;

    const doc = new jsPDF();
    let y = 20;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 20;

    const checkPageBreak = (requiredHeight) => {
      if (y + requiredHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
    };

    // Title
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text(itinerary.name, 105, y, { align: 'center' });
    y += 10;

    // Subtitle - Dates
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    const startDate = itinerary.startDate ? new Date(itinerary.startDate).toLocaleDateString() : 'N/A';
    const endDate = itinerary.endDate ? new Date(itinerary.endDate).toLocaleDateString() : 'N/A';
    doc.text(`${startDate} - ${endDate}`, 105, y, { align: 'center' });
    y += 15;

    // Summary
    doc.setFontSize(10);
    doc.text(`Travelers: ${itinerary.travelers}`, margin, y);
    doc.text(`Total Cost: ${itinerary.totalCost?.toLocaleString() || '0'} ETB`, 105, y, { align: 'center' });
    doc.text(`Status: ${itinerary.status}`, 210 - margin, y, { align: 'right' });
    y += 15;

    // Itinerary Days
    itinerary.days.forEach(day => {
      checkPageBreak(30); // Check for day header
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      const dayDate = day.date ? new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : '';
      doc.text(`Day ${day.day}: ${dayDate}`, margin, y);
      y += 8;

      const { morning, afternoon, evening } = categorizeActivitiesByTime(day.activities || []);

      const renderActivities = (slotName, activities) => {
        if (activities.length === 0) return;
        checkPageBreak(12);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(slotName, margin + 5, y);
        y += 6;

        activities.forEach(activity => {
          checkPageBreak(10);
          doc.setFontSize(10);
          doc.setFont('helvetica', 'normal');
          const activityText = `${activity.time || ''} - ${activity.name} (${activity.cost > 0 ? `${activity.cost.toLocaleString()} ETB` : 'Free'})`;
          doc.text(activityText, margin + 10, y);
          y += 5;

          if (activity.description) {
            checkPageBreak(10);
            doc.setFontSize(9);
            doc.setTextColor(100);
            const descLines = doc.splitTextToSize(activity.description, 160);
            doc.text(descLines, margin + 15, y);
            y += descLines.length * 4;
            doc.setTextColor(0);
          }
          y += 2;
        });
      };

      if (morning.length > 0) {
        renderActivities('Morning', morning);
      }
      if (afternoon.length > 0) {
        renderActivities('Afternoon', afternoon);
      }
      if (evening.length > 0) {
        renderActivities('Evening', evening);
      }

      y += 10; // Space between days
    });

    doc.save(`${itinerary.name.replace(/\s+/g, '_')}_itinerary.pdf`);
  };

  const handleExport = async (format) => {
    if (!itinerary) return;
    
    switch (format) {
      case 'pdf':
        generatePdf();
        break;
      case 'json':
        exportItinerary();
        break;
      case 'share': {
        try {
          const result = await itineraryApi.shareItinerary(id);
          if (result.success && result.data.isPublic) {
            const shareUrl = `${window.location.origin}/share/itinerary/${result.data.shareId}`;
            setShareData({ title: `Share "${itinerary.name}"`, text: `Check out my itinerary: ${itinerary.name}`, url: shareUrl });
          } else {
            alert(result.message || 'Could not enable sharing for this itinerary.');
          }
        } catch (err) {
          alert('Failed to generate share link.');
        }
        break;
      }
      default:
        break;
    }
  };

  const renderItineraryList = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin h-8 w-8 border-2 border-neutral-900 border-t-transparent rounded-full"></div>
        </div>
      );
    }

    return (
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-4xl font-bold text-neutral-900 mb-2">Travel Itineraries</h2>
          <p className="text-md text-neutral-600">
            Plan and organize your perfect trip with our intuitive itinerary builder
          </p>
        </div>

        {/* Create New Itinerary */}
        <Card className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-neutral-900 mb-2">Create New Itinerary</h2>
              <p className="text-neutral-600">Start planning your next adventure</p>
            </div>
            <Button 
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="shadow-sm bg-success-700"
            >
            
              <Plus className="h-5 w-5 " />
              {showCreateForm ? 'Cancel' : 'New Itinerary'}
            </Button>
          </div>

          {showCreateForm && (
            <div className="p-6 bg-neutral-50 rounded-xl border border-neutral-200">
              <div className="flex gap-4">
                <Input
                  value={newItineraryName}
                  onChange={(e) => setNewItineraryName(e.target.value)}
                  placeholder="Enter itinerary name..."
                  className="flex-1"
                />
                <Button onClick={createNewItinerary}>
                  <FileText className="h-5 w-5" />
                  Create
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Existing Itineraries */}
        <Card className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-neutral-900 mb-2">Your Itineraries</h2>
              <p className="text-neutral-600">Manage and edit your travel plans</p>
            </div>
            <div className="flex gap-2 ">
              <Button
                variant={viewMode === 'grid' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4 text-success-700" />
              </Button>
            </div>
          </div>
          
          {itineraries.length === 0 ? (
            <div className="text-center py-16">
              <Map className="h-20 w-20 text-neutral-300 mx-auto mb-4" />
              <p className="text-neutral-500 text-lg font-medium mb-2">No itineraries yet</p>
              <p className="text-neutral-400">Create your first itinerary to get started!</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {itineraries.map(itin => (
                <Card 
                  key={itin._id}
                  hover
                  className="transition-all hover:scale-[1.02] relative flex flex-col group"
                >
                  <div 
                    className="p-6 cursor-pointer flex-grow"
                    onClick={() => navigate(`/itinerary-builder/${itin._id}`)}
                  >
                    <div className="flex justify-between items-start">
                      <h3 className="font-semibold text-neutral-900 text-lg">{itin.name}</h3>
                      <span className={`px-3 py-1 text-xs rounded-full font-medium ${
                        itin.status === 'planned' ? 'bg-success-100 text-success-800' :
                        itin.status === 'booked' ? 'bg-info-100 text-info-800' :
                        'bg-neutral-100 text-neutral-800'
                      }`}>
                        {itin.status}
                      </span>
                    </div>
                    
                    <div className="space-y-3 text-sm text-neutral-600 my-6">
                      <div className="flex items-center gap-3">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {itin.startDate ? new Date(itin.startDate).toLocaleDateString() : 'No date set'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin className="h-4 w-4" />
                        <span>{itin.destinations?.length || 0} destinations</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <DollarSign className="h-4 w-4" />
                        <span>{itin.totalCost?.toLocaleString() || '0'} ETB</span>
                      </div>
                    </div>
                    
                    <Button 
                      variant="secondary"
                      className="w-full border-2 border-neutral-300 text-success-700 hover:border-neutral-400 hover:bg-neutral-50"
                    >
                      Open Itinerary
                    </Button>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteItinerary(itin); }}
                    className="absolute top-10 right-5 p-2 rounded-full text-neutral-400 hover:text-danger-600 hover:bg-danger-50 transition-all z-10 opacity-0 group-hover:opacity-100"
                    title="Delete Itinerary"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {itineraries.map(itin => (
                <Card 
                  key={itin._id} 
                  hover 
                  className="relative p-6 flex items-center group"
                >
                  <div 
                    className="flex items-center p-6 cursor-pointer"
                    onClick={() => navigate(`/itinerary-builder/${itin._id}`)}
                  >
                    <div className="flex-grow flex items-center gap-4">
                      <div className="w-12 h-12 bg-neutral-100 rounded-lg flex items-center justify-center">
                        <MapIcon className="h-6 w-6 text-neutral-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-neutral-900">{itin.name}</h3>
                        <p className="text-sm text-neutral-600">
                          {itin.destinations?.length || 0} destinations &bull; {itin.days?.length || 0} days
                        </p>
                      </div>
                      <div className="text-right hidden sm:block ml-auto mr-6">
                        <p className="font-semibold text-neutral-900">{itin.totalCost?.toLocaleString() || '0'} ETB</p>
                        <p className="text-sm text-neutral-600">
                          {itin.startDate ? new Date(itin.startDate).toLocaleDateString() : 'No date'}
                        </p>
                      </div>
                    </div>
                    </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteItinerary(itin); }}
                    className="p-2 rounded-full text-neutral-400 hover:text-danger-600 hover:bg-danger-50 transition-all flex-shrink-0 opacity-0 group-hover:opacity-100"
                    title="Delete Itinerary"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </Card>
              ))}
            </div>
          )}
        </Card>
      </div>
    );
  };

  const renderItineraryDetail = () => {
    if (loading) {
      return (
        <div className="flex justify-center py-20">
          <div className="animate-spin h-8 w-8 border-2 border-neutral-900 border-t-transparent rounded-full"></div>
        </div>
      );
    }

    if (!itinerary) {
      return (
        <div className="text-center py-20">
          <p className="text-danger-600 text-lg">{error || 'Itinerary not found'}</p>
          <Button
            onClick={() => navigate('/itinerary-builder')}
            className="mt-4 "
          >
            Back to Itineraries
          </Button>
        </div>
      );
    }

    const costDistribution = calculateCostDistribution(itinerary);

    return (
      <>
        {/* Enhanced Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost"
              onClick={() => navigate('/itinerary-builder')} 
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h2 className="text-2xl font-bold text-success-700">{itinerary.name}</h2>
              <p className="text-neutral-600">
                {itinerary.startDate ? new Date(itinerary.startDate).toLocaleDateString() : 'No start date'} - 
                {itinerary.endDate ? new Date(itinerary.endDate).toLocaleDateString() : 'No end date'} 
                • {itinerary.days?.length || 0} days • {itinerary.travelers} traveler{itinerary.travelers > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="secondary"
              onClick={() => setShowMap(true)}
            >
              <MapIcon className="h-4 w-4 text-success-700" />
              View Map
            </Button>
            {/* <Button 
              variant="secondary"
              onClick={() => setShowDestinationSearch(!showDestinationSearch)}
            >
              <Plus className="h-4 w-4 text" />
              Add Destinations
            </Button> */}
            <Button 
              variant="secondary"
              onClick={() => handleExport('pdf')}
            >
              <Download className="h-4 w-4 text-success-700" />
              Export
            </Button>
          </div>
        </div>

        {/* Destination Search Section */}
        {showDestinationSearch && (
          <DestinationSearch 
            onAddDestination={addDestinationToItinerary}
            existingDestinations={itinerary.destinations || []}
          />
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <DollarSign className="h-8 w-8 text-success-700" />
              <div>
                <p className="text-sm text-neutral-600">Total Cost</p>
                <p className="text-xl font-bold text-neutral-900">{itinerary.totalCost?.toLocaleString() || '0'} ETB</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-8 w-8 text-success-700" />
              <div>
                <p className="text-sm text-neutral-600">Duration</p>
                <p className="text-xl font-bold text-neutral-900">{itinerary.days?.length || 0} days</p>
              </div>
            </div>
          </Card>
          {itinerary.budget > 0 && (
            <Card className="p-4">
              <h4 className="text-sm text-neutral-600 mb-2">Budget vs. Cost</h4>
              <div className="text-xl font-bold">
                <span className="text-success-900">{itinerary.totalCost?.toLocaleString() || '0'}</span> / 
                <span className="text-success-700">{itinerary.budget?.toLocaleString()} ETB</span>
              </div>
              <div className="w-full bg-neutral-100 rounded-full h-2.5 mt-2">
                <div className="bg-neutral-900 h-2.5 rounded-full" style={{ width: `${Math.min((itinerary.totalCost / itinerary.budget) * 100, 100)}%` }}></div>
              </div>
              <p className="text-xs text-neutral-500 mt-1">{Math.round((itinerary.totalCost / itinerary.budget) * 100)}% of budget used</p>
            </Card>
          )}
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-success-700" />
              <div>
                <p className="text-sm text-neutral-600">Travelers</p>
                <p className="text-xl font-bold text-neutral-900">{itinerary.travelers}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Enhanced Navigation Tabs */}
        <div className="flex border-b border-neutral-200 mb-6">
          {['edit', 'schedule', 'budget'].map(tab => (
            <button
              key={tab}
              className={`px-4 py-3 font-medium border-b-2 transition ${
                activeTab === tab
                  ? 'border-neutral-900 text-neutral-900' 
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'schedule' && 'Daily Schedule'}
              {tab === 'budget' && 'Budget Breakdown'}
              {tab === 'edit' && 'Edit Details'}
            </button>
          ))}
        </div>

        {/* Enhanced Layout with Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Daily Schedule Content */}
            {activeTab === 'schedule' && (
              <DndContext 
                sensors={sensors} 
                collisionDetection={closestCenter} 
                onDragStart={handleDragStart} 
                onDragEnd={handleDragEnd} 
                onDragCancel={handleDragCancel}
              >
                <div className="space-y-6">
                  {itinerary.days && itinerary.days.length > 0 ? (
                    itinerary.days.map(day => {
                      const { morning, afternoon, evening } = categorizeActivitiesByTime(day.activities || []);
                      return (
                      <Card key={`day-${day.day}`} className="overflow-hidden">
                        <div className="bg-gradient-to-r from-success-700 to-neutral-700 p-6 text-white">
                          <div className="flex justify-between items-center">
                          <h3 className="text-xl font-bold">Day {day.day}</h3>
                          <div className="text-right">
                            <p className="text-sm opacity-90">
                              {day.date ? new Date(day.date).toLocaleDateString('en-US', { 
                                weekday: 'long', 
                                month: 'long', 
                                day: 'numeric' 
                              }) : 'Date not set'}
                            </p>
                            <p className="text-lg font-semibold">
                              {calculateDailyCost(day, itinerary.days).toLocaleString()} ETB
                            </p>
                          </div>
                          </div>
                        </div>
                        
                        <div className="p-6">
                          {/* Packages Section */}
                          <div className="mb-6">
                          <h4 className="font-semibold text-lg mb-4 text-success-700">Tour Packages</h4>
                          {day.packages && day.packages.length > 0 ? (
                            day.packages.map((pkg) => {
                              const firstDayForPackage = itinerary.days.find(d => d.packages.some(p => p._id === pkg._id))?.day;
                              const isFirstDay = day.day === firstDayForPackage;

                              return (
                                <Card 
                                  key={`pkg-${pkg._id}`} 
                                  className={`group p-4 mb-3 relative transition ${
                                    isFirstDay ? '' : 'opacity-60'
                                  }`}
                                >
                                  <div className="flex gap-4 items-start">
                                    <div className="flex-shrink-0 w-12 text-center cursor-pointer" onClick={() => navigate(`/destinations/tours/${pkg.tour}`)}>
                                      <Package className={`h-6 w-6 mx-auto ${isFirstDay ? 'text-success-700' : 'text-neutral-400'}`} />
                                    </div>
                                    <div className="flex-1">
                                      <h5 className={`font-semibold ${isFirstDay ? 'text-neutral-900' : 'text-neutral-500'}`}>{pkg.name}</h5>
                                      <p className="text-sm text-neutral-500">{pkg.provider?.companyName}</p>
                                      <button onClick={() => navigate(`/destinations/tours/${pkg.tour}`)} className="text-xs text-success-700 hover:text-neutral-900 mt-1 transition">
                                        View Details
                                      </button>
                                    </div>
                                    {isFirstDay && (
                                      <>
                                        <button 
                                          onClick={() => removePackageFromDay(day.day, pkg._id)}
                                          className="absolute top-3 right-3 text-danger-500 hover:text-danger-700 opacity-0 group-hover:opacity-100 transition-opacity"
                                          title="Remove Package"
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </button>
                                        <div className="text-right">
                                          <p className="font-semibold text-neutral-900">{pkg.price?.toLocaleString()} ETB</p>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                </Card>
                              );
                            })
                          ) : (
                              <p className="text-neutral-500 text-center py-4">No tour packages added for this day.</p>
                            )}
                          <div className="mt-4">
                            <Button 
                              variant="secondary"
                              onClick={() => setShowPackageSearch(day.day)}
                              className="w-full text-success-700"
                            >
                              <Plus className="h-5 w-5" />
                              Add a Tour Package
                            </Button>
                            {showPackageSearch === day.day && (
                              <Card className="mt-4 p-4">
                                <h5 className="font-semibold mb-3 text-neutral-900">Available Packages</h5>
                                <div className="max-h-60 overflow-y-auto space-y-2">
                                  {availablePackages
                                    .filter(p => p.destination?._id === day.destination?._id)
                                    .filter(p => !day.packages.some(addedPkg => addedPkg.tour === p._id))
                                    .map(pkg => (
                                    <div 
                                      key={`available-pkg-${pkg._id}`} 
                                      onClick={() => pkg.cheapestPackageId && addPackageToDay(day.day, pkg.cheapestPackageId)} 
                                      className={`p-3 border border-neutral-200 rounded-lg flex justify-between cursor-pointer transition ${
                                        pkg.cheapestPackageId ? 'hover:bg-neutral-50' : 'opacity-50 cursor-not-allowed'
                                      }`}
                                    >
                                      <span className="text-neutral-900">{pkg.title} - <span className="text-sm text-neutral-600">{pkg.category?.name}</span></span>
                                      <span className="font-semibold text-neutral-900">{pkg.price?.toLocaleString()} ETB</span>
                                    </div>
                                  ))}
                                </div>
                              </Card>
                            )}
                          </div>
                          </div>

                          {/* Activities Timeline */}
                          <div className="space-y-4">
                            <h4 className="font-semibold text-lg mb-4 text-neutral-900">Daily Activities Timeline</h4>
                            <Swiper
                              modules={[SwiperNavigation]}
                              spaceBetween={16}
                              slidesPerView={'auto'}
                              navigation
                              className="!p-1" // Add padding for shadow visibility
                            >
                              <SwiperSlide className="!w-full md:!w-[calc(50%-8px)] lg:!w-[calc(33.333%-11px)]">
                                <TimeSlotColumn
                                  key={`slot-morning-${day.day}`} 
                                  day={day} 
                                  slotName="morning" 
                                  activities={morning} 
                                  icon={<Sun className="h-5 w-5" />}
                                  isAdding={addingActivityTo?.day === day.day && addingActivityTo?.slot === 'morning'}
                                  onAddClick={() => setAddingActivityTo({ day: day.day, slot: 'morning' })}
                                  onAddCancel={() => setAddingActivityTo(null)}
                                  onCreateActivity={handleCreateActivity}
                                  onUpdateActivity={updateActivity}
                                />
                              </SwiperSlide>
                              <SwiperSlide className="!w-full md:!w-[calc(50%-8px)] lg:!w-[calc(33.333%-11px)]">
                                <TimeSlotColumn
                                  key={`slot-afternoon-${day.day}`} 
                                  day={day} 
                                  slotName="afternoon" 
                                  activities={afternoon} 
                                  icon={<Sunset className="h-5 w-5" />}
                                  isAdding={addingActivityTo?.day === day.day && addingActivityTo?.slot === 'afternoon'}
                                  onAddClick={() => setAddingActivityTo({ day: day.day, slot: 'afternoon' })}
                                  onAddCancel={() => setAddingActivityTo(null)}
                                  onCreateActivity={handleCreateActivity}
                                  onUpdateActivity={updateActivity}
                                />
                              </SwiperSlide>
                              <SwiperSlide className="!w-full md:!w-[calc(50%-8px)] lg:!w-[calc(33.333%-11px)]">
                                <TimeSlotColumn
                                  key={`slot-evening-${day.day}`} 
                                  day={day} 
                                  slotName="evening" 
                                  activities={evening} 
                                  icon={<Moon className="h-5 w-5" />}
                                  isAdding={addingActivityTo?.day === day.day && addingActivityTo?.slot === 'evening'}
                                  onAddClick={() => setAddingActivityTo({ day: day.day, slot: 'evening' })}
                                  onAddCancel={() => setAddingActivityTo(null)}
                                  onCreateActivity={handleCreateActivity}
                                  onUpdateActivity={updateActivity}
                                />
                              </SwiperSlide>
                            </Swiper>
                          </div>
                        </div>
                      </Card>
                    );
                  })
                  ) : (
                  <Card className="p-8 text-center">
                    <Calendar className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-success-900 mb-2">No Days Planned</h3>
                    <p className="text-neutral-600 mb-4">This itinerary doesn't have any days planned yet.</p>
                    <div className="flex justify-center gap-4">
                      <Button 
                        onClick={() => handleGeneratePlan(false)}
                        disabled={isGenerating || !itinerary.startDate || !itinerary.endDate || !itinerary.destinations || itinerary.destinations.length === 0}
                        title={(!itinerary.startDate || !itinerary.endDate) ? "Please set a start and end date first" : (!itinerary.destinations || itinerary.destinations.length === 0) ? "Please add at least one destination first" : "Create an empty day-by-day plan"}
                      >
                        {isGenerating ? 'Creating Plan...' : 'Start Planning'}
                      </Button>
                      <Button variant="secondary" onClick={() => setActiveTab('edit')}>
                        Edit Details
                      </Button>
                    </div>
                  </Card>
                  )}
                </div>
              </DndContext>
            )}

            {/* Budget Breakdown */}
            {activeTab === 'budget' && (
              <Card className="p-6">
                <h3 className="text-xl font-bold mb-6 text-neutral-900">Budget Breakdown</h3>
                <div className="grid grid-cols-1 lg:grid-cols-1 gap-8">
                  <div>
                    <h4 className="font-semibold mb-4 text-neutral-900">Cost Summary</h4>
                    <div className="space-y-3">
                      {itinerary.days && itinerary.days.map(day => {
                        const dailyCost = calculateDailyCost(day, itinerary.days);
                        return (
                          <div key={`cost-day-${day.day}`} className="flex justify-between items-center p-3 bg-neutral-50 rounded-lg">
                            <span className="text-neutral-700">Day {day.day}</span>
                            <span className="font-semibold text-neutral-900">{dailyCost.toLocaleString()} ETB</span>
                          </div>
                        );
                      })}
                      <div className="flex justify-between items-center p-3 bg-neutral-100 border-t border-neutral-200 font-bold rounded-lg">
                        <span className="text-neutral-900">Total ({itinerary.travelers} travelers)</span>
                        <span className="text-neutral-900">{itinerary.totalCost?.toLocaleString() || '0'} ETB</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    {/* <h4 className="font-semibold mb-4 text-neutral-900">Cost Distribution</h4>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm text-neutral-700">Activities</span>
                          <span className="text-sm font-medium text-neutral-900">{costDistribution.activities}%</span>
                        </div>
                        <div className="w-full bg-neutral-100 rounded-full h-2">
                          <div className="bg-neutral-900 h-2 rounded-full" style={{ width: `${costDistribution.activities}%` }}></div>
                        </div>
                      </div> 
                      
                       <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm text-neutral-700">Accommodation</span>
                          <span className="text-sm font-medium text-neutral-900">{costDistribution.accommodation}%</span>
                        </div>
                        <div className="w-full bg-neutral-100 rounded-full h-2">
                          <div className="bg-neutral-700 h-2 rounded-full" style={{ width: `${costDistribution.accommodation}%` }}></div>
                        </div>
                      </div> 
                      
                       <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm text-neutral-700">Transportation</span>
                          <span className="text-sm font-medium text-neutral-900">{costDistribution.transportation}%</span>
                        </div>
                        <div className="w-full bg-neutral-100 rounded-full h-2">
                          <div className="bg-neutral-600 h-2 rounded-full" style={{ width: `${costDistribution.transportation}%` }}></div>
                        </div>
                      </div> 
                     </div> */}
                  </div>
                </div>
              </Card>
            )}

            {/* Edit Details */}
            {activeTab === 'edit' && (
              <Card className="p-8">
                <ItineraryForm itineraryId={id} onUpdate={fetchItinerary} />
              </Card>
            )}
          </div>

          {/* Enhanced Sidebar */}
          <div className="space-y-6">
            <BudgetEstimator itinerary={itinerary} />
            <ExportPanel itinerary={itinerary} onExport={handleExport} />
            
            {/* Quick Actions */}
            <Card className="p-4">
              <h4 className="font-semibold mb-3 text-neutral-900">Quick Actions</h4>
              <div className="space-y-2">
                <Button 
                  onClick={() => handleGeneratePlan(true)}
                  disabled={isGenerating || !itinerary.startDate || !itinerary.endDate || !itinerary.destinations || itinerary.destinations.length === 0}
                  className="w-full"
                  title={(!itinerary.startDate || !itinerary.endDate) ? "Please set dates first" : (!itinerary.destinations || itinerary.destinations.length === 0) ? "Add destinations to get AI suggestions" : "Generate a smart plan with AI"}
                >
                  <Sparkles className="h-4 w-4" />
                  {isGenerating ? 'Generating...' : 'Generate Sample Smart Plan'}
                </Button>
                <Button 
                  variant="secondary"
                  onClick={() => setShowMap(true)}
                  className="w-full"
                >
                  <Route className="h-4 w-4" />
                  View Map
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {/* Map Modal */}
        <MapView 
          itinerary={itinerary} 
          isVisible={showMap} 
          onClose={() => setShowMap(false)} 
        />

        <ShareDialog
          isOpen={!!shareData}
          onClose={() => setShareData(null)}
          shareData={shareData}
        />
      </>
    );
  };

  return (
    <section className="pt-24 pb-8 bg-neutral-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {error && (
          <div className="bg-danger-50 border border-danger-200 text-danger-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}
        
        {id ? renderItineraryDetail() : renderItineraryList()}

        {/* Delete Confirmation Dialog - Moved here to be accessible from both list and detail views */}
        <ConfirmationDialog
          isOpen={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={confirmDeleteItinerary}
          title="Delete Itinerary"
          message={`Are you sure you want to delete "${itineraryToDelete?.name}"? This action cannot be undone.`}
        />

        <ShareDialog
          isOpen={!!shareData}
          onClose={() => setShareData(null)}
          shareData={shareData}
        />
      </div>
    </section>
  );
};

export default ItineraryBuilder;

const ConfirmationDialog = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
        <div className="p-6 border-b border-neutral-100">
          <h3 className="text-xl font-bold text-neutral-900">{title}</h3>
        </div>
        <div className="p-6">
          <p className="text-neutral-700 mb-6">{message}</p>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="danger" onClick={onConfirm}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ShareDialog = ({ isOpen, onClose, shareData }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  if (!isOpen || !shareData) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareData.url);
      setCopied(true);
    } catch (err) {
      console.error('Failed to copy:', err);
      alert('Failed to copy link.');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        onClose();
      } catch (err) {
        if (err.name !== 'AbortError') {
          handleCopy();
        }
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-md transform rounded-2xl bg-white shadow-2xl transition-all" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
          <div className="flex items-center">
            <div className="rounded-full bg-primary-100 p-2 mr-3">
              <Share2 className="h-5 w-5 text-primary-600" />
            </div>
            <h3 className="text-lg font-semibold text-neutral-900">{shareData.title}</h3>
          </div>
          <button onClick={onClose} className="rounded-full p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-6 py-6">
          <p className="text-sm text-neutral-600 mb-4">{shareData.text}</p>
          <div className="flex items-center space-x-2 bg-neutral-100 rounded-lg p-3">
            <input type="text" readOnly value={shareData.url} className="flex-1 bg-transparent text-sm text-neutral-700 outline-none" />
            <button onClick={handleCopy} className={`px-3 py-1 text-sm rounded-md transition-colors ${copied ? 'bg-success-100 text-success-700' : 'bg-neutral-200 hover:bg-neutral-300'}`}>{copied ? 'Copied!' : 'Copy'}</button>
          </div>
        </div>
      </div>
    </div>
  );
};