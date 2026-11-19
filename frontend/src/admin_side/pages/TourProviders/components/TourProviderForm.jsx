import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminTourProvidersApi } from '../../../../shared/api/api';

// Move outside the function
const sectionButtons = [
  { id: 'company', label: 'Company Info' },
  { id: 'contact', label: 'Contact Details' },
  { id: 'address', label: 'Business Address' },
  { id: 'additional', label: 'Additional Info' }
];

// Move outside the function
const Section = ({ children, isActive }) => (
  <div style={{ visibility: isActive ? 'visible' : 'hidden', height: isActive ? 'auto' : 0, overflow: 'hidden' }}>
    {children}
  </div>
);

const TourProviderForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  
  const [formData, setFormData] = useState({
    companyName: '',
    businessRegistrationNumber: '',
    contactPerson: {
      firstName: '',
      lastName: '',
      email: '',
      phone: ''
    },
    businessAddress: {
      street: '',
      city: '',
      state: '',
      country: '',
      zipCode: ''
    },
    website: '',
    yearsInBusiness: '',
    specialties: [],
    certifications: [],
    description: '',
    specialtyInput: '',
    certificationInput: '',
    password: 'TempPassword123'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState('company');
  const [showPassword, setShowPassword] = useState(false);

  // Memoized fetch function to prevent unnecessary re-renders
  const fetchProvider = useCallback(async () => {
    try {
      const response = await adminTourProvidersApi.getById(id);
      if (response.success) {
        setFormData(prev => ({
          ...prev,
          ...response.data,
          specialtyInput: '',
          certificationInput: '',
          password: ''
        }));
      }
    } catch (error) {
      setError('Failed to fetch provider details');
    }
  }, [id]);

  useEffect(() => {
    if (isEdit) {
      fetchProvider();
    }
  }, [isEdit, fetchProvider]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const addSpecialty = () => {
    if (formData.specialtyInput.trim()) {
      setFormData(prev => ({
        ...prev,
        specialties: [...prev.specialties, prev.specialtyInput.trim()],
        specialtyInput: ''
      }));
    }
  };

  const removeSpecialty = (index) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter((_, i) => i !== index)
    }));
  };

  const addCertification = () => {
    if (formData.certificationInput.trim()) {
      setFormData(prev => ({
        ...prev,
        certifications: [...prev.certifications, prev.certificationInput.trim()],
        certificationInput: ''
      }));
    }
  };

  const removeCertification = (index) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.filter((_, i) => i !== index)
    }));
  };

  const handleSpecialtyKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSpecialty();
    }
  };

  const handleCertificationKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCertification();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Prepare payload
      const payload = { ...formData };
      delete payload.specialtyInput;
      delete payload.certificationInput;

      let response;
      if (isEdit) {
        response = await adminTourProvidersApi.update(id, payload);
      } else {
        response = await adminTourProvidersApi.create(payload);
      }

      if (response.success) {
        navigate('/admin/tour-providers', { 
          state: { message: `Tour provider ${isEdit ? 'updated' : 'created'} successfully` } 
        });
      } else {
        setError(response.message || 'Operation failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-6 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/admin/tour-providers')}
            className="flex items-center text-primary-500 hover:text-primary-500 mb-4 font-medium"
          >
            ← Back to Providers
          </button>
          
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-neutral-800">
                {isEdit ? 'Edit Tour Provider' : 'Create New Provider'}
              </h1>
              <p className="text-neutral-600 mt-1 text-sm">
                {isEdit ? 'Update the provider details' : 'Add a new tour provider to the system'}
              </p>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-danger-50 border border-danger-200 rounded-md">
                <div className="flex items-center text-danger-700 text-sm">
                  <span className="font-medium">Error:</span>
                  <span className="ml-2">{error}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs - Simplified */}
        <div className="bg-white rounded-lg p-3 shadow-sm mb-4 border">
          <div className="flex flex-wrap gap-2 justify-center">
            {sectionButtons.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${
                  activeSection === id
                    ? 'bg-primary-500 text-white'
                    : 'text-neutral-600 hover:text-primary-500 hover:bg-info-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <form onSubmit={handleSubmit} className="p-6">
            {/* Company Information */}
            <Section isActive={activeSection === 'company'}>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-neutral-800 mb-4">Company Information</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-neutral-700">
                      Company Name <span className="text-danger-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-neutral-700">
                      Registration Number <span className="text-danger-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="businessRegistrationNumber"
                      value={formData.businessRegistrationNumber}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                </div>
              </div>
            </Section>

            {/* Contact Person */}
            <Section isActive={activeSection === 'contact'}>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-neutral-800 mb-4">Contact Person</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-neutral-700">
                      First Name <span className="text-danger-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="contactPerson.firstName"
                      value={formData.contactPerson.firstName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-neutral-700">
                      Last Name <span className="text-danger-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="contactPerson.lastName"
                      value={formData.contactPerson.lastName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-neutral-700">
                      Email <span className="text-danger-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="contactPerson.email"
                      value={formData.contactPerson.email}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-neutral-700">
                      Phone <span className="text-danger-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="contactPerson.phone"
                      value={formData.contactPerson.phone}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                </div>
              </div>
            </Section>

            {/* Business Address */}
            <Section isActive={activeSection === 'address'}>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-neutral-800 mb-4">Business Address</h2>

                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-neutral-700">
                      Street Address <span className="text-danger-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="businessAddress.street"
                      value={formData.businessAddress.street}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-neutral-700">
                        City <span className="text-danger-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="businessAddress.city"
                        value={formData.businessAddress.city}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-neutral-700">
                        State/Province <span className="text-danger-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="businessAddress.state"
                        value={formData.businessAddress.state}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-neutral-700">
                        Country <span className="text-danger-500">*</span>
                      </label>
                      <select
                        name="businessAddress.country"
                        value={formData.businessAddress.country}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="">Select Country</option>
                        <option value="Ethiopia">Ethiopia</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Canada">Canada</option>
                        <option value="Australia">Australia</option>
                        <option value="Germany">Germany</option>
                        <option value="France">France</option>
                        <option value="Japan">Japan</option>
                        <option value="Singapore">Singapore</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-neutral-700">
                        ZIP/Postal Code <span className="text-danger-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="businessAddress.zipCode"
                        value={formData.businessAddress.zipCode}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Section>

            {/* Additional Information */}
            <Section isActive={activeSection === 'additional'}>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-neutral-800 mb-4">Additional Information</h2>

                <div className="grid grid-cols-1 gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-neutral-700">Website</label>
                      <input
                        type="url"
                        name="website"
                        value={formData.website}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="https://example.com"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-neutral-700">Years in Business</label>
                      <input
                        type="number"
                        name="yearsInBusiness"
                        value={formData.yearsInBusiness}
                        onChange={handleInputChange}
                        min="0"
                        className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                  </div>

                  {!isEdit && (
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-neutral-700">
                        Initial Password <span className="text-danger-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-neutral-500 text-sm"
                        >
                          {showPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      <p className="text-xs text-neutral-500 mt-1">Provider will use this to login initially</p>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-neutral-700">Specialties</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        name="specialtyInput" // Added name attribute
                        value={formData.specialtyInput}
                        onChange={handleInputChange}
                        onKeyPress={handleSpecialtyKeyPress}
                        className="flex-1 px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Add specialty and press Enter"
                      />
                      <button
                        type="button"
                        onClick={addSpecialty}
                        className="px-3 py-2 bg-success-600 text-white rounded-md hover:bg-success-700 text-sm"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.specialties.map((specialty, index) => (
                        <span key={index} className="inline-flex items-center px-2 py-1 bg-info-100 text-primary-500 rounded-full text-xs">
                          {specialty}
                          <button
                            type="button"
                            onClick={() => removeSpecialty(index)}
                            className="ml-1 text-primary-500 hover:text-success-800"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-neutral-700">Certifications</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        name="certificationInput" // Added name attribute
                        value={formData.certificationInput}
                        onChange={handleInputChange}
                        onKeyPress={handleCertificationKeyPress}
                        className="flex-1 px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Add certification and press Enter"
                      />
                      <button
                        type="button"
                        onClick={addCertification}
                        className="px-3 py-2 bg-success-600 text-white rounded-md hover:bg-success-700 text-sm"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.certifications.map((certification, index) => (
                        <span key={index} className="inline-flex items-center px-2 py-1 bg-success-100 text-success-800 rounded-full text-xs">
                          {certification}
                          <button
                            type="button"
                            onClick={() => removeCertification(index)}
                            className="ml-1 text-success-600 hover:text-success-800"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-neutral-700">Description</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Describe the tour provider services and expertise..."
                    />
                  </div>
                </div>
              </div>
            </Section>

            {/* Navigation and Submit Buttons */}
            <div className="flex flex-col sm:flex-row justify-between items-center mt-6 pt-6 border-t border-neutral-200 gap-4">
              <div className="flex flex-wrap gap-2">
                {sectionButtons.map(({ id, label }, index) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveSection(id)}
                    className={`px-3 py-1 rounded-md text-sm ${
                      activeSection === id
                        ? 'bg-primary-500 text-white'
                        : 'text-neutral-600 hover:text-primary-500 hover:bg-info-50'
                    }`}
                  >
                    {index + 1}. {label}
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/admin/tour-providers')}
                  className="px-4 py-2 border border-neutral-300 rounded-md text-neutral-700 hover:bg-neutral-50 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-success-800 disabled:opacity-50 text-sm"
                >
                  {loading ? (
                    <span className="flex items-center">
                      <span className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></span>
                      {isEdit ? 'Updating...' : 'Creating...'}
                    </span>
                  ) : (
                    isEdit ? 'Update Provider' : 'Create Provider'
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TourProviderForm;