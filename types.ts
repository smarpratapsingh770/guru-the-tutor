export interface Review {
  id: number;
  studentName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface StudyMaterial {
  id: number;
  title: string;
  type: 'PDF' | 'Worksheet' | 'Notes';
}

export enum TeachingMode {
  Online = 'Online',
  Offline = 'Offline',
}

export enum UserRole {
    Student = 'student',
    Tutor = 'tutor',
}

export interface Location {
  address: string;
  lat: number;
  lng: number;
}

export interface Tutor {
  id: string;
  userId: string;
  name: string;
  photoUrl: string;
  qualifications: string;
  bio: string;
  subjects: string[];
  rating: number;
  reviews: Review[];
  location: Location;
  pricing: {
    hourly: number;
    weekly: number;
    monthly: number;
  };
  teachingModes: TeachingMode[];
  gallery: string[];
  studyMaterials: StudyMaterial[];
  availability: { [day: string]: string[] };
}

export interface Filters {
  keyword: string;
  subject: string;
  location: Location | null;
  maxRate: number;
  mode: 'Any' | TeachingMode;
}

export interface PricingPlan {
    type: 'Hourly' | 'Weekly' | 'Monthly';
    rate: number;
}

export interface SubjectCategory {
    category: string;
    subjects: string[];
}

export type NewTutorData = {
    userId: string;
    name: string;
    qualifications: string;
    location: Location;
    bio: string;
    photoUrl: string;
    subjects: string[];
    teachingModes: TeachingMode[];
    pricing: {
        hourly: number;
        weekly: number;
        monthly: number;
    };
    studyMaterials: Omit<StudyMaterial, 'id'>[];
};

// --- AUTH TYPES ---
export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
}

export interface Credentials {
    email: string;
    password: string;
    name?: string; // Optional for login
    role?: UserRole; // Optional for login
}

// --- BOOKING TYPES ---
export interface Booking {
  id: string;
  studentId: string;
  tutorId: string;
  plan: PricingPlan;
  isFree: boolean;
  status: 'confirmed' | 'pending_payment' | 'cancelled';
  createdAt: any; // Firestore Timestamp
}
