import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Camera,
  Tag,
  DollarSign,
  Star,
  Save,
  Eye,
} from "lucide-react";
import { culturalHeritageApi } from "../../../../shared/api/api"; // Adjust the path as needed

const STEPS = [
  { id: 1, name: "Basic Info", icon: Tag },
  { id: 2, name: "Content", icon: Star },
  { id: 3, name: "Media", icon: Camera },
  { id: 4, name: "Itinerary", icon: Star },
  { id: 5, name: "Review", icon: Eye },
];

const API_BASE_URL = "http://localhost:3001"; // backend URL

const CulturalHeritageForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    // Basic Info
    title: "",
    subtitle: "",
    category: "Religious Festival",
    // Location & Timing
    season: "",
    location: "",
    region: "",
    duration: "",
    exactDates: [],
    // Content
    overview: "",
    highlights: [],
    detailedDescription: "",
    culturalSignificance: "",
    historicalContext: "",
    // Media
    images: [],
    videos: [],
    // Itinerary
    itinerary: [],
    // Practical Info
    practicalInfo: {
      bestViewing: "",
      whatToWear: "",
      photography: "",
      transportation: "",
      bestTimeToVisit: "",
    },
    // Related Experiences
    relatedExperiences: [],
    tags: [],
    // Administrative
    isPublished: false,
    featured: false,
    priority: 0,
  });

  const [uploadedImages, setUploadedImages] = useState([]);
  const [newHighlight, setNewHighlight] = useState("");
  const [newItinerary, setNewItinerary] = useState({
    day: "",
    activities: "",
  });

  // Fetch existing cultural heritage if editing
  useEffect(() => {
    if (isEditMode) fetchCulturalHeritage();
  }, [id]);

  const fetchCulturalHeritage = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await culturalHeritageApi.getById(id);
      // The admin getById route returns the document directly.
      const heritageData = response; 
      setFormData({
        ...heritageData,
        practicalInfo: heritageData.practicalInfo || {}, // Ensure practicalInfo is an object
      });
      setUploadedImages(heritageData.images || []);
    } catch (err) {
      setError("Failed to fetch cultural heritage data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const handleNestedChange = (parent, child, value) =>
    setFormData((prev) => ({
      ...prev,
      [parent]: { ...prev[parent], [child]: value },
    }));

  const handleArrayAdd = (field, value) => {
    if (value.trim())
      setFormData((prev) => ({
        ...prev,
        [field]: [...prev[field], value.trim()],
      }));
  };

  const handleArrayRemove = (field, index) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setUploadedImages((prev) => [...prev, ...files]);
  };

  const handleItineraryAdd = () => {
    if (newItinerary.day.trim() && newItinerary.activities.trim()) {
      const newEntry = {
        day: newItinerary.day.trim(),
        activities: newItinerary.activities.split(',').map(a => a.trim()).filter(Boolean),
      };
      setFormData((prev) => ({
        ...prev,
        itinerary: [...prev.itinerary, newEntry],
      }));
      setNewItinerary({ day: "", activities: "" }); // Reset for next entry
    }
  };

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));
const handleSubmit = async () => {
  setLoading(true);
  setError("");

  try {
    let data;
    if (isEditMode) {
      // For updates, we send JSON. Image handling on update needs a separate flow.
      // We'll filter out any new File objects from the images array for now.
      const updatePayload = {
        ...formData,
        images: uploadedImages.filter(img => !(img instanceof File))
      };
      data = await culturalHeritageApi.update(id, updatePayload);
    } else {
      // For creation, we use FormData to handle image uploads.
      const payload = new FormData();
      Object.keys(formData).forEach((key) => {
        const value = formData[key];
        if (
          [
            "images", "itinerary", "highlights", "exactDates",
            "relatedExperiences", "practicalInfo", "tags"
          ].includes(key)
        ) {
          payload.append(key, JSON.stringify(value || []));
        } else if (typeof value !== "object" || value === null) {
          payload.append(key, value);
        }
      });

      uploadedImages.forEach((file) => {
        if (file instanceof File) payload.append("images", file);
      });

      data = await culturalHeritageApi.create(payload);
    }

    navigate("/admin/cultural-heritage");
  } catch (err) {
    console.error(err);
    setError(err.message || "Failed to submit form");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-info-50 to-indigo-100">
      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-6">
            <h2 className="text-lg font-semibold mb-4">Steps</h2>
            <ol className="space-y-4">
              {STEPS.map((step) => {
                const Icon = step.icon;
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;

                return (
                  <li key={step.id} className="flex items-center space-x-3">
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 ${
                        isCompleted
                          ? "bg-primary-500 text-white"
                          : isActive
                          ? "bg-primary-500 text-white animate-pulse"
                          : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {isCompleted ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                    </div>
                    <span
                      className={`font-medium ${
                        isActive || isCompleted ? "text-slate-900" : "text-slate-500"
                      }`}
                    >
                      {step.name}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>

        {/* Form */}
        <div className="lg:col-span-3">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-8 space-y-8">
            {error && <p className="text-danger-500">{error}</p>}
            {loading && <p>Loading...</p>}

            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold flex items-center">
                  <Tag className="w-6 h-6 mr-2 text-info-600" /> Basic & Location Info
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block mb-2 font-semibold">Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => handleInputChange("title", e.target.value)}
                      className="w-full px-4 py-3 border-2 rounded-2xl"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 font-semibold">Subtitle</label>
                    <input
                      type="text"
                      value={formData.subtitle}
                      onChange={(e) => handleInputChange("subtitle", e.target.value)}
                      className="w-full px-4 py-3 border-2 rounded-2xl"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 font-semibold">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => handleInputChange("category", e.target.value)}
                      className="w-full px-4 py-3 border-2 rounded-2xl"
                    >
                      <option value="Religious Festival">Religious Festival</option>
                      <option value="Cultural Experience">Cultural Experience</option>
                      <option value="Culinary Heritage">Culinary Heritage</option>
                      <option value="Historical Site">Historical Site</option>
                      <option value="Traditional Craft">Traditional Craft</option>
                      <option value="Performing Arts">Performing Arts</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-2 font-semibold">Region</label>
                    <input
                      type="text"
                      value={formData.region}
                      onChange={(e) => handleInputChange("region", e.target.value)}
                      className="w-full px-4 py-3 border-2 rounded-2xl"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 font-semibold">Location</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => handleInputChange("location", e.target.value)}
                      className="w-full px-4 py-3 border-2 rounded-2xl"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 font-semibold">Season</label>
                    <input
                      type="text"
                      value={formData.season}
                      onChange={(e) => handleInputChange("season", e.target.value)}
                      className="w-full px-4 py-3 border-2 rounded-2xl"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 font-semibold">Duration</label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => handleInputChange("duration", e.target.value)}
                      className="w-full px-4 py-3 border-2 rounded-2xl"
                    />
                  </div>
                </div>
                <div>
                  <label className="block mb-2 font-semibold">Overview</label>
                  <textarea
                    rows={4}
                    value={formData.overview}
                    onChange={(e) => handleInputChange("overview", e.target.value)}
                    className="w-full px-4 py-3 border-2 rounded-2xl"
                  />
                </div>
              </div>
            )}

            {/* Step 2: Content */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold flex items-center">
                  <Star className="w-6 h-6 mr-2 text-yellow-600" /> Content & Descriptions
                </h3>
                <div>
                  <label className="block mb-2 font-semibold">Detailed Description</label>
                  <textarea rows={5} value={formData.detailedDescription} onChange={(e) => handleInputChange("detailedDescription", e.target.value)} className="w-full px-4 py-3 border-2 rounded-2xl" />
                </div>
                <div>
                  <label className="block mb-2 font-semibold">Cultural Significance</label>
                  <textarea rows={5} value={formData.culturalSignificance} onChange={(e) => handleInputChange("culturalSignificance", e.target.value)} className="w-full px-4 py-3 border-2 rounded-2xl" />
                </div>
                <div>
                  <label className="block mb-2 font-semibold">Historical Context</label>
                  <textarea rows={5} value={formData.historicalContext} onChange={(e) => handleInputChange("historicalContext", e.target.value)} className="w-full px-4 py-3 border-2 rounded-2xl" />
                </div>
              </div>
            )}

            {/* Step 3: Media */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold flex items-center">
                  <Camera className="w-6 h-6 mr-2 text-pink-600" /> Media
                </h3>
                <div className="border-2 border-dashed border-neutral-300 rounded-lg p-6 text-center">
                  <Camera className="mx-auto h-12 w-12 text-neutral-400" />
                  <div className="mt-4">
                    <label className="cursor-pointer bg-success-600 text-white px-4 py-2 rounded-md hover:bg-success-700">
                      Upload Images
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <p className="mt-2 text-sm text-neutral-600">PNG, JPG, GIF up to 5MB</p>
                </div>
              </div>
            )}

            {/* Step 4: Itinerary & Highlights */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold flex items-center">
                  <Star className="w-6 h-6 mr-2 text-primary-600" /> Itinerary & Highlights
                </h3>

                {/* Highlights */}
                <div>
                  <label className="block mb-2 font-semibold">Highlights</label>
                  {formData.highlights.map((h, i) => (
                    <div key={i} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={h}
                        onChange={(e) => {
                          const newArr = [...formData.highlights];
                          newArr[i] = e.target.value;
                          handleInputChange("highlights", newArr);
                        }}
                        className="flex-1 px-3 py-2 border rounded-2xl"
                      />
                      <button
                        type="button"
                        onClick={() => handleArrayRemove("highlights", i)}
                        className="text-danger-600"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newHighlight}
                      onChange={(e) => setNewHighlight(e.target.value)}
                      className="flex-1 px-3 py-2 border rounded-2xl"
                      placeholder="Add highlight"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        handleArrayAdd("highlights", newHighlight);
                        setNewHighlight("");
                      }}
                      className="bg-success-600 text-white px-4 py-2 rounded-2xl"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Itinerary */}
                <div>
                  <label className="block mb-2 font-semibold">Itinerary</label> 
                  {formData.itinerary.map((item, i) => (
                    <div key={i} className="bg-neutral-100 p-3 rounded-lg mb-2">
                      <div className="flex justify-between items-center">
                        <p className="font-semibold">{item.day}</p>
                        <button
                          type="button"
                          onClick={() => handleArrayRemove("itinerary", i)}
                          className="text-danger-600 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                      <p className="text-sm text-neutral-600">{item.activities.join(', ')}</p>
                    </div>
                  ))}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 border-t pt-4">
                    <input
                      type="text"
                      value={newItinerary.day}
                      onChange={(e) => setNewItinerary(prev => ({ ...prev, day: e.target.value }))}
                      className="px-3 py-2 border rounded-2xl"
                      placeholder="Day (e.g., Day 1)"
                    />
                    <input
                      type="text"
                      value={newItinerary.activities}
                      onChange={(e) => setNewItinerary(prev => ({ ...prev, activities: e.target.value }))}
                      className="px-3 py-2 border rounded-2xl"
                      placeholder="Activities (comma-separated)"
                    />
                  </div>
                  <div className="mt-2">
                      <button
                        type="button"
                        onClick={handleItineraryAdd}
                        className="bg-success-600 text-white px-4 py-2 rounded-2xl w-full"
                      >
                        Add Itinerary Day
                      </button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Review */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold flex items-center">
                  <Eye className="w-6 h-6 mr-2 text-primary-600" /> Review
                </h3>
                <div className="bg-slate-50 rounded-2xl p-6 border space-y-2">
                  <p><strong>Title:</strong> {formData.title}</p>
                  <p><strong>Subtitle:</strong> {formData.subtitle}</p>
                  <p><strong>Category:</strong> {formData.category}</p>
                  <p><strong>Region:</strong> {formData.region}</p>
                  <p><strong>Location:</strong> {formData.location}</p>
                  <p><strong>Duration:</strong> {formData.duration}</p>
                  <p><strong>Season:</strong> {formData.season}</p>
                  <p><strong>Highlights:</strong> {formData.highlights.join(", ")}</p>
                  <p><strong>Itinerary Items:</strong> {formData.itinerary.length}</p>
                  <p><strong>Images:</strong> {uploadedImages.map((f, i) => f.name || f.url).join(", ")}</p>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-6">
            {currentStep > 1 && (
              <button
                onClick={prevStep}
                className="flex items-center px-6 py-3 bg-white border-2 border-slate-300 rounded-2xl hover:border-slate-400"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Previous
              </button>
            )}
            {currentStep < STEPS.length ? (
              <button
                onClick={nextStep}
                className="ml-auto px-8 py-3 bg-gradient-to-r from-primary-500 to-primary-500 text-white rounded-2xl font-semibold shadow-lg"
              >
                Next Step <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="ml-auto px-8 py-3 bg-gradient-to-r from-primary-500 to-teal-600 text-white rounded-2xl font-semibold shadow-lg"
              >
                <Save className="w-4 h-4 mr-2" /> {isEditMode ? "Update" : "Create"} Cultural Heritage
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CulturalHeritageForm;
