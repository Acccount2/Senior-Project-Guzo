import React, { useState, useEffect, useMemo } from 'react';
import { adminTestimonialsApi } from '../../../shared/api/api.js';
import toast from 'react-hot-toast';
import { Loader, Check, X, Star, Trash2, Award, Clock, MessageSquare, Eye, Calendar, Users, BookOpen, Sparkles, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TestimonialListItem = ({ testimonial, onUpdate, onDelete, onView }) => {
  const { _id, name, rating, title, trip, status, isFeatured, createdAt } = testimonial;

  const handleStatusChange = async (newStatus) => {
    await onUpdate(_id, { status: newStatus });
  };

  const handleToggleFeature = async () => {
    if (status !== 'approved') {
      toast.error('Only approved testimonials can be featured.');
      return;
    }
    await onUpdate(_id, { isFeatured: !isFeatured });
  };

  const statusStyles = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    approved: 'bg-success-100 text-success-800 border-success-300',
    rejected: 'bg-danger-100 text-danger-800 border-danger-300',
  };

  return (
    <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="bg-white rounded-xl shadow-sm border border-neutral-200 hover:shadow-md transition-shadow duration-300">
      <div className="p-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 bg-neutral-200 rounded-full flex items-center justify-center font-bold text-lg text-neutral-600">
            {name.charAt(0)}
          </div>
          <div>
            <h4 className="font-semibold text-neutral-800">{title}</h4>
            <p className="text-sm text-neutral-500">by {name} for "{trip}"</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className={`text-xs font-medium px-2.5 py-1 rounded-full border ${statusStyles[status]}`}>
            {status}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onView(testimonial)} className="p-2 text-neutral-500 rounded-full hover:bg-neutral-100 hover:text-neutral-800 transition-colors"><Eye size={16} /></button>
            {status === 'pending' && (
              <>
                <button onClick={() => handleStatusChange('approved')} className="p-2 bg-success-100 text-success-600 rounded-full hover:bg-success-200 transition-colors"><Check size={16} /></button>
                <button onClick={() => handleStatusChange('rejected')} className="p-2 bg-danger-100 text-danger-600 rounded-full hover:bg-danger-200 transition-colors"><X size={16} /></button>
              </>
            )}
            {status === 'approved' && (
              <button onClick={handleToggleFeature} className={`p-2 rounded-full transition-colors ${isFeatured ? 'bg-yellow-400 text-white' : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'}`}>
                <Award size={16} />
              </button>
            )}
            <button onClick={() => onDelete(_id)} className="p-2 text-neutral-500 rounded-full hover:bg-danger-100 hover:text-danger-500 transition-colors">
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const TestimonialDetailModal = ({ testimonial, onClose }) => {
  if (!testimonial) return null;

  const { name, location, rating, title, text, trip, fullExperience, createdAt } = testimonial;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 200 }}
        className="bg-neutral-50 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-neutral-200">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-neutral-900">{title}</h2>
              <p className="text-neutral-600">Feedback for "{trip}"</p>
            </div>
            <button onClick={onClose} className="p-2 text-neutral-500 rounded-full hover:bg-neutral-200 transition-colors">
              <X size={20} />
            </button>
          </div>
          <div className="flex items-center gap-6 mt-4 text-sm text-neutral-600">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-neutral-200 rounded-full flex items-center justify-center font-bold text-neutral-600">{name.charAt(0)}</div>
              <span>{name} from {location || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-1">
              {Array(rating || 0).fill(0).map((_, i) => (
                <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={14} />
              <span>{new Date(createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          <div>
            <h4 className="font-semibold text-neutral-800 mb-2">Summary</h4>
            <p className="text-neutral-700 bg-white p-4 rounded-lg border">{text}</p>
          </div>

          {fullExperience?.detailedReview && (
            <div>
              <h4 className="font-semibold text-neutral-800 mb-2 flex items-center gap-2"><BookOpen size={16} /> Detailed Experience</h4>
              <p className="text-neutral-700 leading-relaxed bg-white p-4 rounded-lg border">{fullExperience.detailedReview}</p>
            </div>
          )}

          {fullExperience?.travelerTips && (
            <div className="bg-success-50 border border-success-200 rounded-xl p-4">
              <h4 className="font-semibold text-success-800 mb-2 flex items-center gap-2"><Check size={16} /> Traveler Tips</h4>
              <p className="text-success-700">{fullExperience.travelerTips}</p>
            </div>
          )}

          {fullExperience?.highlights && fullExperience.highlights.length > 0 && (
            <div>
              <h4 className="font-semibold text-neutral-800 mb-2 flex items-center gap-2"><Sparkles size={16} /> Highlights</h4>
              <div className="flex flex-wrap gap-2">
                {fullExperience.highlights.map((highlight, index) => (
                  <span key={index} className="bg-neutral-200 text-neutral-800 text-xs font-medium px-2.5 py-1 rounded-full">{highlight}</span>
                ))}
              </div>
            </div>
          )}

          {fullExperience?.photos && fullExperience.photos.length > 0 && (
            <div>
              <h4 className="font-semibold text-neutral-800 mb-2 flex items-center gap-2"><Camera size={16} /> Photos</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {fullExperience.photos.map((photo, index) => (
                  <img key={index} src={photo.url} alt={photo.alt || title} className="w-full h-28 object-cover rounded-lg border" />
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            {fullExperience?.duration && <div className="bg-white p-3 rounded-lg border"><strong className="block text-neutral-500">Duration</strong> {fullExperience.duration}</div>}
            {fullExperience?.accommodation && <div className="bg-white p-3 rounded-lg border"><strong className="block text-neutral-500">Accommodation</strong> {fullExperience.accommodation}</div>}
            {fullExperience?.groupSize && <div className="bg-white p-3 rounded-lg border"><strong className="block text-neutral-500">Group Size</strong> {fullExperience.groupSize}</div>}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const TestimonialManagement = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTestimonial, setSelectedTestimonial] = useState(null);

  const handleViewDetails = (testimonial) => {
    setSelectedTestimonial(testimonial);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    // Delay clearing to allow for exit animation
    setTimeout(() => setSelectedTestimonial(null), 300);
  };

  const fetchTestimonials = async () => {
    setLoading(true);
    try {
      const response = await adminTestimonialsApi.getAll(); // This returns the full axios response
      if (response.data.success) {
        setTestimonials(response.data.data); // Access the nested data array
      }
    } catch (error) {
      toast.error("Failed to fetch testimonials.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const handleUpdate = async (id, updates) => {
    try {
      let response;
      if ('status' in updates) {
        response = await adminTestimonialsApi.updateStatus(id, { status: updates.status });
      } else if ('isFeatured' in updates) {
        response = await adminTestimonialsApi.toggleFeature(id);
      }

      if (response.data.success) {
        toast.success('Testimonial updated!');
        setTestimonials(prev => prev.map(t => t._id === id ? response.data.data : t));
      } else {
        toast.error(response.data.message || 'Update failed.');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this testimonial?')) {
      try {
        const response = await adminTestimonialsApi.delete(id);
        if (response.data.success) {
          toast.success('Testimonial deleted.');
          setTestimonials(prev => prev.filter(t => t._id !== id));
        } else {
          toast.error(response.data.message || 'Failed to delete testimonial.');
        }
      } catch (error) {
        toast.error('Failed to delete testimonial.');
      }
    }
  };

  const filteredTestimonials = useMemo(() => {
    return testimonials.filter(t => t.status === activeTab);
  }, [testimonials, activeTab]);

  const counts = useMemo(() => ({
    pending: testimonials.filter(t => t.status === 'pending').length,
    approved: testimonials.filter(t => t.status === 'approved').length,
    rejected: testimonials.filter(t => t.status === 'rejected').length,
  }), [testimonials]);

  const tabs = [
    { name: 'Pending', status: 'pending' },
    { name: 'Approved', status: 'approved' },
    { name: 'Rejected', status: 'rejected' },
  ];

  return (
    <div className="p-6 bg-neutral-50 min-h-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900">Testimonial Management</h1>
        <p className="text-neutral-600 mt-1">Review, approve, and feature traveler feedback.</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-neutral-200 mb-6">
        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
          {tabs.map(tab => (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.status)}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.status
                  ? 'border-success-600 text-success-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
              }`}
            >
              {tab.name}
              {counts[tab.status] > 0 && (
                <span className={`ml-2 py-0.5 px-2 rounded-full text-xs font-medium ${
                  activeTab === tab.status ? 'bg-success-100 text-success-600' : 'bg-neutral-100 text-neutral-600'
                }`}>
                  {counts[tab.status]}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div>
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader className="animate-spin text-success-600" size={32} />
          </div>
        ) : (
          <AnimatePresence>
            {filteredTestimonials.length > 0 ? (
              <div className="space-y-4">
                {filteredTestimonials.map(testimonial => (
                  <TestimonialListItem
                    key={testimonial._id}
                    testimonial={testimonial}
                    onUpdate={handleUpdate}
                    onDelete={handleDelete}
                    onView={handleViewDetails}
                  />
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-20 bg-white rounded-xl border border-dashed"
              >
                <MessageSquare className="mx-auto h-12 w-12 text-neutral-400" />
                <h3 className="mt-2 text-lg font-medium text-neutral-900">No {activeTab} testimonials</h3>
                <p className="mt-1 text-sm text-neutral-500">There is no feedback in this category right now.</p>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <TestimonialDetailModal
            testimonial={selectedTestimonial}
            onClose={handleCloseModal}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default TestimonialManagement;