import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ownerAPI } from '../configs/api';
import { useAuth } from '../contexts/AuthContext';
import { Building, MapPin, DollarSign, FileText, ArrowRight, Image, Upload, X } from 'lucide-react';

const AddPG = () => {
  const [formData, setFormData] = useState({
    owner_id: '',
    name: '',
    location: '',
    price: '',
    description: '',
    room_type: 'Single',
    images: []
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const { user, userType } = useAuth();

  useEffect(() => {
    if (!user || userType !== 'owner') {
      navigate('/owner/login');
      return;
    }

    setFormData(prev => ({ ...prev, owner_id: user.id.toString() }));
  }, [user, userType, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, { image: reader.result, is_360: false }]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const toggle360 = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.map((img, i) =>
        i === index ? { ...img, is_360: !img.is_360 } : img
      )
    }));
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const pgData = {
        ...formData,
        owner_id: parseInt(formData.owner_id),
        price: parseFloat(formData.price)
      };

      const response = await ownerAPI.addPG(pgData);
      setMessage('PG added successfully!');
      setFormData({
        owner_id: '',
        name: '',
        location: '',
        price: '',
        description: '',
        room_type: 'Single',
        images: []
      });
    } catch (error) {
      setMessage('Failed to add PG. Please try again.');
      console.error('Add PG error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 py-12 transition-colors duration-300">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-2xl p-8 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
          <div className="text-center mb-8">
            <div className="bg-gradient-to-br from-green-500 to-green-600 dark:from-green-600 dark:to-green-700 w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center shadow-lg transition-colors duration-300">
              <Building className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-400 dark:to-emerald-400 bg-clip-text text-transparent transition-colors duration-300">
              Add New PG
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2 transition-colors duration-300">List your PG property for students and professionals</p>
          </div>

          {message && (
            <div className={`mb-4 p-4 rounded-lg transition-all duration-300 ${message.includes('successful')
              ? 'bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300'
              : 'bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
              }`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                Owner ID
              </label>
              <input
                type="number"
                name="owner_id"
                value={formData.owner_id}
                onChange={handleChange}
                required
                disabled
                className="w-full px-4 py-3 rounded-lg bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white cursor-not-allowed opacity-60 transition-all duration-300"
                placeholder="Auto-filled from your account"
              />
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 transition-colors duration-300">
                Automatically filled from your logged-in account
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                <Building className="h-4 w-4 inline mr-2" />
                PG Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent transition-all duration-300"
                placeholder="Enter PG name"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                <MapPin className="h-4 w-4 inline mr-2" />
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent transition-all duration-300"
                placeholder="Enter location (e.g., Sector 15, Gurgaon)"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                <DollarSign className="h-4 w-4 inline mr-2" />
                Monthly Rent (₹)
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent transition-all duration-300"
                placeholder="Enter monthly rent"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                <Building className="h-4 w-4 inline mr-2" />
                Room Type
              </label>
              <select
                name="room_type"
                value={formData.room_type}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent transition-all duration-300"
              >
                <option value="Single">Single (1 Person)</option>
                <option value="Double">Double (2 People)</option>
                <option value="Triple">Triple (3 People)</option>
                <option value="Quad">Quad (4 People)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                <Image className="h-4 w-4 inline mr-2" />
                PG Images
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-lg hover:border-green-500 dark:hover:border-green-400 transition-colors duration-300">
                <div className="space-y-1 text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="flex text-sm text-gray-600 dark:text-gray-400">
                    <label
                      htmlFor="file-upload"
                      className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-green-600 dark:text-green-400 hover:text-green-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-green-500"
                    >
                      <span>Upload images</span>
                      <input
                        id="file-upload"
                        name="file-upload"
                        type="file"
                        className="sr-only"
                        multiple
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    PNG, JPG, GIF up to 5MB
                  </p>
                </div>
              </div>

              {/* Image Previews */}
              {formData.images && formData.images.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-4">
                  {formData.images.map((img, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={img.image || img} // Handle both object and string for safety
                        alt={`Preview ${index + 1}`}
                        className="h-24 w-full object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1 rounded-b-lg">
                        <label className="flex items-center justify-center text-xs text-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={img.is_360 || false}
                            onChange={() => toggle360(index)}
                            className="mr-1 rounded text-green-500 focus:ring-green-500"
                          />
                          360° View
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                <FileText className="h-4 w-4 inline mr-2" />
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent transition-all duration-300 resize-none"
                placeholder="Describe amenities, rules, and other details about your PG"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-gradient-to-r from-green-600 to-green-700 dark:from-green-600 dark:to-green-800 hover:from-green-700 hover:to-green-800 dark:hover:from-green-700 dark:hover:to-green-900 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${loading ? 'opacity-60 cursor-not-allowed' : 'shadow-lg hover:shadow-xl'
                }`}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Adding PG...
                </>
              ) : (
                <>
                  Add PG
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 p-6 bg-green-50 dark:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-800 transition-colors duration-300">
            <h4 className="font-semibold text-green-900 dark:text-green-100 mb-3 transition-colors duration-300">💡 Tips for a great listing:</h4>
            <ul className="text-sm text-green-800 dark:text-green-200 space-y-2 transition-colors duration-300">
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Provide accurate location details</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Mention key amenities (WiFi, AC, meals, etc.)</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Be clear about house rules</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Set competitive pricing</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddPG;