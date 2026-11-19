import React, { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { adminPackagesApi, adminToursApi, adminTourProvidersApi } from "../../../../shared/api/api";
import { toast } from "react-hot-toast";
import { PlusIcon, Trash2Icon, X } from "lucide-react";

const Section = ({ title, description, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
    <div className="mb-6">
      <h3 className="text-xl font-semibold text-neutral-800">{title}</h3>
      {description && <p className="text-neutral-500 text-sm mt-1">{description}</p>}
    </div>
    {children}
  </div>
);

const Input = ({ register, name, ...props }) => (
  <input id={name} {...register(name)} {...props} className="w-full px-4 py-3 rounded-lg border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100" />
);

const Select = ({ register, name, children, ...props }) => (
  <select id={name} {...register(name)} {...props} className="w-full px-4 py-3 rounded-lg border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 bg-white appearance-none">{children}</select>
);

const Label = ({ htmlFor, children }) => (
  <label htmlFor={htmlFor} className="block text-sm font-medium text-neutral-700 mb-1">{children}</label>
);

const PackageForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
    defaultValues: {
      name: "",
      tour: "",
      provider: "",
      price: 0,
      originalPrice: 0,
      duration: "",
      minGroupSize: 1,
      maxGroupSize: 10,
      difficulty: "Easy",
      description: "",
      isActive: true,
      isFeatured: false,
      isPopular: false,
      seasonalAvailability: [],
      packageDetails: {
        meetingPoint: "",
        startTime: "",
        endTime: "",
        ageRestriction: "",
        fitnessLevel: "",
        weatherConsiderations: "",
        specialRequirements: [],
        cancellationPolicy: "",
        bookingDeadline: ""
      },
      inclusions: [],
      exclusions: [],
      highlights: [],
      itinerary: [],
      departures: []
    }
  });

  const [tours, setTours] = useState([]);
  const [toursLoaded, setToursLoaded] = useState(false);
  const [packageData, setPackageData] = useState(null);
  const [packageLoaded, setPackageLoaded] = useState(false);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSubmitBar, setShowSubmitBar] = useState(false);

  const { fields: inclusionFields, append: appendInclusion, remove: removeInclusion } = useFieldArray({ control, name: "inclusions" });
  const { fields: exclusionFields, append: appendExclusion, remove: removeExclusion } = useFieldArray({ control, name: "exclusions" });
  const { fields: highlightFields, append: appendHighlight, remove: removeHighlight } = useFieldArray({ control, name: "highlights" });
  const { fields: itineraryFields, append: appendItinerary, remove: removeItinerary } = useFieldArray({ control, name: "itinerary" });
  const { fields: departureFields, append: appendDeparture, remove: removeDeparture } = useFieldArray({ control, name: "departures" });

  // Inline expand/collapse for departures
  const [showAllDepartures, setShowAllDepartures] = useState(false);

  useEffect(() => {
    // Fetch all tours for admin dropdown using API abstraction
    adminToursApi.getAll({ limit: 1000 })
      .then(res => {
        setTours(res.data.tours || []);
        setToursLoaded(true);
      })
      .catch(err => {
        setTours([]);
        setToursLoaded(true);
      });
    adminTourProvidersApi.getAll().then(res => setProviders(res.data.providers || res.data));
    if (isEdit) {
      adminPackagesApi.getPackageById(id).then(async res => {
        if (res.success) {
          setPackageData(res.data);
          setPackageLoaded(true);
        } else {
          toast.error("Failed to load package data.");
        }
      });
    }
  }, [id, isEdit]);

  // Helper to fetch departure details if only IDs are returned
  const fetchDepartureDetails = async (departureIds) => {
    // Replace with your actual API call for departures
    // Example: await Promise.all(departureIds.map(id => api.getDepartureById(id)))
    // For now, assume departures are already objects
    return departureIds;
  };

  useEffect(() => {
    // Only run when both tours and package data are loaded
    if (isEdit && toursLoaded && packageLoaded && packageData) {
      let departures = packageData.departures || [];
      if (departures.length && typeof departures[0] === "string") {
        departures = departures; // If needed, fetch details here
      }
      let selectedTourId = typeof packageData.tour === "object" ? packageData.tour._id : packageData.tour;
      if (selectedTourId) {
        const alreadyPresent = tours.some(t => t._id === selectedTourId);
        if (!alreadyPresent) {
          let selectedTourObj;
          if (typeof packageData.tour === "object" && packageData.tour.title) {
            selectedTourObj = { _id: selectedTourId, title: packageData.tour.title };
          } else {
            selectedTourObj = { _id: selectedTourId, title: "(Selected Tour)" };
          }
          setTours(prev => [...prev, selectedTourObj]);
        }
      }
      const transformedData = {
        ...packageData,
        tour: selectedTourId,
        provider: packageData.provider?._id,
        inclusions: (packageData.inclusions || []).map(value => ({ value })),
        exclusions: (packageData.exclusions || []).map(value => ({ value })),
        highlights: (packageData.highlights || []).map(value => ({ value })),
        itinerary: packageData.itinerary || [],
        departures: (packageData.departures || []).map(d => ({
          date: new Date(d.date).toISOString().split('T')[0],
          slots_available: d.slots_available,
        })),
      };
      reset(transformedData);
    }
  }, [isEdit, toursLoaded, packageLoaded, packageData, tours, reset]);

  useEffect(() => {
    const handleScroll = () => {
      // Show the bar when user is near the bottom of the document
      const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 100;
      setShowSubmitBar(isAtBottom);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Initial check in case the page isn't scrollable
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const onSubmit = async (data) => {
    setLoading(true);
    // Transform field arrays back to simple string arrays for the backend
    const payload = {
      ...data,
      inclusions: (data.inclusions || []).map(item => item.value),
      exclusions: (data.exclusions || []).map(item => item.value),
      highlights: (data.highlights || []).map(item => item.value),
      itinerary: data.itinerary || [],
      departures: (data.departures || []).map(dep => ({
        date: dep.date,
        slots_available: dep.slots_available,
        status: dep.status || 'available'
      })),
  // ...existing code...
    };

    try {
      if (isEdit) {
        await adminPackagesApi.updatePackage(id, payload);
        toast.success("Package updated successfully!");
      } else {
        await adminPackagesApi.createPackage(payload);
        toast.success("Package created successfully!");
      }
      navigate("/admin/packages");
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">{isEdit ? "Edit Package" : "Create New Package"}</h1>
          <p className="text-neutral-500 mt-2">
            {isEdit ? "Update the package details below." : "Fill in the details to create a new package."}
          </p>
        </div>
      </div>

      <form id="package-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8 pb-24">
        {/* ...existing code... (Schedule section removed) */}
        <Section title="Core Information" description="Basic details identifying the package.">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <Label htmlFor="name">Package Name</Label>
              <Input register={register} name="name" placeholder="e.g., Standard Day Hike" required />
              {errors.name && <p className="text-danger-500 text-sm mt-1">Package name is required.</p>}
            </div>
            <div>
              <Label htmlFor="duration">Duration</Label>
              <Input register={register} name="duration" placeholder="e.g., 3 days" required />
              {errors.duration && <p className="text-danger-500 text-sm mt-1">Duration is required.</p>}
            </div>
            <div>
              <Label htmlFor="tour">Tour</Label>
              <Select register={register} name="tour" required>
                <option value="">Select Tour</option>
                {tours.map(tour => <option key={tour._id} value={tour._id}>{tour.title}</option>)}
              </Select>
              {errors.tour && <p className="text-danger-500 text-sm mt-1">A tour must be selected.</p>}
            </div>
            <div>
              <Label htmlFor="provider">Provider</Label>
              <Select register={register} name="provider" required>
                <option value="">Select Provider</option>
                {providers.map(provider => <option key={provider._id} value={provider._id}>{provider.companyName}</option>)}
              </Select>
              {errors.provider && <p className="text-danger-500 text-sm mt-1">A provider must be selected.</p>}
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <textarea id="description" {...register("description")} placeholder="A brief description of this package..." rows={4} className="w-full px-4 py-3 rounded-lg border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100" />
            </div>
          </div>
        </Section>

        <Section title="Pricing & Capacity" description="Set the price and group size limits.">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div>
              <Label htmlFor="price">Price (ETB)</Label>
              <Input register={register} name="price" type="number" placeholder="e.g., 2500" required />
            </div>
            <div>
              <Label htmlFor="originalPrice">Original Price (Optional)</Label>
              <Input register={register} name="originalPrice" type="number" placeholder="e.g., 3000" />
            </div>
            <div>
              <Label htmlFor="minGroupSize">Min Group Size</Label>
              <Input register={register} name="minGroupSize" type="number" placeholder="e.g., 1" />
            </div>
            <div>
              <Label htmlFor="maxGroupSize">Max Group Size</Label>
              <Input register={register} name="maxGroupSize" type="number" placeholder="e.g., 12" />
            </div>
          </div>
        </Section>

        <Section title="Departures" description="Manage available departure dates and slots.">
          {/* Show only next departure by default */}
          <div className="space-y-4">
            {departureFields.length > 0 && !showAllDepartures ? (
              <div key={departureFields[0].id} className="flex items-center gap-4 p-3 bg-neutral-50 rounded-lg border">
                <div className="flex-1">
                  <Label htmlFor={`departures.0.date`}>Next Departure Date</Label>
                  <Input register={register} name={`departures.0.date`} type="date" min={new Date().toISOString().split('T')[0]} />
                </div>
                <div className="flex-1">
                  <Label htmlFor={`departures.0.slots_available`}>Available Slots</Label>
                  <Input register={register} name={`departures.0.slots_available`} type="number" placeholder="e.g., 15" />
                </div>
                <button type="button" onClick={() => removeDeparture(0)} className="text-danger-500 p-2 hover:bg-danger-50 rounded-full self-end mb-1"><Trash2Icon size={16} /></button>
              </div>
            ) : null}
            {/* Show all departures if expanded */}
            {showAllDepartures && departureFields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-4 p-3 bg-neutral-50 rounded-lg border">
                <div className="flex-1">
                  <Label htmlFor={`departures.${index}.date`}>Departure Date</Label>
                  <Input register={register} name={`departures.${index}.date`} type="date" min={new Date().toISOString().split('T')[0]} />
                </div>
                <div className="flex-1">
                  <Label htmlFor={`departures.${index}.slots_available`}>Available Slots</Label>
                  <Input register={register} name={`departures.${index}.slots_available`} type="number" placeholder="e.g., 15" />
                </div>
                <button type="button" onClick={() => removeDeparture(index)} className="text-danger-500 p-2 hover:bg-danger-50 rounded-full self-end mb-1"><Trash2Icon size={16} /></button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-4">
            <button type="button" onClick={() => appendDeparture({ date: '', slots: 10 })} className="text-sm text-primary-600 font-medium flex items-center gap-1"><PlusIcon size={16} /> Add Departure</button>
            <button type="button" onClick={() => setShowAllDepartures(v => !v)} className="text-sm text-success-600 font-medium flex items-center gap-1 border border-info-200 px-3 py-1 rounded-lg hover:bg-success-50">{showAllDepartures ? "Hide All Dates" : "View All Dates"}</button>
          </div>
        </Section>

        <Section title="Details & Status" description="Additional package details and visibility settings.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <Label htmlFor="difficulty">Difficulty</Label>
              <Select register={register} name="difficulty">
                <option value="Easy">Easy</option>
                <option value="Moderate">Moderate</option>
                <option value="Challenging">Challenging</option>
                <option value="Expert">Expert</option>
              </Select>
            </div>
            <div className="flex items-center space-x-6 pt-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" {...register("isActive" )} className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500" />
                <span>Active</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" {...register("isFeatured" )} className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500" />
                <span>Featured</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" {...register("isPopular" )} className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500" />
                <span>Popular</span>
              </label>
            </div>
          </div>
        </Section>

        <Section title="What's Included/Excluded" description="List items that are part of the package and those that are not.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Inclusions */}
            <div>
              <h4 className="font-semibold mb-2 text-neutral-700">Inclusions</h4>
              {inclusionFields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2 mb-2">
                  <Input register={register} name={`inclusions.${index}.value`} placeholder="e.g., Park fees" />
                  <button type="button" onClick={() => removeInclusion(index)} className="text-danger-500 p-2 hover:bg-danger-50 rounded-full"><Trash2Icon size={16} /></button>
                </div>
              ))}
              <button type="button" onClick={() => appendInclusion({ value: '' })} className="text-sm text-primary-600 font-medium flex items-center gap-1"><PlusIcon size={16} /> Add Inclusion</button>
            </div>
            {/* Exclusions */}
            <div>
              <h4 className="font-semibold mb-2 text-neutral-700">Exclusions</h4>
              {exclusionFields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2 mb-2">
                  <Input register={register} name={`exclusions.${index}.value`} placeholder="e.g., Personal expenses" />
                  <button type="button" onClick={() => removeExclusion(index)} className="text-danger-500 p-2 hover:bg-danger-50 rounded-full"><Trash2Icon size={16} /></button>
                </div>
              ))}
              <button type="button" onClick={() => appendExclusion({ value: '' })} className="text-sm text-primary-600 font-medium flex items-center gap-1"><PlusIcon size={16} /> Add Exclusion</button>
            </div>
          </div>
        </Section>

        <Section title="Highlights" description="Key selling points of this package.">
          {highlightFields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2 mb-2">
              <Input register={register} name={`highlights.${index}.value`} placeholder="e.g., Sunset photography" />
              <button type="button" onClick={() => removeHighlight(index)} className="text-danger-500 p-2 hover:bg-danger-50 rounded-full"><Trash2Icon size={16} /></button>
            </div>
          ))}
          <button type="button" onClick={() => appendHighlight({ value: '' })} className="text-sm text-primary-600 font-medium flex items-center gap-1"><PlusIcon size={16} /> Add Highlight</button>
        </Section>

        <Section title="Itinerary" description="Day-by-day plan for the tour package.">
          <div className="space-y-4">
            {itineraryFields.map((field, index) => (
              <div key={field.id} className="bg-neutral-50 p-4 rounded-lg border relative">
                <button type="button" onClick={() => removeItinerary(index)} className="absolute top-2 right-2 text-danger-500 p-1 hover:bg-danger-100 rounded-full"><X size={16} /></button>
                <h4 className="font-semibold mb-2">Day {index + 1}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input register={register} name={`itinerary.${index}.title`} placeholder="Day Title" />
                  <Input register={register} name={`itinerary.${index}.accommodation`} placeholder="Accommodation" />
                  <div className="md:col-span-2">
                    <textarea {...register(`itinerary.${index}.description`)} placeholder="Day's description..." rows={2} className="w-full px-4 py-2 rounded-lg border border-neutral-200" />
                  </div>
                  <div className="md:col-span-2">
                    <Input register={register} name={`itinerary.${index}.activities`} placeholder="Activities (comma-separated)" />
                  </div>
                   <div className="md:col-span-2">
                    <Input register={register} name={`itinerary.${index}.meals`} placeholder="Meals (comma-separated)" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => appendItinerary({ day: itineraryFields.length + 1, title: '', description: '', activities: '', accommodation: '', meals: '' })} className="mt-4 text-sm text-primary-600 font-medium flex items-center gap-1"><PlusIcon size={16} /> Add Itinerary Day</button>
        </Section>

        {/* Move optional fields to the bottom */}
        <Section title="Seasonal Availability (Optional)" description="Months or seasons when this package is available.">
          <Input register={register} name="seasonalAvailability" placeholder="e.g., November, December, January" />
          <span className="text-xs text-neutral-500">Comma-separated months or seasons</span>
        </Section>

        <Section title="Additional Package Details (Optional)" description="Extra details for this package.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <Label htmlFor="packageDetails.meetingPoint">Meeting Point</Label>
              <Input register={register} name="packageDetails.meetingPoint" placeholder="e.g., Main gate" />
            </div>
            <div>
              <Label htmlFor="packageDetails.startTime">Start Time</Label>
              <Input register={register} name="packageDetails.startTime" type="time" />
            </div>
            <div>
              <Label htmlFor="packageDetails.endTime">End Time</Label>
              <Input register={register} name="packageDetails.endTime" type="time" />
            </div>
            <div>
              <Label htmlFor="packageDetails.ageRestriction">Age Restriction</Label>
              <Input register={register} name="packageDetails.ageRestriction" placeholder="e.g., 18+" />
            </div>
            <div>
              <Label htmlFor="packageDetails.fitnessLevel">Fitness Level</Label>
              <Input register={register} name="packageDetails.fitnessLevel" placeholder="e.g., Moderate" />
            </div>
            <div>
              <Label htmlFor="packageDetails.weatherConsiderations">Weather Considerations</Label>
              <Input register={register} name="packageDetails.weatherConsiderations" placeholder="e.g., Rainy season" />
            </div>
            <div>
              <Label htmlFor="packageDetails.specialRequirements">Special Requirements</Label>
              <Input register={register} name="packageDetails.specialRequirements" placeholder="e.g., Passport, hiking boots" />
            </div>
            <div>
              <Label htmlFor="packageDetails.cancellationPolicy">Cancellation Policy</Label>
              <Input register={register} name="packageDetails.cancellationPolicy" placeholder="e.g., 24h notice required" />
            </div>
            <div>
              <Label htmlFor="packageDetails.bookingDeadline">Booking Deadline</Label>
              <Input register={register} name="packageDetails.bookingDeadline" placeholder="e.g., 2 days before" />
            </div>
          </div>
        </Section>

      </form>

      {/* Fixed Footer Action Bar */}
      {showSubmitBar && (
        <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-t border-neutral-200 shadow-t-lg">
          <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-end space-x-4">
            <button onClick={() => navigate('/admin/packages')} className="bg-neutral-200 hover:bg-neutral-300 text-neutral-800 font-medium py-2 px-5 rounded-lg transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              form="package-form"
              disabled={loading}
              className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 px-5 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (isEdit ? "Updating..." : "Creating...") : (isEdit ? "Update Package" : "Create Package")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PackageForm;
