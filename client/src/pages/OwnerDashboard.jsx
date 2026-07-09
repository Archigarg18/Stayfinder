import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ownerAPI, paymentAPI } from '../configs/api';
import { useAuth } from '../contexts/AuthContext';
import EditPGModal from '../components/EditPGModal';
import PGBookingsModal from '../components/PGBookingsModal';
import { Building, Plus, MapPin, DollarSign, Edit, Trash2, Calendar, Eye } from 'lucide-react';

const OwnerDashboard = () => {
  const [pgs, setPGs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [bookingsModalOpen, setBookingsModalOpen] = useState(false);
  const [selectedPG, setSelectedPG] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const { user, userType, logout, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;

    if (!user || userType !== 'owner') {
      navigate('/owner/login');
      return;
    }

    fetchOwnerPGs(user.id);
  }, [user, userType, navigate, authLoading]);

  const fetchOwnerPGs = async (ownerId) => {
    try {
      const response = await ownerAPI.getOwnerPGs(ownerId);
      setPGs(response.data);
    } catch (error) {
      console.error('Error fetching PGs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleEditPG = (pg) => {
    setSelectedPG(pg);
    setEditModalOpen(true);
  };

  const handleViewBookings = (pg) => {
    setSelectedPG(pg);
    setBookingsModalOpen(true);
  };

  const handleUpdatePG = async (pgId, pgData) => {
    try {
      await ownerAPI.updatePG(pgId, pgData);
      setMessage('PG updated successfully!');
      setTimeout(() => setMessage(''), 3000);
      fetchOwnerPGs(user.id);
    } catch (error) {
      console.error('Error updating PG:', error);
      setMessage('Failed to update PG. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleDeletePG = async (pgId) => {
    if (window.confirm('Are you sure you want to delete this PG? This action cannot be undone.')) {
      try {
        await ownerAPI.deletePG(pgId);
        setMessage('PG deleted successfully!');
        setTimeout(() => setMessage(''), 3000);
        fetchOwnerPGs(user.id);
      } catch (error) {
        console.error('Error deleting PG:', error);
        setMessage('Failed to delete PG. Please try again.');
        setTimeout(() => setMessage(''), 3000);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950 flex items-center justify-center transition-colors duration-300">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 py-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success/Error Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-md transition-colors duration-300 ${message.includes('successfully')
            ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200'
            : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200'
            }`}>
            {message}
          </div>
        )}

        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-8 transition-colors duration-300 border border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 transition-colors duration-300">
                Welcome back, {user?.name}!
              </h1>
              <p className="text-gray-600 dark:text-gray-400 transition-colors duration-300">Manage your PG listings and bookings</p>
            </div>
            <div className="mt-4 md:mt-0 flex space-x-4">
              <Link
                to="/add-pg"
                className="bg-green-600 dark:bg-green-700 hover:bg-green-700 dark:hover:bg-green-600 text-white px-4 py-2 rounded-md flex items-center transition duration-200 font-medium"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add New PG
              </Link>
              <button
                onClick={handleLogout}
                className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-50 px-4 py-2 rounded-md transition-colors duration-300 font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>


        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-300">
            <div className="flex items-center">
              <div className="bg-green-100 dark:bg-green-900 p-3 rounded-full">
                <Building className="h-6 w-6 text-green-600 dark:text-green-300" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 transition-colors duration-300">Total PGs</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{pgs.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-300">
            <div className="flex items-center">
              <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-full">
                <DollarSign className="h-6 w-6 text-blue-600 dark:text-blue-300" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 transition-colors duration-300">Avg. Rent</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">
                  ₹{pgs.length > 0 ? Math.round(pgs.reduce((sum, pg) => sum + parseFloat(pg.price), 0) / pgs.length) : 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-300">
            <div className="flex items-center">
              <div className="bg-purple-100 dark:bg-purple-900 p-3 rounded-full">
                <MapPin className="h-6 w-6 text-purple-600 dark:text-purple-300" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 transition-colors duration-300">Locations</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">
                  {new Set(pgs.map(pg => pg.location)).size}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* PG Listings */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-300">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white transition-colors duration-300">Your PG Listings</h2>
          </div>

          {pgs.length === 0 ? (
            <div className="p-12 text-center">
              <div className="bg-gray-100 dark:bg-gray-700 w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center transition-colors duration-300">
                <Building className="h-8 w-8 text-gray-400 dark:text-gray-500" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2 transition-colors duration-300">No PGs Listed Yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 transition-colors duration-300">Start by adding your first PG listing</p>
              <Link
                to="/add-pg"
                className="bg-green-600 dark:bg-green-700 hover:bg-green-700 dark:hover:bg-green-600 text-white px-4 py-2 rounded-md inline-flex items-center transition duration-200 font-medium"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Your First PG
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700 transition-colors duration-300">
              {pgs.map((pg) => (
                <div key={pg.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-300">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 transition-colors duration-300">
                        {pg.name}
                      </h3>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {pg.location}
                        </div>
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-1" />
                          ₹{pg.price}/month
                        </div>
                      </div>
                      {pg.description && (
                        <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm transition-colors duration-300">{pg.description}</p>
                      )}
                    </div>
                    <div className="mt-4 md:mt-0 flex flex-wrap gap-2">
                      <button
                        onClick={() => handleViewBookings(pg)}
                        className="bg-blue-100 dark:bg-blue-900 hover:bg-blue-200 dark:hover:bg-blue-800 text-blue-700 dark:text-blue-200 px-3 py-1 rounded text-sm flex items-center transition duration-200 font-medium"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Bookings
                      </button>
                      <button
                        onClick={() => handleEditPG(pg)}
                        className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-50 px-3 py-1 rounded text-sm flex items-center transition duration-200 font-medium"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeletePG(pg.id)}
                        className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900 px-3 py-1 rounded text-sm flex items-center transition duration-200 font-medium"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Edit PG Modal */}
        <EditPGModal
          pg={selectedPG}
          isOpen={editModalOpen}
          onClose={() => {
            setEditModalOpen(false);
            setSelectedPG(null);
          }}
          onUpdate={handleUpdatePG}
        />

        {/* PG Bookings Modal */}
        <PGBookingsModal
          pg={selectedPG}
          isOpen={bookingsModalOpen}
          onClose={() => {
            setBookingsModalOpen(false);
            setSelectedPG(null);
          }}
        />

        {/* Image Preview Modal */}
        {selectedImage && (
          <div
            className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <div className="relative max-w-4xl w-full h-full flex items-center justify-center">
              <img
                src={selectedImage}
                alt="Payment Screenshot"
                className="max-w-full max-h-full object-contain rounded-lg"
              />
              <button
                className="absolute top-4 right-4 text-white bg-gray-800 rounded-full p-2 hover:bg-gray-700"
                onClick={() => setSelectedImage(null)}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerDashboard;
