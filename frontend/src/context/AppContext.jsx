import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { 
  INITIAL_COMMUNITY_POSTS, 
  INITIAL_APPOINTMENTS, 
  INITIAL_REPORTS,
  INITIAL_CRISIS_LOGS,
  INITIAL_CLINICAL_NOTES
} from '../data/mockDatabase';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const { isAuthenticated, currentUser, authToken } = useAuth();
  // Navigation & Role View state (per-tab via sessionStorage so Doctor and Patient tabs stay independent)
  const [currentView, setCurrentView] = useState(() => {
    return sessionStorage.getItem('fluorain_view') || 'landing';
  });

  // Posts state
  const [posts, setPosts] = useState(() => {
    const saved = localStorage.getItem('fluorain_posts');
    return saved ? JSON.parse(saved) : INITIAL_COMMUNITY_POSTS;
  });

  // Appointments state
  const [appointments, setAppointments] = useState(() => {
    const saved = localStorage.getItem('fluorain_appointments');
    const storedAppointments = saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
    return storedAppointments.filter((appointment) => !['apt_101', 'apt_102', 'apt_103'].includes(appointment.id));
  });

  // The directory starts empty; real clinicians are added through registration.
  const [therapistsList, setTherapistsList] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const loadProfessionals = () => fetch('/api/professionals')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load counselor profiles.');
        return response.json();
      })
      .then((doctors) => {
        if (cancelled || !Array.isArray(doctors)) return;
        setTherapistsList(doctors.map((doctor) => ({
          id: doctor.id,
          name: doctor.fullName,
          title: doctor.professionalType || doctor.title || 'Mental health professional',
          license: doctor.license || 'License not provided',
          experience: '',
          rating: null,
          reviewCount: 0,
          initials: doctor.avatarInitials || doctor.fullName.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
          location: doctor.city || 'Nepal',
          languages: doctor.languages || [],
          consultationModes: doctor.consultationModes || [],
          availableDays: doctor.availableDays || [],
          availableSlots: doctor.availableSlots || [],
          feeNpr: doctor.feeNpr || null,
          specialties: doctor.specialties || [],
          bio: doctor.bio || 'Professional profile details will be added soon.',
          profileReady: Boolean(doctor.profileReady) && doctor.verificationStatus === 'Verified',
          verificationStatus: doctor.verificationStatus || 'Pending Review'
        })));
      })
      .catch(() => { if (!cancelled) setTherapistsList([]); });
    loadProfessionals();
    window.addEventListener('fluorain:professionals-updated', loadProfessionals);
    return () => { cancelled = true; window.removeEventListener('fluorain:professionals-updated', loadProfessionals); };
  }, [currentUser?.id]);

  // Reports state (for Admin)
  const [reports, setReports] = useState(() => {
    const saved = localStorage.getItem('fluorain_reports');
    return saved ? JSON.parse(saved) : INITIAL_REPORTS;
  });

  // Crisis logs state (for Admin)
  const [crisisLogs, setCrisisLogs] = useState(() => {
    const saved = localStorage.getItem('fluorain_crisis_logs');
    return saved ? JSON.parse(saved) : INITIAL_CRISIS_LOGS;
  });

  // Clinical notes state (for Consultant)
  const [clinicalNotes, setClinicalNotes] = useState(() => {
    const saved = localStorage.getItem('fluorain_clinical_notes');
    const storedNotes = saved ? JSON.parse(saved) : INITIAL_CLINICAL_NOTES;
    return storedNotes.filter((note) => note.id !== 'note_01');
  });

  // Consultant Availability Slots
  const [consultantSlots, setConsultantSlots] = useState({
    "10:30 AM": true,
    "02:00 PM": true,
    "04:30 PM": true,
    "06:00 PM": false,
    "07:30 PM": false
  });

  // Modals state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatPrefill, setChatPrefill] = useState('');
  
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingTherapist, setBookingTherapist] = useState(null);
  
  const [isEsewaOpen, setIsEsewaOpen] = useState(false);
  const [pendingBookingData, setPendingBookingData] = useState(null);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSignOutConfirmOpen, setIsSignOutConfirmOpen] = useState(false);

  const [isVideoRoomOpen, setIsVideoRoomOpen] = useState(false);
  const [activeCallAppointment, setActiveCallAppointment] = useState(null);

  const [activeSpecialtyFilter, setActiveSpecialtyFilter] = useState('All');

  // Toast notification
  const [toast, setToast] = useState(null);

  useEffect(() => {
    sessionStorage.setItem('fluorain_view', currentView);
  }, [currentView]);

  // Keep shared state synced across browser tabs (e.g. Patient & Doctor tabs)
  useEffect(() => {
    const handleStorage = (e) => {
      if (!e.newValue) return;
      try {
        if (e.key === 'fluorain_appointments') setAppointments(JSON.parse(e.newValue));
        else if (e.key === 'fluorain_posts') setPosts(JSON.parse(e.newValue));
        else if (e.key === 'fluorain_reports') setReports(JSON.parse(e.newValue));
        else if (e.key === 'fluorain_crisis_logs') setCrisisLogs(JSON.parse(e.newValue));
        else if (e.key === 'fluorain_clinical_notes') setClinicalNotes(JSON.parse(e.newValue));
      } catch {
        // ignore parse errors
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    localStorage.setItem('fluorain_posts', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem('fluorain_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('fluorain_reports', JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem('fluorain_crisis_logs', JSON.stringify(crisisLogs));
  }, [crisisLogs]);

  useEffect(() => {
    localStorage.setItem('fluorain_clinical_notes', JSON.stringify(clinicalNotes));
  }, [clinicalNotes]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), type === 'warning' ? 3000 : 4500);
  };
  const dismissToast = () => setToast(null);

  // Community methods
  const createPost = ({ title, content, category, isAnonymous, authorAlias, initials }) => {
    const postInitials = initials || (authorAlias ? authorAlias.substring(0, 2).toUpperCase() : 'AN');
    const newPost = {
      id: `post_${Date.now()}`,
      title,
      content,
      category: category || 'General Sharing',
      isAnonymous,
      authorAlias,
      initials: postInitials,
      timeAgo: 'Just now',
      reactions: { care: 1, hugs: 0, insightful: 0 },
      userReacted: 'care',
      commentsCount: 0,
      comments: []
    };
    setPosts([newPost, ...posts]);
    showToast('Your thoughts have been shared safely with the community.');
  };

  const reactToPost = (postId, reactionType) => {
    setPosts(prev =>
      prev.map(p => {
        if (p.id !== postId) return p;
        const currentReacted = p.userReacted;
        const updatedReactions = { ...p.reactions };

        if (currentReacted === reactionType) {
          updatedReactions[reactionType] = Math.max(0, updatedReactions[reactionType] - 1);
          return { ...p, reactions: updatedReactions, userReacted: null };
        } else {
          if (currentReacted) {
            updatedReactions[currentReacted] = Math.max(0, updatedReactions[currentReacted] - 1);
          }
          updatedReactions[reactionType] = (updatedReactions[reactionType] || 0) + 1;
          return { ...p, reactions: updatedReactions, userReacted: reactionType };
        }
      })
    );
  };

  const addComment = (postId, { text, authorAlias, isAnonymous, initials }) => {
    const commentInitials = initials || (authorAlias ? authorAlias.substring(0, 2).toUpperCase() : 'AN');
    const newComment = {
      id: `c_${Date.now()}`,
      authorAlias,
      isAnonymous,
      initials: commentInitials,
      timeAgo: 'Just now',
      text
    };

    setPosts(prev =>
      prev.map(p => {
        if (p.id !== postId) return p;
        return {
          ...p,
          commentsCount: p.commentsCount + 1,
          comments: [...p.comments, newComment]
        };
      })
    );
    showToast('Your supportive reply was posted.');
  };

  const reportPost = (postId) => {
    const post = posts.find(p => p.id === postId);
    const newReport = {
      id: `rep_${Date.now()}`,
      postId,
      postTitle: post ? post.title : 'Community Post',
      reportedBy: 'Active User',
      reason: 'Flagged by peer user for review',
      timestamp: 'Just now',
      status: 'Pending Review'
    };
    setReports([newReport, ...reports]);
    showToast('Thank you for keeping our community safe. Post flagged for moderation review.', 'info');
  };

  // Admin moderation actions
  const dismissReport = (reportId) => {
    setReports(prev => prev.filter(r => r.id !== reportId));
    showToast('Report dismissed after review.');
  };

  const deleteReportedPost = (reportId, postId) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
    setReports(prev => prev.filter(r => r.id !== reportId));
    showToast('Post removed from community per safety guidelines.', 'info');
  };

  const updateTherapistVerification = async (therapistId, status) => {
    try {
      const response = await fetch(`/api/admin/professionals/${therapistId}/verification`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ verificationStatus: status })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not update verification status.');
      setTherapistsList((prev) => prev.map((therapist) => therapist.id === result.id
        ? { ...therapist, verificationStatus: result.verificationStatus }
        : therapist));
      showToast(`Professional verification updated to: ${result.verificationStatus}`);
    } catch (error) {
      showToast(error.message || 'Could not update verification status.', 'error');
    }
  };

  // Consultant actions
  const addClinicalNote = ({ appointmentId, clientName, therapistId, summary, homework, nextStep }) => {
    const newNote = {
      id: `note_${Date.now()}`,
      appointmentId,
      clientName,
      date: 'Today',
      therapistId: therapistId || 'th_01',
      summary,
      homework,
      nextStep
    };
    setClinicalNotes([newNote, ...clinicalNotes]);
    showToast('Confidential clinical note saved.');
  };

  const toggleConsultantSlot = (slot) => {
    setConsultantSlots(prev => ({
      ...prev,
      [slot]: !prev[slot]
    }));
  };

  const completeAppointment = (aptId) => {
    setAppointments(prev =>
      prev.map(a => (a.id === aptId ? { ...a, status: 'Completed' } : a))
    );
    showToast('Session marked as completed. Payout recorded.');
  };

  // Booking & Appointment methods
  const openBookingModal = (therapist) => {
    if (!isAuthenticated) {
      setCurrentView('login');
      showToast('Please sign in as a patient before booking an appointment.', 'info');
      return;
    }
    if (currentUser?.role !== 'patient') {
      showToast('Only patient accounts can book appointments.', 'warning');
      return;
    }
    setBookingTherapist(therapist);
    setIsBookingOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingOpen(false);
    setBookingTherapist(null);
  };

  const initiatePayment = (bookingPayload) => {
    setPendingBookingData(bookingPayload);
    setIsBookingOpen(false);
    setIsEsewaOpen(true);
  };

  const completeEsewaPayment = async (esewaRef) => {
    if (!pendingBookingData) return;

    const booking = pendingBookingData;
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({
          therapistId: booking.therapist.id,
          therapistName: booking.therapist.name,
          therapistTitle: booking.therapist.title,
          therapistInitials: booking.therapist.initials,
          date: booking.selectedDay,
          timeSlot: booking.selectedSlot,
          mode: booking.selectedMode,
          clientDisplayName: booking.clientName,
          concerns: booking.notes,
          feeNpr: booking.therapist.feeNpr,
          paymentRef: esewaRef || `ESEWA_TXN_${Math.floor(10000 + Math.random() * 90000)}`
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'The appointment could not be saved.');

      setAppointments((prev) => [result, ...prev]);
      setIsEsewaOpen(false);
      setPendingBookingData(null);
      showToast(`Appointment confirmed with ${result.therapistName}!`, 'success');
    } catch (error) {
      setIsEsewaOpen(false);
      setPendingBookingData(null);
      showToast(error.message || 'The appointment could not be saved. Please sign in and try again.', 'error');
    }
  };

  const cancelAppointment = (aptId) => {
    setAppointments(prev =>
      prev.map(a => (a.id === aptId ? { ...a, status: 'Cancelled' } : a))
    );
    showToast('Appointment cancelled. Refund initiated to your eSewa ID.', 'info');
  };

  const rescheduleAppointment = (aptId, newDateSlot) => {
    setAppointments(prev =>
      prev.map(a => (a.id === aptId ? { ...a, date: newDateSlot, status: 'Rescheduled' } : a))
    );
    showToast('Appointment rescheduled successfully.');
  };

  // Video Consultation Room
  const openVideoRoom = (appointment) => {
    setActiveCallAppointment(appointment);
    setIsVideoRoomOpen(true);
  };

  const closeVideoRoom = () => {
    setIsVideoRoomOpen(false);
    setActiveCallAppointment(null);
  };

  // Chatbot helpers
  const openChatWithPrompt = (promptText = '') => {
    setChatPrefill(promptText);
    setIsChatOpen(true);
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        posts,
        createPost,
        reactToPost,
        addComment,
        reportPost,
        reports,
        dismissReport,
        deleteReportedPost,
        crisisLogs,
        clinicalNotes,
        addClinicalNote,
        consultantSlots,
        toggleConsultantSlot,
        completeAppointment,
        appointments,
        therapists: therapistsList,
        updateTherapistVerification,
        openBookingModal,
        closeBookingModal,
        isBookingOpen,
        bookingTherapist,
        initiatePayment,
        isEsewaOpen,
        setIsEsewaOpen,
        pendingBookingData,
        completeEsewaPayment,
        cancelAppointment,
        rescheduleAppointment,
        isProfileOpen,
        setIsProfileOpen,
        isSignOutConfirmOpen,
        setIsSignOutConfirmOpen,
        isVideoRoomOpen,
        activeCallAppointment,
        openVideoRoom,
        closeVideoRoom,
        isChatOpen,
        setIsChatOpen,
        chatPrefill,
        openChatWithPrompt,
        activeSpecialtyFilter,
        setActiveSpecialtyFilter,
        toast,
        showToast,
        dismissToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
