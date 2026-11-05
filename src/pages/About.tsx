import React, { useEffect, useRef, useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, Info } from 'lucide-react';
import { useLanguage, tr } from '../mockData/i18n';
import { useContact } from '../contexts/ContactContext';
import { AboutItem, useAbout } from '../contexts/AboutContext';
import { PageHeader, PageContainer, inputClass, textareaClass, labelClass, btnPrimary, cardClass } from '../components/ui';

// Mətnin birinci cümləsini ayırır: o, böyük "giriş cümləsi" kimi göstərilir
const splitLead = (text: string): { lead: string; rest: string } => {
  const value = (text || '').trim();
  const match = value.match(/^([\s\S]+?[.!?…])(\s+)([\s\S]+)$/);
  if (!match || match[1].length > 220) return { lead: value, rest: '' };
  return { lead: match[1], rest: match[3].trim() };
};

export const About: React.FC = () => {
  const { t, language } = useLanguage();
  const { sendRequest, loading: contactLoading } = useContact();
  const { getAboutItems, loading: aboutLoading } = useAbout();

  const [feedbackName, setFeedbackName] = useState('');
  const [feedbackEmail, setFeedbackEmail] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');
  const [aboutItems, setAboutItems] = useState<AboutItem[]>([]);
  const [aboutError, setAboutError] = useState('');

  useEffect(() => {
    let active = true;
    setAboutError('');
    getAboutItems()
      .then((items) => {
        if (active) setAboutItems(items);
      })
      .catch((requestError) => {
        if (active) setAboutError(requestError instanceof Error ? requestError.message : tr('Haqqımızda məlumatlarını yükləmək mümkün olmadı.'));
      });
    return () => {
      active = false;
    };
  }, [getAboutItems, language]);

  // Bölmələr ekrana daxil olduqca yumşaq görünmə animasiyası
  const sectionsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = sectionsRef.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>('.about-row'));
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [aboutItems]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackError('');
    setFeedbackSent(false);
    try {
      await sendRequest({
        fullName: feedbackName.trim(),
        email: feedbackEmail.trim(),
        message: feedbackMessage.trim(),
      });
      setFeedbackSent(true);
      setFeedbackName('');
      setFeedbackEmail('');
      setFeedbackMessage('');
    } catch (requestError) {
      setFeedbackError(requestError instanceof Error ? requestError.message : tr('Müraciəti göndərmək mümkün olmadı.'));
    }
  };

  const contactItems = [
    { icon: Phone, label: tr('Mobil Əlaqə'), value: '+(994 77) 313 63 13', href: 'tel:+994773136313', mono: true },
    { icon: Mail, label: tr('E-Poçt'), value: 'info@agrobirja.az', href: 'mailto:info@agrobirja.az' },
    { icon: MapPin, label: tr('Ünvan'), value: tr('Azərbaycan, Bakı şəhəri, Nizami Rayonu, Kövkəb Səfərəliyeva 16E, Tramvay döngəsi 4, Time Business Centre 6-cı mərtəbə.') },
    { icon: Clock, label: tr('İş Rejimi'), value: tr('Bazar ertəsi - Şənbə: 09:00 - 18:00') },
  ];

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: t('navigation.about') }]}
        eyebrow="AgroBirja"
        eyebrowIcon={Info}
        title={t('navigation.about')}
      />

      <PageContainer className="py-6 space-y-6">
        {/* API-dən gələn dinamik bölmələr: şəkil və mətn növbə ilə sol/sağ */}
        {(aboutLoading || aboutError || aboutItems.length === 0) && (
          <div className={`${cardClass} p-8 text-center text-sm`}>
            {aboutLoading && <p className="text-slate-500 m-0">{tr('Məlumat yüklənir...')}</p>}
            {aboutError && <p role="alert" className="text-red-600 m-0">{aboutError}</p>}
            {!aboutLoading && !aboutError && aboutItems.length === 0 && (
              <p className="text-slate-500 m-0">{tr('Məlumat tapılmadı.')}</p>
            )}
          </div>
        )}

        {aboutItems.length > 0 && (
          <div className={`${cardClass} p-6 sm:p-10 space-y-14 lg:space-y-20`} ref={sectionsRef}>
            {aboutItems.map((item, index) => {
              const reverse = index % 2 === 1;
              const { lead, rest } = splitLead(item.name);
              return (
                <section
                  key={item.id}
                  className={`about-row grid grid-cols-1 ${item.imageUrl ? 'lg:grid-cols-2' : ''} gap-6 lg:gap-14 items-start opacity-0 translate-y-6 transition-all duration-700 [&.is-visible]:opacity-100 [&.is-visible]:translate-y-0 motion-reduce:opacity-100 motion-reduce:translate-y-0`}
                >
                  {item.imageUrl && (
                    <div className={`lg:sticky lg:top-28 rounded-xl overflow-hidden aspect-[16/10] bg-slate-100 shadow-xs ${reverse ? 'lg:order-2' : ''}`}>
                      <img src={item.imageUrl} alt="" loading="lazy" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className={item.imageUrl ? '' : 'max-w-3xl'}>
                    {/* böyük nömrə: mətnin yuxarısında, ayrıca sətirdə */}
                    <span aria-hidden="true" className="block text-5xl lg:text-7xl font-black leading-[0.8] tracking-tight text-brand/20 mb-3 select-none">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="block w-12 h-[3px] bg-accent mb-4"></span>
                    <p className="text-xl lg:text-2xl font-bold leading-snug text-slate-900 m-0 whitespace-pre-line">{lead}</p>
                    {rest && (
                      <p className="text-base leading-relaxed text-slate-600 mt-4 mb-0 pl-4 border-l-[3px] border-brand whitespace-pre-line">
                        {rest}
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* Əlaqə məlumatları və məktub formu */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className={`${cardClass} p-6 sm:p-8 lg:col-span-5`}>
            <h3 className="text-lg font-extrabold text-slate-900 mb-5">{tr('Əlaqə Məlumatları')}</h3>
            <ul className="space-y-3">
              {contactItems.map((item) => (
                <li key={item.label} className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  {/* ikon qutusunun klass adında "icon-" yoxdur */}
                  <span className="w-11 h-11 rounded-xl bg-emerald-50 text-brand border border-emerald-100 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">{item.label}</span>
                    {item.href ? (
                      <a href={item.href} className={`block text-sm font-semibold text-slate-900 hover:text-brand ${item.mono ? 'font-mono' : ''}`}>
                        {item.value}
                      </a>
                    ) : (
                      <span className="block text-sm font-semibold text-slate-900">{item.value}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className={`${cardClass} p-6 sm:p-8 lg:col-span-7`}>
            <h3 className="text-lg font-extrabold text-slate-900 mb-1">{tr('Bizə Məktub Göndərin')}</h3>
            <p className="text-sm text-slate-500 mb-5">{tr('Platforma ilə əməkdaşlıq, irad və təklifləriniz üçün formu doldurun.')}</p>

            {feedbackSent ? (
              <div className="flex flex-col items-center text-center gap-2 py-8">
                <span className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </span>
                <h4 className="text-base font-bold text-slate-900 m-0">{tr('Məktubunuz qəbul edildi!')}</h4>
                <p className="text-sm text-slate-500 m-0">{tr('Tezliklə cavablandırılacaq.')}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {feedbackError && (
                  <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{feedbackError}</div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>{tr('Ad, Soyad')}</label>
                    <input
                      type="text"
                      required
                      placeholder={tr('Məs. Elnur Qasımov')}
                      value={feedbackName}
                      onChange={(e) => setFeedbackName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{tr('E-poçt')}</label>
                    <input
                      type="email"
                      required
                      placeholder="ad@shebeke.az"
                      value={feedbackEmail}
                      onChange={(e) => setFeedbackEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>{tr('Müraciət Mətni')}</label>
                  <textarea
                    rows={4}
                    required
                    placeholder={tr('Təklif, irad və ya əməkdaşlıq şərtləri...')}
                    value={feedbackMessage}
                    onChange={(e) => setFeedbackMessage(e.target.value)}
                    className={textareaClass}
                  />
                </div>
                <button type="submit" className={btnPrimary} disabled={contactLoading}>
                  <Send className="w-4 h-4" />
                  <span>{contactLoading ? tr('Göndərilir...') : tr('Göndər')}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </PageContainer>
    </>
  );
};

export const HaqqimizdaPage = About;
