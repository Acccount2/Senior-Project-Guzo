import React, { useState, useEffect } from 'react';
import { Star, Send, Loader, CheckCircle, Info, BookOpen, Edit, ImagePlus, X, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { userTestimonialsApi } from '../../../shared/api/api';
import toast from 'react-hot-toast';

// Interactive star selector that highlights the hovered or chosen rating and shows a matching label.
const StarRating = ({ rating, setRating }) => {
  const [hover, setHover] = useState(0);
  const labels = { 1: "Poor", 2: "Fair", 3: "Good", 4: "Very Good", 5: "Excellent" };

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex items-center">
        {[...Array(5)].map((_, index) => {
          const ratingValue = index + 1;
          return (
            <button
              type="button"
              key={ratingValue}
              onClick={() => setRating(ratingValue)}
              onMouseEnter={() => setHover(ratingValue)}
              onMouseLeave={() => setHover(0)}
              className="p-1 transition-transform duration-200 ease-in-out transform hover:scale-125"
            >
              <Star
                className={`w-8 h-8 transition-colors duration-200 ${
                  ratingValue <= (hover || rating) ? 'text-yellow-400 fill-current' : 'text-neutral-300'
                }`}
              />
            </button>
          );
        })}
      </div>
      {rating > 0 && <p className="text-sm font-medium text-success-600">{labels[rating]}</p>}
    </div>
  );
};

// Feedback form. Collects a trip review with an optional detailed section and photos, then submits it for review.
const FeedbackForm = () => {
  const [formData, setFormData] = useState({
    trip: '',
    rating: 0,
    title: '',
    text: '',
    location: '',
    fullExperience: {
      duration: '',
      // Stored as a comma separated string so the highlights can be edited in a single input.
      highlights: '',
      detailedReview: '',
      travelerTips: '',
    },
  });
  const [photos, setPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Updates a top level form field as the user types.
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Updates a nested field inside the optional detailed section.
  const handleFullExperienceChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      fullExperience: { ...prev.fullExperience, [name]: value },
    }));
  };

  // Adds selected photos while enforcing the limit of five.
  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    if (photos.length + files.length > 5) {
      toast.error("You can upload a maximum of 5 photos.");
      return;
    }
    setPhotos(prev => [...prev, ...files]);
  };

  // Removes a single selected photo by its index.
  const removePhoto = (index) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  // Validates the required fields, builds the multipart payload and submits the feedback.
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.rating === 0) {
      toast.error("Please provide a star rating.");
      return;
    }
    if (!formData.trip) {
      toast.error("Please enter the name of the trip you're reviewing.");
      return;
    }

    setSubmitting(true);
    
    const submissionData = new FormData();
    Object.keys(formData).forEach(key => {
      if (key === 'fullExperience') {
        Object.keys(formData.fullExperience).forEach(expKey => {
          submissionData.append(`fullExperience[${expKey}]`, formData.fullExperience[expKey]);
        });
      } else {
        submissionData.append(key, formData[key]);
      }
    });
    photos.forEach(photo => submissionData.append('photos', photo));

    try {
      const response = await userTestimonialsApi.create(submissionData);
      if (response.data.success) {
        toast.success("Thank you! Your feedback has been submitted for review.");
        setFormData({
          // Clear every field back to its initial value.
          trip: '', rating: 0, title: '', text: '', location: '',
          fullExperience: { duration: '', detailedReview: '', travelerTips: '', highlights: '' },
        });
        setPhotos([]);
      } else {
        toast.error(response.data.message || "Submission failed. Please try again.");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred during submission.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white p-8 rounded-2xl shadow-lg border border-neutral-100"
    >
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-neutral-900 flex items-center gap-3">
          <Edit size={28} className="text-success-600" />
          Share Your Adventure
        </h2>
        <p className="text-neutral-600 mt-2">Your stories inspire other travelers. We'd love to hear about your trip!</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Trip name and the origin the traveler came from. */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="trip" className="block text-sm font-bold text-neutral-700 mb-2">Which trip are you reviewing?</label>
            <input type="text" id="trip" name="trip" value={formData.trip} onChange={handleInputChange} required placeholder="e.g., 'Lalibela & Simien Mountains'" className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-success-500 transition" />
          </div>
          <div>
            <label htmlFor="location" className="block text-sm font-bold text-neutral-700 mb-2">Where did you travel from?</label>
            <input type="text" id="location" name="location" value={formData.location} onChange={handleInputChange} placeholder="e.g., 'United States'" className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-success-500 transition" />
          </div>
        </div>

        {/* Star rating picker. */}
        <div>
          <label className="block text-sm font-bold text-neutral-700 mb-2">How was your experience?</label>
          <StarRating rating={formData.rating} setRating={(r) => setFormData(p => ({ ...p, rating: r }))} />
        </div>

        {/* Review title and the main review text. */}
        <div className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-bold text-neutral-700 mb-2">Give your review a title</label>
            <input type="text" id="title" name="title" value={formData.title} onChange={handleInputChange} required placeholder="e.g., 'An Unforgettable Adventure!'" className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-success-500 transition" />
          </div>
          <div>
            <label htmlFor="text" className="block text-sm font-bold text-neutral-700 mb-2">Your review</label>
            <textarea id="text" name="text" value={formData.text} onChange={handleInputChange} required rows="4" placeholder="Share some highlights of your trip. What did you enjoy the most?" className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-success-500 transition"></textarea>
          </div>
        </div>

        {/* Optional section for highlights, duration, a longer story, tips and photos. */}
        <div className="space-y-6 pt-6 border-t border-neutral-200">
          <h3 className="text-xl font-bold text-neutral-800 flex items-center gap-2">
            <BookOpen size={20} />
            Add More Details (Optional)
          </h3>
          <div>
            <label htmlFor="highlights" className="block text-sm font-bold text-neutral-700 mb-2">Trip Highlights</label>
            <input type="text" id="highlights" name="highlights" value={formData.fullExperience.highlights} onChange={handleFullExperienceChange} placeholder="e.g., Rock-hewn churches, Simien trekking" className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-success-500 transition" />
            <p className="text-xs text-neutral-500 mt-1">Separate highlights with a comma.</p>
          </div>
          <div>
            <label htmlFor="duration" className="block text-sm font-bold text-neutral-700 mb-2">Trip Duration</label>
            <input type="text" id="duration" name="duration" value={formData.fullExperience.duration} onChange={handleFullExperienceChange} placeholder="e.g., '12 days'" className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-success-500 transition" />
          </div>
          <div>
            <label htmlFor="detailedReview" className="block text-sm font-bold text-neutral-700 mb-2">Detailed Experience</label>
            <textarea id="detailedReview" name="detailedReview" value={formData.fullExperience.detailedReview} onChange={handleFullExperienceChange} rows="6" placeholder="Provide a more in-depth story about your journey. What were the most memorable moments?" className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-success-500 transition"></textarea>
          </div>
          <div>
            <label htmlFor="travelerTips" className="block text-sm font-bold text-neutral-700 mb-2">Traveler Tips</label>
            <textarea id="travelerTips" name="travelerTips" value={formData.fullExperience.travelerTips} onChange={handleFullExperienceChange} rows="3" placeholder="Any tips for future travelers? (e.g., what to pack, best time for photos, etc.)" className="w-full p-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-success-500 transition"></textarea>
          </div>
          <div>
            <label className="block text-sm font-bold text-neutral-700 mb-2">Add Photos (up to 5)</label>
            <div className="mt-2 flex items-center justify-center px-6 pt-5 pb-6 border-2 border-neutral-300 border-dashed rounded-lg">
              <div className="space-y-1 text-center">
                <ImagePlus className="mx-auto h-12 w-12 text-neutral-400" />
                <div className="flex text-sm text-neutral-600">
                  <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-success-600 hover:text-success-500 focus-within:outline-none">
                    <span>Upload files</span>
                    <input id="file-upload" name="photos" type="file" className="sr-only" multiple accept="image/*" onChange={handlePhotoChange} />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-neutral-500">PNG, JPG, GIF up to 10MB</p>
              </div>
            </div>
            {photos.length > 0 && (
              <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                {photos.map((file, index) => (
                  <div key={index} className="relative group">
                    <img src={URL.createObjectURL(file)} alt={`preview ${index}`} className="h-24 w-24 object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="absolute top-0 right-0 -mt-2 -mr-2 bg-danger-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Note about review and the submit button. */}
        <div className="flex justify-end items-center gap-4 pt-6 border-t border-neutral-200">
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            <Info size={16} />
            <p>Your feedback will be reviewed by our team before publishing.</p>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-success-600 text-white font-semibold rounded-lg hover:bg-success-700 transition-colors shadow-md hover:shadow-lg disabled:bg-neutral-400 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader className="animate-spin" size={20} />
                Submitting...
              </>
            ) : (
              <>
                <Send size={20} />
                Submit Feedback
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default FeedbackForm;
