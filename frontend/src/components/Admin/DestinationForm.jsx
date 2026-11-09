import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  destinationsApi,
  categoriesApi,
  locationsApi,
  adminDestinationsApi,
} from "../../api/api";

function DestinationForm() {
  const { id } = useParams(); // undefined for create
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    shortDescription: "",
    region: "",
    category: "",
    location: "",
    imageUrl: "", // single input, will be converted to {url, alt}
    priceMin: "",
    priceMax: "",
    features: "",
    bestTimeToVisit: "",
    duration: "",
    difficulty: "",
    isActive: true,
  });

  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditMode = Boolean(id);

  // Fetch categories & locations for select dropdowns
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, locRes] = await Promise.all([
          categoriesApi.getAll({
            headers: { "Cache-Control": "no-cache" },
            params: { ts: Date.now() },
          }),
          locationsApi.getAll({
            headers: { "Cache-Control": "no-cache" },
            params: { ts: Date.now() },
          }),
        ]);
        setCategories(catRes.data);
        setLocations(locRes.data);
      } catch (err) {
        console.error("Failed to fetch categories/locations:", err);
      }
    };
    fetchData();
  }, []);

  // Fetch destination data if editing
  useEffect(() => {
    if (isEditMode) {
      setLoading(true);
      destinationsApi
        .getById(id)
        .then((res) => {
          const d = res.data;
          setFormData({
            name: d.name || "",
            description: d.description || "",
            shortDescription: d.shortDescription || "",
            region: d.region || "",
            category: d.category?._id || "",
            location: d.location?._id || "",
            imageUrl: d.images?.[0]?.url || "",
            priceMin: d.priceRange?.min || "",
            priceMax: d.priceRange?.max || "",
            features: d.features?.join(", ") || "",
            bestTimeToVisit: d.bestTimeToVisit || "",
            duration: d.duration || "",
            difficulty: d.difficulty || "",
            isActive: d.isActive ?? true,
          });
        })
        .catch(() => setError("Failed to fetch destination"))
        .finally(() => setLoading(false));
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name: formData.name,
      description: formData.description,
      shortDescription: formData.shortDescription,
      region: formData.region,
      category: formData.category,
      location: formData.location,
      images: [
        {
          url: formData.imageUrl,
          alt: formData.name,
          isPrimary: true,
        },
      ],
      priceRange: {
        min: Number(formData.priceMin),
        max: Number(formData.priceMax),
      },
      features: formData.features
        ? formData.features.split(",").map((f) => f.trim())
        : [],
      bestTimeToVisit: formData.bestTimeToVisit,
      duration: formData.duration,
      difficulty: formData.difficulty,
      isActive: formData.isActive,
    };

    setLoading(true);
    setError("");

    try {
      if (isEditMode) {
        await adminDestinationsApi.update(id, payload);
        alert("Destination updated successfully!");
      } else {
        await adminDestinationsApi.create(payload);
        alert("Destination created successfully!");
      }
      navigate("/admin/destinations");
    } catch (err) {
      console.error(err);
      setError("Failed to submit the form");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow rounded-lg">
      <h2 className="text-2xl font-bold mb-4">
        {isEditMode ? "Edit Destination" : "Create Destination"}
      </h2>

      {error && <p className="text-danger-500 mb-4">{error}</p>}
      {loading && <p>Loading...</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-semibold mb-1">Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            rows={4}
            required
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Short Description</label>
          <input
            type="text"
            name="shortDescription"
            value={formData.shortDescription}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Region</label>
          <input
            type="text"
            name="region"
            value={formData.region}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-semibold mb-1">Location</label>
          <select
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">Select Location</option>
            {locations.map((loc) => (
              <option key={loc._id} value={loc._id}>
                {loc.city} - {loc.region}
              </option>
            ))}
          </select>
        </div>

        <div className="flex space-x-2">
          <div className="w-1/2">
            <label className="block font-semibold mb-1">Min Price</label>
            <input
              type="number"
              name="priceMin"
              value={formData.priceMin}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div className="w-1/2">
            <label className="block font-semibold mb-1">Max Price</label>
            <input
              type="number"
              name="priceMax"
              value={formData.priceMax}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-1">Image URL</label>
          <input
            type="text"
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter image URL"
            required
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Features</label>
          <input
            type="text"
            name="features"
            value={formData.features}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            placeholder="e.g. Hiking, Camping"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Best Time to Visit</label>
          <input
            type="text"
            name="bestTimeToVisit"
            value={formData.bestTimeToVisit}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Duration</label>
          <input
            type="text"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Difficulty</label>
          <input
            type="text"
            name="difficulty"
            value={formData.difficulty}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
            className="mr-2"
          />
          <label>Active</label>
        </div>

        <button
          type="submit"
          className="w-full bg-yellow-500 text-white py-3 rounded-lg font-bold hover:bg-yellow-600 transition"
          disabled={loading}
        >
          {isEditMode ? "Update Destination" : "Create Destination"}
        </button>
      </form>
    </div>
  );
}

export default DestinationForm;
