import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { paymentAPI } from "../configs/api";
import { useAuth } from "../contexts/AuthContext";

export default function Payment({ pg }) {
  const { user } = useAuth();

  const [qr, setQr] = useState("");
  const [txRef, setTxRef] = useState("");
  const [screenshot, setScreenshot] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");

  const handleGenerate = async () => {
    try {
      const res = await paymentAPI.generateUPIQR({
        listingId: pg.id,
        amount: pg.price,
      });
      setQr(res.data.qr);
      setOwnerPhone(res.data.ownerPhone);
    } catch (e) {
      console.error(e);
      alert("QR generation error");
    }
  };

  const handleScreenshot = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => setScreenshot(reader.result);
    reader.readAsDataURL(file);
  };

  const navigate = useNavigate();

  const handleConfirm = async () => {
    if (!screenshot) return alert("Upload screenshot");

    try {
      await paymentAPI.confirmUPIPayment({
        listingId: pg.id,
        amount: pg.price,
        txRef,
        screenshot,
      });
      alert("Payment submitted! Booking confirmed.");
      navigate('/bookings');
    } catch (e) {
      console.error(e);
      const data = e.response?.data || {};
      const msg = data.error || data.message || "Submission error";
      alert(`Error: ${msg} (${e.response?.status || "Unknown"})`);
    }
  };

  return (
    <div className="p-4 border rounded bg-white dark:bg-gray-800 dark:border-gray-700">
      <h2 className="text-xl font-bold mb-3 dark:text-white">Complete Payment</h2>

      <button
        onClick={handleGenerate}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Generate QR
      </button>

      {qr && (
        <div className="mt-4 text-center">
          <img src={qr} alt="qr" className="w-48 h-48 mx-auto" />
          {ownerPhone && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              Owner Contact: <span className="font-semibold">{ownerPhone}</span>
            </p>
          )}
        </div>
      )}

      <div className="mt-4">
        <label className="block mb-1 dark:text-gray-300">Transaction Reference</label>
        <input
          className="border p-2 w-full rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          value={txRef}
          onChange={(e) => setTxRef(e.target.value)}
          placeholder="UPI Transaction ID"
        />
      </div>

      <div className="mt-4">
        <label className="block mb-1 dark:text-gray-300">Upload Screenshot</label>
        <input type="file" accept="image/*" onChange={handleScreenshot} className="dark:text-gray-300" />
      </div>

      <button
        onClick={handleConfirm}
        className="mt-4 bg-green-600 text-white px-4 py-2 rounded"
      >
        Submit Payment
      </button>
    </div>
  );
}
