import type { SubjectCategory } from './types';

export const SUBJECT_CATEGORIES: SubjectCategory[] = [
  {
    category: "Competitive Exams",
    subjects: ["JEE Mains & Advanced", "NEET Preparation", "UPSC", "CAT", "Olympiads", "NTSE"],
  },
  {
    category: "Senior Secondary - Science (XI-XII)",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "Computer Science (Python/C++)", "English Core"],
  },
  {
    category: "Senior Secondary - Commerce (XI-XII)",
    subjects: ["Accountancy", "Business Studies", "Economics", "Informatics Practices", "Applied Mathematics"],
  },
  {
    category: "Senior Secondary - Arts/Humanities (XI-XII)",
    subjects: ["History", "Political Science", "Sociology", "Psychology", "Geography", "Home Science"],
  },
  {
    category: "Secondary School (IX-X)",
    subjects: ["Science (Physics, Chemistry, Biology)", "Social Science (History, Civics, Geography, Economics)", "Mathematics", "English", "Hindi", "Computer Applications"],
  },
  {
    category: "Middle School (VI-VIII)",
    subjects: ["Science", "Social Studies", "Mathematics", "English", "Hindi", "Sanskrit", "Computer Science"],
  },
  {
    category: "Primary School (I-V)",
    subjects: ["Environmental Science (EVS)", "Mathematics", "English", "Hindi", "General Knowledge (GK)"],
  },
  {
    category: "Pre-Primary (Nursery, KG)",
    subjects: ["English Alphabets & Phonics", "Number Recognition & Counting", "Rhymes & Storytelling", "Drawing & Coloring"],
  }
];
