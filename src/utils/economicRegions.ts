// Xəritə üçün köməkçilər.
//
// Backend-də "EconomicRegion" siyahısı artıq rayon və şəhərlərdən ibarətdir (GET EconomicRegion →
// [{ id, name: "Quba rayonu" }, { id, name: "Bakı şəhəri" }, ...]). Məhsulun economicRegionId-si
// rayonun id-sidir. Xəritədə isə rayonlar əvvəlki kimi iqtisadi regionlar üzrə qruplaşdırılıb
// göstərilir — bu qruplaşdırma yalnız vizualdır, backend-ə göndərilmir.

import { tr } from '../mockData/i18n';

/** Backend-dəki rayon / şəhər (GET EconomicRegion elementi) */
export interface DistrictItem {
  id: number;
  name: string;
}

// Xəritə faylındakı (azerbaijanMapData.json) "region" adı → ekranda göstərilən iqtisadi region adı.
// "Kəlbəcər-Laçın" və "Dağlıq Şirvan" qonşu regionlara birləşdirilib. Lazım olsa, burada dəyişin.
const MAP_REGION_TO_ECONOMIC: Record<string, string> = {
  'Quba-Xaçmaz': 'Quba-Xaçmaz',
  'Aran': 'Aran',
  'Şəki-Zaqatala': 'Şəki-Zaqatala',
  'Gəncə-Qazax': 'Gəncə-Qazax',
  'Lənkəran-Astara': 'Lənkəran-Astara',
  'Bakı və Abşeron': 'Bakı və Abşeron',
  'Qarabağ': 'Qarabağ',
  'Naxçıvan MR': 'Naxçıvan',
  'Kəlbəcər-Laçın': 'Qarabağ',
  'Dağlıq Şirvan': 'Aran',
};

// Ayrı-ayrı rayonlar üçün istisna lazım olsa (rayon adı → region adı), buraya əlavə edin.
// Məs: 'İsmayıllı': 'Şəki-Zaqatala'
const DISTRICT_OVERRIDES: Record<string, string> = {};

/** Xəritədəki rayonun aid olduğu iqtisadi regionun adı (vizual qruplaşdırma üçün) */
export const getEconomicRegionName = (mapRegion: string, districtName?: string): string =>
  (districtName && DISTRICT_OVERRIDES[districtName]) || MAP_REGION_TO_ECONOMIC[mapRegion] || mapRegion;

// Xəritədə şəhər olan ərazilərin id-ləri (qalanları rayondur)
const CITY_IDS = new Set([
  'AZ.BA', // Bakı
  'AZ.GA', // Gəncə
  'AZ.SQ', // Sumqayıt
  'AZ.MI', // Mingəçevir
  'AZ.NA', // Naftalan
  'AZ.AB', // Şirvan
  'AZ.6369', // Xankəndi
  'AZ.NX', // Naxçıvan
  'AZ.LA', // Lənkəran şəhəri
  'AZ.SA', // Şəki şəhəri
  'AZ.YV', // Yevlax şəhəri
  'AZ.7025', // Şuşa şəhəri (xəritədə iki "Şuşa" var: kiçik kontur — şəhər, AZ.2051 — rayon)
]);

/** "Lənkəran (şəhər)" → "Lənkəran" */
export const cleanMapName = (name: string) => name.replace(/\s*\((şəhər|rayon)\)\s*$/i, '').trim();

export const isCityDistrict = (mapId: string, name = '') => CITY_IDS.has(mapId) || /\(şəhər\)/i.test(name);

/** Xəritədəki ərazinin tam adı: "Quba rayonu", "Bakı şəhəri" */
export const fullDistrictName = (mapId: string, name: string) =>
  `${cleanMapName(name)} ${isCityDistrict(mapId, name) ? 'şəhəri' : 'rayonu'}`;

/** Ekranda göstərmək üçün tam ad seçilmiş dildə: "Quba rayonu" / "Guba district" / "Губа район" */
export const districtDisplayName = (mapId: string, name: string) =>
  tr(isCityDistrict(mapId, name) ? '{name} şəhəri' : '{name} rayonu', { name: tr(cleanMapName(name)) });

/** İqtisadi regionun adı seçilmiş dildə: "Quba-Xaçmaz iqtisadi regionu" */
export const regionDisplayName = (region: string) => tr('{region} iqtisadi regionu', { region: tr(region) });

const normalize = (value: string) => value.trim().toLocaleLowerCase('az').replace(/\s+/g, ' ');

/** Xəritədəki ərazini backend siyahısındakı rayonla (id) uyğunlaşdırır — ada görə */
export const findBackendDistrict = (
  districts: DistrictItem[],
  mapId: string,
  mapName: string
): DistrictItem | undefined => {
  const full = normalize(fullDistrictName(mapId, mapName));
  const exact = districts.find((d) => normalize(d.name) === full);
  if (exact) return exact;
  // Ehtiyat: "rayonu"/"şəhəri" sözü olmadan yalnız ada görə (tək uyğunluq varsa)
  const base = normalize(cleanMapName(mapName));
  const loose = districts.filter((d) => normalize(d.name).replace(/ (rayonu|şəhəri)$/, '') === base);
  return loose.length === 1 ? loose[0] : undefined;
};
