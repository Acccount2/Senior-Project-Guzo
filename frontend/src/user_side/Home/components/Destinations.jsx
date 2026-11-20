// Card grid that highlights popular Ethiopian destinations with a rating badge.
// The destination list is static local data rendered as responsive cards.

import React from 'react';
import { Star } from 'lucide-react';

// Renders the destination grid section.
const Destinations = () => {
  // Static destination entries with a name, a rating, and an image file.
  const destinations = [
    {
      name: 'Lalibela',
      rating: 4.8,
      image: 'lalibela.jpg'
    },
    {
      name: 'Axum',
      rating: 4.9,
      image: 'axum.jpg'
    },
    {
      name: 'Semien Mountain',
      rating: 4.7,
      image: 'simien-mountains.jpg'
    },
    {
      name: 'Gondar Palace',
      rating: 4.6,
      image: 'gondar.jpg'
    },
    {
      name: 'Wenchi',
      rating: 4.9,
      image: 'wenchi.jpg'
    },
    {
      name: 'Bale',
      rating: 4.8,
      image: 'bale.jpg'
    },
    {
      name: 'Harar',
      rating: 4.9,
      image: 'harar.jpg'
    },
    {
      name: 'Tana',
      rating: 4.5,
      image: 'tana.jpg'
    }
  ];

  return (
    <section id="destinations" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">
            TOP BOOK NOW
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {destinations.map((destination, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 group">
              <div className="relative">
                <img
                  src={destination.image}
                  alt={destination.name}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center">
                  <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
                  <span className="text-sm font-medium">{destination.rating}</span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-neutral-900 mb-2">{destination.name}</h3>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <button className="bg-transparent border-2 border-info-600 text-info-600 hover:bg-primary-500 hover:text-white px-8 py-3 rounded-full font-semibold transition-all duration-200">
            See all →
          </button>
        </div>
      </div>
    </section>
  );
};

export default Destinations;
