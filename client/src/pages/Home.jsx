import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Zap, DollarSign, Navigation } from 'lucide-react';

const Home = () => {
  const [location, setLocation] = useState('');
  const [loadingLocation, setLoadingLocation] = useState(false);
  const navigate = useNavigate();

  const features = [
    {
      icon: Search,
      title: 'Easy Search',
      description: 'Find PGs based on name, location,room type, minimum price, and maximum price'
    },
    {
      icon: MapPin,
      title: 'Location Based',
      description: 'Discover PGs near your workplace or preferred area'
    },
    {
      icon: Zap,
      title: 'Instant Booking',
      description: 'Book your PG instantly and get confirmation in seconds'
    },
    {
      icon: DollarSign,
      title: 'No Brokerage',
      description: 'Direct connection with PG owners - zero hidden charges or commission fees'
    }
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (location.trim()) {
      navigate(`/pgs?location=${encodeURIComponent(location)}`);
    } else {
      navigate('/pgs');
    }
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
          // Use OpenStreetMap Nominatim for reverse geocoding
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();

          // Extract city/area from address
          const address = data.address;
          const detectedLocation = address.city || address.town || address.village || address.suburb || address.county;

          if (detectedLocation) {
            setLocation(detectedLocation);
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

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-300">
      {/* Hero Section */}
      <section className="bg-blue-600 dark:bg-blue-900 text-white py-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Find Your Perfect PG
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-100 dark:text-blue-200">
            Discover comfortable and affordable paying guest accommodations
          </p>

          {/* Search Bar Container */}
          <div className="max-w-4xl mx-auto mb-12 relative z-10 animate-fade-in-up">
            {/* Gradient Glow Effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 rounded-2xl blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>

            <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-2 flex flex-col sm:flex-row gap-2 items-center border border-gray-100 dark:border-gray-700">

              {/* Input Section */}
              <div className="flex-1 w-full relative group">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-blue-50 dark:bg-blue-900/30 p-2 rounded-full transition-colors duration-300 group-focus-within:bg-blue-100 dark:group-focus-within:bg-blue-800">
                  <MapPin className="text-blue-500 dark:text-blue-400 h-5 w-5" />
                </div>
                <input
                  type="text"
                  placeholder="Search by city, area, or landmark..."
                  className="w-full pl-16 pr-4 py-4 rounded-lg border-none focus:ring-0 text-lg text-gray-900 dark:text-white bg-transparent placeholder-gray-400 font-medium"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
                />
              </div>

              {/* Divider (Desktop) */}
              <div className="hidden sm:block w-px h-10 bg-gray-200 dark:bg-gray-700 mx-2"></div>

              {/* Action Buttons */}
              <div className="flex w-full sm:w-auto gap-2">
                <button
                  onClick={detectLocation}
                  disabled={loadingLocation}
                  className={`flex-1 sm:flex-none flex items-center justify-center px-6 py-3 rounded-lg font-medium transition-all duration-300 border border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 ${loadingLocation ? 'cursor-wait' : ''}`}
                  title="Use current location"
                >
                  {loadingLocation ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                      <span className="text-sm">Locating...</span>
                    </div>
                  ) : (
                    <>
                      <Navigation className="h-5 w-5 mr-2 text-blue-500" />
                      <span className="whitespace-nowrap">Locate Me</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleSearch}
                  className="flex-1 sm:flex-none bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg hover:shadow-blue-500/30 transition-all duration-300 transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                >
                  <Search className="h-5 w-5" />
                  Search
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/pgs"
              className="bg-white dark:bg-gray-200 text-blue-600 dark:text-blue-900 hover:bg-gray-100 dark:hover:bg-gray-300 px-8 py-3 rounded-lg font-semibold transition duration-200"
            >
              Browse All PGs
            </Link>
            <Link
              to="/user/register"
              className="border-2 border-white text-white hover:bg-white hover:text-blue-600 dark:hover:bg-gray-200 dark:hover:text-blue-900 px-8 py-3 rounded-lg font-semibold transition duration-200"
            >
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white dark:bg-gray-950 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-300">
              Why Choose FindMyPG?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 transition-colors duration-300">
              We make finding your ideal PG simple and hassle-free
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-6 rounded-lg bg-gray-50 dark:bg-gray-800 transition-colors duration-300">
                <div className="bg-blue-100 dark:bg-blue-900 w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center transition-colors duration-300">
                  <feature.icon className="h-8 w-8 text-blue-600 dark:text-blue-300" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2 transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 transition-colors duration-300">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-100 dark:bg-gray-900 py-16 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-300">
            Ready to Find Your PG?
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 transition-colors duration-300">
            Join thousands of students and professionals who found their perfect accommodation
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/user/register"
              className="btn-primary text-lg px-8 py-3"
            >
              Sign Up as User
            </Link>
            <Link
              to="/owner/register"
              className="btn-secondary text-lg px-8 py-3"
            >
              List Your PG
            </Link>
          </div>
          <div className="mt-4 text-center">
            <p className="text-gray-600 dark:text-gray-400 text-sm transition-colors duration-300">
              Already have an account?{' '}
              <Link to="/user/login" className="text-blue-600 dark:text-blue-400 underline hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-300">
                User Login
              </Link>
              {' '} | {' '}
              <Link to="/owner/login" className="text-blue-600 dark:text-blue-400 underline hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-300">
                Owner Login
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;