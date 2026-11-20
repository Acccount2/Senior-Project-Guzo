// Personal information panel. Displays the profile fields and lets the user
// edit and save them through the auth context.
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Save, Edit3, User, Mail, Phone, Globe, Calendar, FileText } from "lucide-react";
import { useAuth } from "../../../shared/context/AuthContext";

// Validation rules for the editable profile fields.
const schema = yup.object({
  firstName: yup.string().required("First name is required").max(50, "First name too long"),
  lastName: yup.string().required("Last name is required").max(50, "Last name too long"),
  phone: yup.string().optional(),
  nationality: yup.string().optional(),
  dateOfBirth: yup.date().optional(),
  bio: yup.string().max(500, "Bio cannot exceed 500 characters").optional(),
});

// Profile editor that switches between a read view and an editable form.
export const PersonalInfo = () => {
  // Tracks whether the form is open for editing.
  const [isEditing, setIsEditing] = useState(false);
  // Tracks the in flight save so the submit button can show a busy state.
  const [isLoading, setIsLoading] = useState(false);
  const { user, updateProfile } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      phone: user?.phone || "",
      nationality: user?.nationality || "",
      dateOfBirth: user?.dateOfBirth ? new Date(user.dateOfBirth) : undefined,
      bio: user?.bio || "",
    },
  });

  // Saves the edited profile and returns to the read view on success.
  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await updateProfile(data);
      setIsEditing(false);
    } catch (error) {
      // Errors are reported by the auth context.
    } finally {
      setIsLoading(false);
    }
  };

  // Restores the saved values and closes the edit view.
  const handleCancel = () => {
    reset();
    setIsEditing(false);
  };

  if (!user) return null;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-neutral-900">Personal Information</h2>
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

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">First Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-neutral-400" />
              </div>
              <input
                {...register("firstName")}
                type="text"
                disabled={!isEditing}
                className="block w-full pl-10 pr-3 py-3 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-neutral-50 disabled:text-neutral-500 transition-all duration-200"
              />
            </div>
            {errors.firstName && (
              <p className="mt-1 text-sm text-danger-600">{errors.firstName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Last Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-neutral-400" />
              </div>
              <input
                {...register("lastName")}
                type="text"
                disabled={!isEditing}
                className="block w-full pl-10 pr-3 py-3 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-neutral-50 disabled:text-neutral-500 transition-all duration-200"
              />
            </div>
            {errors.lastName && (
              <p className="mt-1 text-sm text-danger-600">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">Email Address</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-neutral-400" />
            </div>
            <input
              type="email"
              value={user.email}
              disabled
              className="block w-full pl-10 pr-3 py-3 border border-neutral-300 rounded-xl bg-neutral-50 text-neutral-500"
            />
          </div>
          <p className="mt-1 text-sm text-neutral-500">Email cannot be changed</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Phone Number</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Phone className="h-5 w-5 text-neutral-400" />
              </div>
              <input
                {...register("phone")}
                type="tel"
                disabled={!isEditing}
                className="block w-full pl-10 pr-3 py-3 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-neutral-50 disabled:text-neutral-500 transition-all duration-200"
                placeholder="Enter your phone number"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Nationality</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Globe className="h-5 w-5 text-neutral-400" />
              </div>
              <input
                {...register("nationality")}
                type="text"
                disabled={!isEditing}
                className="block w-full pl-10 pr-3 py-3 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-neutral-50 disabled:text-neutral-500 transition-all duration-200"
                placeholder="Enter your nationality"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">Date of Birth</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="h-5 w-5 text-neutral-400" />
            </div>
            <input
              {...register("dateOfBirth")}
              type="date"
              disabled={!isEditing}
              className="block w-full pl-10 pr-3 py-3 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-neutral-50 disabled:text-neutral-500 transition-all duration-200"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">Bio</label>
          <div className="relative">
            <div className="absolute top-3 left-3 pointer-events-none">
              <FileText className="h-5 w-5 text-neutral-400" />
            </div>
            <textarea
              {...register("bio")}
              rows={4}
              disabled={!isEditing}
              className="block w-full pl-10 pr-3 py-3 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-neutral-50 disabled:text-neutral-500 transition-all duration-200 resize-none"
              placeholder="Tell us about yourself and your travel interests..."
            />
          </div>
          {errors.bio && (
            <p className="mt-1 text-sm text-danger-600">{errors.bio.message}</p>
          )}
        </div>

        {isEditing && (
          <div className="flex space-x-4 pt-4">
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
              Save Changes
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
      </form>
    </div>
  );
};
