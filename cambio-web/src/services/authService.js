import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  updateProfile,
  updatePassword
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';
import { UserRoles } from '../types/enums';

export const authService = {
  login: async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  },

  register: async (email, password, name, role = UserRoles.VIEWER) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    await updateProfile(user, { displayName: name });

    await setDoc(doc(db, 'users', user.uid), {
      email: user.email,
      name: name,
      role: role,
      isActive: true,
      mustChangePassword: true,
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp()
    });

    return user;
  },

  logout: async () => {
    await firebaseSignOut(auth);
  },

  getCurrentUser: () => {
    return auth.currentUser;
  },

  onAuthChange: (callback) => {
    return onAuthStateChanged(auth, callback);
  },

  getUserProfile: async (userId) => {
    try {
      if (!navigator.onLine) {
        throw new Error('Cliente offline. Verifique sua conexão com a internet.');
      }
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        return { id: userDoc.id, ...userDoc.data() };
      }
      return null;
    } catch (error) {
      console.error('Erro ao buscar perfil:', error);
      throw error;
    }
  },

  updateUserLastLogin: async (userId) => {
    await setDoc(doc(db, 'users', userId), {
      lastLogin: serverTimestamp()
    }, { merge: true });
  },

  changePassword: async (newPassword) => {
    const user = auth.currentUser;
    if (!user) throw new Error('Nenhum usuário autenticado');
    await updatePassword(user, newPassword);
    await updateDoc(doc(db, 'users', user.uid), {
      mustChangePassword: false
    });
  },

  updateMustChangePassword: async (userId, value) => {
    await updateDoc(doc(db, 'users', userId), {
      mustChangePassword: value
    });
  }
};
