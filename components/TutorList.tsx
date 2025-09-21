
import React from 'react';
import type { Tutor } from '../types';
import TutorCard from './TutorCard';

interface TutorListProps {
  tutors: Tutor[];
  onSelectTutor: (tutor: Tutor) => void;
  isLoading: boolean;
}

const TutorList: React.FC<TutorListProps> = ({ tutors, onSelectTutor, isLoading }) => {
  if (isLoading) {
    return (
      <div className="text-center py-16">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <h2 className="text-2xl font-semibold text-gray-700 mt-4">Loading Tutors...</h2>
        <p className="text-gray-500 mt-2">Finding the best experts for you.</p>
      </div>
    );
  }

  if (tutors.length === 0) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-semibold text-gray-700">No Tutors Found</h2>
        <p className="text-gray-500 mt-2">Try adjusting your search filters to find the perfect tutor for you.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {tutors.map(tutor => (
        <TutorCard key={tutor.id} tutor={tutor} onSelectTutor={onSelectTutor} />
      ))}
    </div>
  );
};

export default TutorList;