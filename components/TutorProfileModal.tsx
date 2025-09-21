
import React from 'react';
import type { Tutor, PricingPlan } from '../types';
import { TeachingMode } from '../types';
import StarRating from './StarRating';

interface TutorProfileModalProps {
  tutor: Tutor;
  onClose: () => void;
  onBookNow: (plan: PricingPlan) => void;
  isBooked: boolean;
}

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const TutorProfileModal: React.FC<TutorProfileModalProps> = ({ tutor, onClose, onBookNow, isBooked }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-gray-50 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        
        {/* Profile Header */}
        <div className="p-8 bg-white rounded-t-2xl border-b border-gray-200">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <img className="w-32 h-32 rounded-full object-cover shadow-lg border-4 border-white" src={tutor.photoUrl} alt={tutor.name} />
            <div className="text-center md:text-left">
              <h2 className="text-3xl font-bold text-gray-900">{tutor.name}</h2>
              <p className="text-md text-gray-600 mt-1">{tutor.qualifications}</p>
              <div className="flex justify-center md:justify-start items-center gap-4 mt-3">
                <div className="flex items-center">
                  <StarRating rating={tutor.rating} />
                  <span className="ml-2 text-gray-700 font-semibold">{tutor.rating} ({tutor.reviews.length} reviews)</span>
                </div>
                 <div className="flex items-center text-sm text-gray-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    {tutor.location.address}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap justify-center md:justify-start gap-2">
                {tutor.teachingModes.map(mode => (
                  <span key={mode} className={`px-3 py-1 rounded-full text-sm font-medium ${mode === TeachingMode.Online ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'}`}>{mode}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                {/* About Section */}
                <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-3">About Me</h3>
                    <p className="text-gray-600 leading-relaxed">{tutor.bio}</p>
                </div>

                {/* Gallery */}
                <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-3">Gallery</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {tutor.gallery.map((img, index) => <img key={index} src={img} alt={`Gallery image ${index+1}`} className="rounded-lg object-cover w-full h-32 hover:opacity-90 transition-opacity" />)}
                    </div>
                </div>
                 {/* Weekly Availability */}
                <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-3">Weekly Availability</h3>
                    <div className="overflow-x-auto pb-2">
                        <div className="flex space-x-2 min-w-max">
                            {weekDays.map(day => (
                                <div key={day} className="flex-1 min-w-[100px] bg-white rounded-lg p-3 shadow-sm">
                                    <p className="text-center font-bold text-sm text-gray-700 border-b pb-2 mb-2">{day}</p>
                                    <div className="space-y-1">
                                        {tutor.availability[day] && tutor.availability[day].length > 0 ? (
                                            tutor.availability[day].map(slot => <div key={slot} className="bg-blue-100 text-blue-800 text-xs text-center rounded-md p-1">{slot}</div>)
                                        ) : (
                                            <div className="text-gray-400 text-xs text-center p-1">Unavailable</div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Reviews */}
                <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-3">Student Reviews</h3>
                    <div className="space-y-4">
                        {tutor.reviews.map(review => (
                            <div key={review.id} className="bg-white p-4 rounded-lg shadow-sm">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold text-gray-800">{review.studentName}</p>
                                        <p className="text-xs text-gray-500">{review.date}</p>
                                    </div>
                                    <StarRating rating={review.rating} />
                                </div>
                                <p className="text-gray-600 mt-2 text-sm">{review.comment}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
                {/* Pricing */}
                <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Pricing Plans</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-green-50 rounded-md border border-green-200">
                            <div>
                                <p className="font-semibold">Demo Class</p>
                                <p className="text-2xl font-bold text-green-600">FREE</p>
                            </div>
                            <button onClick={() => onBookNow({type: 'Hourly', rate: 0})} className="bg-green-600 text-white px-4 py-2 rounded-md font-semibold text-sm hover:bg-green-700 transition-colors">Book Now</button>
                        </div>
                         <div className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
                            <div>
                                <p className="font-semibold">Weekly</p>
                                <p className="text-2xl font-bold text-blue-600">₹{tutor.pricing.weekly.toLocaleString('en-IN')}</p>
                            </div>
                            <button onClick={() => onBookNow({type: 'Weekly', rate: tutor.pricing.weekly})} className="bg-blue-600 text-white px-4 py-2 rounded-md font-semibold text-sm hover:bg-blue-700 transition-colors">Book Now</button>
                        </div>
                         <div className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
                            <div>
                                <p className="font-semibold">Monthly</p>
                                <p className="text-2xl font-bold text-blue-600">₹{tutor.pricing.monthly.toLocaleString('en-IN')}</p>
                            </div>
                            <button onClick={() => onBookNow({type: 'Monthly', rate: tutor.pricing.monthly})} className="bg-blue-600 text-white px-4 py-2 rounded-md font-semibold text-sm hover:bg-blue-700 transition-colors">Book Now</button>
                        </div>
                    </div>
                </div>

                {/* Study Materials */}
                <div className={`bg-white p-6 rounded-lg shadow-sm relative overflow-hidden ${!isBooked && 'select-none'}`}>
                     <h3 className="text-lg font-bold text-gray-800 mb-4">Exclusive Study Materials</h3>
                     {!isBooked && (
                        <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4 z-10">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                             <p className="font-semibold text-gray-700">Unlock after booking</p>
                             <p className="text-xs text-gray-500">Book a session to get access to these materials.</p>
                        </div>
                     )}
                     <ul className="space-y-2">
                        {tutor.studyMaterials.map(material => (
                             <li key={material.id} className="flex items-center text-gray-700">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                <span>{material.title} ({material.type})</span>
                             </li>
                        ))}
                     </ul>
                </div>

                {/* Payment Methods */}
                <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Payments Accepted via</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600">
                        <span>Paytm</span>
                        <span>PhonePe</span>
                        <span>Google Pay</span>
                        <span>UPI</span>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default TutorProfileModal;
