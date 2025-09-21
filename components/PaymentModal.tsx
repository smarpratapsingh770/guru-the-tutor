import React, { useState } from 'react';
import type { Tutor, PricingPlan } from '../types';

interface PaymentModalProps {
  details: {
    tutor: Tutor;
    plan: PricingPlan;
  };
  onClose: () => void;
  onSuccess: () => void;
}

type PaymentMethod = 'upi' | 'card' | 'qr';

const PaymentModal: React.FC<PaymentModalProps> = ({ details, onClose, onSuccess }) => {
  const { tutor, plan } = details;
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const PLATFORM_FEE_PERCENTAGE = 0.05;
  const totalCharge = plan.rate;
  const platformFee = totalCharge * PLATFORM_FEE_PERCENTAGE;
  const tutorPayout = totalCharge - platformFee;

  const handlePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
    }, 2000); // Simulate network delay
  };

  const handleFinish = () => {
    onSuccess();
    onClose();
  };

  const renderContent = () => {
    if (isSuccess) {
      return (
        <div className="p-8 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-500 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h2 className="text-2xl font-bold text-gray-800 mt-4">Payment Successful!</h2>
            <p className="text-gray-600 mt-2">Your booking with {tutor.name} is confirmed.</p>
            <div className="text-left bg-gray-50 p-4 rounded-lg mt-6 space-y-2">
                 <div className="flex justify-between font-bold text-blue-800 text-lg">
                    <span>Total Paid</span>
                    <span>₹{totalCharge.toLocaleString('en-IN')}</span>
                </div>
                 <hr/>
                <p className="text-sm text-gray-700 font-semibold pt-2">Transaction Details:</p>
                <div className="flex justify-between text-sm text-gray-600">
                    <span>Tutor Payout (95%)</span>
                    <span className="font-medium text-gray-800">₹{tutorPayout.toLocaleString('en-IN')}</span>
                </div>
                 <div className="flex justify-between text-sm text-gray-600">
                    <span>Platform Fee (5%)</span>
                    <span className="font-medium text-gray-800">₹{platformFee.toLocaleString('en-IN')}</span>
                </div>
            </div>
             <button
                onClick={handleFinish}
                className="mt-8 w-full px-6 py-3 rounded-md bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
             >
                Done
            </button>
        </div>
      )
    }

    return (
     <>
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Complete Your Payment</h2>
          <p className="text-gray-600 mt-1">Total Amount: <span className="font-bold">₹{totalCharge.toLocaleString('en-IN')}</span></p>
        </div>
        <div className="p-6 flex flex-col md:flex-row gap-6">
            <div className="w-full md:w-1/3">
                <h3 className="font-semibold text-gray-700 mb-3">Choose Method</h3>
                <div className="space-y-2">
                    <button onClick={() => setSelectedMethod('upi')} className={`w-full text-left p-3 rounded-md border-2 ${selectedMethod === 'upi' ? 'border-blue-600 bg-blue-50' : 'border-transparent'}`}>UPI Apps</button>
                    <button onClick={() => setSelectedMethod('card')} className={`w-full text-left p-3 rounded-md border-2 ${selectedMethod === 'card' ? 'border-blue-600 bg-blue-50' : 'border-transparent'}`}>Credit/Debit Card</button>
                    <button onClick={() => setSelectedMethod('qr')} className={`w-full text-left p-3 rounded-md border-2 ${selectedMethod === 'qr' ? 'border-blue-600 bg-blue-50' : 'border-transparent'}`}>Scan QR Code</button>
                </div>
            </div>
            <div className="w-full md:w-2/3 bg-gray-50 p-6 rounded-lg">
                {selectedMethod === 'upi' && (
                    <div className="space-y-3">
                         <button className="w-full p-3 bg-white border rounded-md text-center font-semibold">Pay with Google Pay</button>
                         <button className="w-full p-3 bg-white border rounded-md text-center font-semibold">Pay with PhonePe</button>
                         <button className="w-full p-3 bg-white border rounded-md text-center font-semibold">Pay with Paytm</button>
                    </div>
                )}
                 {selectedMethod === 'card' && (
                    <div className="space-y-3">
                         <input placeholder="Card Number" className="w-full p-3 border rounded-md"/>
                         <div className="flex gap-3">
                             <input placeholder="MM / YY" className="w-1/2 p-3 border rounded-md"/>
                             <input placeholder="CVC" className="w-1/2 p-3 border rounded-md"/>
                         </div>
                         <input placeholder="Name on Card" className="w-full p-3 border rounded-md"/>
                    </div>
                )}
                 {selectedMethod === 'qr' && (
                     <div className="text-center">
                         <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=guru-platform@upi" alt="QR Code" className="mx-auto rounded-md" />
                         <p className="text-sm text-gray-600 mt-2">Scan with any UPI app</p>
                     </div>
                )}
            </div>
        </div>
        <div className="p-6 bg-gray-100 rounded-b-lg">
            <button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full px-6 py-3 rounded-md bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors disabled:bg-blue-300 disabled:cursor-wait flex items-center justify-center"
            >
                {isProcessing && (
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                )}
                {isProcessing ? 'Processing...' : `Pay ₹${totalCharge.toLocaleString('en-IN')}`}
            </button>
        </div>
     </>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={isSuccess ? undefined : onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
        {renderContent()}
      </div>
    </div>
  );
};

export default PaymentModal;
