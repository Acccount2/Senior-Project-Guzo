import React, { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { providerSideApi, categoriesApi, destinationsApi } from "../../../../shared/api/api";
import { UploadCloud, X } from 'lucide-react';

// Form used by the provider portal to create or update a tour.
// It loads the global destinations and categories, manages image uploads,
// and submits only the editable tour fields to the backend.
const CustomInput = ({ register, placeholder, type = "text", className = "", ...props }) => (
  <input
    {...register}
    type={type}
    placeholder={placeholder}
    className={`w-full px-4 py-3 rounded-lg border border-neutral-200 focus:border-mintDark focus:ring-2 focus:ring-mint transition-all duration-200 ${className}`}
    {...props}
  />
);

// Styled text area bound to a react hook form field
const CustomTextArea = ({ register, placeholder, className = "", ...props }) => (
  <textarea
    {...register}
    placeholder={placeholder}
    rows="3"
    className={`w-full px-4 py-3 rounded-lg border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-mint transition-all duration-200 ${className}`}
    {...props}
  />
);

// Primary action button used across the form
const ButtonPrimary = ({ children, onClick, type = "button", className = "" }) => (
  <button
    type={type}
    onClick={onClick}
    className={`bg-primary-500 hover:bg-greenDeep text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg ${className}`}
  >
    {children}
  </button>
);

// Secondary action button used for cancel and similar actions
const ButtonSecondary = ({ children, onClick, type = "button", className = "" }) => (
  <button
    type={type}
    onClick={onClick}
    className={`bg-neutral-200 hover:bg-neutral-300 text-neutral-800 font-medium py-2 px-4 rounded-lg transition-all duration-200 ${className}`}
  >
    {children}
  </button>
);

// Reusable heading with an optional description shown above each card
const SectionHeader = ({ title, description }) => (
  <div className="mb-6">
    <h3 className="text-xl font-semibold text-neutral-800">{title}</h3>
    {description && <p className="text-neutral-500 text-sm mt-1">{description}</p>}
  </div>
);

const ProviderTourForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  // Dropdown options plus submission and image state
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState([]);

  const { register, handleSubmit, control, setValue, watch, formState: { errors }, reset } = useForm({
    defaultValues: {
      title: "",
      description: "",
      destination: "",
      category: "",
      images: [],
    },
  });

  const { fields: imageFields, append: appendImage, remove: removeImage } = useFieldArray({
    control,
    name: "images",
  });

  const watchImages = watch("images");

  // Marks the chosen image as primary and clears the flag on the others
  const setPrimaryImage = (index) => {
    const updatedImages = watchImages.map((img, idx) => ({
      ...img,
      isPrimary: idx === index,
    }));
    setValue("images", updatedImages);
  };

  // Loads the global destination and category options once on mount
  useEffect(() => {
    destinationsApi.getAll({ limit: 1000 }).then(res => {
      if (res && res.success) {
        setDestinations(res.data?.destinations || res.data || []);
      }
    });
    categoriesApi.getAll().then(res => {
      if (res.success) {
        setCategories(res.data);
      }
    });
  }, []);

  // When editing, loads the tour and seeds the form with the raw ids
  useEffect(() => {
    if (isEdit) {
      providerSideApi.tours.getById(id).then(res => {
        const tour = res.data;
        // Reference fields are reset to the id so the selects can match the options
        const formData = { ...tour, destination: tour.destination?._id, category: tour.category?._id };
        reset(formData);
        setImages(tour.images || []);
      });
    }
  }, [id, isEdit, reset]);

  // Appends the newly picked files to the current image list
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setImages((prev) => [...prev, ...files]);
  };

  // Removes one image from the local list by index
  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Builds the multipart payload and creates or updates the tour
  const onSubmit = async (data) => {
    setIsSubmitting(true);
    const payload = new FormData();

    // Only the editable tour fields are sent. Internal fields such as ids and
    // timestamps that the form was reset with are immutable and must be omitted.
    payload.append('title', data.title || '');
    payload.append('description', data.description || '');
    payload.append('destination', data.destination || '');
    payload.append('category', data.category || '');

    const newFiles = images.filter((img) => img instanceof File);
    newFiles.forEach((file) => {
      payload.append('images', file);
    });

    try {
      if (isEdit) {
        const existingImages = images.filter((img) => !(img instanceof File));
        payload.append('existingImages', JSON.stringify(existingImages));
        await providerSideApi.tours.update(id, payload);
        toast.success('Tour updated successfully');
      } else {
        await providerSideApi.tours.create(payload);
        toast.success('Tour created successfully');
      }

      navigate("/provider/tours");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to save tour");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">{isEdit ? "Edit Tour" : "Create New Tour"}</h1>
          <p className="text-neutral-500 mt-2">
            {isEdit ? "Update your tour details below" : "Fill in the details to create a new tour"}
          </p>
        </div>
        <ButtonSecondary onClick={() => navigate("/provider/tours")}>
          Cancel
        </ButtonSecondary>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
          <SectionHeader title="Basic Information" description="The core details of your tour" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <CustomInput
                register={register("title", { required: true })}
                placeholder="Tour Title"
              />
              {errors.title && <p className="text-danger-500 text-sm mt-1">Tour title is required</p>}
            </div>

            <div className="md:col-span-2">
              <CustomTextArea
                register={register("description", { required: true })}
                placeholder="Full Description"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
          <SectionHeader title="Category & Destination" description="Categorize and assign your tour" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <select
                {...register("destination", { required: true })}
                className="w-full px-4 py-3 rounded-lg border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-mint appearance-none bg-white"
              >
                <option value="">Select Destination</option>
                {destinations.map(d => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>

              {errors.destination && <p className="text-danger-500 text-sm mt-1">Destination is required</p>}
            </div>

            <select
              {...register("category", { required: true })}
              className="w-full px-4 py-3 rounded-lg border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-mint transition-all duration-200 appearance-none bg-white"
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
            {errors.category && <p className="text-danger-500 text-sm mt-1">Category is required</p>}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
          <SectionHeader
            title="Tour Images"
            description="Add images to showcase your tour. Mark one as primary for the main display."
          />

          <div className="border-2 border-dashed border-neutral-300 rounded-lg p-6 text-center">
            <UploadCloud className="mx-auto h-12 w-12 text-neutral-400" />
            <label className="cursor-pointer mt-4 inline-block bg-success-600 text-white px-4 py-2 rounded-md hover:bg-success-700">
              Upload Images
              <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
            <p className="mt-2 text-sm text-neutral-600">PNG, JPG, GIF up to 5MB</p>
          </div>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            {images.map((img, index) => (
              <div key={index} className="relative group">
                <img
                  src={img instanceof File ? URL.createObjectURL(img) : img.url}
                  alt="preview"
                  className="w-full h-32 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className="absolute top-1 right-1 bg-danger-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="sticky bottom-6 bg-white rounded-xl shadow-lg p-4 border border-neutral-200">
          <ButtonPrimary
            type="submit"
            className="w-full py-3 text-lg flex items-center justify-center"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {isEdit ? "Updating Tour..." : "Creating Tour..."}
              </>
            ) : (
              <>{isEdit ? "Update Tour" : "Create Tour"}</>
            )}
          </ButtonPrimary>
        </div>
      </form>
    </div>
  );
};

export default ProviderTourForm;
