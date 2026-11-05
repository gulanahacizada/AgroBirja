import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ApiRequestError } from '../hooks/useApi';
import { User, KeyRound, ArrowLeft } from 'lucide-react';
import { AuthCard, Alert, inputClass, labelClass, btnPrimary, btnOutline } from '../components/ui';
import { tr } from '../mockData/i18n';

interface LoginPageProps {
  initialMode?: 'login' | 'forgot';
}

export const LoginPage: React.FC<LoginPageProps> = ({ initialMode = 'login' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, forgotPassword, verifyResetCode, resetPassword, loading } = useAuth();

  const isForgotInit = location.pathname === '/forgot-password' || initialMode === 'forgot';

  // Views: 'login' | 'forgot-email' | 'forgot-otp' | 'forgot-newpass'
  const [view, setView] = useState<'login' | 'forgot-email' | 'forgot-otp' | 'forgot-newpass'>(
    isForgotInit ? 'forgot-email' : 'login'
  );

  // Login inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Recovery inputs
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Feedback messages
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // 1. Submit Login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg(tr('Düzgün e-poçt ünvanı daxil edin.'));
      return;
    }

    if (!password) {
      setErrorMsg(tr('Şifrə daxil edilməlidir.'));
      return;
    }

    try {
      await login({ email: email.trim(), password });
      setSuccessMsg(tr('Giriş uğurla tamamlandı! Yönləndirilirsiniz...'));
      const redirectTo = (location.state as { from?: string } | null)?.from || '/';
      setTimeout(() => {
        navigate(redirectTo, { replace: true });
      }, 700);
    } catch (requestError) {
      setErrorMsg(
        requestError instanceof ApiRequestError && requestError.status === 401
          ? tr('E-poçt ünvanı və ya şifrə yanlışdır.')
          : requestError instanceof Error
            ? requestError.message
            : tr('Giriş zamanı xəta baş verdi.')
      );
    }
  };

  // 2. Submit Forgot Password - Step 1: Send 6-digit Code
  const handleSendRecoveryCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!recoveryEmail.trim() || !recoveryEmail.includes('@')) {
      setErrorMsg(tr('Qeydiyyatdan keçmiş düzgün e-poçt ünvanınızı daxil edin.'));
      return;
    }

    try {
      await forgotPassword(recoveryEmail.trim());
      setView('forgot-otp');
      setSuccessMsg(tr('6 rəqəmli bərpa kodu {email} ünvanına göndərildi.', { email: recoveryEmail }));
    } catch (requestError) {
      setErrorMsg(requestError instanceof Error ? requestError.message : tr('Təsdiq kodu göndərilmədi.'));
    }
  };

  // 3. Submit Forgot Password - Step 2: Verify 6-digit Code
  const handleVerifyRecoveryCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!/^\d{6}$/.test(recoveryCode)) {
      setErrorMsg(tr('6 rəqəmli təsdiq kodunu daxil edin.'));
      return;
    }

    try {
      await verifyResetCode({
        email: recoveryEmail.trim(),
        code: recoveryCode,
      });
      setView('forgot-newpass');
      setSuccessMsg(tr('Kod təsdiqləndi. Yeni şifrənizi təyin edin.'));
    } catch (requestError) {
      setErrorMsg(requestError instanceof Error ? requestError.message : tr('Təsdiq kodu düzgün deyil.'));
    }
  };

  // 4. Submit Forgot Password - Step 3: Set New Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (newPassword.length < 6) {
      setErrorMsg(tr('Yeni şifrə ən azı 6 simvoldan ibarət olmalıdır.'));
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrorMsg(tr('Şifrə və təkrarı bir-biri ilə eyniləşmir!'));
      return;
    }

    try {
      await resetPassword({
        email: recoveryEmail.trim(),
        code: recoveryCode,
        newPassword,
        confirmNewPassword,
      });
      setSuccessMsg(tr('Şifrəniz uğurla yeniləndi. Yeni şifrənizlə daxil ola bilərsiniz.'));
      setEmail(recoveryEmail);
      setView('login');
    } catch (requestError) {
      setErrorMsg(requestError instanceof Error ? requestError.message : tr('Şifrəni yeniləmək mümkün olmadı.'));
    }
  };

  const headings = {
    login: { title: tr('Hesabınıza daxil olun'), subtitle: tr('Milli Aqrar Ticarət və Qiymətləndirmə Şəbəkəsi') },
    'forgot-email': { title: tr('Şifrənin bərpası'), subtitle: tr('Qeydiyyatdan keçmiş e-poçt ünvanınızı daxil edin') },
    'forgot-otp': { title: tr('Təsdiq kodunu daxil edin'), subtitle: tr('E-poçt ünvanınıza göndərilən 6 rəqəmli kodu yazın') },
    'forgot-newpass': { title: tr('Yeni şifrə təyini'), subtitle: tr('Yeni şifrənizi və təkrarını təsdiqləyin') },
  }[view];

  const backLink = 'inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand';
  const required = <sup className="text-red-500">*</sup>;

  return (
    <AuthCard
      icon={view === 'login' ? User : KeyRound}
      title={headings.title}
      subtitle={headings.subtitle}
      footer={
        <Link to="/" className={`${btnOutline} h-9 text-xs`}>
          {tr('Əsas Səhifəyə Qayıt')}
        </Link>
      }
    >
      {errorMsg && <Alert tone="error" className="mb-4">{errorMsg}</Alert>}
      {successMsg && <Alert tone="success" className="mb-4">{successMsg}</Alert>}

      {/* 1. Giriş */}
      {view === 'login' && (
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label htmlFor="p-login-email" className={labelClass}>{tr('E-poçt ünvanı')} {required}</label>
            <input
              type="email"
              id="p-login-email"
              className={inputClass}
              placeholder="ad@shebeke.az"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div>
            <label htmlFor="p-login-pass" className={labelClass}>{tr('Şifrə')} {required}</label>
            <input
              type="password"
              id="p-login-pass"
              className={inputClass}
              placeholder="*****"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="text-right">
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setSuccessMsg('');
                setRecoveryEmail(email);
                setView('forgot-email');
              }}
              className="text-xs font-semibold text-brand hover:underline"
            >
              {tr('Şifrəni unutmusunuz?')}
            </button>
          </div>
          <button type="submit" className={`${btnPrimary} w-full`} disabled={loading}>
            {loading ? tr('Gözləyin...') : tr('Daxil ol')}
          </button>
          <p className="text-center text-xs text-slate-500 m-0 pt-1">
            {tr('Hesabınız yoxdur?')}{' '}
            <Link to="/register" className="font-bold text-brand hover:underline">{tr('Qeydiyyatdan keçin')}</Link>
          </p>
        </form>
      )}

      {/* 2. Bərpa: e-poçt */}
      {view === 'forgot-email' && (
        <form onSubmit={handleSendRecoveryCode} className="space-y-4">
          <div>
            <label htmlFor="p-recovery-email" className={labelClass}>{tr('Qeydiyyatdan keçmiş e-poçt ünvanınız')} {required}</label>
            <input
              type="email"
              id="p-recovery-email"
              className={inputClass}
              placeholder="ad@shebeke.az"
              value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <button type="submit" className={`${btnPrimary} w-full`} disabled={loading}>
            {loading ? tr('Göndərilir...') : tr('Təsdiq kodunu göndər')}
          </button>
          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setSuccessMsg('');
                setView('login');
              }}
              className={backLink}
            >
              <ArrowLeft className="w-3.5 h-3.5" /> {tr('Girişə qayıt')}
            </button>
          </div>
        </form>
      )}

      {/* 3. Bərpa: 6 rəqəmli kod */}
      {view === 'forgot-otp' && (
        <form onSubmit={handleVerifyRecoveryCode} className="space-y-4">
          <p className="text-center text-sm text-slate-600 m-0">
            <strong>{recoveryEmail}</strong> {tr('ünvanına 6 rəqəmli bərpa kodu göndərildi.')}
          </p>
          <div>
            <label htmlFor="p-recovery-code" className={`${labelClass} text-center`}>{tr('6 rəqəmli kodu daxil edin')} {required}</label>
            <input
              type="text"
              id="p-recovery-code"
              maxLength={6}
              className={`${inputClass} h-12 text-center text-xl font-bold tracking-[0.5em]`}
              placeholder="000000"
              value={recoveryCode}
              onChange={(e) => setRecoveryCode(e.target.value.replace(/\D/g, ''))}
              required
              autoFocus
            />
          </div>
          <button type="submit" className={`${btnPrimary} w-full`} disabled={loading}>
            {tr('Kodu təsdiqlə')}
          </button>
          <div className="text-center">
            <button type="button" onClick={() => setView('forgot-email')} className={backLink}>
              <ArrowLeft className="w-3.5 h-3.5" /> {tr('E-poçtu dəyiş')}
            </button>
          </div>
        </form>
      )}

      {/* 4. Bərpa: yeni şifrə */}
      {view === 'forgot-newpass' && (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label htmlFor="p-new-password" className={labelClass}>{tr('Yeni Şifrə')} {required}</label>
            <input
              type="password"
              id="p-new-password"
              className={inputClass}
              placeholder={tr('Ən azı 6 simvol')}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div>
            <label htmlFor="p-confirm-new-password" className={labelClass}>{tr('Yeni Şifrənin Təkrarı')} {required}</label>
            <input
              type="password"
              id="p-confirm-new-password"
              className={inputClass}
              placeholder={tr('Yeni şifrə ilə eyni olmalıdır')}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className={`${btnPrimary} w-full`} disabled={loading}>
            {loading ? tr('Yenilənir...') : tr('Şifrəni yenilə')}
          </button>
          <div className="text-center">
            <button type="button" onClick={() => setView('login')} className={backLink}>
              <ArrowLeft className="w-3.5 h-3.5" /> {tr('Girişə qayıt')}
            </button>
          </div>
        </form>
      )}
    </AuthCard>
  );
};
