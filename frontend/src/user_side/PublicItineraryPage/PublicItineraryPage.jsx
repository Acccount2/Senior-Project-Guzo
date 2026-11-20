// Public itinerary page. It loads a shared itinerary by share id and renders
// each day grouped into morning, afternoon and evening activity slots.
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Calendar, DollarSign, Sun, Sunset, Moon, Package, Clock } from 'lucide-react';

// Small presentational card wrapper used across the page
const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-xl border border-neutral-100 shadow-sm ${className}`}>
    {children}
  </div>
);

const PublicItineraryPage = () => {
  const { shareId } = useParams();
  // Shared itinerary payload together with its loading and error states
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Loads the public itinerary for the share id taken from the route
    const fetchPublicItinerary = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:3001/api/itineraries/share/${shareId}`);
        if (!response.ok) {
          throw new Error('Itinerary not found or is not public.');
        }
        const data = await response.json();
        if (data.success) {
          setItinerary(data.data);
        } else {
          throw new Error(data.message);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (shareId) {
      fetchPublicItinerary();
    }
  }, [shareId]);

  if (loading) {
    return <div className="flex justify-center items-center h-screen bg-neutral-50">Loading...</div>;
  }

  if (error) {
    return <div className="flex justify-center items-center h-screen bg-neutral-50 text-danger-600">{error}</div>;
  }

  if (!itinerary) {
    return null;
  }

  // Splits a day of activities into morning, afternoon and evening buckets
  const categorizeActivitiesByTime = (activities) => {
    // Converts a time string such as 9 30 AM into a 24 hour number
    const get24Hour = (timeStr = '') => {
      const [time, modifier] = timeStr.split(' ');
      let [hours] = time.split(':');
      hours = parseInt(hours, 10);
      if (modifier === 'PM' && hours < 12) hours += 12;
      if (modifier === 'AM' && hours === 12) hours = 0;
      return hours;
    };
    return {
      morning: activities.filter(a => get24Hour(a.time) < 12),
      afternoon: activities.filter(a => get24Hour(a.time) >= 12 && get24Hour(a.time) < 17),
      evening: activities.filter(a => get24Hour(a.time) >= 17),
    };
  };

  return (
    <div className="bg-neutral-50 min-h-screen p-4 sm:p-6 lg:p-8 mt-16">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-neutral-900">{itinerary.name}</h1>
          <p className="text-neutral-600 mt-2">A trip from {new Date(itinerary.startDate).toLocaleDateString()} to {new Date(itinerary.endDate).toLocaleDateString()}</p>
        </header>

        <div className="space-y-8">
          {itinerary.days.map(day => {
            const { morning, afternoon, evening } = categorizeActivitiesByTime(day.activities || []);
            return (
              <Card key={day.day}>
                <div className="p-6 border-b border-neutral-200">
                  <h2 className="text-2xl font-bold text-success-800">Day {day.day}</h2>
                  <p className="text-neutral-500">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                </div>
                <div className="p-6 space-y-6">
                  {[
                    { title: 'Morning', icon: <Sun className="h-5 w-5 text-yellow-500" />, activities: morning },
                    { title: 'Afternoon', icon: <Sunset className="h-5 w-5 text-orange-500" />, activities: afternoon },
                    { title: 'Evening', icon: <Moon className="h-5 w-5 text-indigo-500" />, activities: evening },
                  ].map(slot => (
                    slot.activities.length > 0 && (
                      <div key={slot.title}>
                        <h3 className="font-semibold flex items-center gap-2 mb-3">
                          {slot.icon} {slot.title}
                        </h3>
                        <div className="space-y-3 pl-7 border-l-2 border-neutral-200">
                          {slot.activities.map((activity, index) => (
                            <div key={index} className="relative">
                              <div className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 bg-neutral-300 rounded-full border-2 border-white"></div>
                              <p className="font-medium text-neutral-800">{activity.name}</p>
                              <div className="flex items-center gap-4 text-xs text-neutral-500 mt-1">
                                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {activity.time}</span>
                                <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" /> {activity.cost > 0 ? `${activity.cost} ETB` : 'Free'}</span>
                              </div>
                              {activity.description && <p className="text-sm text-neutral-600 mt-1">{activity.description}</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
        <footer className="text-center mt-12 text-sm text-neutral-500">
          <p>This itinerary was created with Guzo.</p>
          <Link to="/" className="text-success-700 hover:underline">Plan your own trip</Link>
        </footer>
      </div>
    </div>
  );
};

export default PublicItineraryPage;
