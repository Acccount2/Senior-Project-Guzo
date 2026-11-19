import React from 'react';
import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';

const ViewTourModal = ({ isOpen, onClose, tour }) => {
  if (!tour) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tour Details"
      size="md"
    >
      <ModalBody>
        <div className="space-y-3">
          <p><strong>Name:</strong> {tour.name}</p>
          <p><strong>Destination:</strong> {typeof tour.destination === 'string' ? tour.destination : tour.destination?.name}</p>
          <p><strong>Duration:</strong> {tour.duration} days</p>
          <p><strong>Price:</strong> ${tour.price}</p>
          <p><strong>Group Size:</strong> {tour.groupSize?.min || 0} - {tour.groupSize?.max || 0}</p>
          <p><strong>Difficulty:</strong> {tour.difficulty}</p>
          <p><strong>Status:</strong> {tour.isActive ? 'Active' : 'Inactive'}</p>
          <p><strong>Featured:</strong> {tour.isFeatured ? 'Yes' : 'No'}</p>
          <p><strong>Bookings:</strong> {tour.bookingsCount || 0}</p>
          <p><strong>Created At:</strong> {new Date(tour.createdAt).toLocaleDateString()}</p>
        </div>
      </ModalBody>

      <ModalFooter>
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-50"
        >
          Close
        </button>
      </ModalFooter>
    </Modal>
  );
};

export default ViewTourModal;
