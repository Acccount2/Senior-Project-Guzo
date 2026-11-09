import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Save, Edit3, Mountain, Palette, Leaf, Camera, Building, Church, Compass, Plane, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../components/contexts/AuthContext';

const travelStyles = [
  { id: 'adventure', label: 'Adventure', icon: Mountain, description: 'Hiking, trekking, extreme sports' },
  { id: 'cultural', label: 'Cultural', icon: Palette, description: 'Museums, traditions, local experiences' },
  { id: 'relaxation', label: 'Relaxation', icon: Leaf, description: 'Peaceful retreats, wellness' },
  { id: 'wildlife', label: 'Wildlife', icon: Camera, description: 'Safari, nature photography' },
  { id: 'historical', label: 'Historical', icon: Building, description: 'Ancient sites, archaeology' },
  { id: 'spiritual', label: 'Spiritual', icon: Church, description: 'Religious sites, meditation' }
];

const budgetOptions = [
  { id: 'budget', label: 'Budget', description: 'Under $50/day', color: 'bg-info-100 text-info-800' },
  { id: 'mid-range', label: 'Mid-range', description: '$50-150/day', color: 'bg-primary-100 text-primary-800' },
  { id: 'luxury', label: 'Luxury', description: '$150+/day', color: 'bg-purple-100 text-purple-800' }
];

export const TravelPreferences = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user, updateProfile } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    reset
  } = useForm({
    defaultValues: {
      travelStyle: user?.preferences.travelStyle || 'cultural',
      budget: user?.preferences.budget || 'mid-range'
    }
  });

  const watchedTravelStyle = watch('travelStyle');
  const watchedBudget = watch('budget');

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await updateProfile({
        preferences: {
          ...user?.preferences,
          travelStyle: data.travelStyle,
          budget: data.budget
        }
      });
      setIsEditing(false);
    } catch (error) {
      // Error handled in context
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
  };

  if (!user) return null;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary-600" />
          <h2 className="text-2xl font-bold text-neutral-900">Travel Profile</h2>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center px-4 py-2 text-sm font-medium text-primary-600 bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors"
          >
            <Edit3 className="w-4 h-4 mr-2" />
            Edit
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-3">Preferred Travel Style</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {travelStyles.map((style) => {
                  const Icon = style.icon;
                  const isSelected = watchedTravelStyle === style.id;

                  return (
                    <label
                      key={style.id}
                      className={`relative flex flex-col p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                        isSelected
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-neutral-200 hover:border-neutral-300 bg-white'
                      } ${!isEditing ? 'cursor-default' : ''}`}
                    >
                      <input
                        {...register('travelStyle')}
                        type="radio"
                        value={style.id}
                        disabled={!isEditing}
                        className="sr-only"
                      />
                      <div className="flex items-center mb-2">
                        <Icon className={`w-6 h-6 ${isSelected ? 'text-primary-600' : 'text-neutral-400'}`} />
                        <span className={`font-medium ${isSelected ? 'text-primary-900' : 'text-neutral-900'}`}>
                          {style.label}
                        </span>
                      </div>
                      <p className={`text-sm ${isSelected ? 'text-primary-700' : 'text-neutral-500'}`}>
                        {style.description}
                      </p>
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-3 h-3 bg-primary-500 rounded-full" />
                      )}
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-3">Budget Range</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {budgetOptions.map((budget) => {
                  const isSelected = watchedBudget === budget.id;
                  return (
                    <label
                      key={budget.id}
                      className={`relative flex flex-col p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                        isSelected
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-neutral-200 hover:border-neutral-300 bg-white'
                      } ${!isEditing ? 'cursor-default' : ''}`}
                    >
                      <input
                        {...register('budget')}
                        type="radio"
                        value={budget.id}
                        disabled={!isEditing}
                        className="sr-only"
                      />
                      <div className="flex items-center justify-between mb-2">
                        <span className={`font-medium ${isSelected ? 'text-primary-900' : 'text-neutral-900'}`}>{budget.label}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${budget.color}`}>{budget.description}</span>
                      </div>
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-3 h-3 bg-primary-500 rounded-full" />
                      )}
                    </label>
                  );
                })}
              </div>
            </div>

            {isEditing && (
              <div className="flex space-x-4 pt-4 border-t border-neutral-200">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center px-6 py-3 bg-gradient-to-r from-primary-500 to-teal-600 text-white font-medium rounded-xl hover:from-primary-600 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 transition-all duration-200"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Save Preferences
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-6 py-3 border border-neutral-300 text-neutral-700 font-medium rounded-xl hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-neutral-500 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-neutral-200 p-5">
              <div className="flex items-center gap-2 mb-3">
                <Compass className="w-5 h-5 text-primary-600" />
                <div className="font-semibold text-neutral-900">Your Travel Persona</div>
              </div>
              <div className="text-sm text-neutral-600">
                <div className="flex items-center justify-between py-2 border-b border-neutral-100">
                  <span>Style</span>
                  <span className="font-medium text-neutral-900 capitalize">{watchedTravelStyle}</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span>Budget</span>
                  <span className="font-medium text-neutral-900 capitalize">{watchedBudget}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-200 p-5">
              <div className="flex items-center gap-2 mb-3">
                <Plane className="w-5 h-5 text-primary-600" />
                <div className="font-semibold text-neutral-900">Quick explore</div>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <Link to="/destinations" className="block px-4 py-3 rounded-xl border border-neutral-200 hover:border-primary-400 hover:bg-primary-50 text-sm font-medium text-neutral-800 transition-colors">Browse Destinations</Link>
                <Link to="/destinations/tours" className="block px-4 py-3 rounded-xl border border-neutral-200 hover:border-primary-400 hover:bg-primary-50 text-sm font-medium text-neutral-800 transition-colors">Explore Tours & Packages</Link>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default TravelPreferences;