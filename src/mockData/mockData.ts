export interface Member {
  id: number;
  name: string;
  avatar: string;
  description: string;
  phone?: string;
  email?: string;
  address?: string;
  website?: string;
}

export interface Agronom {
  id: number;
  title: string;
  description: string;
  image: string;
  created_at: string;
  body: string[];
}

export interface NewsItem {
  id: number;
  title: string;
  description: string;
  image: string;
  created_at: string;
  views: number;
  body: string;
}

export const mockCurrencies = {
  USD: { Name: 'ABŞ Dolları', Value: 1.70, BeforeValue: 1.70 },
  RUB: { Name: 'Rusiya Rublu', Value: 0.02, BeforeValue: 0.02 },
  EUR: { Name: 'Avro', Value: 1.85, BeforeValue: 1.84 },
  TRY: { Name: 'Türkiyə Lirəsi', Value: 0.05, BeforeValue: 0.06 }
};

export const mockMetals = {
  XAU: { Name: 'Qızıl (1 qram)', Value: 108.50, BeforeValue: 107.20 },
  XAG: { Name: 'Gümüş (1 qram)', Value: 1.45, BeforeValue: 1.48 },
  XPT: { Name: 'Platin (1 qram)', Value: 52.30, BeforeValue: 51.90 },
  XPD: { Name: 'Palladium (1 qram)', Value: 65.20, BeforeValue: 65.20 }
};

export const mockEnergies = [
  { name: 'Neft', amount: '1 Barel', price: '110', trend: 'down' },
  { name: 'Benzin (Aİ-92)', amount: '1 Litr', price: '0.90', trend: 'down' },
  { name: 'Dizel', amount: '1 Litr', price: '0.60', trend: 'up' }
];

export const mockMembers: Member[] = [
  {
    id: 1,
    name: 'MARS-FK LTD MMM',
    avatar: '/assets/images/eagro.jpg',
    description: 'Kənd təsərrüfatı və aqrar məhsulların topdansatış mərkəzi',
    phone: '+994 50 722 90 94',
    email: 'info@marsfk.az',
    address: 'Bakı şəhəri, Nizami r., K.Səfərəliyeva küç. 16E',
    website: 'marsfk.az'
  },
  {
    id: 2,
    name: 'Agro-Vest MMC',
    avatar: '/assets/images/vita1000.jpg',
    description: 'Meyvə-tərəvəz və istixana məhsulları tədarükçüsü',
    phone: '+994 12 444 55 66',
    email: 'agrovest@agro.az',
    address: 'Quba rayonu, Zərdabi qəsəbəsi',
    website: 'agrovest.az'
  },
  {
    id: 3,
    name: 'Azersun Agro MMC',
    avatar: '/assets/images/noLogo.jpg',
    description: 'Qida və kənd təsərrüfatı sahəsində aparıcı şirkət',
    phone: '+994 12 566 77 88',
    email: 'agro@azersun.az',
    address: 'İmişli rayonu, Heydər Əliyev pr. 45',
    website: 'azersun.az'
  },
  {
    id: 4,
    name: 'AzAqro MMC',
    avatar: '/assets/images/eagro.jpg',
    description: 'İstixana kompleksləri və keyfiyyətli pomidor-xiyar istehsalı',
    phone: '+994 55 333 22 11',
    email: 'azaqro@azaqro.az',
    address: 'Şəmkir rayonu, İpək Yolu 12',
    website: 'azaqro.az'
  },
  {
    id: 5,
    name: 'Agro Dairy MMC',
    avatar: '/assets/images/vita1000.jpg',
    description: 'Geniş əkin sahələri, taxılçılıq və heyvandarlıq təsərrüfatı',
    phone: '+994 12 310 01 02',
    email: 'contact@agrodairy.az',
    address: 'Samux rayonu, Qarayeri qəsəbəsi',
    website: 'agrodairy.az'
  },
  {
    id: 6,
    name: 'Gilan Agricultural Group',
    avatar: '/assets/images/noLogo.jpg',
    description: 'Çay, fındıq, sitrus və tərəvəzçilik plantasiyaları',
    phone: '+994 12 404 05 06',
    email: 'agro@gilanholding.com',
    address: 'Lənkəran şəhəri, Şirəli Axundov küç. 8',
    website: 'gilanholding.com'
  },
  {
    id: 7,
    name: 'Buta Agro MMC',
    avatar: '/assets/images/eagro.jpg',
    description: 'Modern aqro-park və yüksək məhsuldarlıqlı meyvə bağları',
    phone: '+994 50 200 40 50',
    email: 'sales@butaagro.az',
    address: 'Xaçmaz rayonu, Çarxı kəndi',
    website: 'butaagro.az'
  },
  {
    id: 8,
    name: 'Ulu Aqro Təsərrüfatı',
    avatar: '/assets/images/ulu.png',
    description: 'Ekoloji təmiz kənd təsərrüfatı məhsulları',
    phone: '+994 77 313 63 13',
    email: 'info@ulu.az',
    address: 'Şəki rayonu, Kiş kəndi',
    website: 'ulu.az'
  }
];

export const mockProductStats = [
  { region: 'Quba-Xaçmaz', category: { name: 'Alma' }, kind: { name: 'Qızıləhmədi' }, min_price: '0.80', max_price: '1.60', common: 50000, unit: { name: 'Kq' }, sell: 35000 },
  { region: 'Bakı və Abşeron', category: { name: 'Pomidor' }, kind: { name: 'Zirə' }, min_price: '1.50', max_price: '3.00', common: 35000, unit: { name: 'Kq' }, sell: 28000 },
  { region: 'Aran', category: { name: 'Buğda' }, kind: { name: 'Ərzaqlıq' }, min_price: '320.00', max_price: '410.00', common: 2500, unit: { name: 'Ton' }, sell: 1900 },
  { region: 'Şəki-Zaqatala', category: { name: 'Fındıq' }, kind: { name: 'Qabıqlı' }, min_price: '5.00', max_price: '7.80', common: 40000, unit: { name: 'Kq' }, sell: 32000 },
  { region: 'Aran', category: { name: 'Xurma' }, kind: { name: 'Şişburun' }, min_price: '1.10', max_price: '2.20', common: 18000, unit: { name: 'Kq' }, sell: 12000 },
  { region: 'Aran', category: { name: 'Qarpız' }, kind: { name: 'Sabirabad' }, min_price: '120.00', max_price: '220.00', common: 800, unit: { name: 'Ton' }, sell: 650 },
  { region: 'Gəncə-Qazax', category: { name: 'Kartof' }, kind: { name: 'Gədəbəy' }, min_price: '0.70', max_price: '1.30', common: 60000, unit: { name: 'Kq' }, sell: 48000 }
];

export const mockRegionalSales: Record<string, { category: { name: string }; kind: { name: string }; min_price: string; max_price: string; common: number; unit: { name: string }; sell: number }[]> = {
  'Quba-Xaçmaz': [
    { category: { name: 'Alma' }, kind: { name: 'Qızıləhmədi' }, min_price: '0.80', max_price: '1.60', common: 50000, unit: { name: 'Kq' }, sell: 35000 },
    { category: { name: 'Alma' }, kind: { name: 'Quba Simirenko' }, min_price: '0.70', max_price: '1.40', common: 35000, unit: { name: 'Kq' }, sell: 26000 },
    { category: { name: 'Gilas' }, kind: { name: 'Romanovka' }, min_price: '2.50', max_price: '4.20', common: 15000, unit: { name: 'Kq' }, sell: 11000 },
    { category: { name: 'Armud' }, kind: { name: 'Düşes' }, min_price: '1.80', max_price: '2.80', common: 20000, unit: { name: 'Kq' }, sell: 14500 }
  ],
  'Şəki-Zaqatala': [
    { category: { name: 'Fındıq' }, kind: { name: 'Qabıqlı' }, min_price: '5.00', max_price: '7.80', common: 40000, unit: { name: 'Kq' }, sell: 32000 },
    { category: { name: 'Şabalıd' }, kind: { name: 'Zaqatala iri' }, min_price: '6.50', max_price: '9.00', common: 12000, unit: { name: 'Kq' }, sell: 9500 },
    { category: { name: 'Qoz' }, kind: { name: 'Ağ ləpə' }, min_price: '11.00', max_price: '16.00', common: 18000, unit: { name: 'Kq' }, sell: 14000 },
    { category: { name: 'Tütün' }, kind: { name: 'Sarı yarpaq' }, min_price: '3.20', max_price: '4.50', common: 8000, unit: { name: 'Kq' }, sell: 6500 }
  ],
  'Gəncə-Qazax': [
    { category: { name: 'Kartof' }, kind: { name: 'Gədəbəy sarı' }, min_price: '0.70', max_price: '1.30', common: 60000, unit: { name: 'Kq' }, sell: 48000 },
    { category: { name: 'Üzüm' }, kind: { name: 'Ağ şanı' }, min_price: '1.20', max_price: '2.10', common: 25000, unit: { name: 'Kq' }, sell: 19000 },
    { category: { name: 'Taxıl' }, kind: { name: 'Payızlıq arpa' }, min_price: '280.00', max_price: '340.00', common: 1200, unit: { name: 'Ton' }, sell: 950 },
    { category: { name: 'Sarımsaq' }, kind: { name: 'Tovuz qırmızı' }, min_price: '2.80', max_price: '4.00', common: 14000, unit: { name: 'Kq' }, sell: 11200 }
  ],
  'Aran': [
    { category: { name: 'Buğda' }, kind: { name: 'Ərzaqlıq buğda' }, min_price: '320.00', max_price: '410.00', common: 2500, unit: { name: 'Ton' }, sell: 1900 },
    { category: { name: 'Qarpız' }, kind: { name: 'Sabirabad xüsusi' }, min_price: '120.00', max_price: '220.00', common: 800, unit: { name: 'Ton' }, sell: 650 },
    { category: { name: 'Yemiş' }, kind: { name: 'Kürdəmir şirin' }, min_price: '180.00', max_price: '290.00', common: 450, unit: { name: 'Ton' }, sell: 380 },
    { category: { name: 'Nar' }, kind: { name: 'Göyçay Gülöyşə' }, min_price: '1.60', max_price: '3.00', common: 30000, unit: { name: 'Kq' }, sell: 24000 },
    { category: { name: 'Pomidor' }, kind: { name: 'Salyan sahə' }, min_price: '0.80', max_price: '1.50', common: 40000, unit: { name: 'Kq' }, sell: 31000 }
  ],
  'Lənkəran-Astara': [
    { category: { name: 'Limon' }, kind: { name: 'Lənkəran sarı' }, min_price: '2.00', max_price: '3.50', common: 22000, unit: { name: 'Kq' }, sell: 18000 },
    { category: { name: 'Feyxua' }, kind: { name: 'Astara iri' }, min_price: '1.50', max_price: '2.80', common: 18000, unit: { name: 'Kq' }, sell: 14500 },
    { category: { name: 'Çay' }, kind: { name: 'Yaşıl əla növ' }, min_price: '3.80', max_price: '5.50', common: 10000, unit: { name: 'Kq' }, sell: 8200 },
    { category: { name: 'Düyü' }, kind: { name: 'Lənkəran Haşimi' }, min_price: '3.20', max_price: '4.60', common: 15000, unit: { name: 'Kq' }, sell: 12000 }
  ],
  'Bakı və Abşeron': [
    { category: { name: 'Pomidor' }, kind: { name: 'Zirə pomidoru' }, min_price: '1.50', max_price: '3.00', common: 35000, unit: { name: 'Kq' }, sell: 28000 },
    { category: { name: 'Xiyar' }, kind: { name: 'Zirə xiyarı' }, min_price: '1.20', max_price: '2.20', common: 28000, unit: { name: 'Kq' }, sell: 22000 },
    { category: { name: 'Əncir' }, kind: { name: 'Abşeron sarı' }, min_price: '2.40', max_price: '4.00', common: 8000, unit: { name: 'Kq' }, sell: 6800 },
    { category: { name: 'Zəfəran' }, kind: { name: 'Bilgəh qurudulmuş' }, min_price: '18.00', max_price: '25.00', common: 500, unit: { name: 'Qram' }, sell: 390 }
  ],
  'Naxçıvan MR': [
    { category: { name: 'Şaftalı' }, kind: { name: 'Ordubad zəfərani' }, min_price: '1.80', max_price: '3.20', common: 16000, unit: { name: 'Kq' }, sell: 13000 },
    { category: { name: 'Ərik' }, kind: { name: 'Naxçıvan şalax' }, min_price: '2.20', max_price: '3.80', common: 14000, unit: { name: 'Kq' }, sell: 11000 },
    { category: { name: 'Badam' }, kind: { name: 'Ordubad kağızı' }, min_price: '9.00', max_price: '14.00', common: 6000, unit: { name: 'Kq' }, sell: 4800 }
  ],
  'Qarabağ': [
    { category: { name: 'Pambıq' }, kind: { name: 'Bərdə xam pambıq' }, min_price: '650.00', max_price: '820.00', common: 900, unit: { name: 'Ton' }, sell: 720 },
    { category: { name: 'Üzüm' }, kind: { name: 'Ağdam süfrəlik' }, min_price: '1.40', max_price: '2.30', common: 20000, unit: { name: 'Kq' }, sell: 15500 },
    { category: { name: 'Soğan' }, kind: { name: 'Tərtər qırmızı' }, min_price: '0.50', max_price: '0.90', common: 45000, unit: { name: 'Kq' }, sell: 37000 }
  ],
  'Kəlbəcər-Laçın': [
    { category: { name: 'Dağ Balı' }, kind: { name: 'Kəlbəcər çiçək balı' }, min_price: '25.00', max_price: '35.00', common: 3500, unit: { name: 'Kq' }, sell: 2900 },
    { category: { name: 'Pendir' }, kind: { name: 'Laçın qoyun pendiri' }, min_price: '8.00', max_price: '12.00', common: 7000, unit: { name: 'Kq' }, sell: 5800 },
    { category: { name: 'Meyvə' }, kind: { name: 'Qubadlı tut doşabı' }, min_price: '7.00', max_price: '11.00', common: 3000, unit: { name: 'Kq' }, sell: 2400 },
    { category: { name: 'Bal' }, kind: { name: 'Zəngilan dağ balı' }, min_price: '24.00', max_price: '32.00', common: 2500, unit: { name: 'Kq' }, sell: 2000 }
  ],
  'Dağlıq Şirvan': [
    { category: { name: 'Üzüm' }, kind: { name: 'Şamaxı Mədrəsə' }, min_price: '1.60', max_price: '2.50', common: 18000, unit: { name: 'Kq' }, sell: 14000 },
    { category: { name: 'Qoz' }, kind: { name: 'İsmayıllı meşə qozu' }, min_price: '5.50', max_price: '8.00', common: 15000, unit: { name: 'Kq' }, sell: 11500 },
    { category: { name: 'Yonca' }, kind: { name: 'Dağ otu bükümü' }, min_price: '3.50', max_price: '5.00', common: 5000, unit: { name: 'Ədəd' }, sell: 4200 }
  ]
};


export const mockAgronoms: Agronom[] = [
  {
    id: 1,
    title: 'Dr. Rəşad Əliyev',
    description: 'Torpaqşünaslıq və bitki mühafizəsi üzrə baş ekspert',
    image: '/assets/images/user-add.png',
    created_at: '2026-08-15T00:00:00Z',
    body: [
      '<p>Kənd təsərrüfatında məhsuldarlığın artırılması üçün torpağın mineral tərkibinin analiz edilməsi və vaxtında gübrələmə əsas şərtdir.</p>',
      '<p>Son illərdə aparılan tədqiqatlar göstərir ki, damcılı suvarma texnologiyaları su sərfiyyatını 40% azaldır və məhsuldarlığı 25% yüksəldir.</p>'
    ]
  },
  {
    id: 2,
    title: 'Məmməd Quliyev',
    description: 'İstixana kompleksləri və tərəvəzçilik mütəxəssisi',
    image: '/assets/images/user-add.png',
    created_at: '2026-08-20T00:00:00Z',
    body: [
      '<p>İstixanalarda mikroiqlimə nəzarət və xəstəliklərə qarşı bioloji mübarizə üsulları məhsulun kimyəvi təmiz qalmasını təmin edir.</p>',
      '<p>Temperatur və rütubət balansının qorunması bitkilərin immunitetini artırır və vegetasiya dövrünü sürətləndirir.</p>'
    ]
  },
  {
    id: 3,
    title: 'Leyla Həsənova',
    description: 'Meyvəçilik və tingçilik üzrə aqrar məsləhətçi',
    image: '/assets/images/user-add.png',
    created_at: '2026-08-25T00:00:00Z',
    body: [
      '<p>Yeni meyvə bağlarının salınmasında tinglərin calaq edilməsi və budama texnikasının düzgün tətbiqi illik məhsuldarlığı birbaşa müəyyən edir.</p>',
      '<p>Xüsusilə intensiv alma və fındıq bağlarında günəş işığının tacın hər tərəfinə bərabər çatması meyvə rəngini və şəkərliyini yaxşılaşdırır.</p>'
    ]
  },
  {
    id: 4,
    title: 'Kamran Babayev',
    description: 'Taxılçılıq və aqrotexniki qulluq aqronomu',
    image: '/assets/images/user-add.png',
    created_at: '2026-09-01T00:00:00Z',
    body: [
      '<p>Payızlıq taxıl səpini dövründə toxumun dərmanlanması pas və digər göbələk xəstəliklərinin qarşısını 90%-dək alır.</p>',
      '<p>Torpağın dərin şumlanması və alaq otlarına qarşı vaxtında herbisid tətbiqi bitkilərin kök sisteminin inkişafına şərait yaradır.</p>'
    ]
  }
];

export const mockNews: NewsItem[] = [
  {
    id: 1,
    title: 'Azərbaycanda aqrar sektora dövlət dəstəyi və güzəştli subsidiyalar artırılır',
    description: 'Kənd təsərrüfatının inkişafı və fermerlərə elektron kənd təsərrüfatı informasiya sistemi (EKTİS) vasitəsilə subsidiyaların verilməsi sürətləndirilir.',
    image: '/assets/images/fotorama.png',
    created_at: '2026-09-28T09:00:00Z',
    views: 1420,
    body: '<p>Kənd təsərrüfatı neft sektoruna alternativ ola biləcək ən prioritet sahələrdən biri kimi dövlət proqramlarında mühüm yer tutur. Ölkəmizdə ərzaq təhlükəsizliyini təmin etmək və xaricdən asılılığı azaltmaq üçün fermerlərə gübrə, toxum və texnika təminatında güzəştlər davam etdirilir.</p><p>Agrobirja platforması vasitəsilə fermerlər öz məhsullarını birbaşa bazara çıxara və real bazar qiymətlərini izləyə bilərlər.</p>'
  },
  {
    id: 2,
    title: 'Yeni meyvə emalı müəssisələri və logistika mərkəzləri fəaliyyətə başladı',
    description: 'Şimal və Qərb regionlarında müasir soyuducu anbarlar və meyvə çeşidləmə mərkəzləri istifadəyə verilib.',
    image: '/assets/images/fotorama@2x.png',
    created_at: '2026-09-25T14:30:00Z',
    views: 980,
    body: '<p>Yeni logistika mərkəzləri məhsulların yığımdan sonra keyfiyyətini itirmədən uzun müddət saxlanmasına və daxili, eləcə də xarici bazarlara ixracına geniş imkanlar açır.</p><p>Bu mərkəzlər sayəsində məhsul itkisi 15%-dən 3%-ə qədər azaldılmışdır.</p>'
  },
  {
    id: 3,
    title: 'Aqrar sahədə innovativ rəqəmsal texnologiyalar və dronların tətbiqi',
    description: 'Əkin sahələrinin monitorinqi, zərərvericilərin təyini və maye gübrələrin çilənməsi üçün pilotsuz uçuş aparatlarından istifadə olunur.',
    image: '/assets/images/fotorama.png',
    created_at: '2026-09-21T11:15:00Z',
    views: 1750,
    body: '<p>Müasir aqrar texnologiyalar əkin sahələrindəki problemli zonaları öncədən aşkar etməyə və hədəfli müdaxilə etməyə imkan verir. Bu üsul pestisid istifadəsini 30% azaldır.</p>'
  },
  {
    id: 4,
    title: 'Yerli istehsal olan kənd təsərrüfatı məhsullarının ixrac coğrafiyası genişlənir',
    description: 'Azərbaycan alması, xurması və pomidoru yeni körfəz və Avropa ölkələrinin bazarlarına göndərilir.',
    image: '/assets/images/fotorama@2x.png',
    created_at: '2026-09-17T16:45:00Z',
    views: 1120,
    body: '<p>İxracatçılarımız beynəlxalq standartlara və sertifikatlaşdırma tələblərinə uyğunlaşaraq yüksək əlavə dəyər qazanırlar.</p>'
  }
];

export const mockAboutSections = [
  {
    title: 'Biz kimik?',
    image: '/assets/images/eagro.jpg',
    body: '<p>Agrobirja platforması kənd təsərrüfatı məhsullarının qiymətləndirilməsini aparmaq, fermerlərlə alıcıları bir araya gətirmək və şəffaf bazar mühiti formalaşdırmaq məqsədi ilə yaradılmışdır.</p><p>Saytımız alıcıya seçim etmək, müxtəlif məhsulların qiymətini dəyərləndirmək imkanı verməklə, sahibkarlara və kənd təsərrüfatı ilə maraqlanan hər bir şəxsə faydalı olur.</p>'
  },
  {
    title: 'Missiyamız və Hədəflərimiz',
    image: '/assets/images/vita1000.jpg',
    body: '<p>Əsas missiyamız yerli kənd təsərrüfatı istehsalçılarının məhsullarının dəyərində satılmasını təmin etmək, vasitəçilərin təsirini minimuma endirmək və fermerlərin gəlirliliyini yüksəltməkdir.</p><p>Müasir texnologiyaları aqrar sektora inteqrasiya edərək ölkəmizin aqrar potensialını daha da gücləndiririk.</p>'
  },
  {
    title: 'Geniş Xidmət Şəbəkəsi',
    image: '/assets/images/eagro.jpg',
    body: '<p>Platformamızda tərəvəzçilik, meyvəçilik, taxılçılıq, heyvandarlıq və aqro-texnika üzrə yüzlərlə təsərrüfat və şirkət təmsil olunur.</p><p>Hər bir üzv öz təkliflərini yerləşdirə, bazar konyukturasını analiz edə və ən sərfəli şərtlərlə müqavilələr bağlaya bilər.</p>'
  },
  {
    title: 'Peşəkar Aqronom Dəstəyi',
    image: '/assets/images/vita1000.jpg',
    body: '<p>Fermerlərimiz təkcə satış deyil, həm də aqrotexniki qulluq, xəstəliklərlə mübarizə və məhsuldarlığın artırılması üçün təcrübəli aqronom mütəxəssislərimizin məsləhətlərindən yararlana bilərlər.</p>'
  }
];

export const mockAreaProductivity: Record<string, { label: string; data: number[] }[]> = {
  apple: [
    { data: [358], label: 'Bakı şəhəri' },
    { data: [23966], label: 'Gəncə-Qazax' },
    { data: [26057], label: 'Şəki-Zaqatala' },
    { data: [1323], label: 'Lənkəran' },
    { data: [196623], label: 'Quba-Xaçmaz' },
    { data: [5795], label: 'Aran rayonu' },
    { data: [6695], label: 'Dağlıq Şirvan' },
    { data: [14915], label: 'Naxçıvan MR' }
  ],
  peach: [
    { data: [142], label: 'Bakı şəhəri' },
    { data: [5495], label: 'Gəncə-Qazax' },
    { data: [1902], label: 'Şəki-Zaqatala' },
    { data: [424], label: 'Lənkəran' },
    { data: [7737], label: 'Quba-Xaçmaz' },
    { data: [3873], label: 'Aran rayonu' },
    { data: [5802], label: 'Naxçıvan MR' }
  ],
  corn: [
    { data: [229908], label: 'Gəncə-Qazax' },
    { data: [292466], label: 'Şəki-Zaqatala' },
    { data: [153018], label: 'Quba-Xaçmaz' },
    { data: [685930], label: 'Aran rayonu' }
  ],
  palm: [
    { data: [66828], label: 'Gəncə-Qazax' },
    { data: [22158], label: 'Şəki-Zaqatala' },
    { data: [8591], label: 'Quba-Xaçmaz' },
    { data: [54930], label: 'Aran rayonu' }
  ],
  apricot: [
    { data: [170], label: 'Bakı şəhəri' },
    { data: [7108], label: 'Gəncə-Qazax' },
    { data: [1882], label: 'Şəki-Zaqatala' },
    { data: [271], label: 'Lənkəran' },
    { data: [1354], label: 'Quba-Xaçmaz' },
    { data: [7160], label: 'Aran rayonu' },
    { data: [1342], label: 'Dağlıq Şirvan' },
    { data: [9106], label: 'Naxçıvan MR' }
  ],
  nut: [
    { data: [1141], label: 'Gəncə-Qazax' },
    { data: [39543], label: 'Şəki-Zaqatala' },
    { data: [10071], label: 'Quba-Xaçmaz' },
    { data: [160001], label: 'Aran rayonu' }
  ]
};

export const mockUserProfile = {
  id: 1,
  name: 'MARS-FK LTD MMM',
  avatar: '/assets/images/imagesProf.jpeg',
  voen: '1401234561',
  bank_account: 'AZ21NABZ01350100000000123456',
  address: 'Bakı şəhəri, Nizami r., K.Səfərəliyeva küç. 16E',
  phone: '+994 50 722 90 94',
  email: 'info@marsfk.az',
  website: 'marsfk.az',
  description: '<p>MARS-FK LTD MMM kənd təsərrüfatı və aqrar məhsulların topdan satışı və tədarükü ilə məşğul olan aparıcı şirkətlərdən biridir. Biz yerli fermerlərlə əməkdaşlıq edərək keyfiyyətli məhsulları həm daxili, həm də xarici bazara təqdim edirik.</p>',
  role: 2
};
