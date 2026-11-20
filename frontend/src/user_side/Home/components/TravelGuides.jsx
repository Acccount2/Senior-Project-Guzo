// Travel guides preview section that shows the latest blog style articles.
// The guide list is static local data rendered as a three column card grid.

import React from 'react';
import { Calendar, ArrowRight } from 'lucide-react';

// Renders the travel guides card grid.
const TravelGuides = () => {
  // Static guide entries with a date, title, excerpt, image, and author.
  const guides = [
    {
      date: 'August 20, 2024',
      title: "Top 5 Ethiopian Festivals You Can't Miss",
      excerpt: 'Lorem ipsum is simply dummy text of the printing and typesetting industry.',
      image: 'festival.jpg',
      author: 'Lorem ipsum'
    },
    {
      date: 'August 18, 2024',
      title: "A Coffee Lover's Guide to Ethiopia",
      excerpt: 'Lorem ipsum is simply dummy text of the printing and typesetting industry.',
      image: 'coffee.jpg',
      author: 'Lorem ipsum'
    },
    {
      date: 'August 15, 2024',
      title: 'Exploring Gems Beyond Addis Ababa',
      excerpt: 'Lorem ipsum is simply dummy text of the printing and typesetting industry.',
      image: 'gam.jpg',
      author: 'Lorem ipsum'
    }
  ];

  return (
    <section className="py-20 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-neutral-900">
            Travel Guides & Tips
          </h2>
          <button className="hidden md:flex items-center text-info-600 hover:text-info-700 font-semibold">
            View all <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {guides.map((guide, index) => (
            <article key={index} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 group">
              <div className="relative">
                <img
                  src={guide.image}
                  alt={guide.title}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center text-sm text-neutral-500 mb-3">
                  <Calendar className="w-4 h-4 mr-2" />
                  {guide.date}
                </div>
                <h3 className="text-xl font-semibold text-neutral-900 mb-3 group-hover:text-info-600 transition-colors duration-200">
                  {guide.title}
                </h3>
                <p className="text-neutral-600 mb-4 leading-relaxed">
                  {guide.excerpt}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500">{guide.author}</span>
                  <button className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200">
                    See More
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TravelGuides;
