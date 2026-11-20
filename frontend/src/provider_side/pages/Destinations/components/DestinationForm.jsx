import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { providerSideApi, categoriesApi, locationsApi } from "../../../../shared/api/api";
import { ArrowLeft, ArrowRight, Check, Camera, MapPin, Calendar, Clock, Star, Tag, DollarSign, Save, Eye, UploadCloud, X } from "lucide-react";

// Ordered steps shown in the sidebar of the destination wizard
const STEPS = [
  { id: 1, name: "Basic Info", icon: MapPin },
  { id: 2, name: "Location", icon: Tag },
  { id: 3, name: "Features", icon: Star },
  { id: 4, name: "Media", icon: Camera },
  { id: 5, name: "Review", icon: Eye },
];

// Multi step form for creating or editing a destination in the provider portal.
// It collects basic info, location, features, and media, then sends the result
// to the backend as multipart form data.
function DestinationForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  // Current wizard step and the full destination form model
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    shortDescription: "",
    region: "",
    category: "",
    location: "",
    features: [],
    highlights: [],
    bestTimeToVisit: "",
    isActive: true,
  });

  // Selected images, lookup options, and load and error state
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Loads the global category and location options once on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, locRes] = await Promise.all([
          categoriesApi.getAll(),
          locationsApi.getAll(),
        ]);
        setCategories(catRes.data || []);
        setLocations(locRes.data || []);
      } catch (err) {
        console.error("Failed to fetch categories/locations:", err);
      }
    };
    fetchData();
  }, []);

  // When editing, loads the destination and fills the form with its values
  useEffect(() => {
    if (isEditMode) {
      setLoading(true);
      providerSideApi.destinations.getById(id)
        .then((res) => {
          const d = res.data;
          setFormData({
            name: d.name || "",
            description: d.description || "",
            shortDescription: d.shortDescription || "",
            region: d.region || "",
            category: d.category?._id || "",
            location: d.location?._id || "",
            features: d.features || [],
            highlights: d.highlights || [],
            bestTimeToVisit: d.bestTimeToVisit || "",
            isActive: d.isActive ?? true,
          });
          setImages(d.images || []);
        })
        .catch(() => setError("Failed to fetch destination"))
        .finally(() => setLoading(false));
    }
  }, [id, isEditMode]);

  // Updates a single field of the destination form model
  const handleInputChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

  // Moves the wizard forward or backward by one step
  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  // Appends newly picked files to the current image list
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setImages((prev) => [...prev, ...files]);
  };

  // Removes one image from the image list by index
  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Validates, builds the multipart payload, and creates or updates the record
  const handleSubmit = async () => {
    if (!formData.category || !formData.location) {
      setError("Please select a category and a location.");
      // Return to the step that holds the missing fields
      setCurrentStep(2);
      return;
    }

    const payload = new FormData();

    Object.keys(formData).forEach((key) => {
      if (key !== 'images' && key !== 'features' && key !== 'highlights') {
        if (key === 'category') {
          // The category id is sent under the categories key expected by the API
          payload.append('categories', formData[key]);
        } else {
          payload.append(key, formData[key]);
        }
      }
    });

    // Array fields are serialised before they are appended
    payload.append('features', JSON.stringify(formData.features || []));
    payload.append('highlights', JSON.stringify(formData.highlights || []));

    const newFiles = images.filter((img) => img instanceof File);
    newFiles.forEach((file) => {
      payload.append('images', file);
    });

    setLoading(true);
    setError("");

    try {
      if (isEditMode) {
        const existingImages = images.filter((img) => !(img instanceof File));
        payload.append('existingImages', JSON.stringify(existingImages));
        await providerSideApi.destinations.update(id, payload);
      } else {
        await providerSideApi.destinations.create(payload);
      }
      navigate("/provider/destinations");
    } catch (err) {
      console.error(err);
      setError("Failed to submit the form");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-info-50 to-indigo-100">
      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-4 gap-8">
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
                    <span className={`font-medium ${isActive || isCompleted ? "text-slate-900" : "text-slate-500"}`}>
                      {step.name}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>

        <div className="lg:col-span-3">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-8 space-y-8">
            {error && <p className="text-danger-500">{error}</p>}
            {loading && <p>Loading...</p>}

            {currentStep === 1 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold flex items-center"><MapPin className="w-6 h-6 mr-2 text-info-600" /> Basic Information</h3>
                <div><label className="block mb-2 font-semibold">Name *</label><input type="text" value={formData.name} onChange={(e) => handleInputChange("name", e.target.value)} className="w-full px-4 py-3 border-2 rounded-2xl" /></div>
                <div><label className="block mb-2 font-semibold">Description *</label><textarea rows={4} value={formData.description} onChange={(e) => handleInputChange("description", e.target.value)} className="w-full px-4 py-3 border-2 rounded-2xl" /></div>
                <div><label className="block mb-2 font-semibold">Short Description</label><input type="text" value={formData.shortDescription} onChange={(e) => handleInputChange("shortDescription", e.target.value)} className="w-full px-4 py-3 border-2 rounded-2xl" /></div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold flex items-center"><Tag className="w-6 h-6 mr-2 text-purple-600" /> Location</h3>
                <div><label className="block mb-2 font-semibold">Region *</label><input type="text" value={formData.region} onChange={(e) => handleInputChange("region", e.target.value)} className="w-full px-4 py-3 border-2 rounded-2xl" /></div>
                <div><label className="block mb-2 font-semibold">Location *</label><select value={formData.location} onChange={(e) => handleInputChange("location", e.target.value)} className="w-full px-4 py-3 border-2 rounded-2xl"><option value="">Select Location</option>{locations.map((loc) => (<option key={loc._id} value={loc._id}>{loc.city} - {loc.region}</option>))}</select></div>
                <div><label className="block mb-2 font-semibold">Category *</label><select value={formData.category} onChange={(e) => handleInputChange("category", e.target.value)} className="w-full px-4 py-3 border-2 rounded-2xl"><option value="">Select Category</option>{categories.map((cat) => (<option key={cat._id} value={cat._id}>{cat.name}</option>))}</select></div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold flex items-center">
                  <Star className="w-6 h-6 mr-2 text-yellow-600" /> Features
                </h3>

                <div>
                  <label className="block mb-2 font-semibold">
                    Features
                  </label>
                  <div className="border-2 rounded-2xl p-3 min-h-[60px]">
                    <div className="flex flex-wrap gap-2 mb-2">
                      {formData.features.map((feature, index) => (
                        <span
                          key={index}
                          className="bg-info-100 text-info-800 px-3 py-1 rounded-full text-sm flex items-center"
                        >
                          {feature}
                          <button
                            type="button"
                            onClick={() => {
                              const newFeatures = formData.features.filter((_, i) => i !== index);
                              handleInputChange("features", newFeatures);
                            }}
                            className="ml-2 text-info-600 hover:text-info-800"
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                    <input
                      type="text"
                      placeholder="Type a feature and press Enter or comma"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',') {
                          e.preventDefault();
                          const value = e.target.value.trim();
                          if (value && !formData.features.includes(value)) {
                            handleInputChange("features", [...formData.features, value]);
                            e.target.value = '';
                          }
                        }
                      }}
                      className="w-full border-0 focus:ring-0 focus:outline-none"
                    />
                  </div>
                  <p className="text-sm text-neutral-500 mt-1">
                    Press Enter or comma to add a feature
                  </p>
                </div>

                <div>
                  <label className="block mb-2 font-semibold">
                    Highlights
                  </label>
                  <div className="border-2 rounded-2xl p-3 min-h-[60px]">
                    <div className="flex flex-wrap gap-2 mb-2">
                      {formData.highlights.map((highlight, index) => (
                        <span
                          key={index}
                          className="bg-success-100 text-success-800 px-3 py-1 rounded-full text-sm flex items-center"
                        >
                          {highlight}
                          <button
                            type="button"
                            onClick={() => {
                              const newHighlights = formData.highlights.filter((_, i) => i !== index);
                              handleInputChange("highlights", newHighlights);
                            }}
                            className="ml-2 text-success-600 hover:text-success-800"
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                    <input
                      type="text"
                      placeholder="Type a highlight and press Enter or comma"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',') {
                          e.preventDefault();
                          const value = e.target.value.trim();
                          if (value && !formData.highlights.includes(value)) {
                            handleInputChange("highlights", [...formData.highlights, value]);
                            e.target.value = '';
                          }
                        }
                      }}
                      className="w-full border-0 focus:ring-0 focus:outline-none"
                    />
                  </div>
                  <p className="text-sm text-neutral-500 mt-1">
                    Press Enter or comma to add a highlight
                  </p>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold flex items-center"><Camera className="w-6 h-6 mr-2 text-pink-600" /> Media</h3>
                <div className="border-2 border-dashed border-neutral-300 rounded-lg p-6 text-center">
                  <UploadCloud className="mx-auto h-12 w-12 text-neutral-400" />
                  <label className="cursor-pointer mt-4 inline-block bg-success-600 text-white px-4 py-2 rounded-md hover:bg-success-700">
                    <>
                      Upload Images
                      <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </>
                  </label>
                  <p className="mt-2 text-sm text-neutral-600">PNG, JPG, GIF up to 5MB</p>
                </div>
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  {images.map((img, index) => (
                    <div key={index} className="relative group">
                      <img src={img instanceof File ? URL.createObjectURL(img) : img.url} alt="preview" className="w-full h-32 object-cover rounded-lg" />
                      <button type="button" onClick={() => handleRemoveImage(index)} className="absolute top-1 right-1 bg-danger-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"><X size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentStep === 5 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold flex items-center"><Eye className="w-6 h-6 mr-2 text-primary-600" /> Review</h3>
                <div className="bg-slate-50 rounded-2xl p-6 border space-y-2">
                  <p><strong>Name:</strong> {formData.name}</p>
                  <p><strong>Description:</strong> {formData.description}</p>
                  <p><strong>Region:</strong> {formData.region}</p>
                  <p><strong>Features:</strong> {formData.features.join(', ')}</p>
                  <p><strong>Highlights:</strong> {formData.highlights.join(', ')}</p>
                  <p><strong>Location:</strong> {locations.find((loc) => loc._id === formData.location)?.city || "N/A"}</p>
                  <p><strong>Category:</strong> {categories.find((cat) => cat._id === formData.category)?.name || "N/A"}</p>
                  <p><strong>Images:</strong> {images.length} selected</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between mt-6">
            {currentStep > 1 && (<button onClick={prevStep} className="flex items-center px-6 py-3 bg-white border-2 border-slate-300 rounded-2xl hover:border-slate-400"><ArrowLeft className="w-4 h-4 mr-2" /> Previous</button>)}
            {currentStep < STEPS.length ? (<button onClick={nextStep} className="ml-auto px-8 py-3 bg-gradient-to-r from-primary-500 to-primary-500 text-white rounded-2xl font-semibold shadow-lg">Next Step <ArrowRight className="w-4 h-4 ml-2" /></button>) : (<button onClick={handleSubmit} className="ml-auto px-8 py-3 bg-gradient-to-r from-primary-500 to-teal-600 text-white rounded-2xl font-semibold shadow-lg"><Save className="w-4 h-4 mr-2" /> {isEditMode ? "Update" : "Create"} Destination</button>)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DestinationForm;
