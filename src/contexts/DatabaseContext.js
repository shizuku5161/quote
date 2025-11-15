import React, { createContext, useContext, useEffect, useState } from 'react';
import { database } from '../utils/database';
import { onAuthStateChanged } from 'firebase/auth';

const DatabaseContext = createContext();

export function DatabaseProvider({ children }) {
  const [quotations, setQuotations] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isLoading, setIsLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        await database.init();

        // Set up auth state listener
        const auth = database.getAuth();
        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
          setCurrentUser(user);
          if (user) {
            setupRealTimeListeners();
          } else {
            setQuotations([]);
            setUserProfile(null);
          }
          setAuthChecked(true);
          setIsLoading(false);
        });

        return unsubscribeAuth;
      } catch (error) {
        console.error('Database initialization failed:', error);
        setIsLoading(false);
        setAuthChecked(true);
      }
    };

    const unsubscribe = initializeDatabase();

    // Online/offline event listeners
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const setupRealTimeListeners = () => {
    // Setup quotations listener
    const unsubscribeQuotations = database.setupQuotationsListener((quotationsData) => {
      console.log('Quotations updated:', quotationsData.length);
      setQuotations(quotationsData);
    });

    // Setup user profile listener
    const unsubscribeProfile = database.setupUserProfileListener((profileData) => {
      console.log('User profile updated:', profileData);
      setUserProfile(profileData);
    });

    // Return cleanup function
    return () => {
      unsubscribeQuotations();
      unsubscribeProfile();
    };
  };

  // Quotation operations
  const saveQuotation = async (quotationData) => {
    try {
      return await database.saveQuotation(quotationData);
    } catch (error) {
      console.error('Error saving quotation:', error);
      throw error;
    }
  };

  const updateQuotation = async (quotationId, updates) => {
    try {
      return await database.updateQuotation(quotationId, updates);
    } catch (error) {
      console.error('Error updating quotation:', error);
      throw error;
    }
  };

  const confirmQuotation = async (quotationId) => {
    try {
      return await database.confirmQuotation(quotationId);
    } catch (error) {
      console.error('Error confirming quotation:', error);
      throw error;
    }
  };

  const getQuotationById = async (quotationId) => {
    try {
      return await database.getQuotationById(quotationId);
    } catch (error) {
      console.error('Error getting quotation:', error);
      throw error;
    }
  };

  // User profile operations
  const updateUserProfile = async (updates) => {
    try {
      return await database.updateUserProfile(updates);
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  };

  // Authentication operations
  const signIn = async (email, password) => {
    try {
      return await database.signIn(email, password);
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  };

  const signUp = async (email, password, userData) => {
    try {
      return await database.signUp(email, password, userData);
    } catch (error) {
      console.error('Error signing up:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await database.signOut();
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  const value = {
    // State
    quotations,
    userProfile,
    currentUser,
    isOnline,
    isLoading: isLoading || !authChecked,
    isAuthenticated: !!currentUser,

    // Actions
    saveQuotation,
    updateQuotation,
    confirmQuotation,
    getQuotationById,
    updateUserProfile,
    signIn,
    signUp,
    signOut
  };

  return (
    <DatabaseContext.Provider value={value}>
      {children}
    </DatabaseContext.Provider>
  );
}

export const useDatabase = () => {
  const context = useContext(DatabaseContext);
  if (!context) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
};
