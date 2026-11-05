// Rayon və şəhərlər üzrə əsas aqrar məhsullar (statik istinad məlumatı, API deyil).
// Açar — backend-dəki ad (GET EconomicRegion: "Quba rayonu", "Bakı şəhəri").
// Ana səhifədə xəritədən rayon seçiləndə iqlim kartının altında göstərilir.

export const DISTRICT_CROPS: Record<string, string[]> = {
  // Bakı və Abşeron
  'Bakı şəhəri': ['İstixana tərəvəzləri', 'Zeytun', 'Zəfəran', 'Əncir'],
  'Sumqayıt şəhəri': ['İstixana pomidoru', 'Xiyar', 'Göyərti', 'Zeytun'],
  'Abşeron rayonu': ['Zəfəran', 'Zeytun', 'Əncir', 'Badam', 'Üzüm'],
  'Xızı rayonu': ['Alma', 'Dağ balı', 'Kartof', 'Qoyunçuluq'],

  // Quba-Xaçmaz
  'Quba rayonu': ['Alma', 'Armud', 'Gilas', 'Albalı', 'Kartof'],
  'Qusar rayonu': ['Qışlıq alma', 'Kartof', 'Kələm', 'Şabalıd'],
  'Xaçmaz rayonu': ['Alma', 'Gilas', 'Şaftalı', 'İstixana tərəvəzləri'],
  'Şabran rayonu': ['Üzüm', 'Gilas', 'Taxıl', 'Tərəvəz'],
  'Siyəzən rayonu': ['Taxıl', 'Zeytun', 'Tərəvəz', 'Quşçuluq'],

  // Şəki-Zaqatala
  'Şəki rayonu': ['Fındıq', 'Qoz', 'Tütün', 'Barama (ipək)'],
  'Şəki şəhəri': ['Fındıq', 'Qoz', 'Barama (ipək)', 'Şabalıd'],
  'Zaqatala rayonu': ['Fındıq', 'Qoz', 'Tütün', 'Qarğıdalı'],
  'Balakən rayonu': ['Fındıq', 'Xurma', 'Qarğıdalı', 'Bal'],
  'Qax rayonu': ['Fındıq', 'Qarğıdalı', 'Taxıl', 'Tütün'],
  'Oğuz rayonu': ['Fındıq', 'Qoz', 'Taxıl', 'Alma'],
  'Qəbələ rayonu': ['Fındıq', 'Şabalıd', 'Üzüm', 'Alma'],

  // Gəncə-Daşkəsən / Qazax-Tovuz
  'Gəncə şəhəri': ['Üzüm', 'Meyvə', 'Tərəvəz', 'Taxıl'],
  'Naftalan şəhəri': ['Taxıl', 'Üzüm', 'Bostan məhsulları', 'Heyvandarlıq'],
  'Göygöl rayonu': ['Üzüm', 'Alma', 'Kartof', 'Süd məhsulları'],
  'Daşkəsən rayonu': ['Kartof', 'Dağ balı', 'Kələm', 'Qoyunçuluq'],
  'Gədəbəy rayonu': ['Kartof', 'Kələm', 'Sarımsaq', 'Dağ balı'],
  'Samux rayonu': ['Günəbaxan', 'Taxıl', 'Tərəvəz', 'Meyvə'],
  'Goranboy rayonu': ['Pambıq', 'Buğda', 'Arpa', 'Günəbaxan'],
  'Şəmkir rayonu': ['Üzüm', 'Pomidor', 'Xiyar', 'Bibər', 'Badımcan'],
  'Tovuz rayonu': ['Üzüm', 'Kartof', 'Tərəvəz', 'Taxıl'],
  'Qazax rayonu': ['Taxıl', 'Üzüm', 'Kartof', 'Heyvandarlıq'],
  'Ağstafa rayonu': ['Taxıl', 'Üzüm', 'Yonca', 'Meyvə'],

  // Lənkəran-Astara
  'Lənkəran rayonu': ['Çay', 'Sitrus meyvələri', 'Feyxoa', 'Çəltik', 'Erkən tərəvəz'],
  'Lənkəran şəhəri': ['Sitrus meyvələri', 'Feyxoa', 'Erkən tərəvəz', 'Çay'],
  'Astara rayonu': ['Çay', 'Sitrus meyvələri', 'Kivi', 'Feyxoa', 'Çəltik'],
  'Masallı rayonu': ['Erkən tərəvəz', 'Çiyələk', 'Çəltik', 'Sitrus meyvələri'],
  'Cəlilabad rayonu': ['Taxıl', 'Kartof', 'Çiyələk', 'Üzüm'],
  'Lerik rayonu': ['Dağ balı', 'Qoz', 'Kartof', 'Dərman bitkiləri'],
  'Yardımlı rayonu': ['Taxıl', 'Dağ balı', 'Meyvə', 'Qoyunçuluq'],

  // Mil-Muğan / Şirvan-Salyan / Mərkəzi Aran
  'Sabirabad rayonu': ['Qarpız', 'Yemiş', 'Pambıq', 'Taxıl'],
  'Saatlı rayonu': ['Pambıq', 'Qarpız', 'Buğda', 'Yonca'],
  'İmişli rayonu': ['Pambıq', 'Şəkər çuğunduru', 'Buğda', 'Qarğıdalı'],
  'Beyləqan rayonu': ['Pambıq', 'Taxıl', 'Şəkər çuğunduru', 'Heyvandarlıq'],
  'Biləsuvar rayonu': ['Taxıl', 'Pambıq', 'Bostan məhsulları', 'Qoyunçuluq'],
  'Salyan rayonu': ['Pambıq', 'Qarpız', 'Taxıl', 'Balıqçılıq'],
  'Neftçala rayonu': ['Pambıq', 'Çəltik', 'Taxıl', 'Balıqçılıq'],
  'Şirvan şəhəri': ['Pambıq', 'Taxıl', 'Bostan məhsulları', 'Tərəvəz'],
  'Hacıqabul rayonu': ['Buğda', 'Arpa', 'Bostan məhsulları', 'Zeytun'],
  'Kürdəmir rayonu': ['Üzüm', 'Nar', 'Taxıl', 'Bostan məhsulları'],
  'Ucar rayonu': ['Nar', 'Pambıq', 'Taxıl', 'Bostan məhsulları'],
  'Zərdab rayonu': ['Pambıq', 'Buğda', 'Yonca', 'Balıqçılıq'],
  'Ağdaş rayonu': ['Pambıq', 'Taxıl', 'Nar', 'Barama (ipək)'],
  'Göyçay rayonu': ['Nar', 'Heyva', 'Xurma', 'Üzüm'],
  'Yevlax rayonu': ['Taxıl', 'Pambıq', 'Tərəvəz', 'Qarğıdalı'],
  'Yevlax şəhəri': ['Taxıl', 'Tərəvəz', 'Bostan məhsulları', 'Meyvə'],
  'Mingəçevir şəhəri': ['Balıqçılıq', 'İstixana tərəvəzləri', 'Meyvə', 'Bostan məhsulları'],
  'Bərdə rayonu': ['Buğda', 'Pambıq', 'Soğan', 'Yem bitkiləri'],
  'Tərtər rayonu': ['Pambıq', 'Buğda', 'Tərəvəz', 'Günəbaxan'],
  'Ağcabədi rayonu': ['Buğda', 'Arpa', 'Pambıq', 'Heyvandarlıq'],

  // Dağlıq Şirvan
  'Şamaxı rayonu': ['Üzüm', 'Taxıl', 'Alma', 'Dağ balı'],
  'İsmayıllı rayonu': ['Sarımsaq', 'Fındıq', 'Qoz', 'Dağ balı'],
  'Ağsu rayonu': ['Üzüm', 'Nar', 'Taxıl', 'Heyvandarlıq'],
  'Qobustan rayonu': ['Buğda', 'Arpa', 'Günəbaxan', 'Qoyunçuluq'],

  // Qarabağ / Şərqi Zəngəzur
  'Xankəndi şəhəri': ['Üzüm', 'Meyvə', 'Tərəvəz', 'Barama (ipək)'],
  'Şuşa rayonu': ['Dağ balı', 'Dərman bitkiləri', 'Kartof', 'Heyvandarlıq'],
  'Şuşa şəhəri': ['Dağ balı', 'Dərman bitkiləri', 'Meyvə'],
  'Ağdam rayonu': ['Üzüm', 'Taxıl', 'Pambıq', 'Barama (ipək)'],
  'Füzuli rayonu': ['Buğda', 'Arpa', 'Üzüm', 'Heyvandarlıq'],
  'Xocavənd rayonu': ['Üzüm', 'Buğda', 'Nar', 'Heyvandarlıq'],
  'Xocalı rayonu': ['Alma', 'Armud', 'Qoz', 'Taxıl'],
  'Kəlbəcər rayonu': ['Dağ balı', 'Kartof', 'Qoyunçuluq', 'Süd məhsulları'],
  'Laçın rayonu': ['Dağ balı', 'Pendir', 'Qoyunçuluq', 'Kartof'],
  'Qubadlı rayonu': ['Taxıl', 'Tütün', 'Meyvə', 'Barama (ipək)'],
  'Zəngilan rayonu': ['Taxıl', 'Meyvə', 'Üzüm', 'Bal'],
  'Cəbrayıl rayonu': ['Üzüm', 'Taxıl', 'Əncir', 'Zeytun'],

  // Naxçıvan
  'Naxçıvan şəhəri': ['Üzüm', 'Ərik', 'Tərəvəz', 'Bostan məhsulları'],
  'Babək rayonu': ['Bostan məhsulları', 'Üzüm', 'Taxıl', 'Meyvə'],
  'Ordubad rayonu': ['Ərik', 'Qoz', 'Badam', 'Limon', 'Üzüm'],
  'Şərur rayonu': ['Taxıl', 'Şəkər çuğunduru', 'Üzüm', 'Tərəvəz'],
  'Culfa rayonu': ['Ərik', 'Üzüm', 'Əncir', 'Badam'],
  'Şahbuz rayonu': ['Dağ balı', 'Kartof', 'Süd məhsulları', 'Meyvə'],
  'Kəngərli rayonu': ['Taxıl', 'Üzüm', 'Badam', 'Tərəvəz'],
  'Sədərək rayonu': ['Taxıl', 'Üzüm', 'Tərəvəz', 'Meyvə'],
};

const normalize = (value: string) => value.trim().toLocaleLowerCase('az').replace(/\s+/g, ' ');

/** Rayonun əsas aqrar məhsulları (backend adı ilə; tapılmasa null) */
export const getDistrictCrops = (name?: string | null): string[] | null => {
  if (!name) return null;
  const key = normalize(name);
  const found = Object.keys(DISTRICT_CROPS).find((k) => normalize(k) === key);
  return found ? DISTRICT_CROPS[found] : null;
};
