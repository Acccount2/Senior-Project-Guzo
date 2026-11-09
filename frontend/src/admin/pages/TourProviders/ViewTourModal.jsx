import React from 'react';
import Button from '../../components/ui/Button';
import { XMarkIcon } from '../../icons'; // Assuming XMarkIcon is available

const ViewTourModal = ({ tour, onClose }) => {
  if (!tour) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{tour.name}</h2>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-700">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold mb-2">Tour Details</h3>
            <p><strong>Destination:</strong> {tour.destination?.name || 'N/A'}</p>
            <p><strong>Duration:</strong> {tour.duration} days</p>
            <p><strong>Price:</strong> ${tour.price}</p>
            <p><strong>Difficulty:</strong> <span className="capitalize">{tour.difficulty}</span></p>
            <p><strong>Status:</strong> {tour.isActive ? 'Active' : 'Inactive'}</p>
            <p><strong>Featured:</strong> {tour.isFeatured ? 'Yes' : 'No'}</p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Group Information</h3>
            <p><strong>Group Size:</strong> {tour.groupSize?.min || 0}-{tour.groupSize?.max || 0}</p>
            <p><strong>Bookings:</strong> {tour.bookingsCount || 0}</p>
            <p><strong>Created:</strong> {new Date(tour.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {tour.shortDescription && (
          <div className="mt-4">
            <h3 className="font-semibold mb-2">Description</h3>
            <p>{tour.shortDescription}</p>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
};

export default ViewTourModal;
