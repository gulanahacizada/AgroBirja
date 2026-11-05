import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserPlus, MailCheck, Clock3, User, Building2 } from 'lucide-react';
import { AuthCard, Alert, inputClass, labelClass, btnAccent, btnPrimary } from '../components/ui';
import { tr } from '../mockData/i18n';

export const RegisterPage: React.FC = () => {
  const { register, verifyEmail, loading } = useAuth();
  const [step, setStep] = useState<'form' | 'verify' | 'pending'>('form');
  const [legalEntity, setLegalEntity] = useState(false);
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [tin, setTin] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError(tr('Daxil edilmiş şifrələr eyni olmalıdır.'));
      return;
    }
    if (legalEntity && (!tin.trim() || !companyName.trim())) {
      setError(tr('Hüquqi şəxslər üçün VÖEN və şirkətin adı məcburidir.'));
      return;
    }

    try {
      await register({
        legalEntity,
        fullname: fullname.trim(),
        email: email.trim(),
        phone: phone.trim(),
        tin: tin.trim(),
        companyName: companyName.trim(),
        password,
        confirmPassword,
      });
      setStep('verify');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : tr('Qeydiyyat zamanı xəta baş verdi.'));
    }
  };

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code)) {
      setError(tr('6 rəqəmli təsdiq kodunu daxil edin.'));
      return;
    }

    try {
      await verifyEmail({ email: email.trim(), code });
      setStep('pending');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : tr('Kod təsdiqlənmədi.'));
    }
  };

  const heading =
    step === 'form' ? tr('Yeni hesab yaradın') : step === 'verify' ? tr('E-poçt təsdiqləməsi') : tr('Müraciətiniz qəbul edildi');

  const typeOption = (active: boolean) =>
    `relative flex items-center gap-3 p-3 rounded-xl border-2 text-left cursor-pointer transition-colors ${
      active ? 'border-brand bg-emerald-50/70 text-brand-deep' : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
    }`;

  return (
    <AuthCard
      icon={step === 'form' ? UserPlus : step === 'verify' ? MailCheck : Clock3}
      tone={step === 'form' ? 'accent' : 'brand'}
      title={heading}
      subtitle={step === 'form' ? tr('Kənd təsərrüfatı məhsullarının ticarət şəbəkəsi') : undefined}
      maxWidth="max-w-3xl"
    >
      {error && <Alert tone="error" className="mb-5">{error}</Alert>}

      {step === 'form' && (
        <form onSubmit={handleRegister} className="space-y-5">
          {/* Fiziki / hüquqi şəxs seçimi: seçilmiş variant aydın görünür */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label={tr('Şəxs növü')}>
            <label className={typeOption(!legalEntity)}>
              <input type="radio" name="legalEntity" className="sr-only" checked={!legalEntity} onChange={() => setLegalEntity(false)} />
              <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${!legalEntity ? 'border-brand' : 'border-slate-300'}`}>
                {!legalEntity && <span className="w-2.5 h-2.5 rounded-full bg-brand" />}
              </span>
              <User className="w-4 h-4" />
              <span className="text-sm font-bold">{tr('Fiziki şəxs')}</span>
            </label>
            <label className={typeOption(legalEntity)}>
              <input type="radio" name="legalEntity" className="sr-only" checked={legalEntity} onChange={() => setLegalEntity(true)} />
              <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${legalEntity ? 'border-brand' : 'border-slate-300'}`}>
                {legalEntity && <span className="w-2.5 h-2.5 rounded-full bg-brand" />}
              </span>
              <Building2 className="w-4 h-4" />
              <span className="text-sm font-bold">{tr('Hüquqi şəxs')}</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="p-reg-fullname" className={labelClass}>{tr('Ad, Soyad, Ata adı *')}</label>
              <input id="p-reg-fullname" className={inputClass} value={fullname} onChange={(e) => setFullname(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="p-reg-email" className={labelClass}>{tr('E-poçt ünvanı *')}</label>
              <input id="p-reg-email" type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="p-reg-phone" className={labelClass}>{tr('Əlaqə nömrəsi *')}</label>
              <input id="p-reg-phone" type="tel" className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="p-reg-company" className={labelClass}>{tr('Şirkətin adı')}{legalEntity ? ' *' : tr(' (qeyri-məcburi)')}</label>
              <input id="p-reg-company" className={inputClass} value={companyName} onChange={(e) => setCompanyName(e.target.value)} required={legalEntity} />
            </div>
            <div>
              <label htmlFor="p-reg-tin" className={labelClass}>{tr('VÖEN')}{legalEntity ? ' *' : tr(' (qeyri-məcburi)')}</label>
              <input id="p-reg-tin" className={inputClass} value={tin} onChange={(e) => setTin(e.target.value)} required={legalEntity} />
            </div>
            <div>
              <label htmlFor="p-reg-password" className={labelClass}>{tr('Şifrə *')}</label>
              <input id="p-reg-password" type="password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="p-reg-confirm-password" className={labelClass}>{tr('Şifrənin təkrarı *')}</label>
              <input id="p-reg-confirm-password" type="password" className={inputClass} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
            </div>
          </div>

          <button type="submit" className={`${btnAccent} w-full`} disabled={loading}>
            {loading ? tr('Göndərilir...') : tr('Qeydiyyatı göndər')}
          </button>
          <p className="text-center text-xs text-slate-500 m-0">
            {tr('Artıq hesabınız var?')}{' '}
            <Link to="/login" className="font-bold text-brand hover:underline">{tr('Daxil olun')}</Link>
          </p>
        </form>
      )}

      {step === 'verify' && (
        <form onSubmit={handleVerify} className="max-w-sm mx-auto space-y-4">
          <p className="text-center text-sm text-slate-600 m-0">
            {tr('E-poçt ünvanınıza göndərilən 6 rəqəmli kodu daxil edin:')} <strong>{email}</strong>
          </p>
          <div>
            <label htmlFor="p-reg-code" className={`${labelClass} text-center`}>{tr('Təsdiq kodu *')}</label>
            <input
              id="p-reg-code"
              inputMode="numeric"
              maxLength={6}
              className={`${inputClass} h-12 text-center text-xl font-bold tracking-[0.5em]`}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              required
            />
          </div>
          <button type="submit" className={`${btnPrimary} w-full`} disabled={loading}>
            {loading ? tr('Təsdiqlənir...') : tr('Kodu təsdiqlə')}
          </button>
        </form>
      )}

      {step === 'pending' && (
        <div className="text-center space-y-3 py-2">
          <h4 className="text-base font-bold text-slate-900 m-0">{tr('Müraciətiniz təsdiq gözləyir')}</h4>
          <p className="text-sm text-slate-500 m-0">
            {tr('E-poçt ünvanınız təsdiqləndi və qeydiyyat müraciətiniz inzibatçı yoxlamasına göndərildi. Qərar barədə e-poçt vasitəsilə məlumatlandırılacaqsınız.')}
          </p>
          <Link to="/login" className={btnPrimary}>{tr('Giriş səhifəsinə keç')}</Link>
        </div>
      )}
    </AuthCard>
  );
};
