import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Payment from './Payment';

const PaymentPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { pg } = location.state || {};

    if (!pg) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-red-600 mb-4">Invalid Access</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">No PG selected for payment.</p>
                    <button
                        onClick={() => navigate('/pgs')}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                    >
                        Go to PG List
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12 transition-colors duration-300">
            <div className="max-w-md mx-auto px-4">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-700">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
                        Confirm Booking & Pay
                    </h1>

                    <div className="mb-6 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800">
                        <h3 className="font-semibold text-blue-800 dark:text-blue-300">{pg.name}</h3>
                        <p className="text-sm text-blue-600 dark:text-blue-400">{pg.location}</p>
                        <p className="text-lg font-bold text-green-600 dark:text-green-400 mt-2">₹{pg.price}/month</p>
                    </div>

                    <Payment pg={pg} />
                </div>
            </div>
        </div>
    );
};

export default PaymentPage;
