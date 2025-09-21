import React from 'react';
import type { Tutor, PricingPlan } from '../types';

interface BookingConfirmationModalProps {
  tutor: Tutor;
  plan: PricingPlan;
  onClose: () => void;
  onProceedToPayment: () => void;
}

const BookingConfirmationModal: React.FC<BookingConfirmationModalProps> = ({ tutor, plan, onClose, onProceedToPayment }) => {
  const PLATFORM_FEE_PERCENTAGE = 0.05;
  const totalCharge = plan.rate;
  const platformFee = totalCharge * PLATFORM_FEE_PERCENTAGE;
  const tutorPayout = totalCharge - platformFee;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Confirm Your Booking</h2>
          <p className="text-gray-600 mt-1">You are booking a {plan.type.toLowerCase()} session with {tutor.name}.</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-700 mb-3">Cost Breakdown</h3>
            <div className="space-y-2 text-gray-600">
              <div className="flex justify-between">
                <span>{plan.type} Rate</span>
                <span className="font-medium text-gray-800">₹{totalCharge.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Platform Fee (5%)</span>
                <span className="font-medium text-gray-800">- ₹{platformFee.toLocaleString('en-IN')}</span>
              </div>
              <hr className="my-2"/>
              <div className="flex justify-between text-lg">
                <span className="font-bold text-gray-800">Tutor Payout</span>
                <span className="font-bold text-green-600">₹{tutorPayout.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
           <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
              <div className="flex justify-between text-xl font-bold text-blue-800">
                <span>Total Amount Payable</span>
                <span>₹{totalCharge.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 text-center">By confirming, you agree to our terms of service. You will be redirected to the payment page.</p>
        </div>
        <div className="p-6 bg-gray-50 rounded-b-lg flex justify-end space-x-4">
          <button 
            onClick={onClose}
            className="px-6 py-2 rounded-md bg-white border border-gray-300 text-gray-700 font-semibold hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={onProceedToPayment}
            className="px-6 py-2 rounded-md bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
          >
            Confirm & Pay
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmationModal;
