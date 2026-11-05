import React, { useState, useRef, useEffect, useCallback } from 'react';
import azerbaijanDistricts from '../mockData/azerbaijanMapData.json';
import {
  DistrictItem,
  cleanMapName,
  findBackendDistrict,
  fullDistrictName,
  districtDisplayName,
  regionDisplayName,
  getEconomicRegionName,
  isCityDistrict,
} from '../utils/economicRegions';
import { tr } from '../mockData/i18n';

/** Xəritədə kliklənmiş rayon / şəhər */
export interface MapDistrict {
  /** Xəritədəki id (məs. "AZ.QB") */
  id: string;
  /** Xəritədəki ad (məs. "Quba", "Lənkəran (şəhər)") */
  name: string;
  /** Göstərmək üçün ad — "(şəhər)" hissəsi olmadan */
  displayName: string;
  /** Tam ad: "Quba rayonu", "Bakı şəhəri" */
  fullName: string;
  /** Şəhərdirsə true ("şəhəri"), rayondursa false ("rayonu") */
  isCity: boolean;
  /** Aid olduğu iqtisadi region (yalnız göstərmək üçün) */
  regionName: string;
  /** Seçilmiş dildə tam ad (ekranda göstərmək üçün): "Quba rayonu" / "Guba district" / "Губа район" */
  label: string;
  /** Backend-dəki rayonun id-si (GET EconomicRegion) — məhsulların economicRegionId filtri üçün */
  backendId: number | null;
}

export interface AzerbaijanMapProps {
  /** Seçilmiş rayonun xəritədəki id-si */
  selectedDistrictId: string | null;
  /** Backend-dən gələn rayonlar (id + ad) — xəritədəki ərazini id ilə uyğunlaşdırmaq üçün */
  districts?: DistrictItem[];
  /** Rayon seçiləndə çağırılır */
  onSelectDistrict: (district: MapDistrict) => void;
  onReset?: () => void;
}

// Rənglər — hər vəziyyət bir-birindən aydın seçilsin:
// Kliklənmiş (aktiv) rayon — ən tünd
const ACTIVE_DISTRICT_FILL = '#00665f';
// Seçilmiş rayonun aid olduğu regionun digər rayonları — orta yaşıl
const SELECTED_FILL = '#5bbcb0';
const SELECTED_STROKE = '#ffffff';
// Üzərinə gəlinən rayon (heç nə seçilməyib və ya başqa regionda) — açıq yaşıl, yalnız həmin rayon
const HOVER_DISTRICT_FILL = '#a8ddd5';
// Seçilmiş regionun içində üzərinə gəlinən rayon (orta yaşılla tünd aktiv rayon arasında)
const HOVER_DISTRICT_IN_SELECTED_FILL = '#2f9488';
// Heç nə seçilməyəndə rayonlar
const DEFAULT_FILL = '#cbd5e1';
// Rayon seçiləndə başqa regionlar solğunlaşır ki, seçilmiş region aydın görünsün
const DIMMED_FILL = '#e2e8f0';

// Xəritədə zoom və sürüşdürmə (pan) söndürülüb (təkər və sürüşdürmə ilə). Zoom düymələri silinib.
const ZOOM_ENABLED = false;

export const AzerbaijanMap: React.FC<AzerbaijanMapProps> = ({
  selectedDistrictId,
  districts = [],
  onSelectDistrict,
  onReset
}) => {
  // Seçilmiş rayon (tünd rəng) və onun aid olduğu region (bütün rayonları açıq rəng)
  const activeDistrictId = selectedDistrictId;
  const activeDistrict = azerbaijanDistricts.find((d) => d.id === activeDistrictId) ?? null;
  const selectedRegionName = activeDistrict ? getEconomicRegionName(activeDistrict.region, activeDistrict.name) : null;

  // Zoom & Pan state
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Drag interaction tracking (robust threshold to never block genuine clicks)
  const isMouseDownRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const panStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragDistanceRef = useRef<number>(0);
  const [isPanning, setIsPanning] = useState<boolean>(false);

  // Hover states
  const [hoveredDistrictId, setHoveredDistrictId] = useState<string | null>(null);

  // Tooltip state
  const [tooltip, setTooltip] = useState<{
    visible: boolean;
    id: string;
    name: string;
    region: string;
    x: number;
    y: number;
  }>({
    visible: false,
    id: '',
    name: '',
    region: '',
    x: 0,
    y: 0
  });

  const containerRef = useRef<HTMLDivElement>(null);

  // Reset zoom & pan to default
  const handleResetZoomPan = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    if (onReset) {
      onReset();
    }
  }, [onReset]);

  // Mouse pan handlers with distance guard
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Ignore clicks on control buttons
    if ((e.target as HTMLElement).closest('.map-control-btn') || (e.target as HTMLElement).closest('button')) {
      return;
    }
    // Zoom/pan söndürülüb: xəritə sabit qalır, sürüşdürmə başlamır
    if (!ZOOM_ENABLED) return;
    isMouseDownRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    panStartRef.current = { ...pan };
    dragDistanceRef.current = 0;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMouseDownRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      const dist = Math.hypot(dx, dy);
      dragDistanceRef.current = dist;

      if (dist > 8) {
        setIsPanning(true);
        setPan({
          x: panStartRef.current.x + dx,
          y: panStartRef.current.y + dy
        });
      }
    }

    if (tooltip.visible) {
      setTooltip((prev) => ({
        ...prev,
        x: e.clientX + 16,
        y: e.clientY + 14
      }));
    }
  };

  const handleMouseUp = () => {
    isMouseDownRef.current = false;
    setIsPanning(false);
  };

  // Wheel zoom
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.15 : 0.15;
    setZoom((prev) => Math.min(3.2, Math.max(0.7, prev + delta)));
  };

  // Rayona klikləyəndə: həmin rayon seçilir (cədvəl rayon üzrə süzülür), xəritədə isə
  // onun aid olduğu region da vurğulanır (əvvəlki kimi)
  const handleDistrictClick = (economicRegionName: string, districtId: string) => {
    if (dragDistanceRef.current > 8) {
      return;
    }
    const district = azerbaijanDistricts.find((d) => d.id === districtId);
    if (!district) return;
    const backend = findBackendDistrict(districts, district.id, district.name);
    onSelectDistrict({
      id: district.id,
      name: district.name,
      displayName: cleanMapName(district.name),
      fullName: fullDistrictName(district.id, district.name),
      label: districtDisplayName(district.id, district.name),
      isCity: isCityDistrict(district.id, district.name),
      regionName: economicRegionName,
      backendId: backend?.id ?? null,
    });
  };

  // Prevent scroll when cursor is over the map container
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !ZOOM_ENABLED) return;

    const onWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.15 : 0.15;
      setZoom((prev) => Math.min(3.2, Math.max(0.7, prev + delta)));
    };

    el.addEventListener('wheel', onWheelNative, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheelNative);
    };
  }, []);

  return (
    <div
      id="map"
      ref={containerRef}
      className="relative select-none"
      style={{
        width: '100%',
        minHeight: '460px',
        height: '460px',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#f1f5f9',
        borderRadius: '12px',
        border: '1px solid #cbd5e1',
        boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.05)',
        cursor: isPanning ? 'grabbing' : 'default',
        userSelect: 'none'
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        handleMouseUp();
        setTooltip((prev) => ({ ...prev, visible: false }));
        setHoveredDistrictId(null);
      }}
    >
      {/* 2. Top-right selection status badge */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          left: '12px',
          zIndex: 10,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '8px',
          pointerEvents: 'none'
        }}
      >
        {activeDistrict && selectedRegionName ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 10px 6px 14px',
              background: '#ffffff',
              borderRadius: '20px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              border: '1px solid #00817d',
              fontSize: '12px',
              color: '#0f172a',
              // Hamısı bir sətirdə: yer çatmasa region adı "..." ilə qısalır, × düyməsi yanında qalır
              whiteSpace: 'nowrap',
              minWidth: 0,
              maxWidth: '100%',
              pointerEvents: 'auto'
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#00817d',
                display: 'inline-block',
                flexShrink: 0
              }}
            ></span>
            <span style={{ fontWeight: 700, color: '#00817d', flexShrink: 0 }}>
              {districtDisplayName(activeDistrict.id, activeDistrict.name)}
            </span>
            <span
              title={regionDisplayName(selectedRegionName)}
              style={{ color: '#64748b', fontWeight: 500, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}
            >
              · {regionDisplayName(selectedRegionName)}
            </span>
            <button
              type="button"
              onClick={() => {
                if (onReset) onReset();
              }}
              title={tr('Seçimi sıfırla və bütün xəritəni göstər')}
              aria-label={tr('Seçimi sıfırla')}
              style={{
                marginLeft: '2px',
                flexShrink: 0,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: 'none',
                background: 'none',
                color: '#94a3b8',
                fontWeight: 'bold',
                fontSize: '15px',
                cursor: 'pointer',
                padding: '0 2px',
                lineHeight: 1
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
            >
              ×
            </button>
          </div>
        ) : (
          <div
            style={{
              padding: '5px 12px',
              background: 'rgba(255, 255, 255, 0.9)',
              borderRadius: '20px',
              boxShadow: '0 1px 4px rgba(0, 0, 0, 0.05)',
              border: '1px solid #cbd5e1',
              fontSize: '11px',
              color: '#475569',
              fontWeight: 500
            }}
          >
            {tr('Rayon seçmək üçün xəritəyə klikləyin')}
          </div>
        )}
      </div>

      {/* 3. Floating Dynamic Tooltip following mouse */}
      {tooltip.visible && (
        <div
          className="az-map-tooltip"
          style={{
            position: 'fixed',
            left: `${tooltip.x}px`,
            top: `${tooltip.y}px`
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '13px', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>{tooltip.name}</span>
            {tooltip.id === activeDistrictId && (
              <span
                style={{
                  fontSize: '10px',
                  backgroundColor: '#00817d',
                  color: '#ffffff',
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: '4px'
                }}
              >
                {tr('Seçilmiş')}
              </span>
            )}
          </div>
          <div style={{ color: '#34d399', fontSize: '11px', fontWeight: 600, marginTop: '2px' }}>
            {regionDisplayName(tooltip.region)}
          </div>
          <div style={{ color: '#cbd5e1', fontSize: '10px', marginTop: '4px' }}>
            {tooltip.id === activeDistrictId
              ? tr('✓ Seçilmiş rayon')
              : tr('👆 Rayonun satışlarını görmək üçün klikləyin')}
          </div>
        </div>
      )}

      {/* 4. Full Interactive SVG Vector Map of Azerbaijan */}
      <svg
        viewBox="10 15 970 755"
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '50% 50%',
          transition: isPanning ? 'none' : 'transform 0.15s ease-out'
        }}
      >
        <defs>
          {/* Subtle drop-shadow for active region/district highlight */}
          <filter id="regionGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.25" />
          </filter>
        </defs>

        {/* Caspian Sea Coastline indicator curve & Water Label */}
        <path
          d="M 810 600 Q 860 620 900 680 T 960 740"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="2"
          strokeDasharray="4,4"
        />
        <text
          x="880"
          y="580"
          fill="#94a3b8"
          fontSize="12"
          fontWeight="600"
          fontStyle="italic"
          letterSpacing="2"
          textAnchor="middle"
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          {tr('XƏZƏR DƏNİZİ')}
        </text>

        {/* Render all 78 SVG Districts */}
        {/* Seçilmiş və üzərinə gəlinən rayon ən sonda çəkilir ki, konturu qonşuların altında qalmasın */}
        {[...azerbaijanDistricts]
          .sort((a, b) => {
            const rank = (id: string) => (id === hoveredDistrictId ? 2 : id === activeDistrictId ? 1 : 0);
            return rank(a.id) - rank(b.id);
          })
          .map((item) => {
          const economicRegionName = getEconomicRegionName(item.region, item.name);
          const isRegionSelected = selectedRegionName === economicRegionName;
          const isActiveDistrict = activeDistrictId === item.id;
          const isHoveredDistrict = hoveredDistrictId === item.id;

          // Üzərinə gələndə yalnız rayonun özü rənglənir (region yox).
          // Rayon seçildikdən sonra onun regionu göstərilir, qalan regionlar solğunlaşır.
          let fill = activeDistrictId ? DIMMED_FILL : DEFAULT_FILL;
          let stroke = '#ffffff';
          let strokeWidth = '1.2';
          const opacity = 1;
          let filter: string | undefined = undefined;

          if (isActiveDistrict) {
            fill = ACTIVE_DISTRICT_FILL;
            stroke = '#ffffff';
            strokeWidth = isHoveredDistrict ? '2.6' : '2';
            filter = 'url(#regionGlow)';
          } else if (isHoveredDistrict) {
            // Kursorun altındakı rayon — regionun qalanından aydın fərqlənir
            fill = isRegionSelected ? HOVER_DISTRICT_IN_SELECTED_FILL : HOVER_DISTRICT_FILL;
            stroke = '#ffffff';
            strokeWidth = '2.2';
            filter = 'url(#regionGlow)';
          } else if (isRegionSelected) {
            fill = SELECTED_FILL;
            stroke = SELECTED_STROKE;
            strokeWidth = '1.5';
            filter = 'url(#regionGlow)';
          }

          return (
            <path
              key={item.id}
              d={item.d}
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={opacity}
              filter={filter}
              className="az-map-district"
              data-district={item.id}
              aria-label={districtDisplayName(item.id, item.name)}
              style={{ cursor: 'pointer' }}
              onMouseEnter={(e) => {
                setHoveredDistrictId(item.id);
                setTooltip({
                  visible: true,
                  id: item.id,
                  name: districtDisplayName(item.id, item.name),
                  region: economicRegionName,
                  x: e.clientX + 16,
                  y: e.clientY + 14
                });
              }}
              onMouseLeave={() => {
                setHoveredDistrictId(null);
                setTooltip((prev) => ({ ...prev, visible: false }));
              }}
              onClick={() => handleDistrictClick(economicRegionName, item.id)}
            />
          );
        })}

        {/* Major Cities Markers & Labels placed with exact geographic coordinates */}
        <g style={{ pointerEvents: 'none', userSelect: 'none' }}>
          {/* Bakı */}
          <circle cx="842" cy="347" r="4.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
          <text x="842" y="365" fontSize="13" fontWeight="700" fill="#0f172a" textAnchor="middle">
            {tr('Bakı')}
          </text>

          {/* Gəncə */}
          <circle cx="235" cy="275" r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
          <text x="235" y="293" fontSize="12" fontWeight="700" fill="#0f172a" textAnchor="middle">
            {tr('Gəncə')}
          </text>

          {/* Quba */}
          <circle cx="650" cy="145" r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
          <text x="650" y="163" fontSize="12" fontWeight="700" fill="#0f172a" textAnchor="middle">
            {tr('Quba')}
          </text>

          {/* Şəki */}
          <circle cx="410" cy="170" r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
          <text x="410" y="188" fontSize="12" fontWeight="700" fill="#0f172a" textAnchor="middle">
            {tr('Şəki')}
          </text>

          {/* Lənkəran */}
          <circle cx="695" cy="675" r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
          <text x="695" y="693" fontSize="12" fontWeight="700" fill="#0f172a" textAnchor="middle">
            {tr('Lənkəran')}
          </text>

          {/* Naxçıvan */}
          <circle cx="120" cy="565" r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
          <text x="120" y="583" fontSize="12" fontWeight="700" fill="#0f172a" textAnchor="middle">
            {tr('Naxçıvan')}
          </text>

          {/* Yevlax */}
          <circle cx="470" cy="340" r="3.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
          <text x="470" y="356" fontSize="11" fontWeight="700" fill="#0f172a" textAnchor="middle">
            {tr('Yevlax')}
          </text>

          {/* Kəlbəcər */}
          <circle cx="250" cy="410" r="3.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
          <text x="250" y="426" fontSize="11" fontWeight="700" fill="#0f172a" textAnchor="middle">
            {tr('Kəlbəcər')}
          </text>

          {/* Laçın */}
          <circle cx="280" cy="495" r="3.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
          <text x="280" y="511" fontSize="11" fontWeight="700" fill="#0f172a" textAnchor="middle">
            {tr('Laçın')}
          </text>

          {/* Şuşa */}
          <circle cx="345" cy="465" r="3.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
          <text x="345" y="481" fontSize="11" fontWeight="700" fill="#0f172a" textAnchor="middle">
            {tr('Şuşa')}
          </text>
        </g>
      </svg>
    </div>
  );
};
