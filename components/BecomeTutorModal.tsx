
import React, { useState, useRef, useEffect } from 'react';
import type { NewTutorData, StudyMaterial, Location } from '../types';
import { TeachingMode } from '../types';
import { SUBJECT_CATEGORIES } from '../constants';
import { GoogleGenAI } from "@google/genai";

// Fix for Google Maps API types
declare global {
  interface Window {
    google: any;
  }
}

interface BecomeTutorModalProps {
  onClose: () => void;
  onSubmit: (tutorData: NewTutorData) => void;
}

const BecomeTutorModal: React.FC<BecomeTutorModalProps> = ({ onClose, onSubmit }) => {
    const [formData, setFormData] = useState<NewTutorData>({
        userId: '',
        name: '',
        qualifications: '',
        location: { address: '', lat: 20.5937, lng: 78.9629 }, // Default to India center
        bio: '',
        photoUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2NkZDVmZiI+PHBhdGggZD0iTTIgMTJoMTB2MTBIMnoiLz48cGF0aCBkPSJNNiA2aDEwVjJIMnoiLz48cGF0aCBkPSJNNiAxMmgyVjZINHoiLz48cGF0aCBkPSJNMTEgMTJoMlY2SDh6Ii8+PHBhdGggZD0iTTE2IDEyaDJWNkgxMnoiLz48cGF0aCBkPSJNNiAyMGgydjRIMHoiLz48cGF0aCBkPSJNMTEgMjBoMlYxNEg4eiIvPjxwYXRoIGQ9Ik0xNiAyMGgyVjE0SDEyeiIvPjwvc3ZnPg==', // Default placeholder
        subjects: [],
        teachingModes: [],
        pricing: { hourly: 0, weekly: 7000, monthly: 25000 },
        studyMaterials: [],
    });
    const [errors, setErrors] = useState<Partial<Record<keyof NewTutorData, string>>>({});
    const [newMaterial, setNewMaterial] = useState<Omit<StudyMaterial, 'id'>>({ title: '', type: 'PDF' });

    const [isGeneratingPhoto, setIsGeneratingPhoto] = useState(false);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // Google Maps refs
    const mapRef = useRef<HTMLDivElement>(null);
    // Fix for "Cannot find namespace 'google'" error on line 37
    const mapInstance = useRef<any | null>(null);
    // Fix for "Cannot find namespace 'google'" error on line 38
    const markerInstance = useRef<any | null>(null);

    useEffect(() => {
        // Fix for "Property 'google' does not exist on type 'Window'" errors on lines 41, 42, 47, 53
        if (mapRef.current && window.google) {
            mapInstance.current = new window.google.maps.Map(mapRef.current, {
                center: { lat: formData.location.lat, lng: formData.location.lng },
                zoom: 5,
            });

            markerInstance.current = new window.google.maps.Marker({
                position: { lat: formData.location.lat, lng: formData.location.lng },
                map: mapInstance.current,
                draggable: true,
            });

            const geocoder = new window.google.maps.Geocoder();

            // Fix for "Cannot find namespace 'google'" error on line 55
            const updateLocation = (latLng: any) => {
                 geocoder.geocode({ location: latLng }, (results: any, status: string) => {
                    if (status === 'OK' && results && results[0]) {
                        setFormData(prev => ({
                            ...prev,
                            location: {
                                address: results[0].formatted_address,
                                lat: latLng.lat(),
                                lng: latLng.lng(),
                            }
                        }));
                    } else {
                        console.error('Geocoder failed due to: ' + status);
                         setFormData(prev => ({
                            ...prev,
                            location: { ...prev.location, lat: latLng.lat(), lng: latLng.lng() }
                        }));
                    }
                });
            }
            
            // Fix for "Cannot find namespace 'google'" error on line 76
            mapInstance.current.addListener('click', (e: any) => {
                if(e.latLng) {
                    markerInstance.current?.setPosition(e.latLng);
                    updateLocation(e.latLng);
                }
            });

            markerInstance.current.addListener('dragend', () => {
                const position = markerInstance.current?.getPosition();
                if (position) {
                    updateLocation(position);
                }
            });
        }
    }, []);


    const handleInputChange = (field: keyof Omit<NewTutorData, 'pricing' | 'subjects' | 'teachingModes' | 'studyMaterials' | 'photoUrl' | 'userId' | 'location'>, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handlePricingChange = (field: keyof NewTutorData['pricing'], value: number) => {
        setFormData(prev => ({ ...prev, pricing: { ...prev.pricing, [field]: value } }));
    };
    
    const handleSubjectChange = (subject: string) => {
        setFormData(prev => ({ ...prev, subjects: prev.subjects.includes(subject) ? prev.subjects.filter(s => s !== subject) : [...prev.subjects, subject] }));
    };

    const handleModeChange = (mode: TeachingMode) => {
        setFormData(prev => ({ ...prev, teachingModes: prev.teachingModes.includes(mode) ? prev.teachingModes.filter(m => m !== mode) : [...prev.teachingModes, mode] }));
    }

    const handleAddMaterial = () => {
        if (newMaterial.title.trim()) {
            setFormData(prev => ({ ...prev, studyMaterials: [...prev.studyMaterials, newMaterial] }));
            setNewMaterial({ title: '', type: 'PDF' });
        }
    };

    const handleRemoveMaterial = (indexToRemove: number) => {
        setFormData(prev => ({ ...prev, studyMaterials: prev.studyMaterials.filter((_, index) => index !== indexToRemove)}));
    };
    
    const handleGeneratePhoto = async () => {
        setIsGeneratingPhoto(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: 'A professional, friendly headshot for an education website profile picture. Neutral background.',
                config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
            });
            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
            setFormData(prev => ({ ...prev, photoUrl: imageUrl }));
        } catch (error) {
            console.error("Failed to generate image:", error);
        } finally {
            setIsGeneratingPhoto(false);
        }
    };

    const handleToggleCamera = async () => {
        if (isCameraOpen) {
            const stream = videoRef.current?.srcObject as MediaStream;
            stream?.getTracks().forEach(track => track.stop());
            setIsCameraOpen(false);
        } else {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) videoRef.current.srcObject = stream;
                setIsCameraOpen(true);
            } catch (err) {
                console.error("Error accessing camera:", err);
                alert("Could not access camera. Please ensure you have given permission.");
            }
        }
    };

    const handleCapturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            canvasRef.current.width = videoRef.current.videoWidth;
            canvasRef.current.height = videoRef.current.videoHeight;
            context?.drawImage(videoRef.current, 0, 0);
            const dataUrl = canvasRef.current.toDataURL('image/jpeg');
            setFormData(prev => ({ ...prev, photoUrl: dataUrl }));
            handleToggleCamera(); // Close camera after capture
        }
    };

    const handleUploadClick = () => fileInputRef.current?.click();

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
            reader.readAsDataURL(file);
        }
    };

    const validate = () => {
        const newErrors: Partial<Record<keyof NewTutorData, string>> = {};
        if (!formData.name) newErrors.name = "Name is required.";
        if (!formData.qualifications) newErrors.qualifications = "Qualifications are required.";
        if (!formData.location.address) newErrors.location = "Location is required.";
        if (!formData.bio) newErrors.bio = "Bio is required.";
        if (formData.subjects.length === 0) newErrors.subjects = "Select at least one subject.";
        if (formData.teachingModes.length === 0) newErrors.teachingModes = "Select at least one teaching mode.";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) onSubmit(formData);
    };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
            <div className="p-6 border-b sticky top-0 bg-white z-10">
                 <button type="button" onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
                <h2 className="text-2xl font-bold text-gray-800">Create Your Tutor Profile</h2>
                <p className="text-gray-600 mt-1">Join our community and start teaching today!</p>
            </div>
            <div className="p-6 space-y-6">
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Personal & Professional Info</h3>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Profile Photo</label>
                        <div className="mt-2 flex items-center gap-4 p-4 border rounded-md bg-gray-50">
                            <img src={formData.photoUrl} alt="Profile Preview" className="w-24 h-24 rounded-full object-cover bg-gray-200 shadow-inner" />
                            <div className="flex-1 space-y-2">
                                <button type="button" onClick={handleUploadClick} className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50">Upload Photo</button>
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                                <button type="button" onClick={handleToggleCamera} className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50">{isCameraOpen ? 'Close Camera' : 'Take Photo'}</button>
                                <button type="button" onClick={handleGeneratePhoto} disabled={isGeneratingPhoto} className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-wait flex items-center justify-center">
                                     {isGeneratingPhoto ? (<><svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-gray-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Generating...</>) : 'Generate AI Placeholder'}
                                </button>
                            </div>
                        </div>
                        {isCameraOpen && (<div className="mt-4 p-2 border rounded-md"><video ref={videoRef} autoPlay playsInline className="w-full rounded-md h-48 object-cover bg-black"></video><button type="button" onClick={handleCapturePhoto} className="mt-2 w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-semibold">Capture</button></div>)}
                        <canvas ref={canvasRef} className="hidden"></canvas>
                    </div>
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input type="text" id="name" value={formData.name} onChange={e => handleInputChange('name', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                    </div>
                    <div>
                        <label htmlFor="qualifications" className="block text-sm font-medium text-gray-700 mb-1">Qualifications</label>
                        <input type="text" id="qualifications" placeholder="e.g., PhD in Physics, IIT Bombay" value={formData.qualifications} onChange={e => handleInputChange('qualifications', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                        {errors.qualifications && <p className="text-red-500 text-xs mt-1">{errors.qualifications}</p>}
                    </div>
                    <div>
                        <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Teaching Location</label>
                        <div ref={mapRef} style={{ height: '250px', width: '100%', borderRadius: '8px' }} className="bg-gray-200" />
                        <input type="text" id="location" readOnly value={formData.location.address} placeholder="Click on the map to set your location" className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50" />
                        {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
                    </div>
                     <div>
                        <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">About Me (Bio)</label>
                        <textarea id="bio" rows={4} value={formData.bio} onChange={e => handleInputChange('bio', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Tell students about your teaching style..."></textarea>
                        {errors.bio && <p className="text-red-500 text-xs mt-1">{errors.bio}</p>}
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Your Expertise</h3>
                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-2">Subject Specializations</label>
                         <div className="space-y-3 max-h-60 overflow-y-auto p-2 border rounded-md">
                            {SUBJECT_CATEGORIES.map(cat => (<div key={cat.category}><p className="font-semibold text-gray-600 text-sm">{cat.category}</p><div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-1">{cat.subjects.map(sub => (<label key={sub} className="flex items-center space-x-2 text-sm text-gray-800"><input type="checkbox" checked={formData.subjects.includes(sub)} onChange={() => handleSubjectChange(sub)} className="h-4 w-4 text-blue-600 border-gray-300 rounded"/><span>{sub}</span></label>))}</div></div>))}
                         </div>
                         {errors.subjects && <p className="text-red-500 text-xs mt-1">{errors.subjects}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Teaching Modes</label>
                        <div className="flex space-x-4">
                            {[TeachingMode.Online, TeachingMode.Offline].map(mode => (<label key={mode} className="flex items-center space-x-2"><input type="checkbox" checked={formData.teachingModes.includes(mode)} onChange={() => handleModeChange(mode)} className="h-4 w-4 text-blue-600 border-gray-300 rounded"/><span>{mode}</span></label>))}
                        </div>
                        {errors.teachingModes && <p className="text-red-500 text-xs mt-1">{errors.teachingModes}</p>}
                    </div>
                </div>
                
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Study Materials (Optional)</h3>
                    <div className="space-y-2">{formData.studyMaterials.map((material, index) => (<div key={index} className="flex items-center justify-between bg-gray-100 p-2 rounded-md"><p className="text-sm text-gray-800">{material.title} <span className="text-xs text-gray-500">({material.type})</span></p><button type="button" onClick={() => handleRemoveMaterial(index)} className="text-sm font-medium text-red-600 hover:text-red-800">Remove</button></div>))}{formData.studyMaterials.length === 0 && (<p className="text-sm text-gray-500">No materials added yet.</p>)}</div>
                    <div className="flex items-end gap-2 p-2 border rounded-md bg-gray-50">
                        <div className="flex-grow"><label htmlFor="materialTitle" className="block text-sm font-medium text-gray-700 mb-1">Material Title</label><input type="text" id="materialTitle" placeholder="e.g., Physics Chapter 1 Notes" value={newMaterial.title} onChange={e => setNewMaterial(prev => ({...prev, title: e.target.value}))} className="w-full px-3 py-2 border border-gray-300 rounded-md" /></div>
                        <div><label htmlFor="materialType" className="block text-sm font-medium text-gray-700 mb-1">Type</label><select id="materialType" value={newMaterial.type} onChange={e => setNewMaterial(prev => ({...prev, type: e.target.value as 'PDF' | 'Worksheet' | 'Notes'}))} className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white"><option>PDF</option><option>Worksheet</option><option>Notes</option></select></div>
                        <button type="button" onClick={handleAddMaterial} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-semibold">Add</button>
                    </div>
                </div>

                <div className="space-y-4">
                     <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Set Your Rates (in ₹)</h3>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <div>
                            <label htmlFor="hourly" className="block text-sm font-medium text-gray-700 mb-1">Free Demo</label>
                            <input type="number" id="hourly" value="0" readOnly className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100" />
                         </div>
                         <div>
                            <label htmlFor="weekly" className="block text-sm font-medium text-gray-700 mb-1">Weekly Rate</label>
                            <input type="number" id="weekly" value={formData.pricing.weekly} min="500" step="100" onChange={e => handlePricingChange('weekly', parseInt(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                         </div>
                         <div>
                            <label htmlFor="monthly" className="block text-sm font-medium text-gray-700 mb-1">Monthly Rate</label>
                            <input type="number" id="monthly" value={formData.pricing.monthly} min="2000" step="500" onChange={e => handlePricingChange('monthly', parseInt(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                         </div>
                     </div>
                </div>
            </div>

            <div className="p-6 bg-gray-50 rounded-b-2xl flex justify-end space-x-4 sticky bottom-0">
                <button type="button" onClick={onClose} className="px-6 py-2 rounded-md bg-white border border-gray-300 text-gray-700 font-semibold hover:bg-gray-100">Cancel</button>
                <button type="submit" className="px-6 py-2 rounded-md bg-blue-600 text-white font-semibold hover:bg-blue-700">Create Profile</button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default BecomeTutorModal;
