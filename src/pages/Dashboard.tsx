import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MyOffers } from '../components/MyOffers';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { MyProducts } from '../components/MyProducts';
import { useLanguage, tr } from '../mockData/i18n';
import { AccountProfile, EMPTY_ACCOUNT_PROFILE, toUpdatePayload, useAccount } from '../contexts/AccountContext';
import { useFile } from '../contexts/FileContext';
import { useAuth } from '../contexts/AuthContext';
import {
  Info,
  List,
  Handshake,
  Settings,
  ArrowLeft,
  FolderOpen,
  Trash2,
  ExternalLink,
  Save,
  Camera,
} from 'lucide-react';
import {
  PageHeader,
  PageContainer,
  ProfileHeader,
  TabBar,
  Alert,
  inputClass,
  textareaClass,
  labelClass,
  btnPrimary,
  btnOutline,
  cardClass,
} from '../components/ui';

export const Dashboard: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { getProfile, updateProfile, loading: profileLoading } = useAccount();
  const { uploadImage, deleteImage, loading: fileLoading } = useFile();
  const location = useLocation();
  const navigate = useNavigate();

  // Determine active tab from url or default to 'profile'
  const pathParts = location.pathname.split('/');
  const subRoute = pathParts[2] || 'profile';

  const [activeTab, setActiveTab] = useState<'profile' | 'products' | 'offers'>(
    subRoute === 'products' ? 'products' : subRoute === 'offers' ? 'offers' : 'profile'
  );



  // Profil (GET Account/me). accountProfile — formda redaktə olunan nüsxə, savedProfile — serverdəki son vəziyyət
  const [savedProfile, setSavedProfile] = useState<AccountProfile>(EMPTY_ACCOUNT_PROFILE);
  const [accountProfile, setAccountProfile] = useState<AccountProfile>(EMPTY_ACCOUNT_PROFILE);
  const [profileError, setProfileError] = useState('');
  const [profileMessage, setProfileMessage] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [isEditingSettings, setIsEditingSettings] = useState(false);
  const avatarUrl = accountProfile.avatarUrl;

  useEffect(() => {
    let active = true;
    getProfile()
      .then((result) => {
        if (active) {
          setSavedProfile(result);
          setAccountProfile(result);
        }
      })
      .catch((requestError) => {
        if (active) {
          setProfileError(requestError instanceof Error ? requestError.message : tr('Profil məlumatlarını yükləmək mümkün olmadı.'));
        }
      });
    return () => {
      active = false;
    };
  }, [getProfile]);


  // Profil yenilənəndən sonra həm göstərilən, həm də saxlanmış nüsxəni yenilə
  const applySavedProfile = (updated: AccountProfile) => {
    setSavedProfile(updated);
    setAccountProfile(updated);
  };

  // Şəkil dəyişəndə göndəriləcək məlumat: redaktə açıqdırsa formdakı (yazılmış) dəyərlər,
  // yoxsa serverdəki son vəziyyət. Belə ki, formda yazılmış şirkət adı / VÖEN null getmir.
  const avatarPayloadBase = () => (isEditingSettings ? accountProfile : savedProfile);

  // Şəkil yeniləndikdən sonra: saxlanmış nüsxəni yenilə, formdakı yazılmış dəyərləri isə saxla
  const applyAvatarUpdate = (updated: AccountProfile) => {
    setSavedProfile(updated);
    setAccountProfile((prev) => (isEditingSettings ? { ...prev, avatarUrl: updated.avatarUrl } : updated));
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarError('');
    try {
      const uploadedUrl = await uploadImage(file);
      const updatedProfile = await updateProfile(toUpdatePayload(avatarPayloadBase(), { avatarUrl: uploadedUrl }));
      applyAvatarUpdate(updatedProfile);
      setProfileMessage(tr('Profil şəkli yeniləndi.'));
    } catch (requestError) {
      setAvatarError(requestError instanceof Error ? requestError.message : tr('Profil şəklini yeniləmək mümkün olmadı.'));
    }
  };

  const handleAvatarDelete = async () => {
    if (!avatarUrl) return;
    setAvatarError('');
    try {
      const updatedProfile = await updateProfile(toUpdatePayload(avatarPayloadBase(), { avatarUrl: null }));
      applyAvatarUpdate(updatedProfile);
      await deleteImage(avatarUrl);
      setProfileMessage(tr('Profil şəkli silindi.'));
    } catch (requestError) {
      setAvatarError(requestError instanceof Error ? requestError.message : tr('Profil şəklini silmək mümkün olmadı.'));
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileMessage('');
    try {
      const updatedProfile = await updateProfile(toUpdatePayload(accountProfile));
      applySavedProfile(updatedProfile);
      setIsEditingSettings(false);
      setProfileMessage(tr('Profil məlumatları yadda saxlanıldı.'));
    } catch (requestError) {
      setProfileError(requestError instanceof Error ? requestError.message : tr('Profil məlumatlarını yeniləmək mümkün olmadı.'));
    }
  };

  // Ortaq stillər
  const sectionHead = 'flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-slate-100';
  const sectionTitle = 'text-lg font-extrabold text-brand-deep uppercase tracking-tight m-0';
  const tableWrap = 'rounded-xl border border-slate-200 overflow-hidden';

  // Redaktədən çıxanda yadda saxlanmamış dəyişiklikləri at
  const cancelEditing = () => {
    setAccountProfile(savedProfile);
    setIsEditingSettings(false);
  };

  const switchTab = (tab: 'profile' | 'products' | 'offers') => {
    setActiveTab(tab);
    if (tab === 'profile') cancelEditing();
  };

  const websiteHref = accountProfile.website
    ? (/^https?:\/\//i.test(accountProfile.website) ? accountProfile.website : `https://${accountProfile.website}`)
    : undefined;
  const userEmail = savedProfile.email || (typeof user?.email === 'string' ? user.email : '');
  // Şəklin yanında həmişə ad, soyad (fullname). Hüquqi şəxslərdə displayName şirkət adıdır —
  // o, ad-soyadın altında ikinci sətirdə (subtitle) göstərilir.
  const profileName = savedProfile.fullname || savedProfile.displayName || '';
  const profileSubtitle =
    savedProfile.companyName && savedProfile.companyName !== profileName ? savedProfile.companyName : undefined;

  return (
    <>
      <PageHeader breadcrumb={[{ label: t('dashboard') }]} title={t('dashboard')} />

      <PageContainer className="py-6 space-y-5">
        {profileLoading && <p className="text-center text-sm text-slate-500 m-0">{tr('Profil yüklənir...')}</p>}

        <ProfileHeader
          name={profileName}
          avatar={
            <div className="relative w-full h-full rounded-full overflow-hidden group">
              <InitialsAvatar
                src={avatarUrl}
                name={savedProfile.companyName || profileName}
                alt={profileName}
                className="w-full h-full rounded-full"
                textClassName="text-3xl"
              />
              <input
                id="avatarFileInput"
                className="hidden"
                type="file"
                accept="image/*"
                disabled={fileLoading}
                onChange={(event) => void handleAvatarChange(event)}
              />
              <button
                type="button"
                onClick={() => document.getElementById('avatarFileInput')?.click()}
                title={tr('Şəkil seç')}
                className="absolute inset-0 bg-black/45 text-white text-[11px] font-semibold flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
              >
                <Camera className="w-5 h-5" />
                {fileLoading ? tr('Yüklənir...') : tr('Şəkil seç')}
              </button>
            </div>
          }
          subtitle={profileSubtitle}
          actions={
            <>
              <button
                type="button"
                onClick={() => document.getElementById('avatarFileInput')?.click()}
                disabled={fileLoading}
                className={`${btnOutline} h-9 text-xs`}
              >
                <FolderOpen className="w-4 h-4" />
                {fileLoading ? tr('Yüklənir...') : tr('Şəkil seç')}
              </button>
              {avatarUrl && (
                <button type="button" onClick={() => void handleAvatarDelete()} className={`${btnOutline} h-9 text-xs text-red-600`}>
                  <Trash2 className="w-4 h-4" />
                  {tr('Şəkli sil')}
                </button>
              )}
            </>
          }
        />

        {(avatarError || profileError) && <Alert tone="error">{avatarError || profileError}</Alert>}
        {profileMessage && <Alert tone="success">{profileMessage}</Alert>}

        <TabBar
          tabs={[
            { id: 'profile', label: t('dashboardComponent.profileInfo'), icon: Info },
            { id: 'products', label: t('dashboardComponent.product'), icon: List },
            { id: 'offers', label: t('dashboardComponent.offers'), icon: Handshake },
          ]}
          active={activeTab}
          onChange={switchTab}
        />

        {/* ================= TAB 1: PROFİL ================= */}
        {activeTab === 'profile' && !isEditingSettings && (
          <div className={`${cardClass} p-6 sm:p-8`}>
            <div className={sectionHead}>
              <h3 className={sectionTitle}>{t('dashboardComponent.profileInfo')}</h3>
              <button type="button" onClick={() => setIsEditingSettings(true)} className={btnOutline} title={tr('Hesab parametrləri')}>
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">{t('dashboardComponent.profileSettings')}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <h4 className="text-base font-bold text-slate-900 mb-2">{t('dashboardComponent.about')}</h4>
                <p className="text-slate-600 leading-relaxed whitespace-pre-line m-0">{accountProfile.about}</p>
              </div>
              <div className="lg:col-span-5 space-y-4">
                <div className={tableWrap}>
                  <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200 text-sm font-bold text-slate-900">{t('contactPage.rekvezit')}</div>
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-slate-100">
                      <tr><td className="py-2.5 px-4 font-semibold text-slate-600 w-2/5">{t('dashboardComponent.companyName')}:</td><td className="py-2.5 px-4">{accountProfile.companyName}</td></tr>
                      <tr><td className="py-2.5 px-4 font-semibold text-slate-600">{t('dashboardComponent.voen')}:</td><td className="py-2.5 px-4 font-mono">{accountProfile.tin}</td></tr>
                      <tr><td className="py-2.5 px-4 font-semibold text-slate-600">{t('dashboardComponent.address')}:</td><td className="py-2.5 px-4">{accountProfile.address}</td></tr>
                    </tbody>
                  </table>
                </div>
                <div className={tableWrap}>
                  <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200 text-sm font-bold text-slate-900">{t('dashboardComponent.contactInfo')}</div>
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-2.5 px-4 font-semibold text-slate-600 w-2/5">{t('dashboardComponent.phone')}:</td>
                        <td className="py-2.5 px-4"><a className="font-semibold text-slate-900 hover:text-brand" href={`tel:${accountProfile.phone || ''}`}>{accountProfile.phone}</a></td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 font-semibold text-slate-600">{t('dashboardComponent.email')}:</td>
                        <td className="py-2.5 px-4"><a className="font-semibold text-slate-900 hover:text-brand break-all" href={`mailto:${userEmail}`}>{userEmail}</a></td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 font-semibold text-slate-600">{t('dashboardComponent.webSite')}:</td>
                        <td className="py-2.5 px-4">
                          <a
                            href={websiteHref}
                            title={tr('Sayta keçid')}
                            rel="external noopener noreferrer nofollow"
                            target="_blank"
                            className="font-semibold text-brand hover:underline inline-flex items-center gap-1 break-all"
                          >
                            {accountProfile.website}
                            {accountProfile.website && <ExternalLink className="w-3.5 h-3.5 shrink-0" />}
                          </a>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Parametrlər */}
        {activeTab === 'profile' && isEditingSettings && (
          <div className={`${cardClass} p-6 sm:p-8`}>
            <div className={sectionHead}>
              <h3 className={sectionTitle}>{t('dashboardComponent.profileSettings')}</h3>
              <button type="button" onClick={cancelEditing} className={btnOutline}>
                <ArrowLeft className="w-4 h-4" />
                {t('back')}
              </button>
            </div>
            <form onSubmit={handleProfileUpdate} className="grid grid-cols-1 md:grid-cols-6 gap-4">
              <div className="md:col-span-2">
                <label className={labelClass}>{t('fullName')}</label>
                <input type="text" className={inputClass} value={accountProfile.fullname || ''} onChange={(e) => setAccountProfile({ ...accountProfile, fullname: e.target.value })} required />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>{t('dashboardComponent.phone')}</label>
                <input type="text" className={inputClass} value={accountProfile.phone || ''} onChange={(e) => setAccountProfile({ ...accountProfile, phone: e.target.value })} required />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>{t('dashboardComponent.webSite')}</label>
                <input type="url" className={inputClass} value={accountProfile.website || ''} onChange={(e) => setAccountProfile({ ...accountProfile, website: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>{t('dashboardComponent.companyName')}</label>
                <input type="text" className={inputClass} value={accountProfile.companyName || ''} onChange={(e) => setAccountProfile({ ...accountProfile, companyName: e.target.value || null })} />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>{t('dashboardComponent.voen')}</label>
                <input type="text" className={inputClass} value={accountProfile.tin || ''} minLength={10} maxLength={10} onChange={(e) => setAccountProfile({ ...accountProfile, tin: e.target.value || null })} />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>{t('dashboardComponent.address')}</label>
                <input
                  type="text"
                  className={inputClass}
                  value={accountProfile.address || ''}
                  placeholder={tr('Məs. Bakı, Nizami rayonu')}
                  onChange={(e) => setAccountProfile({ ...accountProfile, address: e.target.value })}
                />
              </div>
              <div className="md:col-span-6">
                <label className={labelClass}>{t('dashboardComponent.about')}</label>
                <textarea className={textareaClass} rows={4} value={accountProfile.about || ''} onChange={(e) => setAccountProfile({ ...accountProfile, about: e.target.value })} />
              </div>
              <div className="md:col-span-6 pt-2">
                <button type="submit" disabled={profileLoading} className={btnPrimary}>
                  <Save className="w-4 h-4" />
                  {profileLoading ? tr('Yadda saxlanılır...') : t('button.save')}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================= TAB 2: MƏHSULLAR (API) ================= */}
        {activeTab === 'products' && <MyProducts />}

        {/* ================= TAB 3: TƏKLİFLƏR (API) ================= */}
        {activeTab === 'offers' && <MyOffers />}
      </PageContainer>

    </>
  );
};
