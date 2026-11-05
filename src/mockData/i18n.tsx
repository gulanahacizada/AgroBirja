import React, { createContext, useContext, useState, ReactNode } from 'react';
import { DICTIONARY } from './dictionary';

export type Language = 'az' | 'en' | 'ru';

const readStoredLanguage = (): Language => {
  try {
    const stored = localStorage.getItem('language');
    return stored === 'en' || stored === 'ru' ? stored : 'az';
  } catch {
    return 'az';
  }
};

// Hazırkı dil — tr() funksiyası komponentdən kənarda da (xəta mətnləri və s.) işləsin deyə
let currentLanguage: Language = readStoredLanguage();
export const getCurrentLanguage = () => currentLanguage;

/**
 * Mətni seçilmiş dilə çevirir: açar azərbaycanca mətnin özüdür (mockData/dictionary.ts).
 * Dəyişənlər üçün {ad} yer tutucusu: tr('{name} üzrə aktiv satışlar', { name: 'Quba rayonu' }).
 * Lüğətdə olmayan mətn olduğu kimi (azərbaycanca) qaytarılır.
 */
export const tr = (text: string, params?: Record<string, string | number | null | undefined>): string => {
  let result = text;
  if (currentLanguage !== 'az') {
    const entry = DICTIONARY[text];
    if (entry) result = entry[currentLanguage === 'en' ? 0 : 1];
  }
  if (params) {
    result = result.replace(/\{(\w+)\}/g, (match, key) =>
      key in params && params[key] !== null && params[key] !== undefined ? String(params[key]) : match
    );
  }
  return result;
};

export const translations: Record<Language, Record<string, any>> = {
  az: {
    navigation: {
      home: 'Ana səhifə',
      birja: 'Birja',
      members: 'Üzvlər',
      agronoms: 'Aqronomlar',
      news: 'Xəbərlər',
      about: 'Haqqımızda'
    },
    see: 'Bax',
    agroBirja: 'Agro Birja',
    back: 'Geri',
    changeLang: 'Dili dəyişin',
    salesMan: 'Satıcı',
    projets: 'Proyektlər',
    product: 'Məhsul',
    products: 'Məhsullar',
    addProduct: 'Məhsul əlavə et',
    newProduct: 'Yeni məhsul',
    type: 'Növ',
    price: 'Qiymət',
    productPriceUnit: 'Məhsulun qiyməti bir',
    productImage: 'Məhsulun şəkili',
    aboutProduct: 'Məhsul haqqında',
    upPrice: 'Üst qiymət',
    downPrice: 'Alt qiymət',
    quantity: 'Həcm',
    packege: 'Qablaşdırma',
    sale: 'Satış',
    date: 'Tarix',
    quality: 'Keyfiyyət',
    unit: 'Ölçü vahidi',
    contactUs: 'Bizimlə əlaqə',
    support: 'Canlı dəstək',
    registration: 'Qeydiyyat',
    dashboard: 'Şəxsi kabinet',
    exit: 'Çıxış',
    areaProductivity: 'Əraziyə görə məhsuldarlıq',
    onSale: 'Satışda',
    seeAll: 'Hamısını gör',
    whatWeCan: '1000 AZN ilə nə etmək olar?',
    satisticProductivity: 'Məhsuldarlıq statistikası',
    mobielContact: 'Mobil əlaqə',
    mailContact: 'E-poçt ilə əlaqə',
    allCompany: 'Bütün şirkətlər',
    whoAreYou: 'Biz kimik?',
    mission: 'Missiyamız',
    mainMenu: 'Əsas menyu',
    rightsReserved: 'Bütün hüquqlar qorunur',
    loginYourAccount: 'Hesabınıza daxil olun',
    userName: 'İstifadəçi adı',
    password: 'Şifrə',
    confirmPassword: 'Şifrənin təkrarı',
    login: 'Daxil ol',
    close: 'Bağla',
    enterCode: 'Kodu daxil edin',
    comleteRegister: 'Qeydiyyatı tamamla',
    verifyEmail: 'Email təsdiq edin',
    verifyWhitEmail: 'Hesabımı email ilə təsdiq edirəm',
    verifyWhitPhone: 'Hesabımı telefon ilə təsdiq edirəm',
    createNewAccount: 'Yeni hesab yaradın',
    entityUser: 'Hüquqi şəxs olaraq',
    entityREgistration: 'Hüquqi şəxs qeydiyyatı',
    individualUser: 'Fiziki şəxs olaraq',
    individualREgistration: 'Fiziki şəxs qeydiyyatı',
    fullName: 'Ad, Soyad, Ata adı',
    emailAddress: 'E-poçt ünvanı',
    phone: 'Telefon',
    company: 'Şirkət',
    category: 'Kateqoriya',
    kalibry: 'Kalibri',
    productKalibry: 'Məhsulun kalibri',
    common: 'Miqdar',
    edit: 'Düzəliş et',
    accumulated_at: 'Yığılma tarixi',
    expiry_time: 'Saxlanma tarixi',
    select: {
      category: 'Kateqoriya seçin',
      product: 'Məhsulu seçin',
      kind: 'Növü seçin',
      company: 'Şirkət seçin',
      quality: 'Keyfiyyəti seçin',
      packege: 'Qablaşdırmanı seçin',
      productKalibry: 'Məhsulun kalibri seçin',
      unit: 'Ölçü vahidini seçin',
      image: 'Şəkil seç'
    },
    button: {
      filter: 'Filter et',
      reset: 'Sıfırla',
      save: 'Yadda saxla'
    },
    offerComponent: {
      offer: 'Təklif',
      offerAndResponse: 'Təklif və cavablar',
      needCommon: 'Tələb olunan miqdar',
      offerPrice: 'Təklif edilən qiymət',
      totalPrice: 'Ümumi qiymət',
      commit: 'Əlavə qeyd',
      writeCommit: 'Qeyd yazın',
      sendOffer: 'Təklifi göndər',
      offerSender: 'Təklif verən',
      offerReeiver: 'Təklif alan',
      product: 'Məhsul',
      total: 'Nəticə',
      date: 'Tarix',
      see: 'Bax',
      waiting: 'Gözlənilmədə',
      agreed: 'Razılaşmış',
      rejected: 'Rədd edilmiş',
      productDetails: 'Məhsulun detalları',
      kind: 'Növ',
      common: 'Miqdar',
      price: 'Qiymət',
      sale: 'Satış',
      sellerMan: 'Satan',
      note: 'Qeyd',
      write: 'Cavab yaz',
      rejectOffer: 'İmtina et',
      agreedOffer: 'Razılaş'
    },
    dashboardComponent: {
      profileInfo: 'Hesab bilgiləri',
      profileSettings: 'Hesab parametrləri',
      product: 'Məhsullar',
      offers: 'Təkliflər',
      about: 'Haqqında',
      contactInfo: 'Əlaqə məlumatları',
      phone: 'Telefon',
      email: 'E-mail',
      address: 'Ünvan',
      webSite: 'Sayt',
      voen: 'VÖEN',
      iban: 'IBAN',
      userInfo: 'İstifadəçi məlumatları',
      companyInfo: 'Şirkət məlumatları',
      sownAreas: 'Əkin sahələri',
      companyName: 'Şirkət adı',
      companyDesc: 'Şirkət haqqında ətraflı məlumat',
      save: 'Yadda saxla'
    },
    contactPage: {
      rekvezit: 'Rekvizitlər',
      address: 'Ünvan',
      officeAddress: 'Bakı, Kövkəb Səfərəliyeva 16E, Time Business Centre, 6-cı mərtəbə',
      phone: 'Telefon',
      email: 'E-mail',
      sendMessage: 'Mesaj göndər',
      send: 'Göndər',
      fullName: 'Ad / Soyad',
      message: 'Mesaj'
    },
    cartComponent: {
      '1000azn': '1000 AZN nə oldu?',
      curenncy: 'Valyuta',
      metals: 'Metallar',
      areaStat: 'MƏHSULDARLIQ STATİSTİKASI',
      apple: 'Alma',
      peach: 'Şaftalı',
      corn: 'Buğda',
      palm: 'Xurma',
      apricot: 'Ərik',
      nut: 'Fındıq'
    },
    footerText: 'Kənd təsərrüfatı neft sektoruna alternativ ola biləcək ən prioritet sahələrdən biri kimi dövlət proqramlarında mühüm yer tutmaqla ölkəmizdə ərzaq təhlükəsizliyini təmin edib, digər ölkələrdən aqrar asılılığı azaldacaq. Bu baxımdan kənd təsərrüfatı məhsullarının qiymətləndirilməsi çox böyük əhəmiyyət daşıyır. Agrobirja platforması da məhz kənd təsərrüfatı məhsullarının qiymətləndirilməsini aparmaq, müxtəlif təsərrüfatlara məxsus məhsulların qarşılıqlı qiymətlərini göstərmək məqsədi ilə yaradılmışdır.'
  },
  en: {
    navigation: {
      home: 'Home',
      birja: 'Exchange',
      members: 'Members',
      agronoms: 'Agronomists',
      news: 'News',
      about: 'About Us'
    },
    see: 'View',
    agroBirja: 'Agro Exchange',
    back: 'Back',
    changeLang: 'Change Language',
    salesMan: 'Seller',
    projets: 'Projects',
    product: 'Product',
    products: 'Products',
    addProduct: 'Add Product',
    newProduct: 'New Product',
    type: 'Type',
    price: 'Price',
    productPriceUnit: 'Product price per unit',
    productImage: 'Product image',
    aboutProduct: 'About product',
    upPrice: 'Max price',
    downPrice: 'Min price',
    quantity: 'Quantity',
    packege: 'Package',
    sale: 'Sale',
    date: 'Date',
    quality: 'Quality',
    unit: 'Unit',
    contactUs: 'Contact Us',
    support: 'Support',
    registration: 'Registration',
    dashboard: 'Dashboard',
    exit: 'Exit',
    areaProductivity: 'Area Productivity',
    onSale: 'On Sale',
    seeAll: 'See all',
    whatWeCan: 'What to do with 1000 AZN?',
    satisticProductivity: 'Productivity statistics',
    mobielContact: 'Mobile contact',
    mailContact: 'Email contact',
    allCompany: 'All companies',
    whoAreYou: 'Who are we?',
    mission: 'Our mission',
    mainMenu: 'Main menu',
    rightsReserved: 'All rights reserved',
    loginYourAccount: 'Sign in to your account',
    userName: 'Username',
    password: 'Password',
    confirmPassword: 'Confirm password',
    login: 'Login',
    close: 'Close',
    enterCode: 'Enter code',
    comleteRegister: 'Complete registration',
    verifyEmail: 'Verify email',
    verifyWhitEmail: 'Verify with email',
    verifyWhitPhone: 'Verify with phone',
    createNewAccount: 'Create new account',
    entityUser: 'As legal entity',
    entityREgistration: 'Legal entity registration',
    individualUser: 'As individual',
    individualREgistration: 'Individual registration',
    fullName: 'Full name',
    emailAddress: 'Email address',
    phone: 'Phone',
    company: 'Company',
    category: 'Category',
    kalibry: 'Caliber',
    productKalibry: 'Product caliber',
    common: 'Amount',
    edit: 'Edit',
    accumulated_at: 'Harvest date',
    expiry_time: 'Expiry date',
    select: {
      category: 'Select category',
      product: 'Select product',
      kind: 'Select type',
      company: 'Select company',
      quality: 'Select quality',
      packege: 'Select packaging',
      productKalibry: 'Select caliber',
      unit: 'Select unit',
      image: 'Select image'
    },
    button: {
      filter: 'Filter',
      reset: 'Reset',
      save: 'Save'
    },
    offerComponent: {
      offer: 'Offer',
      offerAndResponse: 'Offers and responses',
      needCommon: 'Required amount',
      offerPrice: 'Offered price',
      totalPrice: 'Total price',
      commit: 'Note',
      writeCommit: 'Write note',
      sendOffer: 'Send offer',
      offerSender: 'Offer sender',
      offerReeiver: 'Offer receiver',
      product: 'Product',
      total: 'Result',
      date: 'Date',
      see: 'View',
      waiting: 'Pending',
      agreed: 'Agreed',
      rejected: 'Rejected',
      productDetails: 'Product details',
      kind: 'Type',
      common: 'Amount',
      price: 'Price',
      sale: 'Sale',
      sellerMan: 'Seller',
      note: 'Note',
      write: 'Reply',
      rejectOffer: 'Reject',
      agreedOffer: 'Accept'
    },
    dashboardComponent: {
      profileInfo: 'Profile info',
      profileSettings: 'Profile settings',
      product: 'Products',
      offers: 'Offers',
      about: 'About',
      contactInfo: 'Contact information',
      phone: 'Phone',
      email: 'Email',
      address: 'Address',
      webSite: 'Website',
      voen: 'TIN',
      iban: 'IBAN',
      userInfo: 'User details',
      companyInfo: 'Company details',
      sownAreas: 'Planted areas',
      companyName: 'Company name',
      companyDesc: 'About company',
      save: 'Save'
    },
    contactPage: {
      rekvezit: 'Requisites',
      address: 'Address',
      officeAddress: 'Time Business Centre, 6th floor, 16E Kovkab Safaraliyeva St, Baku',
      phone: 'Phone',
      email: 'Email',
      sendMessage: 'Send message',
      send: 'Send',
      fullName: 'Full name',
      message: 'Message'
    },
    cartComponent: {
      '1000azn': 'What happened to 1000 AZN?',
      curenncy: 'Currency',
      metals: 'Metals',
      areaStat: 'PRODUCTIVITY STATISTICS',
      apple: 'Apple',
      peach: 'Peach',
      corn: 'Wheat',
      palm: 'Persimmon',
      apricot: 'Apricot',
      nut: 'Hazelnut'
    },
    footerText: 'Agriculture will play an important role as a viable alternative to the oil sector, ensuring food security and reducing import dependency. AgroBirja platform provides market access and transparent price evaluation.'
  },
  ru: {
    navigation: {
      home: 'Главная',
      birja: 'Биржа',
      members: 'Участники',
      agronoms: 'Агрономы',
      news: 'Новости',
      about: 'О нас'
    },
    see: 'Смотреть',
    agroBirja: 'Агро Биржа',
    back: 'Назад',
    changeLang: 'Сменить язык',
    salesMan: 'Продавец',
    projets: 'Проекты',
    product: 'Продукт',
    products: 'Продукты',
    addProduct: 'Добавить продукт',
    newProduct: 'Новый продукт',
    type: 'Вид',
    price: 'Цена',
    productPriceUnit: 'Цена за единицу',
    productImage: 'Изображение продукта',
    aboutProduct: 'О продукте',
    upPrice: 'Макс. цена',
    downPrice: 'Мин. цена',
    quantity: 'Объем',
    packege: 'Упаковка',
    sale: 'Продажа',
    date: 'Дата',
    quality: 'Качество',
    unit: 'Единица',
    contactUs: 'Связаться с нами',
    support: 'Поддержка',
    registration: 'Регистрация',
    dashboard: 'Личный кабинет',
    exit: 'Выход',
    areaProductivity: 'Урожайность по регионам',
    onSale: 'В продаже',
    seeAll: 'Смотреть все',
    whatWeCan: 'Что можно сделать на 1000 AZN?',
    satisticProductivity: 'Статистика урожайности',
    mobielContact: 'Моб. связь',
    mailContact: 'Связь по эл. почте',
    allCompany: 'Все компании',
    whoAreYou: 'Кто мы?',
    mission: 'Наша миссия',
    mainMenu: 'Главное меню',
    rightsReserved: 'Все права защищены',
    loginYourAccount: 'Войти в аккаунт',
    userName: 'Имя пользователя',
    password: 'Пароль',
    confirmPassword: 'Подтвердите пароль',
    login: 'Войти',
    close: 'Закрыть',
    enterCode: 'Введите код',
    comleteRegister: 'Завершить регистрацию',
    verifyEmail: 'Подтвердите email',
    verifyWhitEmail: 'Подтвердить по email',
    verifyWhitPhone: 'Подтвердить по телефону',
    createNewAccount: 'Создать новый аккаунт',
    entityUser: 'Юридическое лицо',
    entityREgistration: 'Регистрация юр. лица',
    individualUser: 'Физическое лицо',
    individualREgistration: 'Регистрация физ. лица',
    fullName: 'ФИО',
    emailAddress: 'Эл. почта',
    phone: 'Телефон',
    company: 'Компания',
    category: 'Категория',
    kalibry: 'Калибр',
    productKalibry: 'Калибр продукта',
    common: 'Количество',
    edit: 'Редактировать',
    accumulated_at: 'Дата сбора',
    expiry_time: 'Срок хранения',
    select: {
      category: 'Выберите категорию',
      product: 'Выберите продукт',
      kind: 'Выберите сорт',
      company: 'Выберите компанию',
      quality: 'Выберите качество',
      packege: 'Выберите упаковку',
      productKalibry: 'Выберите калибр',
      unit: 'Выберите единицу',
      image: 'Выбрать фото'
    },
    button: {
      filter: 'Фильтровать',
      reset: 'Сбросить',
      save: 'Сохранить'
    },
    offerComponent: {
      offer: 'Предложение',
      offerAndResponse: 'Предложения и ответы',
      needCommon: 'Требуемый объем',
      offerPrice: 'Предлагаемая цена',
      totalPrice: 'Общая цена',
      commit: 'Примечание',
      writeCommit: 'Напишите примечание',
      sendOffer: 'Отправить предложение',
      offerSender: 'Отправитель',
      offerReeiver: 'Получатель',
      product: 'Продукт',
      total: 'Итог',
      date: 'Дата',
      see: 'Смотреть',
      waiting: 'В ожидании',
      agreed: 'Согласовано',
      rejected: 'Отклонено',
      productDetails: 'Детали продукта',
      kind: 'Сорт',
      common: 'Объем',
      price: 'Цена',
      sale: 'Продажа',
      sellerMan: 'Продавец',
      note: 'Примечание',
      write: 'Ответить',
      rejectOffer: 'Отклонить',
      agreedOffer: 'Принять'
    },
    dashboardComponent: {
      profileInfo: 'Информация профиля',
      profileSettings: 'Настройки профиля',
      product: 'Продукты',
      offers: 'Предложения',
      about: 'О себе',
      contactInfo: 'Контакты',
      phone: 'Телефон',
      email: 'Email',
      address: 'Адрес',
      webSite: 'Сайт',
      voen: 'ИНН',
      iban: 'IBAN',
      userInfo: 'Данные пользователя',
      companyInfo: 'Данные компании',
      sownAreas: 'Посевные площади',
      companyName: 'Название компании',
      companyDesc: 'Подробно о компании',
      save: 'Сохранить'
    },
    contactPage: {
      rekvezit: 'Реквизиты',
      address: 'Адрес',
      officeAddress: 'Баку, ул. Кёвкяб Сафаралиевой 16E, Time Business Centre, 6-й этаж',
      phone: 'Телефон',
      email: 'Email',
      sendMessage: 'Отправить сообщение',
      send: 'Отправить',
      fullName: 'Имя / Фамилия',
      message: 'Сообщение'
    },
    cartComponent: {
      '1000azn': 'Что стало с 1000 AZN?',
      curenncy: 'Валюта',
      metals: 'Металлы',
      areaStat: 'СТАТИСТИКА УРОЖАЙНОСТИ',
      apple: 'Яблоко',
      peach: 'Персик',
      corn: 'Пшеница',
      palm: 'Хурма',
      apricot: 'Абрикос',
      nut: 'Фундук'
    },
    footerText: 'Сельское хозяйство является приоритетной сферой, обеспечивающей продовольственную безопасность и снижающей импортозависимость. Платформа AgroBirja создана для справедливой оценки сельхозпродукции и связи между производителями и покупателями.'
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  tr: typeof tr;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'az',
  setLanguage: () => {},
  t: (key: string) => key,
  tr
});

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage);
  // tr() üçün hazırkı dil (uşaq komponentlər render olunmamışdan əvvəl yenilənir)
  currentLanguage = language;
  const setLanguage = (nextLanguage: Language) => {
    try {
      localStorage.setItem('language', nextLanguage);
    } catch {
      /* brauzer yaddaşı əlçatan deyil */
    }
    currentLanguage = nextLanguage;
    setLanguageState(nextLanguage);
  };

  React.useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string): string => {
    const keys = key.split('.');
    let val: any = translations[language];
    for (const k of keys) {
      if (val && typeof val === 'object' && k in val) {
        val = val[k];
      } else {
        return key;
      }
    }
    return typeof val === 'string' ? val : key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, tr }}>
      {/* Dil dəyişəndə səhifə yenidən qurulur ki, tr() ilə yazılmış bütün mətnlər yeni dildə görünsün */}
      <React.Fragment key={language}>{children}</React.Fragment>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
