import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = authService.onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const profile = await authService.getUserProfile(firebaseUser.uid);
          if (profile) {
            console.log('Perfil do usuário carregado:', profile);
            setUserProfile(profile);
            await authService.updateUserLastLogin(firebaseUser.uid);
          } else {
            console.warn('Perfil do usuário não encontrado no Firestore');
            setUserProfile(null);
            toast.error('Perfil não encontrado. Contacte o administrador.');
            await authService.logout();
            setUser(null);
          }
        } catch (error) {
          console.error('Erro ao buscar perfil do usuário:', error);
          if (error.code === 'unavailable' || error.message?.includes('offline')) {
            toast.error('Sem conexão com o servidor. Verifique sua internet.');
          } else {
            toast.error('Erro ao carregar perfil do usuário.');
          }
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    const user = await authService.login(email, password);
    return user;
  };

  const register = async (email, password, name, role) => {
    const user = await authService.register(email, password, name, role);
    return user;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setUserProfile(null);
  };

  const refreshProfile = async () => {
    if (user) {
      const profile = await authService.getUserProfile(user.uid);
      if (profile) {
        setUserProfile(profile);
      }
    }
  };

  const value = {
    user,
    userProfile,
    loading,
    login,
    register,
    logout,
    refreshProfile,
    isAuthenticated: !!user,
    isAdmin: userProfile?.role === 'admin',
    isOperator: userProfile?.role === 'operator' || userProfile?.role === 'admin',
    mustChangePassword: userProfile?.mustChangePassword === true
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
};
