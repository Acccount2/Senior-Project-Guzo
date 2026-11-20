// Locations screen. It loads Ethiopian locations, groups them by region and
// renders a region filter together with a card grid for every region.
import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { locationsApi } from '../../shared/api/api';
import LoadingSpinner from '../../shared/ui/LoadingSpinner';
import ErrorMessage from '../../shared/ui/ErrorMessage';

const Locations = () => {
  // Location list, request status and the currently selected region filter
  const [locations, setLocations] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [selectedRegion, setSelectedRegion] = React.useState('');

  // Fetches locations for the selected region and reloads when it changes
  const fetchLocations = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await locationsApi.getAll(selectedRegion);
      setLocations(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch locations');
    } finally {
      setLoading(false);
    }
  }, [selectedRegion]);

  React.useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  // Fixed list of Ethiopian regions used by the filter buttons
  const regions = [
    'Amhara', 'Oromia', 'Tigray', 'SNNPR', 'Afar', 'Somali', 
    'Benishangul-Gumuz', 'Gambela', 'Harari', 'Dire Dawa', 'Addis Ababa'
  ];

  // Groups the loaded locations under their region name for rendering
  const locationsByRegion = locations.reduce((acc, location) => {
    if (!acc[location.region]) {
      acc[location.region] = [];
    }
    acc[location.region].push(location);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LoadingSpinner text="Loading locations..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-neutral-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorMessage message={error} onRetry={fetchLocations} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-neutral-900 mb-4">
            Explore by Location
          </h1>
          <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
            Discover amazing destinations across Ethiopia's diverse regions. From the highlands 
            of Amhara to the cultural treasures of Oromia.
          </p>
        </div>

        <div className="mb-8">
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() => setSelectedRegion('')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedRegion === ''
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-neutral-700 border border-neutral-300 hover:bg-neutral-50'
              }`}
            >
              All Regions
            </button>
            {regions.map((region) => (
              <button
                key={region}
                onClick={() => setSelectedRegion(region)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedRegion === region
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-neutral-700 border border-neutral-300 hover:bg-neutral-50'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        {Object.keys(locationsByRegion).length > 0 ? (
          <div className="space-y-12">
            {Object.entries(locationsByRegion).map(([region, regionLocations]) => (
              <div key={region}>
                <h2 className="text-2xl font-bold text-neutral-900 mb-6 flex items-center">
                  <MapPin className="h-6 w-6 text-primary-600 mr-2" />
                  {region} Region
                  <span className="ml-2 text-sm font-normal text-neutral-500">
                    ({regionLocations.length} locations)
                  </span>
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {regionLocations.map((location) => (
                    <Link
                      key={location._id}
                      to={`/locations/${location._id}`}
                      className="group"
                    >
                      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6 hover:shadow-lg transition-all duration-300 group-hover:-translate-y-1">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-neutral-900 group-hover:text-primary-600 transition-colors mb-1">
                              {location.city}
                            </h3>
                            <p className="text-sm text-neutral-600 mb-2">
                              {location.address}
                            </p>
                            <div className="flex items-center text-xs text-neutral-500">
                              <MapPin className="h-3 w-3 mr-1" />
                              <span>
                                {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-lg font-bold text-neutral-900">
                              {location.destinationCount || 0}
                            </span>
                            <p className="text-xs text-neutral-500">destinations</p>
                          </div>
                        </div>

                        <div className="flex items-center text-primary-600 font-medium group-hover:text-primary-700 transition-colors">
                          <span className="text-sm">Explore destinations</span>
                          <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="bg-neutral-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">No locations found</h3>
            <p className="text-neutral-600">
              {selectedRegion 
                ? `No locations found in ${selectedRegion} region.`
                : 'Locations will appear here once they are added to the system.'
              }
            </p>
            {selectedRegion && (
              <button
                onClick={() => setSelectedRegion('')}
                className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                View All Locations
              </button>
            )}
          </div>
        )}

        <div className="mt-16 bg-primary-600 rounded-2xl p-8 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to for Ethiopia with Guzo?</h2>
          <p className="text-primary-100 mb-6 max-w-2xl mx-auto">
            From ancient cities to natural wonders, Ethiopia offers incredible experiences 
            in every region. Start planning your adventure today.
          </p>
          <Link
            to="/destinations"
            className="inline-flex items-center px-6 py-3 bg-white text-primary-600 rounded-lg font-semibold hover:bg-neutral-50 transition-colors"
          >
            View All Destinations
            <ArrowRight className="h-4 w-4 ml-2" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Locations;
