import React from 'react';
import { useAuth } from '../context/AuthContext';
import CompleteProfileModal from './CompleteProfileModal';

export default function GlobalProfileGuard({ children }) {
  const { currentUser, userRole, profileCompleted, loading } = useAuth();
  const mustCompleteProfile = !loading && currentUser && userRole === 'student' && !profileCompleted;

  return (
    <>
      {children}
      {mustCompleteProfile && <CompleteProfileModal />}
    </>
  );
}
