// Partners strip that shows the logos of companies the site collaborates with.
// The partner list is static local data rendered as a simple responsive grid.

import React from 'react';

// Renders the partner logos section.
const Partners = () => {
  // Static partner entries with a display name and an emoji logo.
  const partners = [
    { name: 'Partner 1', logo: '🏛️' },
    { name: 'Partner 2', logo: '✈️' },
    { name: 'Partner 3', logo: '🏨' },
    { name: 'Partner 4', logo: '🚗' },
    { name: 'Partner 5', logo: '🎯' }
  ];

  return (
    <section className="py-16 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-neutral-400 mb-8">OUR PARTNERS</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 items-center">
            {partners.map((partner, index) => (
              <div key={index} className="flex flex-col items-center opacity-60 hover:opacity-100 transition-opacity duration-200">
                <div className="text-4xl mb-2">{partner.logo}</div>
                <span className="text-sm text-neutral-500">{partner.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Partners;
