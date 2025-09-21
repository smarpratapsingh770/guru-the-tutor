import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Header from './components/Header';
import TutorSearch from './components/TutorSearch';
import TutorList from './components/TutorList';
import TutorProfileModal from './components/TutorProfileModal';
import BookingConfirmationModal from './components/BookingConfirmationModal';
import BecomeTutorModal from './components/BecomeTutorModal';
import LoginModal from './components/LoginModal';
import SignupModal from './components/SignupModal';
import PaymentModal from './components/PaymentModal';
import MyBookingsModal from './components/MyBookingsModal';
import { SUBJECT_CATEGORIES } from './constants';
import type { Tutor, Filters, PricingPlan, NewTutorData, User, Credentials, Booking } from './types';
import { UserRole } from './types';

const App: React.FC = () => {
  const [allTutors, setAllTutors] = useState<Tutor[]>([]);
  const [filteredTutors, setFilteredTutors] = useState<Tutor[]>([]);
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [paymentDetails, setPaymentDetails] = useState<{tutor: Tutor, plan: PricingPlan} | null>(null);
  const [isMyBookingsModalOpen, setIsMyBookingsModalOpen] = useState(false);

  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeModal, setActiveModal] = useState<'login' | 'signup' | 'becomeTutor' | null>(null);

  const bookedTutorIds = useMemo(() => new Set(myBookings.map(b => b.tutorId)), [myBookings]);

  const fetchTutors = useCallback(async (filters?: Filters) => {
    setIsLoading(true);
    const params = new URLSearchParams();
    if (filters) {
        if (filters.keyword) params.append('keyword', filters.keyword);
        if (filters.subject && filters.subject !== 'All Subjects') params.append('subject', filters.subject);
        if (filters.location) {
            params.append('lat', filters.location.lat.toString());
            params.append('lng', filters.location.lng.toString());
        }
        if (filters.maxRate > 0) params.append('maxRate', filters.maxRate.toString());
        if (filters.mode !== 'Any') params.append('mode', filters.mode);
    }
    
    try {
      const response = await fetch(`/getTutors?${params.toString()}`);
      if (!response.ok) throw new Error('Network response was not ok');
      const data: Tutor[] = await response.json();
      setAllTutors(data);
      setFilteredTutors(data);
    } catch (error) {
      console.error("Failed to fetch tutors:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTutors();
  }, [fetchTutors]);
  
  const handleFilterChange = useCallback((filters: Filters) => {
    fetchTutors(filters);
  }, [fetchTutors]);


  const handleSelectTutor = (tutor: Tutor) => {
    setSelectedTutor(tutor);
  };

  const handleCloseProfileModal = () => {
    setSelectedTutor(null);
  };
  
  const handleAddTutor = async (newTutorData: NewTutorData) => {
    if (!currentUser) {
        alert("You must be logged in to create a profile.");
        return;
    }
    const dataWithUser = { ...newTutorData, userId: currentUser.id };
    
    try {
        const response = await fetch('/addTutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dataWithUser),
        });
        if (!response.ok) throw new Error('Failed to create tutor');
        setActiveModal(null);
        await fetchTutors(); 
    } catch (error) {
        console.error("Failed to add tutor:", error);
    }
  };

  const handleBookNow = async (plan: PricingPlan) => {
    if (!currentUser) {
      alert("Please log in as a student to book a session.");
      setActiveModal('login');
      return;
    }
    if (currentUser.role === UserRole.Tutor) {
      alert("Tutor accounts cannot book sessions. Please log in with a student account.");
      return;
    }
    if (!selectedTutor) return;

    // "Hourly" plan is our designated "Free Demo"
    if (plan.type === 'Hourly') {
      try {
        const response = await fetch('/book', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: currentUser.id,
            tutorId: selectedTutor.id,
            plan: plan
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to book free demo.');
        
        alert('Free demo booked successfully! You can view it in "My Bookings".');
        setMyBookings(prev => [...prev, data.booking]);
        handleCloseProfileModal();

      } catch (error) {
         alert(error instanceof Error ? error.message : "An unknown error occurred");
      }
    } else {
      // For paid plans, proceed to confirmation
      setSelectedPlan(plan);
      setIsBookingModalOpen(true);
    }
  };
  
  const handleProceedToPayment = () => {
    if (selectedTutor && selectedPlan) {
      setIsBookingModalOpen(false);
      setPaymentDetails({ tutor: selectedTutor, plan: selectedPlan });
    }
  };
  
  const handlePaymentSuccess = async () => {
    if (paymentDetails && currentUser) {
        try {
            const response = await fetch('/book', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                studentId: currentUser.id,
                tutorId: paymentDetails.tutor.id,
                plan: paymentDetails.plan
              }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to finalize booking.');
            setMyBookings(prev => [...prev, data.booking]);

        } catch(error) {
            alert("Payment was successful, but there was an error finalizing your booking. Please contact support.");
            console.error(error);
        }
    }
    setPaymentDetails(null);
  };

  // --- Auth Handlers ---
  const handleLogin = async (credentials: Credentials) => {
    try {
        const response = await fetch('/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Login failed');
        setCurrentUser(data.user);
        setMyBookings(data.bookings);
        setActiveModal(null);
    } catch (error) {
        console.error(error);
        alert(error instanceof Error ? error.message : "An unknown error occurred");
    }
  };

  const handleSignup = async (credentials: Credentials) => {
     try {
        const response = await fetch('/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Signup failed');
        setCurrentUser(data);
        if (data.role === UserRole.Tutor) {
            setActiveModal('becomeTutor');
        } else {
            setActiveModal(null);
        }
    } catch (error) {
        console.error(error);
        alert(error instanceof Error ? error.message : "An unknown error occurred");
    }
  };

  const handleLogout = () => {
      setCurrentUser(null);
      setMyBookings([]);
  }
  
  const bookedTutors = useMemo(() => {
    const uniqueTutorIds = [...new Set(myBookings.map(b => b.tutorId))];
    return allTutors.filter(tutor => uniqueTutorIds.includes(tutor.id));
  }, [allTutors, myBookings]);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Header 
        user={currentUser}
        onLoginClick={() => setActiveModal('login')}
        onBecomeTutorClick={() => setActiveModal('signup')}
        onLogoutClick={handleLogout}
        onMyBookingsClick={() => setIsMyBookingsModalOpen(true)}
      />
      <main className="container mx-auto px-4 py-8">
        <TutorSearch subjects={SUBJECT_CATEGORIES} onFilterChange={handleFilterChange} />
        <TutorList tutors={filteredTutors} onSelectTutor={handleSelectTutor} isLoading={isLoading} />
      </main>
      
      {selectedTutor && (
        <TutorProfileModal 
          tutor={selectedTutor} 
          onClose={handleCloseProfileModal}
          onBookNow={handleBookNow}
          isBooked={bookedTutorIds.has(selectedTutor.id)}
        />
      )}

      {isBookingModalOpen && selectedTutor && selectedPlan && (
        <BookingConfirmationModal
            tutor={selectedTutor}
            plan={selectedPlan}
            onClose={() => setIsBookingModalOpen(false)}
            onProceedToPayment={handleProceedToPayment}
        />
      )}

      {paymentDetails && (
        <PaymentModal
          details={paymentDetails}
          onClose={() => setPaymentDetails(null)}
          onSuccess={handlePaymentSuccess}
        />
      )}
      
      {isMyBookingsModalOpen && (
        <MyBookingsModal
          bookedTutors={bookedTutors}
          onClose={() => setIsMyBookingsModalOpen(false)}
        />
      )}

      {activeModal === 'login' && (
        <LoginModal 
            onClose={() => setActiveModal(null)} 
            onSubmit={handleLogin}
            onSwitchToSignup={() => setActiveModal('signup')}
        />
      )}
       {activeModal === 'signup' && (
        <SignupModal 
            onClose={() => setActiveModal(null)} 
            onSubmit={handleSignup}
            onSwitchToLogin={() => setActiveModal('login')}
        />
      )}
      {activeModal === 'becomeTutor' && (
        <BecomeTutorModal
            onClose={() => setActiveModal(null)}
            onSubmit={handleAddTutor}
        />
      )}
    </div>
  );
};

export default App;
