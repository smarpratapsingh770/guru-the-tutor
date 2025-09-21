// Import required modules
const express = require('express');
const admin = require('firebase-admin');
const cors = require('cors');
const bcrypt = require('bcryptjs'); // For password hashing

// --- Firebase Initialization ---
// This requires the FIREBASE_SERVICE_ACCOUNT_KEY environment variable to be set.
// It should be a base64 encoded string of your Firebase service account JSON file.
try {
  if (admin.apps.length === 0) {
    const serviceAccountKeyBase64 = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (!serviceAccountKeyBase64) {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY env variable not set.");
    }
    const serviceAccountKeyJson = Buffer.from(serviceAccountKeyBase64, 'base64').toString('utf8');
    const serviceAccount = JSON.parse(serviceAccountKeyJson);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
  }
} catch (error) {
    console.error("Firebase Admin SDK initialization failed:", error);
    // In a real app, you might want to stop the server from starting.
}

const db = admin.firestore();
const tutorsCollection = db.collection('tutors');
const usersCollection = db.collection('users');
const bookingsCollection = db.collection('bookings');


// --- Express App Setup ---
const app = express();
app.use(cors());
app.use(express.json());


// --- API Endpoints ---

/**
 * @route   POST /signup
 * @desc    Register a new user (student or tutor)
 */
app.post('/signup', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password || !role) {
            return res.status(400).json({ error: 'All fields are required.' });
        }

        const userDoc = await usersCollection.where('email', '==', email.toLowerCase()).get();
        if (!userDoc.empty) {
            return res.status(409).json({ error: 'An account with this email already exists.' });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const newUser = {
            name,
            email: email.toLowerCase(),
            passwordHash,
            role,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        };

        const docRef = await usersCollection.add(newUser);
        
        res.status(201).json({
            id: docRef.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
        });

    } catch (error) {
        console.error('Error in signup:', error);
        res.status(500).json({ error: 'Failed to create account.' });
    }
});

/**
 * @route   POST /login
 * @desc    Log in a user and fetch their existing bookings
 */
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const userSnapshot = await usersCollection.where('email', '==', email.toLowerCase()).limit(1).get();
        if (userSnapshot.empty) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const userDoc = userSnapshot.docs[0];
        const userData = userDoc.data();

        const isMatch = await bcrypt.compare(password, userData.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }
        
        // Fetch user's bookings
        const bookingsSnapshot = await bookingsCollection.where('studentId', '==', userDoc.id).get();
        const bookings = bookingsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        res.status(200).json({
            user: {
                id: userDoc.id,
                name: userData.name,
                email: userData.email,
                role: userData.role,
            },
            bookings: bookings
        });

    } catch (error) {
        console.error('Error in login:', error);
        res.status(500).json({ error: 'Failed to log in.' });
    }
});


/**
 * @route   POST /addTutor
 * @desc    Add a new tutor profile with geographic location
 */
app.post('/addTutor', async (req, res) => {
  try {
    const { location, ...tutorData } = req.body;

    if (!tutorData.name || !tutorData.subjects || !tutorData.pricing || !location) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }

    const docRef = await tutorsCollection.add({
      ...tutorData,
      // Store location as both a searchable string and a GeoPoint for future-proofing
      location: {
        address: location.address,
        geo: new admin.firestore.GeoPoint(location.lat, location.lng)
      },
      rating: 5.0, 
      reviews: [],
      gallery: [
        "https://images.unsplash.com/photo-1580894732444-8ec53b4a3552?q=80&w=2070&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=2070&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2070&auto=format&fit=crop"
      ],
      availability: { "Mon": ["10am-12pm"], "Tue": [], "Wed": ["4pm-6pm"], "Thu": [], "Fri": ["10am-12pm"], "Sat": ["11am-1pm"], "Sun": [] },
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.status(201).json({ message: 'Tutor added successfully', tutorId: docRef.id });
  } catch (error) {
    console.error('Error adding tutor:', error);
    res.status(500).json({ error: 'Failed to add tutor.' });
  }
});

// Helper function to calculate distance between two lat/lng points
const haversineDistance = (coords1, coords2) => {
    const toRad = x => (x * Math.PI) / 180;
    const R = 6371; // Earth's radius in km

    const dLat = toRad(coords2.lat - coords1.lat);
    const dLon = toRad(coords2.lng - coords1.lng);
    const lat1 = toRad(coords1.lat);
    const lat2 = toRad(coords2.lat);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

/**
 * @route   GET /getTutors
 * @desc    Fetch tutors with server-side filtering, including by location
 */
app.get('/getTutors', async (req, res) => {
  try {
    let query = tutorsCollection.orderBy('createdAt', 'desc');
    const { subject, maxRate, mode, keyword, location, lat, lng } = req.query;
    
    // Firestore-native filtering
    if (subject) query = query.where('subjects', 'array-contains', subject);
    if (maxRate) query = query.where('pricing.hourly', '<=', parseInt(maxRate, 10));
    if (mode && (mode === 'Online' || mode === 'Offline')) query = query.where('teachingModes', 'array-contains', mode);

    const snapshot = await query.get();
    let tutors = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        location: { // Convert GeoPoint back to simple object for frontend
            address: data.location.address,
            lat: data.location.geo.latitude,
            lng: data.location.geo.longitude
        }
      }
    });

    // In-memory filtering for text search and location
    // NOTE: For production, use a dedicated search service like Algolia for text and geo-search.
    if (keyword) {
        const lowerKeyword = keyword.toLowerCase();
        tutors = tutors.filter(t => t.name.toLowerCase().includes(lowerKeyword) || t.subjects.some(s => s.toLowerCase().includes(lowerKeyword)));
    }
    if (location) { // Legacy text-based location search
        const lowerLocation = location.toLowerCase();
        tutors = tutors.filter(t => t.location.address.toLowerCase().includes(lowerLocation));
    }
    if (lat && lng) {
        const searchCoords = { lat: parseFloat(lat), lng: parseFloat(lng) };
        const searchRadius = 50; // km
        tutors = tutors.filter(t => haversineDistance(searchCoords, t.location) <= searchRadius);
    }

    res.status(200).json(tutors);
  } catch (error) {
    console.error('Error fetching tutors:', error);
    res.status(500).json({ error: 'Failed to fetch tutors.' });
  }
});

/**
 * @route   POST /book
 * @desc    Create a booking, handles logic for free demo vs paid class
 */
app.post('/book', async (req, res) => {
  try {
    const { studentId, tutorId, plan } = req.body;
    if (!studentId || !tutorId || !plan) {
      return res.status(400).json({ error: 'Missing booking details.' });
    }

    const newBookingData = {
      studentId,
      tutorId,
      plan,
      isFree: false,
      status: 'pending_payment',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // The "Hourly" plan is designated as the free demo
    if (plan.type === 'Hourly') {
      const existingDemo = await bookingsCollection
        .where('studentId', '==', studentId)
        .where('tutorId', '==', tutorId)
        .where('plan.type', '==', 'Hourly')
        .limit(1)
        .get();

      if (!existingDemo.empty) {
        return res.status(409).json({ error: 'You have already claimed a free demo with this tutor.' });
      }
      
      newBookingData.isFree = true;
      newBookingData.status = 'confirmed';
    }

    const docRef = await bookingsCollection.add(newBookingData);
    const booking = { id: docRef.id, ...newBookingData };
    
    res.status(201).json({ message: 'Booking successful', booking });

  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Failed to create booking.' });
  }
});


// --- Standard CRUD for completeness ---

app.put('/updateTutor/:id', async (req, res) => {
  try {
    const tutorId = req.params.id;
    const updatedData = req.body;
    const tutorDoc = tutorsCollection.doc(tutorId);
    await tutorDoc.update({ ...updatedData, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    res.status(200).json({ message: 'Tutor updated successfully', tutorId });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update tutor.' });
  }
});

app.delete('/deleteTutor/:id', async (req, res) => {
  try {
    const tutorId = req.params.id;
    await tutorsCollection.doc(tutorId).delete();
    res.status(200).json({ message: 'Tutor deleted successfully', tutorId });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete tutor.' });
  }
});

// Export the app for Vercel's serverless environment
module.exports = app;
