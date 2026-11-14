import React, { useRef, useState } from "react";
import { Camera, MapPin, Calendar, Globe } from "lucide-react";
import { useAuth } from "../../../shared/context/AuthContext";
import api, { assetBase } from "../../../shared/api/api"; // Import the configured api instance and assetBase

export const ProfileHeader = () => {
  const { user, refreshUser } = useAuth(); // Use refreshUser to get latest user data
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  if (!user) return null;

  const memberSince = new Date(user.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  });
  
  // Show total favorites based on current arrays for immediate UI feedback, fallback to backend counts
  const arrTotal = (user.preferences?.favoriteDestinations?.length || 0) + (user.preferences?.favoriteTours?.length || 0);
  const totalFavorites = arrTotal || (user.preferences?.favoriteCounts?.total || 0);

  // Handle file selection and upload
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
  
    const formData = new FormData();
    formData.append("avatar", file);
  
    try {
      setUploading(true);
      // Use the configured api instance which handles base URL and auth headers
      await api.put("/auth/profile/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
  
      // Refresh the user context to get the new avatar URL
      await refreshUser();
    } catch (err) {
      console.error("Avatar upload failed:", err);
      // toast.error("Avatar upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };
  
  // Trigger hidden file input when the camera button is clicked
  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      {/* Cover Image */}
      <div className="h-48 bg-gradient-to-r from-primary-500 to-teal-600 relative">
        <div className="absolute inset-0 bg-black/20" />
        <img
          src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=2070&q=80"
          alt="Cover"
          className="w-full h-full object-cover mix-blend-overlay"
        />
      </div>

      {/* Profile Info */}
      <div className="px-6 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:space-x-6">
          {/* Avatar */}
          <div className="relative -mt-16 mb-4 sm:mb-0">
            <div className="w-32 h-32 rounded-2xl bg-white p-1 shadow-lg">
              {user.avatar ? (
                <img
                  src={user.avatar.startsWith('http') ? user.avatar : `${assetBase}${user.avatar}`}
                  alt={user.fullName}
                  className="w-full h-full rounded-xl object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-xl bg-gradient-to-br from-primary-500 to-teal-600 flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">
                    {user.firstName[0]}
                    {user.lastName[0]}
                  </span>
                </div>
              )}
            </div>
            
            {/* Upload Button */}
            <button 
              onClick={handleUploadClick} 
              disabled={uploading}
              className="absolute bottom-2 right-2 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow"
            >
              <Camera className="w-4 h-4 text-neutral-600" />
            </button>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            </div>

          {/* User Info */} 
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">
              {user.firstName} {user.lastName}
            </h1>
            <p className="text-neutral-600 mb-4">{user.bio || "Ethiopian explorer and culture enthusiast"}</p>

            <div className="flex flex-wrap gap-4 text-sm text-neutral-500">
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                Member since {memberSince}
              </div>
              {user.nationality && (
                <div className="flex items-center">
                  <Globe className="w-4 h-4 mr-1" />
                  {user.nationality}
                </div>
              )}
              <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {totalFavorites} favorite items
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex space-x-8 mt-4 sm:mt-0">
            {/* <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">{totalFavorites}</div>
              <div className="text-sm text-neutral-500">Favorites</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">{user.visitedPlacesCount || 0}</div>
              <div className="text-sm text-neutral-500">Visited</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">5</div>
              <div className="text-sm text-neutral-500">Reviews</div>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;