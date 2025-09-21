import React from 'react';
import type { Tutor } from '../types';

interface MyBookingsModalProps {
  bookedTutors: Tutor[];
  onClose: () => void;
}

const MyBookingsModal: React.FC<MyBookingsModalProps> = ({ bookedTutors, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-gray-50 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b sticky top-0 bg-gray-50 z-10 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">My Bookings</h2>
            <p className="text-gray-600 mt-1">Here are all the tutors you've booked.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          {bookedTutors.length > 0 ? (
            bookedTutors.map(tutor => (
              <div key={tutor.id} className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex flex-col sm:flex-row gap-4">
                  <img src={tutor.photoUrl} alt={tutor.name} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg" />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800">{tutor.name}</h3>
                    <p className="text-sm text-gray-500">{tutor.qualifications}</p>
                     <div className="flex flex-wrap gap-2 mt-2">
                        {tutor.subjects.slice(0, 3).map(subject => (
                            <span key={subject} className="bg-gray-200 text-gray-800 text-xs font-medium px-2.5 py-1 rounded-full">{subject}</span>
                        ))}
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t">
                  <h4 className="font-semibold text-gray-700 mb-2">Unlocked Study Materials</h4>
                  {tutor.studyMaterials.length > 0 ? (
                    <ul className="space-y-2">
                      {tutor.studyMaterials.map(material => (
                        <li key={material.id} className="flex items-center text-gray-700 bg-blue-50 p-2 rounded-md">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-blue-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                          <span className="text-sm">{material.title} <span className="text-gray-500">({material.type})</span></span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                     <p className="text-sm text-gray-500">This tutor hasn't added any materials yet.</p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <h3 className="text-xl font-semibold text-gray-700">No Bookings Yet</h3>
              <p className="text-gray-500 mt-2">Your booked tutors will appear here once you complete a payment.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyBookingsModal;
