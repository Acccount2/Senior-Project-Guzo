import React from 'react';
import { X } from 'lucide-react';
import { assetBase } from '../../../../shared/api/api';

const CulturalHeritageDetailPopup = ({ item, onClose }) => {
  if (!item) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-500 hover:text-neutral-800"
        >
          <X size={24} />
        </button>

        <h2 className="text-2xl font-bold mb-4">{item.title}</h2>
        <p className="text-neutral-600 mb-4">{item.subtitle}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            {item.images && item.images.length > 0 && (
              <img
                src={`${assetBase}${item.images[0].url}`}
                alt={item.title}
                className="w-full h-64 object-cover rounded-lg mb-4"
              />
            )}
            <div className="space-y-2 text-sm">
              <p><strong>Category:</strong> {item.category}</p>
              <p><strong>Region:</strong> {item.region}</p>
              <p><strong>Location:</strong> {item.location}</p>
              <p><strong>Season:</strong> {item.season}</p>
              <p><strong>Duration:</strong> {item.duration}</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-lg mb-2">Overview</h3>
              <p className="text-neutral-700 text-sm">{item.overview}</p>
            </div>
            {item.highlights && item.highlights.length > 0 && (
              <div>
                <h3 className="font-semibold text-lg mb-2">Highlights</h3>
                <ul className="list-disc list-inside text-sm text-neutral-700">
                  {item.highlights.map((h, i) => <li key={i}>{h}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>

        {item.itinerary && item.itinerary.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold text-lg mb-2">Itinerary</h3>
            <div className="space-y-3">
              {item.itinerary.map((day, i) => (
                <div key={i} className="p-3 bg-neutral-50 rounded-md">
                  <p className="font-semibold text-sm">{day.day}</p>
                  <p className="text-xs text-neutral-600">{day.activities.join(', ')}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CulturalHeritageDetailPopup;