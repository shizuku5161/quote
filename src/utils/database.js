import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, get, push, update, onValue, off, query, orderByChild, runTransaction } from 'firebase/database';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';

class DatabaseManager {
  constructor() {
    this.firebaseConfig = {
      apiKey: "AIzaSyAD4piXNNzWi3z1riCEl07NHnjg2IHcFhc",
      authDomain: "decor-drapes.firebaseapp.com",
      databaseURL: "https://decor-drapes-default-rtdb.asia-southeast1.firebasedatabase.app",
      projectId: "decor-drapes",
      storageBucket: "decor-drapes.firebasestorage.app",
      messagingSenderId: "175917446618",
      appId: "1:175917446618:web:1567dfe6a9d9c43e873ce3",
      measurementId: "G-8W8BZMLVZC"
    };

    this.isOnline = navigator.onLine;
    this.db = null;
    this.firebaseApp = null;
    this.database = null;
    this.auth = null;
    this.currentUser = null;
    this.quotationsRef = null;
    this.metaRef = null;
    this.usersRef = null;
  }

  async init() {
    try {
      // Initialize Firebase
      this.firebaseApp = initializeApp(this.firebaseConfig);
      this.database = getDatabase(this.firebaseApp);
      this.auth = getAuth(this.firebaseApp);

      // Set up authentication state listener
      this.setupAuthListener();

      this.setupOnlineStatus();
      console.log('Firebase initialized successfully');
    } catch (error) {
      console.warn('Firebase initialization failed:', error);
    }
  }

  setupAuthListener() {
    onAuthStateChanged(this.auth, async (user) => {
      if (user) {
        this.currentUser = user;
        console.log('User signed in:', user.email);

        // Initialize database references for the authenticated user
        this.quotationsRef = ref(this.database, `quotations/${user.uid}`);
        this.metaRef = ref(this.database, `meta/${user.uid}`);
        this.usersRef = ref(this.database, `users/${user.uid}`);

        // Initialize user profile if it doesn't exist
        await this.initializeUserProfile(user);

        // Initialize quotation counter if it doesn't exist
        await this.initializeQuotationCounter();

      } else {
        this.currentUser = null;
        this.quotationsRef = null;
        this.metaRef = null;
        this.usersRef = null;
        console.log('User signed out');
      }
    });
  }

  async initializeUserProfile(user) {
    try {
      const userSnapshot = await get(this.usersRef);
      if (!userSnapshot.exists()) {
        // Create initial user profile
        const userProfile = {
          displayName: user.displayName || 'Admin',
          email: user.email,
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
          address: '',
          bio: '',
          profileImage: '',
          companyName: 'Decor Drapes Instyle',
          companyAddress: '123 Business Street, City, State - 560001',
          companyPhone: '+91 9876543210',
          companyEmail: 'info@decondrapesinstyle.com',
          companyLogo: ''
        };
        await set(this.usersRef, userProfile);
        console.log('User profile created');
      } else {
        // Update last login
        await update(this.usersRef, {
          lastLogin: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Error initializing user profile:', error);
    }
  }

  async initializeQuotationCounter() {
    try {
      const metaSnapshot = await get(this.metaRef);
      if (!metaSnapshot.exists()) {
        const initialMeta = {
          lastQuotationNumber: 0,
          totalQuotations: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await set(this.metaRef, initialMeta);
        console.log('Quotation counter initialized');
      }
    } catch (error) {
      console.error('Error initializing quotation counter:', error);
    }
  }

  async getNextQuotationNumber() {
    if (!this.metaRef) throw new Error('Not authenticated');

    try {
      // Use transaction to ensure atomic increment
      const result = await runTransaction(this.metaRef, (currentData) => {
        if (currentData) {
          currentData.lastQuotationNumber = (currentData.lastQuotationNumber || 0) + 1;
          currentData.totalQuotations = (currentData.totalQuotations || 0) + 1;
          currentData.updatedAt = new Date().toISOString();
        }
        return currentData;
      });

      return result.snapshot.val().lastQuotationNumber;
    } catch (error) {
      console.error('Error getting next quotation number:', error);
      throw error;
    }
  }

  // Authentication methods
  async signUp(email, password, userData) {
    try {
      const userCredential = await createUserWithEmailAndPassword(this.auth, email, password);
      const user = userCredential.user;

      // Create user profile
      const userProfile = {
        displayName: userData.displayName || 'Admin',
        email: user.email,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        address: userData.address || '',
        bio: userData.bio || '',
        profileImage: userData.profileImage || '',
        companyName: userData.companyName || 'Decor Drapes Instyle',
        companyAddress: userData.companyAddress || '',
        companyPhone: userData.companyPhone || '',
        companyEmail: userData.companyEmail || '',
        companyLogo: userData.companyLogo || ''
      };

      const userRef = ref(this.database, `users/${user.uid}`);
      await set(userRef, userProfile);

      return user;
    } catch (error) {
      console.error('Error signing up:', error);
      throw error;
    }
  }

  async signIn(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
      return userCredential.user;
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  }

  async signOut() {
    try {
      await signOut(this.auth);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  }

  // Quotation Operations
  async saveQuotation(quotationData) {
    if (!this.quotationsRef || !this.currentUser) {
      throw new Error('Not authenticated');
    }

    try {
      // Get next quotation number
      const quotationNumber = await this.getNextQuotationNumber();
      const quotationNo = `DDI-Q-${quotationNumber.toString().padStart(6, '0')}`;

      const quotationId = `quotation_${Date.now()}`;
      const quotationWithMeta = {
        ...quotationData,
        id: quotationId,
        quotationNo,
        quotationNumber,
        userId: this.currentUser.uid,
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        isConfirmed: quotationData.isConfirmed || false
      };

      console.log('Saving quotation to Firebase:', quotationWithMeta);

      // Save to Firebase
      const quotationRef = ref(this.database, `quotations/${this.currentUser.uid}/${quotationId}`);
      await set(quotationRef, quotationWithMeta);

      console.log('Quotation saved successfully:', quotationId);
      return quotationWithMeta;
    } catch (error) {
      console.error('Error saving quotation:', error);
      throw error;
    }
  }

  async updateQuotation(quotationId, updates) {
    if (!this.quotationsRef || !this.currentUser) {
      throw new Error('Not authenticated');
    }

    try {
      const quotationRef = ref(this.database, `quotations/${this.currentUser.uid}/${quotationId}`);
      const updatedQuotation = {
        ...updates,
        lastUpdated: new Date().toISOString()
      };

      await update(quotationRef, updatedQuotation);
      console.log('Quotation updated successfully:', quotationId);
      return updatedQuotation;
    } catch (error) {
      console.error('Error updating quotation:', error);
      throw error;
    }
  }

  // Real-time listeners
  setupQuotationsListener(callback) {
    if (!this.quotationsRef || !this.currentUser) {
      console.warn('Not authenticated, cannot setup listener');
      return () => {};
    }

    const quotationsQuery = query(this.quotationsRef, orderByChild('createdAt'));

    const handleData = (snapshot) => {
      if (snapshot.exists()) {
        const quotations = snapshot.val();
        const quotationsArray = Object.values(quotations).sort((a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
        );
        callback(quotationsArray);
      } else {
        callback([]);
      }
    };

    onValue(quotationsQuery, handleData);

    // Return unsubscribe function
    return () => off(quotationsQuery, 'value', handleData);
  }

  setupUserProfileListener(callback) {
    if (!this.usersRef || !this.currentUser) {
      console.warn('Not authenticated, cannot setup user profile listener');
      return () => {};
    }

    const handleData = (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.val());
      } else {
        callback(null);
      }
    };

    onValue(this.usersRef, handleData);

    return () => off(this.usersRef, 'value', handleData);
  }

  // User profile operations
  async updateUserProfile(updates) {
    if (!this.usersRef || !this.currentUser) {
      throw new Error('Not authenticated');
    }

    try {
      await update(this.usersRef, {
        ...updates,
        lastUpdated: new Date().toISOString()
      });
      console.log('User profile updated successfully');
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  // Get single quotation
  async getQuotationById(quotationId) {
    if (!this.quotationsRef || !this.currentUser) {
      throw new Error('Not authenticated');
    }

    try {
      const quotationRef = ref(this.database, `quotations/${this.currentUser.uid}/${quotationId}`);
      const snapshot = await get(quotationRef);

      if (snapshot.exists()) {
        return snapshot.val();
      } else {
        throw new Error('Quotation not found');
      }
    } catch (error) {
      console.error('Error getting quotation:', error);
      throw error;
    }
  }

  // Confirm quotation
  async confirmQuotation(quotationId) {
    return this.updateQuotation(quotationId, {
      isConfirmed: true,
      confirmedAt: new Date().toISOString()
    });
  }

  setupOnlineStatus() {
    window.addEventListener('online', () => {
      this.isOnline = true;
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Check if authenticated - FIXED METHOD
  isAuthenticated() {
    return this.currentUser !== null;
  }

  // Get auth instance
  getAuth() {
    return this.auth;
  }
}

// Create and export a singleton instance
export const database = new DatabaseManager();
