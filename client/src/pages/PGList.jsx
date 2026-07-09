import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ownerAPI, bookingAPI } from '../configs/api';
import { useAuth } from '../contexts/AuthContext';
import { MapPin, DollarSign, Calendar, Filter, X, ChevronLeft, ChevronRight, Image as ImageIcon, Navigation } from 'lucide-react';
import { Pannellum } from 'pannellum-react';

const ImageModal = ({ images, initialIndex, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  console.log("ImageModal open. Images:", images, "Index:", initialIndex);

  const nextImage = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setCurrentIndex((prev) => (prev + 1) % images.length);
      if (e.key === 'ArrowLeft') setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [images.length, onClose]);

  const currentImg = images[currentIndex];
  const is360 = typeof currentImg === 'object' ? currentImg.is_360 : false;
  const imageUrl = typeof currentImg === 'object' ? currentImg.image : currentImg;

  console.log("Current Image:", currentIndex, "is360:", is360);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white hover:text-gray-300 transition z-50"
      >
        <X className="h-8 w-8" />
      </button>

      <div className="relative max-w-4xl max-h-[90vh] w-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>

        {is360 ? (
          <div className="w-full h-[80vh] rounded-lg overflow-hidden bg-black flex items-center justify-center">
            <Pannellum
              width="100%"
              height="100%"
              image={imageUrl}
              pitch={10}
              yaw={180}
              hfov={110}
              autoLoad
              showControls
            />
          </div>
        ) : (
          <img
            src={imageUrl}
            alt={`View ${currentIndex + 1}`}
            className="max-w-full max-h-[85vh] object-contain rounded-lg"
          />
        )}

        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition z-50"
            >
              <ChevronLeft className="h-8 w-8" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition z-50"
            >
              <ChevronRight className="h-8 w-8" />
            </button>
            <div className="absolute bottom-[-40px] left-1/2 transform -translate-x-1/2 text-white text-sm">
              {currentIndex + 1} / {images.length} {is360 && '(360° View)'}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const PGCard = ({ pg, handleBooking, bookingLoading, onImageClick }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const nextImage = (e) => {
    e.stopPropagation();
    if (pg.images && pg.images.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % pg.images.length);
    }
  };

  const prevImage = (e) => {
    e.stopPropagation();
    if (pg.images && pg.images.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + pg.images.length) % pg.images.length);
    }
  };

  const capacities = { 'Single': 1, 'Double': 2, 'Triple': 3, 'Quad': 4 };
  const cap = capacities[pg.room_type] || 1;
  const occ = pg.current_occupancy || 0;
  const available = cap - occ;
  const isFull = available <= 0;

  // Use images_data if available (contains is_360 info), otherwise fallback to images strings
  const displayImages = pg.images_data || pg.images;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-lg dark:hover:shadow-2xl transition duration-200 overflow-hidden flex flex-col">
      {/* Image Carousel */}
      <div
        className="relative h-48 bg-gray-200 dark:bg-gray-700 cursor-pointer group"
        onClick={() => {
          console.log("PGCard clicked. Images:", displayImages);
          onImageClick(displayImages, currentImageIndex);
        }}
      >
        {pg.images && pg.images.length > 0 ? (
          <>
            <img
              src={pg.images[currentImageIndex]}
              alt={pg.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            {pg.images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-1 rounded-full hover:bg-black/70 transition opacity-0 group-hover:opacity-100"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-1 rounded-full hover:bg-black/70 transition opacity-0 group-hover:opacity-100"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
                  {currentImageIndex + 1}/{pg.images.length}
                </div>
              </>
            )}
            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
            <ImageIcon className="h-12 w-12" />
          </div>
        )}
        <div className="absolute top-2 right-2 px-2 py-1 text-xs font-semibold rounded bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 shadow-sm z-10">
          {pg.room_type || 'Single'}
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <div className="mb-4 flex-1">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2 transition-colors duration-300">{pg.name}</h3>

          <div className="flex items-center text-gray-600 dark:text-gray-300 mb-2 transition-colors duration-300">
            <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
            <span className="truncate">{pg.location}</span>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center text-gray-600 dark:text-gray-300 transition-colors duration-300">
              <DollarSign className="h-4 w-4 mr-2" />
              <span className="font-semibold text-green-600 dark:text-green-400">₹{pg.price}/month</span>
            </div>
            <div className="text-sm">
              {isFull ? (
                <span className="text-red-500 font-bold">Full</span>
              ) : (
                <span className="text-green-600">{available} spot{available > 1 ? 's' : ''} left</span>
              )}
            </div>
          </div>

          {pg.description && (
            <div className="mb-4">
              <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 transition-colors duration-300">{pg.description}</p>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700 transition-colors duration-300 mt-auto">
          <span className="text-sm text-gray-500 dark:text-gray-300">Owner ID: {pg.owner_id}</span>
          <button
            onClick={() => handleBooking(pg)}
            disabled={bookingLoading === pg.id || isFull}
            className={`btn-primary flex items-center text-sm transition duration-200 ${(bookingLoading === pg.id || isFull)
              ? 'opacity-50 cursor-not-allowed bg-gray-400 hover:bg-gray-400'
              : ''
              }`}
          >
            <Calendar className="h-4 w-4 mr-2" />
            {bookingLoading === pg.id ? 'Booking...' :
              isFull ? 'Fully Booked' : 'Book Now'}
          </button>
        </div>
      </div>
    </div>
  );
};

const PGList = () => {
  const [pgs, setPGs] = useState([]);
  const [filteredPGs, setFilteredPGs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(null);
  const [message, setMessage] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedImages, setSelectedImages] = useState(null);
  const [initialImageIndex, setInitialImageIndex] = useState(0);
  const { user, userType } = useAuth();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loadingLocation, setLoadingLocation] = useState(false);

  // Filter states
  const [filters, setFilters] = useState({
    location: '',
    minPrice: '',
    maxPrice: '',
    searchTerm: '',
    roomType: ''
  });

  useEffect(() => {
    const locationParam = searchParams.get('location');
    if (locationParam) {
      setFilters(prev => ({ ...prev, location: locationParam }));
      setShowFilters(true);
    }
    fetchPGs();
  }, [searchParams]);

  useEffect(() => {
    applyFilters();
  }, [pgs, filters]);

  const fetchPGs = async () => {
    try {
      const response = await ownerAPI.getAllPGs();
      setPGs(response.data);
    } catch (error) {
      console.error('Error fetching PGs:', error);
      setMessage('Failed to load PGs');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = pgs;

    // Search term filter
    if (filters.searchTerm) {
      filtered = filtered.filter(pg =>
        pg.name.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        pg.location.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        pg.description.toLowerCase().includes(filters.searchTerm.toLowerCase())
      );
    }

    // Location filter
    if (filters.location) {
      filtered = filtered.filter(pg =>
        pg.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // Min price filter
    if (filters.minPrice) {
      filtered = filtered.filter(pg => pg.price >= parseFloat(filters.minPrice));
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(pg => pg.price <= parseFloat(filters.maxPrice));
    }

    // Room Type filter
    if (filters.roomType) {
      filtered = filtered.filter(pg => pg.room_type === filters.roomType);
    }

    setFilteredPGs(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetFilters = () => {
    setFilters({
      location: '',
      minPrice: '',
      maxPrice: '',
      searchTerm: '',
      roomType: ''
    });
  };

  const handleBooking = (pg) => {
    if (!user || userType !== 'user') {
      setMessage('Please login as a user to book PGs.');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    // Navigate to payment page with PG details
    navigate('/payment', { state: { pg } });
  };

  const handleImageClick = (images, index) => {
    if (images && images.length > 0) {
      setSelectedImages(images);
      setInitialImageIndex(index);
    }
  };

  const closeImageModal = () => {
    setSelectedImages(null);
    setInitialImageIndex(0);
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setLoadingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();

          const address = data.address;
          const detectedLocation = address.city || address.town || address.village || address.suburb || address.county;

          if (detectedLocation) {
            setFilters(prev => ({ ...prev, location: detectedLocation }));
          } else {
            alert('Could not detect specific location name');
          }
        } catch (error) {
          console.error('Error fetching location name:', error);
          alert('Failed to get location name');
        } finally {
          setLoadingLocation(false);
        }
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('Unable to retrieve your location');
        setLoadingLocation(false);
      }
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center transition-colors duration-300">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading PGs...</p>
        </div>
      </div>
    );
  }

  const hasActiveFilters = filters.location || filters.minPrice || filters.maxPrice || filters.searchTerm;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-300">Available PGs</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 transition-colors duration-300">Find your perfect paying guest accommodation</p>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-md text-center transition-colors duration-300 ${message.includes('successful')
            ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200'
            : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200'
            }`}>
            {message}
          </div>
        )}

        {/* Filter Section */}
        <div className="mb-8">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 bg-blue-600 dark:bg-blue-700 hover:bg-blue-700 dark:hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition duration-200 mb-4"
          >
            <Filter className="h-4 w-4" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>

          {showFilters && (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-colors duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {/* Search Term */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                    Search
                  </label>
                  <input
                    type="text"
                    name="searchTerm"
                    value={filters.searchTerm}
                    onChange={handleFilterChange}
                    placeholder="Search by name or keyword..."
                    className="input-field text-sm"
                  />
                </div>

                {/* Location Filter */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                    Location
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={filters.location}
                    onChange={handleFilterChange}
                    placeholder="e.g., Sector 15"
                    className="input-field text-sm"
                  />
                  <button
                    onClick={detectLocation}
                    disabled={loadingLocation}
                    className="absolute right-2 top-9 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400"
                    title="Use current location"
                  >
                    {loadingLocation ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    ) : (
                      <Navigation className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Min Price Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                    Min Price (₹)
                  </label>
                  <input
                    type="number"
                    name="minPrice"
                    value={filters.minPrice}
                    onChange={handleFilterChange}
                    placeholder="Min price"
                    className="input-field text-sm"
                    min="0"
                  />
                </div>

                {/* Room Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                    Room Type
                  </label>
                  <select
                    name="roomType"
                    value={filters.roomType}
                    onChange={handleFilterChange}
                    className="input-field text-sm"
                  >
                    <option value="">All Types</option>
                    <option value="Single">Single</option>
                    <option value="Double">Double</option>
                    <option value="Triple">Triple</option>
                    <option value="Quad">Quad</option>
                  </select>
                </div>

                {/* Max Price Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                    Max Price (₹)
                  </label>
                  <input
                    type="number"
                    name="maxPrice"
                    value={filters.maxPrice}
                    onChange={handleFilterChange}
                    placeholder="Max price"
                    className="input-field text-sm"
                    min="0"
                  />
                </div>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-2 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 text-gray-900 dark:text-gray-50 px-4 py-2 rounded-md text-sm font-medium transition duration-200"
                >
                  <X className="h-4 w-4" />
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-4 text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">
          {hasActiveFilters && (
            <p>Found <span className="font-semibold text-blue-600 dark:text-blue-400">{filteredPGs.length}</span> PGs matching your filters</p>
          )}
        </div>

        {/* PG List */}
        {filteredPGs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 text-lg transition-colors duration-300">
              {hasActiveFilters ? 'No PGs match your filters. Try adjusting your search.' : 'No PGs available at the moment'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPGs.map((pg) => (
              <PGCard
                key={pg.id}
                pg={pg}
                handleBooking={handleBooking}
                bookingLoading={bookingLoading}
                onImageClick={handleImageClick}
              />
            ))}
          </div>
        )}

        {/* Image Modal */}
        {selectedImages && (
          <ImageModal
            images={selectedImages}
            initialIndex={initialImageIndex}
            onClose={closeImageModal}
          />
        )}
      </div>
    </div>
  );
};

export default PGList;