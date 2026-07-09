import { useState, useEffect } from 'react';
import { bookingAPI, paymentAPI } from '../configs/api';
import { Calendar, User, Building, MapPin, Mail, Phone, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const { userType } = useAuth();

  useEffect(() => {
    fetchBookings();
    // Poll every 5 seconds to update status automatically
    const interval = setInterval(fetchBookings, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await bookingAPI.getAll();
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (paymentId, status) => {
    try {
      await paymentAPI.updatePaymentStatus(paymentId, status);
      fetchBookings(); // Refresh bookings to show new status
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Failed to update status');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center transition-colors duration-300">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            {userType === 'owner' ? 'Received Bookings' : 'My Bookings'}
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 transition-colors duration-300">
            {userType === 'owner' ? 'Manage bookings and payments for your PGs' : 'Overview of all your PG bookings'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-md bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 text-center">
            {error}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">No bookings found</p>
            <p className="text-gray-400 dark:text-gray-500">
              {userType === 'owner' ? 'You haven\'t received any bookings yet' : 'Bookings will appear here once you book a PG'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <div key={booking.id} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-300">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div className="flex-1">
                    <div className="flex items-start space-x-4">
                      <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-full">
                        <Calendar className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                          Booking #{booking.id}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">
                          <div className="flex items-center">
                            <User className="h-4 w-4 mr-2" />
                            <span><strong>User:</strong> {booking.user_name}</span>
                          </div>
                          <div className="flex items-center">
                            <Building className="h-4 w-4 mr-2" />
                            <span><strong>PG:</strong> {booking.pg_name}</span>
                          </div>
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-2" />
                            <span><strong>Location:</strong> {booking.location}</span>
                          </div>
                          {userType === 'owner' && (
                            <>
                              <div className="flex items-center">
                                <Mail className="h-4 w-4 mr-2" />
                                <span>{booking.user_email}</span>
                              </div>
                              <div className="flex items-center">
                                <Phone className="h-4 w-4 mr-2" />
                                <span>{booking.user_phone}</span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 md:mt-0 md:ml-6">
                    <div className="text-right">
                      {userType === 'owner' ? (
                        booking.payment_id ? (
                          <div className="flex flex-col items-end gap-2">
                            <p className="text-sm font-semibold dark:text-gray-300">₹{booking.amount}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Ref: {booking.tx_ref}</p>

                            <div className={`px-3 py-1 rounded-full text-sm font-medium inline-block ${booking.payment_status === 'verified' ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' :
                              booking.payment_status === 'rejected' ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200' :
                                'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                              }`}>
                              {booking.payment_status || 'Pending'}
                            </div>

                            {booking.screenshot && (
                              <div
                                className="text-xs text-blue-600 dark:text-blue-400 cursor-pointer hover:underline"
                                onClick={() => setSelectedImage(booking.screenshot)}
                              >
                                View Screenshot
                              </div>
                            )}

                            <div className="flex gap-2 justify-end mt-1">
                              <button
                                onClick={() => handleUpdateStatus(booking.payment_id, 'verified')}
                                className={`px-3 py-1 rounded text-xs text-white ${booking.payment_status === 'verified'
                                    ? 'bg-green-800 cursor-default opacity-50'
                                    : 'bg-green-600 hover:bg-green-700'
                                  }`}
                                disabled={booking.payment_status === 'verified'}
                              >
                                {booking.payment_status === 'verified' ? 'Verified' : 'Verify'}
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(booking.payment_id, 'rejected')}
                                className={`px-3 py-1 rounded text-xs text-white ${booking.payment_status === 'rejected'
                                    ? 'bg-red-800 cursor-default opacity-50'
                                    : 'bg-red-600 hover:bg-red-700'
                                  }`}
                                disabled={booking.payment_status === 'rejected'}
                              >
                                {booking.payment_status === 'rejected' ? 'Rejected' : 'Reject'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-end gap-2">
                            <span className="text-gray-500 text-sm italic">No Payment Record</span>
                            <button
                              onClick={() => {
                                if (window.confirm('Delete this booking?')) {
                                  // Call delete API (need to implement or use existing?)
                                  // For now, just alert or maybe we need a delete route.
                                  // Actually, let's just show "No Payment" for now to avoid confusion.
                                  alert('Please contact support to remove orphaned bookings.');
                                }
                              }}
                              className="text-red-500 text-xs hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        )
                      ) : (
                        <>
                          <div className={`px-3 py-1 rounded-full text-sm font-medium inline-block ${booking.status === 'verified'
                            ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                            : booking.status === 'rejected'
                              ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                              : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                            }`}>
                            {booking.status === 'verified' ? 'Confirmed' :
                              booking.status === 'rejected' ? 'Rejected' :
                                'Pending Approval'}
                          </div>
                        </>
                      )}

                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                        Booked on {formatDate(booking.booking_date)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {bookings.length > 0 && (
          <div className="mt-8 text-center">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-300">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Booking Statistics
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Total bookings: <span className="font-semibold text-blue-600 dark:text-gray-300">{bookings.length}</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Image Preview Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 z-[60] flex items-center justify-center p-4"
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
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;