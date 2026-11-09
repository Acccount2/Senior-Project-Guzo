import React, { useState } from 'react';
import { Calendar, MapPin, Users, Search, Star } from 'lucide-react';

const BookingWidget = () => {
  const [formData, setFormData] = useState({
    cityRegion: '',
    tourDate: '',
    travelers: 1,
    experienceType: ''
  });

  const cities = ['Addis Ababa', 'Lalibela', 'Axum', 'Bahir Dar', 'Gondar', 'Harar'];
  const experiences = ['Cultural', 'Adventure', 'Historical', 'Wildlife', 'Religious'];

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Booking search:', formData);
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 max-w-4xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 mb-2">Selam!</h2>
        <p className="text-neutral-600">Discover Ethiopia Like Never Before</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* City/Region */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-neutral-700">
              <MapPin className="w-4 h-4 mr-2" />
              City/Region
            </label>
            <select 
              className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-info-500 focus:border-transparent"
              value={formData.cityRegion}
              onChange={(e) => setFormData({...formData, cityRegion: e.target.value})}
            >
              <option value="">Select destination</option>
              {cities.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          {/* Tour Date */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-neutral-700">
              <Calendar className="w-4 h-4 mr-2" />
              Tour Date
            </label>
            <input 
              type="date"
              className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-info-500 focus:border-transparent"
              min={new Date().toISOString().split('T')[0]}
              value={formData.tourDate}
              onChange={(e) => setFormData({...formData, tourDate: e.target.value})}
            />
          </div>

          {/* Travelers */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-neutral-700">
              <Users className="w-4 h-4 mr-2" />
              Travelers
            </label>
            <select 
              className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-info-500 focus:border-transparent"
              value={formData.travelers}
              onChange={(e) => setFormData({...formData, travelers: parseInt(e.target.value)})}
            >
              {[1,2,3,4,5,6,7,8].map(num => (
                <option key={num} value={num}>{num} {num === 1 ? 'Traveler' : 'Travelers'}</option>
              ))}
            </select>
          </div>

          {/* Experience Type */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-neutral-700">
              <Star className="w-4 h-4 mr-2" />
              Experience Type
            </label>
            <select 
              className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-info-500 focus:border-transparent"
              value={formData.experienceType}
              onChange={(e) => setFormData({...formData, experienceType: e.target.value})}
            >
              <option value="">Select experience</option>
              {experiences.map((exp) => (
                <option key={exp} value={exp}>{exp}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-center">
          <button 
            type="submit"
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-8 py-4 rounded-full font-semibold flex items-center justify-center mx-auto transition-all duration-200 transform hover:scale-105"
          >
            <Search className="w-5 h-5 mr-2" />
            Search Tours
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookingWidget;


