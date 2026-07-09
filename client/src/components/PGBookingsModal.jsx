import { useState, useEffect } from 'react';
import { X, Calendar, User, Mail, Phone, MapPin } from 'lucide-react';
import { bookingAPI, paymentAPI } from '../configs/api';

const PGBookingsModal = ({ pg, isOpen, onClose }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    if (isOpen && pg) {
      fetchPGBookings();
    }
  }, [isOpen, pg]);

  const fetchPGBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await bookingAPI.getByPG(pg.id);
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching PG bookings:', error);
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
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

  const handleUpdateStatus = async (paymentId, status) => {
    try {
      await paymentAPI.updatePaymentStatus(paymentId, status);
      fetchPGBookings(); // Refresh bookings to show new status
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Failed to update status');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl dark:shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700 transition-colors duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white transition-colors duration-300">Bookings for {pg?.name}</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 transition-colors duration-300">
              <MapPin className="h-4 w-4 inline mr-1" />
              {pg?.location}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition duration-200"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-400 transition-colors duration-300">Loading bookings...</p>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600 dark:text-red-400 transition-colors duration-300">{error}</p>
              <button
                onClick={fetchPGBookings}
                className="btn-primary mt-4"
              >
                Try Again
              </button>
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4 transition-colors duration-300" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2 transition-colors duration-300">No Bookings Yet</h3>
              <p className="text-gray-600 dark:text-gray-400 transition-colors duration-300">This PG hasn't received any bookings yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white transition-colors duration-300">
                  Total Bookings: <span className="text-blue-600 dark:text-blue-400 transition-colors duration-300">{bookings.length}</span>
                </h3>
              </div>

              <div className="grid gap-4">
                {bookings.map((booking) => (
                  <div key={booking.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600 transition-colors duration-300">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <User className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2 transition-colors duration-300" />
                          <h4 className="text-lg font-semibold text-gray-900 dark:text-white transition-colors duration-300">
                            {booking.user_name}
                          </h4>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">
                          <div className="flex items-center">
                            <Mail className="h-4 w-4 mr-2" />
                            <span>{booking.user_email}</span>
                          </div>
                          <div className="flex items-center">
                            <Phone className="h-4 w-4 mr-2" />
                            <span>{booking.user_phone}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 md:mt-0 md:ml-6 flex flex-col items-end gap-2">
                        <div className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-sm font-medium text-center transition-colors duration-300">
                          <Calendar className="h-4 w-4 inline mr-1" />
                          Booked on {formatDate(booking.booking_date)}
                        </div>

                        {booking.payment_id ? (
                          <div className="text-right">
                            <p className="text-sm font-semibold dark:text-gray-300">₹{booking.amount}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Ref: {booking.tx_ref}</p>

                            <div className={`mt-1 px-3 py-1 rounded-full text-sm font-medium text-center transition-colors duration-300 inline-block ${booking.payment_status === 'verified'
                              ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                              : booking.payment_status === 'rejected'
                                ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                                : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                              }`}>
                              {booking.payment_status}
                            </div>

                            {booking.screenshot && (
                              <div
                                className="mt-2 text-xs text-blue-600 dark:text-blue-400 cursor-pointer hover:underline"
                                onClick={() => setSelectedImage(booking.screenshot)}
                              >
                                View Screenshot
                              </div>
                            )}

                            {booking.payment_status === 'pending' && (
                              <div className="mt-2 flex gap-2 justify-end">
                                <button
                                  onClick={() => handleUpdateStatus(booking.payment_id, 'verified')}
                                  className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded text-xs"
                                >
                                  Verify
                                </button>
                                <button
                                  onClick={() => handleUpdateStatus(booking.payment_id, 'rejected')}
                                  className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-xs"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-500 text-sm">No Payment Info</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 transition-colors duration-300">
          <button
            onClick={onClose}
            className="btn-secondary w-full"
          >
            Close
          </button>
        </div>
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

export default PGBookingsModal;