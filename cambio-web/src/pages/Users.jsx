import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, getDocs, doc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { FIREBASE_CONFIG } from '../services/firebase';
import { UserRoles } from '../types/enums';
import {
  Users as UsersIcon,
  Plus,
  Shield,
  X,
  UserCheck,
  UserX,
  Check,
  X as XIcon,
  Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import toast from 'react-hot-toast';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';

const Users = () => {
  const { userProfile } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    password: '',
    role: UserRoles.VIEWER
  });

  const passwordRules = useMemo(() => ({
    minLength: formData.password.length >= 8,
    hasUppercase: /[A-Z]/.test(formData.password),
    hasLowercase: /[a-z]/.test(formData.password),
    hasNumber: /[0-9]/.test(formData.password),
    hasSpecial: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(formData.password),
  }), [formData.password]);

  const allPasswordRulesMet = Object.values(passwordRules).every(Boolean);

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'users'));
      const usersList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsers(usersList);
    } catch (error) {
      toast.error('Erro ao carregar usuários');
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!allPasswordRulesMet) { toast.error('A senha não atende todos os requisitos'); return; }
    setCreating(true);
    try {
      const secondaryApp = initializeApp(FIREBASE_CONFIG, 'Secondary' + Date.now());
      const secondaryAuth = getAuth(secondaryApp);
      const userCredential = await createUserWithEmailAndPassword(secondaryAuth, formData.email, formData.password);
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email: formData.email, name: formData.name, role: formData.role,
        isActive: true, mustChangePassword: true, createdAt: serverTimestamp(), lastLogin: serverTimestamp()
      });
      await signOut(secondaryAuth);
      toast.success('Usuário criado com sucesso!');
      setShowAddModal(false);
      setFormData({ email: '', name: '', password: '', role: UserRoles.VIEWER });
      loadUsers();
    } catch (error) {
      toast.error('Erro ao criar usuário: ' + error.message);
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (userId, currentStatus) => {
    try {
      await updateDoc(doc(db, 'users', userId), { isActive: !currentStatus });
      toast.success(currentStatus ? 'Usuário desativado' : 'Usuário ativado');
      loadUsers();
    } catch (error) {
      toast.error('Erro ao atualizar usuário');
    }
  };

  const getRoleBadge = (role) => {
    const badges = {
      admin: { badge: 'badge-red', icon: Shield },
      operator: { badge: 'badge-blue', icon: UserCheck },
      viewer: { badge: 'badge-gray', icon: UsersIcon }
    };
    const b = badges[role] || badges.viewer;
    const Icon = b.icon;
    return (
      <span className={`${b.badge}`}>
        <Icon className="h-3 w-3" />
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  if (userProfile?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-20">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
          <Shield className="h-8 w-8 text-gray-400" />
        </div>
        <p className="text-lg font-semibold text-gray-900 dark:text-white">Acesso Negado</p>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Você não tem permissão para acessar esta página.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">Gestão de Usuários</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Gerencie os usuários do sistema</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-gold mt-4 sm:mt-0">
          <Plus className="h-5 w-5" />
          Novo Usuário
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white/60 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
              <div className="h-6 w-6 animate-spin rounded-full border-[3px] border-gray-200 border-t-amber-500 dark:border-gray-700" />
              <span className="text-sm font-medium">Carregando...</span>
            </div>
          </div>
        ) : users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200/80 dark:border-gray-800/50">
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Nome</th>
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Email</th>
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Papel</th>
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</th>
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Último Login</th>
                  <th className="whitespace-nowrap px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Ações</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, idx) => (
                  <tr key={user.id} className={`border-b border-gray-100 transition-colors duration-150 hover:bg-gray-50/80 dark:border-gray-800 dark:hover:bg-gray-800/40 ${idx % 2 === 0 ? 'bg-white/40 dark:bg-gray-900/40' : 'bg-white/20 dark:bg-gray-900/20'}`}>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{user.name}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{user.email}</td>
                    <td className="px-4 py-3">{getRoleBadge(user.role)}</td>
                    <td className="px-4 py-3">
                      {user.isActive ? (
                        <span className="badge-green">
                          <UserCheck className="h-3 w-3" /> Ativo
                        </span>
                      ) : (
                        <span className="badge-red">
                          <UserX className="h-3 w-3" /> Inativo
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      {user.lastLogin?.toDate ? format(user.lastLogin.toDate(), 'dd/MM/yyyy HH:mm', { locale: pt }) : 'Nunca'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleToggleActive(user.id, user.isActive)}
                        className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400 ${
                          user.isActive
                            ? 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20'
                            : 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/20'
                        }`}
                        title={user.isActive ? 'Desativar' : 'Ativar'}
                      >
                        {user.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-20">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
              <UsersIcon className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">Nenhum usuário encontrado</p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Nenhum usuário cadastrado no sistema.</p>
            <button onClick={() => setShowAddModal(true)} className="btn-gold mt-6">
              <Plus className="h-5 w-5" />
              Adicionar Primeiro Usuário
            </button>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md" onClick={() => { if (!creating) setShowAddModal(false); }}>
          <div className="relative w-full max-w-md animate-fade-in rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Novo Usuário</h2>
                <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">Adicione um novo usuário ao sistema</p>
              </div>
              <button onClick={() => { if (!creating) setShowAddModal(false); }} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 dark:text-gray-400 dark:hover:bg-gray-800" disabled={creating}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddUser}>
              <div className="space-y-4 px-6 py-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Nome Completo</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100" required disabled={creating} />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                  <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100" required disabled={creating} />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Senha</label>
                  <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100" required disabled={creating} />
                  {formData.password.length > 0 && (
                    <div className="mt-3 space-y-1.5 rounded-xl border border-gray-200 bg-gray-50/80 p-4 dark:border-gray-700 dark:bg-gray-800/50">
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Requisitos</p>
                      {[
                        { met: passwordRules.minLength, text: 'Mínimo 8 caracteres' },
                        { met: passwordRules.hasUppercase, text: 'Pelo menos uma letra maiúscula' },
                        { met: passwordRules.hasLowercase, text: 'Pelo menos uma letra minúscula' },
                        { met: passwordRules.hasNumber, text: 'Pelo menos um número' },
                        { met: passwordRules.hasSpecial, text: 'Pelo menos um caractere especial (!@#$%^&*)' },
                      ].map(r => (
                        <div key={r.text} className={`flex items-center gap-2 text-xs ${r.met ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'}`}>
                          {r.met ? <Check className="h-3.5 w-3.5" /> : <XIcon className="h-3.5 w-3.5" />}
                          <span>{r.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Papel</label>
                  <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100" disabled={creating}>
                    <option value={UserRoles.VIEWER}>Visualizador</option>
                    <option value={UserRoles.OPERATOR}>Operador</option>
                    <option value={UserRoles.ADMIN}>Administrador</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-800">
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary flex-1" disabled={creating}>Cancelar</button>
                <button type="submit" disabled={creating || !allPasswordRulesMet} className={`btn-primary flex-1 ${(creating || !allPasswordRulesMet) ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  {creating ? <><Loader2 className="h-4 w-4 animate-spin" /> Processando...</> : 'Criar Usuário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
