
import React, { useState, useEffect, useRef } from 'react';
import type { Filters, SubjectCategory, Location } from '../types';
import { TeachingMode } from '../types';

// Fix for Google Maps API types
declare global {
  interface Window {
    google: any;
  }
}

interface TutorSearchProps {
  subjects: SubjectCategory[];
  onFilterChange: (filters: Filters) => void;
}

const TutorSearch: React.FC<TutorSearchProps> = ({ subjects, onFilterChange }) => {
  const [filters, setFilters] = useState<Filters>({
    keyword: '',
    subject: 'All Subjects',
    location: null,
    maxRate: 2500,
    mode: 'Any',
  });
  
  const locationInputRef = useRef<HTMLInputElement>(null);
  // Fix for "Cannot find namespace 'google'" error on line 20
  const autocompleteRef = useRef<any | null>(null);

  useEffect(() => {
    // Fix for "Property 'google' does not exist on type 'Window'" errors on lines 23 and 24
    if (window.google && locationInputRef.current) {
        autocompleteRef.current = new window.google.maps.places.Autocomplete(locationInputRef.current, {
            types: ['(cities)'],
            componentRestrictions: { country: 'in' },
        });

        autocompleteRef.current.addListener('place_changed', () => {
            const place = autocompleteRef.current?.getPlace();
            if (place && place.geometry && place.geometry.location) {
                handleInputChange('location', {
                    address: place.formatted_address || '',
                    lat: place.geometry.location.lat(),
                    lng: place.geometry.location.lng(),
                });
            }
        });
    }
  }, []);


  useEffect(() => {
    const handler = setTimeout(() => {
      onFilterChange(filters);
    }, 500); // Increased debounce for location search

    return () => {
      clearTimeout(handler);
    };
  }, [filters, onFilterChange]);

  const handleInputChange = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };
  
  const handleLocationTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      // If user clears the input, reset the location filter
      if (e.target.value === '') {
          handleInputChange('location', null);
      }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Keyword Search */}
            <div className="lg:col-span-2">
                <label htmlFor="keyword" className="block text-sm font-medium text-gray-700 mb-1">Name or Subject</label>
                <input
                    type="text"
                    id="keyword"
                    placeholder="e.g., Anjali Sharma, Physics..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    value={filters.keyword}
                    onChange={(e) => handleInputChange('keyword', e.target.value)}
                />
            </div>
            {/* Subject Dropdown */}
            <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <select
                    id="subject"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    value={filters.subject}
                    onChange={(e) => handleInputChange('subject', e.target.value)}
                >
                    <option value="All Subjects">All Subjects</option>
                    {subjects.map(category => (
                        <optgroup key={category.category} label={category.category}>
                            {category.subjects.map(s => <option key={s} value={s}>{s}</option>)}
                        </optgroup>
                    ))}
                </select>
            </div>
            {/* Location Search */}
            <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                    ref={locationInputRef}
                    type="text"
                    id="location"
                    placeholder="e.g., Mumbai, MH"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    onChange={handleLocationTextChange}
                />
            </div>
            {/* Rate Slider */}
            <div className="lg:col-span-2">
                <label htmlFor="maxRate" className="block text-sm font-medium text-gray-700 mb-1">Max Hourly Rate: <span className="font-bold text-blue-600">₹{filters.maxRate.toLocaleString('en-IN')}</span></label>
                <input
                    type="range"
                    id="maxRate"
                    min="100"
                    max="5000"
                    step="100"
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    value={filters.maxRate}
                    onChange={(e) => handleInputChange('maxRate', parseInt(e.target.value))}
                />
            </div>
             {/* Teaching Mode */}
             <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Teaching Mode</label>
                <div className="flex space-x-4">
                    {(['Any', 'Online', 'Offline'] as const).map(mode => (
                         <label key={mode} className="flex items-center space-x-2 cursor-pointer">
                            <input
                                type="radio"
                                name="mode"
                                value={mode}
                                checked={filters.mode === mode}
                                onChange={() => handleInputChange('mode', mode as 'Any' | TeachingMode)}
                                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-gray-700">{mode}</span>
                        </label>
                    ))}
                </div>
            </div>
        </div>
    </div>
  );
};

export default TutorSearch;
