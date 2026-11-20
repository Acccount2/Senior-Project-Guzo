// Location detail screen. It loads one location and renders a header, quick
// info panels, its destinations and an interactive leaflet map with markers.
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Navigation, Star, Calendar, Info } from 'lucide-react';
import { locationsApi } from '../../shared/api/api';
import DestinationCard from '../../shared/ui/DestinationCard';
import LoadingSpinner from '../../shared/ui/LoadingSpinner';
import ErrorMessage from '../../shared/ui/ErrorMessage';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const LocationDetail = () => {
  const { id } = useParams();
  // Location payload together with its loading and error states
  const [locationData, setLocationData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  // Fetches the location document and its related data for the route id
  const fetchLocation = React.useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError(null);
      const response = await locationsApi.getById(id);
      console.log("API response:", response.data);
      setLocationData(response.data || null);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.response?.data?.message || 'Failed to fetch location details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  React.useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

  if (loading) return <LoadingSpinner text="Loading location details..." />;
  if (error || !locationData) return <ErrorMessage message={error || 'Location not found'} onRetry={fetchLocation} />;

  // Reads the location fields with defaults so the render never breaks
  const {
    city = 'Unknown City',
    address = 'No address available',
    region = 'Unknown Region',
    latitude = 0,
    longitude = 0,
    destinations = [],
    weather,
    pois = [],
    bestTime,
    tips,
  } = locationData || {};

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="bg-white border-b border-neutral-200 py-4 px-6">
        <Link to="/destinations/locations" className="inline-flex items-center text-neutral-600 hover:text-primary-600">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Locations
        </Link>
      </div>

      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 py-12 flex flex-col md:flex-row items-start md:items-center space-x-6">
          <div className="bg-primary-100 w-24 h-24 rounded-2xl flex items-center justify-center">
            <MapPin className="h-12 w-12 text-primary-600" />
          </div>
          <div className="flex-1 mt-4 md:mt-0">
            <h1 className="text-4xl font-bold text-neutral-900 mb-2">{city}</h1>
            <p className="text-lg text-neutral-600 mb-2">{address}</p>
            <div className="flex items-center space-x-6 text-sm text-neutral-500">
              <Navigation className="h-4 w-4" />
              <span>{region} Region</span>
              <MapPin className="h-4 w-4" />
              <span>{latitude.toFixed(4)}, {longitude.toFixed(4)}</span>
            </div>
            {weather && weather.main && (
              <p className="mt-2 text-neutral-700">
                🌡 {weather.main.temp}°C | {weather.weather?.[0]?.description}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-3 flex items-center space-x-2"><Info className="h-5 w-5 text-primary-600" /> Quick Info</h2>
            <ul className="text-neutral-600 space-y-1">
              <li><strong>Region:</strong> {region}</li>
              <li><strong>Coordinates:</strong> {latitude.toFixed(4)}, {longitude.toFixed(4)}</li>
              <li><strong>Destinations:</strong> {destinations.length}</li>
              <li><strong>Best Time:</strong> {bestTime || 'All year round'}</li>
              <li><strong>Travel Tips:</strong> {tips || 'Check local guides'}</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-3 flex items-center space-x-2"><Calendar className="h-5 w-5 text-primary-600" /> Nearby POIs</h2>
            {pois?.length > 0 ? (
              <ul className="text-neutral-600 space-y-2">
                {pois.map((poi, index) => (
                  <li key={index} className="flex flex-col">
                    <span className="font-medium">{poi.name}</span>
                    <span className="text-sm text-neutral-500">
                      📍 {parseFloat(poi.lat).toFixed(4)}, {parseFloat(poi.lon).toFixed(4)} ({poi.type})
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-neutral-500">No nearby points of interest.</p>
            )}
          </div>
        </div>

        <div className="md:col-span-2 space-y-8">
          <div>
            <h2 className="text-2xl font-bold mb-4">Destinations in {city}</h2>
            {destinations?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                {destinations.map(dest => (
                  <DestinationCard key={dest._id} destination={dest} />
                ))}
              </div>
            ) : (
              <p className="text-neutral-500">No destinations added yet.</p>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Interactive Map</h2>
            <MapContainer center={[latitude, longitude]} zoom={12} className="h-64 w-full rounded-lg">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              <Marker position={[latitude, longitude]}>
                <Popup>
                  <strong>{city}</strong><br />{address}
                </Popup>
              </Marker>

              {destinations?.map(dest => (
                dest.location?.latitude && dest.location?.longitude && (
                  <Marker key={dest._id} position={[dest.location.latitude, dest.location.longitude]}>
                    <Popup>
                      <strong>{dest.name}</strong><br />{dest.shortDescription}
                    </Popup>
                  </Marker>
                )
              ))}

              {pois?.map((poi, index) => (
                <Marker key={`poi-${index}`} position={[parseFloat(poi.lat), parseFloat(poi.lon)]}>
                  <Popup>
                    <strong>{poi.name}</strong><br />
                    Type: {poi.type}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationDetail;
