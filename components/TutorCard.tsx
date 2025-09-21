
import React from 'react';
import type { Tutor } from '../types';
import { TeachingMode } from '../types';
import StarRating from './StarRating';

interface TutorCardProps {
  tutor: Tutor;
  onSelectTutor: (tutor: Tutor) => void;
}

const ModeIcon: React.FC<{mode: TeachingMode}> = ({mode}) => {
    if (mode === TeachingMode.Online) {
        return (
            <div className="flex items-center space-x-1 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3m0 18a9 9 0 009-9m-9 9a9 9 0 00-9-9" />
                </svg>
                <span>Online</span>
            </div>
        );
    }
    return (
         <div className="flex items-center space-x-1 text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Offline</span>
        </div>
    )
}


const TutorCard: React.FC<TutorCardProps> = ({ tutor, onSelectTutor }) => {
  return (
    <div 
      className="bg-white rounded-xl shadow-md overflow-hidden transform hover:-translate-y-1 hover:shadow-xl transition-all duration-300 cursor-pointer"
      onClick={() => onSelectTutor(tutor)}
    >
      <div className="relative">
        <img className="h-56 w-full object-cover" src={tutor.photoUrl} alt={`Photo of ${tutor.name}`} />
        <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full text-lg font-bold shadow-lg">
          ₹{tutor.pricing.hourly.toLocaleString('en-IN')}<span className="text-sm font-normal text-gray-600">/hr</span>
        </div>
      </div>
      <div className="p-6">
        <div className="flex justify-between items-start">
            <div>
                 <div className="uppercase tracking-wide text-sm text-blue-600 font-bold">{tutor.name}</div>
                 <p className="mt-1 text-gray-500 text-sm">{tutor.qualifications}</p>
            </div>
            <div className="flex items-center">
                <StarRating rating={tutor.rating} />
                <span className="text-gray-600 text-sm ml-1">({tutor.rating})</span>
            </div>
        </div>
        
        <div className="mt-4">
            <h4 className="font-semibold text-gray-800">Subjects:</h4>
            <div className="flex flex-wrap gap-2 mt-2">
                {tutor.subjects.slice(0, 3).map(subject => (
                    <span key={subject} className="bg-gray-200 text-gray-800 text-xs font-medium px-2.5 py-1 rounded-full">{subject}</span>
                ))}
            </div>
        </div>
        <div className="mt-4 flex justify-between items-center">
            <div className="flex items-center text-sm text-gray-600 truncate">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="truncate">{tutor.location.address}</span>
            </div>
            <div className="flex items-center space-x-2 flex-shrink-0">
               {tutor.teachingModes.map(mode => <ModeIcon key={mode} mode={mode} />)}
            </div>
        </div>
      </div>
    </div>
  );
};

export default TutorCard;
