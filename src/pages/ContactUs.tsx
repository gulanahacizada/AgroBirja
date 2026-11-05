import React, { useState } from 'react';
import { useLanguage, tr } from '../mockData/i18n';
import { useContact } from '../contexts/ContactContext';
import { MapPin, Phone, Mail, Send, CheckCircle2, MessageSquare } from 'lucide-react';
import { PageHeader, PageContainer, inputClass, textareaClass, labelClass, btnPrimary, cardClass } from '../components/ui';

export const ContactUs: React.FC = () => {
  const { t, language } = useLanguage();
  const { sendRequest, loading } = useContact();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    body: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitted(false);
    try {
      await sendRequest({
        fullName: formData.name.trim(),
        email: formData.email.trim(),
        message: formData.body.trim(),
      });
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 4000);
      setFormData({ name: '', email: '', body: '' });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : tr('Müraciəti göndərmək mümkün olmadı.'));
    }
  };

  const isFormValid = formData.name.trim() !== '' && formData.email.trim() !== '' && formData.body.trim() !== '';

  const infoCard = `${cardClass} p-6 hover:shadow-md transition-shadow`;
  const infoIcon = 'w-11 h-11 rounded-xl bg-emerald-50 text-brand flex items-center justify-center mb-4';
  const infoLabel = 'block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5';

  return (
    <>
      <PageHeader
        variant="hero"
        breadcrumb={[{ label: t('contactUs') }]}
        eyebrow={t('contactPage.rekvezit')}
        title={t('contactUs')}
        description={tr('AgroBirja komandası ilə əlaqə saxlayın. Suallarınızı məmnuniyyətlə cavablandırarıq.')}
      />

      <PageContainer className="py-6 space-y-6">
        {/* Rekvizitlər */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className={infoCard}>
            <div className={infoIcon}><MapPin className="w-5 h-5" /></div>
            <span className={infoLabel}>{t('contactPage.address')}</span>
            <address className="not-italic text-base font-bold text-slate-900 leading-snug">
              {t('contactPage.officeAddress')}
            </address>
          </div>
          <div className={infoCard}>
            <div className={infoIcon}><Phone className="w-5 h-5" /></div>
            <span className={infoLabel}>{t('contactPage.phone')}</span>
            <a className="block text-lg font-bold text-slate-900 font-mono hover:text-brand" href="tel:(+99477)-313-63-13" title="(+99477)-313-63-13">(+99477)-313-63-13</a>
          </div>
          <div className={infoCard}>
            <div className={infoIcon}><Mail className="w-5 h-5" /></div>
            <span className={infoLabel}>{t('contactPage.email')}</span>
            <a className="block text-base font-bold text-slate-900 hover:text-brand" href="mailto:info@agrobirja.az" title="info@agrobirja.az">info@agrobirja.az</a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Form */}
          <form onSubmit={handleSubmit} id="feedback" className={`${cardClass} p-6 sm:p-8 lg:col-span-7`}>
            <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold tracking-wider uppercase mb-1.5">
              <MessageSquare className="w-4 h-4" />
              <span>{tr('Onlayn müraciət')}</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-6">{t('contactPage.sendMessage')}</h2>

            {submitted && (
              <div className="flex items-center gap-2 p-3 mb-5 rounded-lg bg-emerald-600 text-white text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {tr('Müraciətiniz qəbul olundu. Tezliklə sizinlə əlaqə saxlanılacaq!')}
              </div>
            )}
            {error && (
              <div role="alert" className="p-3 mb-5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className={labelClass} htmlFor="contact-name">{t('contactPage.fullName')}</label>
                <input
                  id="contact-name"
                  type="text"
                  className={inputClass}
                  placeholder={t('contactPage.fullName')}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="contact-email">{t('contactPage.email')}</label>
                <input
                  id="contact-email"
                  type="email"
                  className={inputClass}
                  placeholder={t('contactPage.email')}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="mb-5">
              <label className={labelClass} htmlFor="contact-message">{t('contactPage.message')}</label>
              <textarea
                id="contact-message"
                className={textareaClass}
                rows={5}
                placeholder={t('contactPage.message')}
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                required
              ></textarea>
            </div>
            <button type="submit" disabled={!isFormValid || loading} id="send" className={`${btnPrimary} w-full`}>
              <Send className="w-4 h-4" />
              {loading ? tr('Göndərilir...') : t('contactPage.send')}
            </button>
          </form>

          {/* Xəritə */}
          <div className={`${cardClass} overflow-hidden lg:col-span-5 min-h-[360px]`}>
            <iframe
              frameBorder="0"
              allowFullScreen
              title="Google Maps — Time Business Centre"
              className="w-full h-full min-h-[360px] border-0 block"
              src={`https://maps.google.com/maps?q=Time%20Business%20Centre%2C%20K%C3%B6vk%C9%99b%20S%C9%99f%C9%99r%C9%99liyeva%2016E%2C%20Bak%C4%B1&z=17&hl=${language}&output=embed`}
            ></iframe>
          </div>
        </div>
      </PageContainer>
    </>
  );
};
