import { useState, useMemo } from 'react';
import { Lock, Check, X, Shield, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import toast from 'react-hot-toast';

const PasswordRule = ({ met, text }) => (
  <div className={`flex items-center gap-2 text-sm transition-colors duration-200 ${met ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400 dark:text-gray-500'}`}>
    {met ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
    <span>{text}</span>
  </div>
);

const ChangePasswordModal = () => {
  const { refreshProfile } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const rules = useMemo(() => ({
    minLength: newPassword.length >= 8,
    hasUppercase: /[A-Z]/.test(newPassword),
    hasLowercase: /[a-z]/.test(newPassword),
    hasNumber: /[0-9]/.test(newPassword),
    hasSpecial: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword),
  }), [newPassword]);

  const allRulesMet = Object.values(rules).every(Boolean);
  const passwordsMatch = newPassword === confirmPassword && confirmPassword.length > 0;
  const canSubmit = allRulesMet && passwordsMatch && !loading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    try {
      await authService.changePassword(newPassword);
      await refreshProfile();
      toast.success('Senha alterada com sucesso!');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      toast.error('Erro ao alterar senha: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-panel max-w-md">
        <div className="flex flex-col items-center px-6 pb-4 pt-8">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-amber-50 shadow-inner dark:from-amber-900/30 dark:to-amber-800/20">
            <Shield className="h-8 w-8 text-amber-600 dark:text-amber-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Alterar Senha</h2>
          <p className="mt-1.5 max-w-sm text-center text-sm leading-relaxed text-gray-500 dark:text-gray-400">
            Por segurança, defina uma nova senha antes de continuar.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 pb-8">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Nova Senha</label>
            <div className="input-icon">
              <Lock className="icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input pl-11 pr-12"
                placeholder="Digite a nova senha"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {newPassword.length > 0 && (
            <div className="animate-fade-in rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Requisitos</p>
              <div className="space-y-1.5">
                <PasswordRule met={rules.minLength} text="Mínimo 8 caracteres" />
                <PasswordRule met={rules.hasUppercase} text="Pelo menos uma letra maiúscula" />
                <PasswordRule met={rules.hasLowercase} text="Pelo menos uma letra minúscula" />
                <PasswordRule met={rules.hasNumber} text="Pelo menos um número" />
                <PasswordRule met={rules.hasSpecial} text="Pelo menos um caractere especial (!@#$%^&*)" />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Confirmar Nova Senha</label>
            <div className="input-icon">
              <Lock className="icon" />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`input pl-11 pr-12 transition-all duration-200 ${
                  confirmPassword.length > 0 && !passwordsMatch
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                    : passwordsMatch
                    ? 'border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20'
                    : ''
                }`}
                placeholder="Confirme a nova senha"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {confirmPassword.length > 0 && !passwordsMatch && (
              <p className="mt-1.5 animate-fade-in text-xs font-medium text-red-500">As senhas não coincidem</p>
            )}
            {passwordsMatch && (
              <p className="mt-1.5 flex animate-fade-in items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <Check className="h-3 w-3" /> As senhas coincidem
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="btn-gold w-full"
          >
            {loading ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Processando...</>
            ) : (
              'Alterar Senha'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordModal;
