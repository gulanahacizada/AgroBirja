import React, { useState } from 'react';

// Data for "MƏHSULDARLIQ STATİSTİKASI" (Area Productivity Statistics)
export interface RegionCropStat {
  label: string;
  value: number;
  color: string;
}

export interface CropConfig {
  name: string;
  unitLabel: string;
  maxY: number;
  stepY: number;
  items: RegionCropStat[];
}

export const CROP_DATA: Record<string, CropConfig> = {
  apple: {
    name: 'Alma',
    unitLabel: 'Alma (Ton)',
    maxY: 200000,
    stepY: 20000,
    items: [
      { label: 'Bakı şəhəri', value: 358, color: '#f48fb1' },
      { label: 'Gəncə-Qazax', value: 23966, color: '#90bbf8' },
      { label: 'Şəki-Zaqatala', value: 26057, color: '#f7db7d' },
      { label: 'Lənkəran', value: 1323, color: '#e5e7eb' },
      { label: 'Guba-Xaçmaz', value: 196623, color: '#9fcbc7' },
      { label: 'Aran rayonu', value: 5795, color: '#b9c9dc' },
      { label: 'Daglıg Şırvan rayonu', value: 6695, color: '#d6d3d1' },
      { label: 'Naxçıvan MR', value: 14915, color: '#e57373' }
    ]
  },
  peach: {
    name: 'Şaftalı',
    unitLabel: 'Şaftalı (Ton)',
    maxY: 8000,
    stepY: 1000,
    items: [
      { label: 'Bakı şəhəri', value: 142, color: '#f48fb1' },
      { label: 'Gəncə-Qazax', value: 5495, color: '#90bbf8' },
      { label: 'Şəki-Zaqatala', value: 1902, color: '#f7db7d' },
      { label: 'Lənkəran', value: 424, color: '#e5e7eb' },
      { label: 'Guba-Xaçmaz', value: 7737, color: '#9fcbc7' },
      { label: 'Aran rayonu', value: 3873, color: '#b9c9dc' },
      { label: 'Naxçıvan MR', value: 5802, color: '#e57373' }
    ]
  },
  corn: {
    name: 'Buğda',
    unitLabel: 'Buğda (Ton)',
    maxY: 700000,
    stepY: 100000,
    items: [
      { label: 'Gəncə-Qazax', value: 229908, color: '#90bbf8' },
      { label: 'Şəki-Zaqatala', value: 292466, color: '#f7db7d' },
      { label: 'Guba-Xaçmaz', value: 153018, color: '#9fcbc7' },
      { label: 'Aran rayonu', value: 685930, color: '#b9c9dc' }
    ]
  },
  palm: {
    name: 'Xurma',
    unitLabel: 'Xurma (Ton)',
    maxY: 70000,
    stepY: 10000,
    items: [
      { label: 'Gəncə-Qazax', value: 66828, color: '#90bbf8' },
      { label: 'Şəki-Zaqatala', value: 22158, color: '#f7db7d' },
      { label: 'Guba-Xaçmaz', value: 8591, color: '#9fcbc7' },
      { label: 'Aran rayonu', value: 54930, color: '#b9c9dc' }
    ]
  },
  apricot: {
    name: 'Ərik',
    unitLabel: 'Ərik (Ton)',
    maxY: 10000,
    stepY: 1000,
    items: [
      { label: 'Bakı şəhəri', value: 170, color: '#f48fb1' },
      { label: 'Gəncə-Qazax', value: 7108, color: '#90bbf8' },
      { label: 'Şəki-Zaqatala', value: 1882, color: '#f7db7d' },
      { label: 'Lənkəran', value: 271, color: '#e5e7eb' },
      { label: 'Guba-Xaçmaz', value: 1354, color: '#9fcbc7' },
      { label: 'Aran rayonu', value: 7160, color: '#b9c9dc' },
      { label: 'Daglıg Şırvan rayonu', value: 1342, color: '#d6d3d1' },
      { label: 'Naxçıvan MR', value: 9106, color: '#e57373' }
    ]
  },
  nut: {
    name: 'Fındıq',
    unitLabel: 'Fındıq (Ton)',
    maxY: 160000,
    stepY: 20000,
    items: [
      { label: 'Gəncə-Qazax', value: 1141, color: '#90bbf8' },
      { label: 'Şəki-Zaqatala', value: 39543, color: '#f7db7d' },
      { label: 'Guba-Xaçmaz', value: 10071, color: '#9fcbc7' },
      { label: 'Aran rayonu', value: 160001, color: '#b9c9dc' }
    ]
  }
};

// Data for "1000 AZN NƏ OLDU?"
export interface Currency1000Stat {
  label: string;
  value: number; // 0 for initial empty state like in screenshot, or actual rate/purchasing power
  displayVal?: string;
  color: string;
}

export interface CurrencyConfig {
  unitLabel: string;
  maxY: number;
  stepY: number;
  items: Currency1000Stat[];
}

export const STAT_1000_DATA: Record<string, CurrencyConfig> = {
  currency: {
    unitLabel: '1000 AZN',
    maxY: 1.0,
    stepY: 0.1,
    items: [
      { label: 'USD ($)', value: 0, displayVal: '1.70', color: '#f48fb1' },
      { label: 'RUB (₽)', value: 0, displayVal: '0.02', color: '#90bbf8' },
      { label: 'EUR (€)', value: 0, displayVal: '1.85', color: '#f7db7d' },
      { label: 'TRY (₺)', value: 0, displayVal: '0.05', color: '#e5e7eb' }
    ]
  },
  metals: {
    unitLabel: '1000 AZN',
    maxY: 120,
    stepY: 20,
    items: [
      { label: 'Gümüş (qr)', value: 1.45, displayVal: '1.45', color: '#f48fb1' },
      { label: 'Qızıl (qr)', value: 108.5, displayVal: '108.50', color: '#90bbf8' },
      { label: 'Platin (qr)', value: 52.3, displayVal: '52.30', color: '#f7db7d' },
      { label: 'Palladium (qr)', value: 65.2, displayVal: '65.20', color: '#e5e7eb' }
    ]
  },
  products: {
    unitLabel: '1000 AZN',
    maxY: 3.0,
    stepY: 0.5,
    items: [
      { label: 'Alma (1 kq)', value: 1.2, displayVal: '1.20', color: '#f48fb1' },
      { label: 'Pomidor (1 kq)', value: 2.1, displayVal: '2.10', color: '#90bbf8' },
      { label: 'Kartof (1 kq)', value: 0.9, displayVal: '0.90', color: '#f7db7d' },
      { label: 'Xiyar (1 kq)', value: 1.4, displayVal: '1.40', color: '#e5e7eb' }
    ]
  }
};

export const HomeCharts: React.FC = () => {
  const [activeChartTab, setActiveChartTab] = useState<'currency' | 'metals' | 'products'>('currency');
  const [activeCropTab, setActiveCropTab] = useState<string>('apple');

  const currentCrop = CROP_DATA[activeCropTab] || CROP_DATA.apple;
  const current1000 = STAT_1000_DATA[activeChartTab] || STAT_1000_DATA.currency;

  // Chart plotting constants matching image.png
  const plotWidth = 460;
  const plotHeight = 195;
  const originX = 60;
  const originY = 220; // baseline y

  // Generate Y-axis ticks for current crop
  const cropTicks: number[] = [];
  for (let val = 0; val <= currentCrop.maxY + currentCrop.stepY / 2; val += currentCrop.stepY) {
    cropTicks.push(Math.round(val));
  }

  // Generate Y-axis ticks for 1000 AZN chart
  const currencyTicks: number[] = [];
  for (let val = 0; val <= current1000.maxY + 0.0001; val += current1000.stepY) {
    currencyTicks.push(Number(val.toFixed(1)));
  }

  return (
    <div className="row as-10 xl-15">
      {/* 1. Left Chart: 1000 AZN NƏ OLDU? */}
      <div className="col as-12 lg-6 mb-40">
        {/* Title */}
        <div className="mb-15">
          <h2
            style={{
              color: '#2e7b78',
              fontWeight: 700,
              fontSize: '18px',
              textTransform: 'uppercase',
              margin: 0,
              letterSpacing: '0.5px'
            }}
          >
            1000 AZN NƏ OLDU?
          </h2>
        </div>

        {/* Tab Pills */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setActiveChartTab('currency')}
            style={{
              padding: '7px 24px',
              borderRadius: '25px',
              border: activeChartTab === 'currency' ? 'none' : '1px solid #e2e8f0',
              backgroundColor: activeChartTab === 'currency' ? '#417d78' : '#ffffff',
              color: activeChartTab === 'currency' ? '#ffffff' : '#475569',
              fontWeight: activeChartTab === 'currency' ? 600 : 500,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: activeChartTab === 'currency' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            Valyuta
          </button>
          <button
            type="button"
            onClick={() => setActiveChartTab('metals')}
            style={{
              padding: '7px 24px',
              borderRadius: '25px',
              border: activeChartTab === 'metals' ? 'none' : '1px solid #e2e8f0',
              backgroundColor: activeChartTab === 'metals' ? '#417d78' : '#ffffff',
              color: activeChartTab === 'metals' ? '#ffffff' : '#475569',
              fontWeight: activeChartTab === 'metals' ? 600 : 500,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: activeChartTab === 'metals' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            Metallar
          </button>
          <button
            type="button"
            onClick={() => setActiveChartTab('products')}
            style={{
              padding: '7px 24px',
              borderRadius: '25px',
              border: activeChartTab === 'products' ? 'none' : '1px solid #e2e8f0',
              backgroundColor: activeChartTab === 'products' ? '#417d78' : '#ffffff',
              color: activeChartTab === 'products' ? '#ffffff' : '#475569',
              fontWeight: activeChartTab === 'products' ? 600 : 500,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: activeChartTab === 'products' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            Məhsullar
          </button>
        </div>

        {/* Chart Canvas Card */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            padding: '14px 10px 18px 10px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
          }}
        >
          <svg viewBox="0 0 540 265" style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Horizontal Grid lines and Y-axis tick values */}
            {currencyTicks.map((val) => {
              const y = originY - (val / current1000.maxY) * plotHeight;
              return (
                <g key={val}>
                  <line
                    x1={originX}
                    y1={y}
                    x2={originX + plotWidth}
                    y2={y}
                    stroke="#eaeaea"
                    strokeWidth="1"
                  />
                  <text
                    x={originX - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#64748b"
                    fontFamily="sans-serif"
                  >
                    {val.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Baseline */}
            <line
              x1={originX}
              y1={originY}
              x2={originX + plotWidth}
              y2={originY}
              stroke="#94a3b8"
              strokeWidth="1.2"
            />

            {/* Vertical Bars for 1000 AZN (if values present) */}
            {current1000.items.map((item, idx) => {
              const barCount = current1000.items.length;
              const barWidth = 32;
              const barSpacing = 36;
              const totalClusterW = barCount * barSpacing;
              const startX = originX + (plotWidth - totalClusterW) / 2;
              const barX = startX + idx * barSpacing + (barSpacing - barWidth) / 2;
              const barH = item.value > 0 ? Math.max(3, (item.value / current1000.maxY) * plotHeight) : 0;
              const barY = originY - barH;

              return (
                <g key={idx}>
                  {barH > 0 && (
                    <>
                      <rect
                        x={barX}
                        y={barY}
                        width={barWidth}
                        height={barH}
                        fill={item.color}
                        rx="1"
                      />
                      <text
                        x={barX + barWidth / 2}
                        y={barY - 5}
                        textAnchor="middle"
                        fontSize="11"
                        fill="#334155"
                        fontWeight="600"
                      >
                        {item.displayVal || item.value}
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            {/* X-axis Label */}
            <text
              x={originX + plotWidth / 2}
              y={originY + 24}
              textAnchor="middle"
              fontSize="12"
              fill="#475569"
              fontWeight="600"
            >
              {current1000.unitLabel}
            </text>
          </svg>

          {/* Legend matching image.png (centered row of swatches) */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '16px',
              marginTop: '10px',
              flexWrap: 'wrap'
            }}
          >
            {current1000.items.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    width: '26px',
                    height: '11px',
                    backgroundColor: item.color,
                    borderRadius: '2px',
                    display: 'inline-block'
                  }}
                />
                {item.label && (
                  <span style={{ fontSize: '11px', color: '#475569', fontWeight: 500 }}>
                    {item.label}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Right Chart: MƏHSULDARLIQ STATİSTİKASI */}
      <div className="col as-12 lg-6 mb-40">
        {/* Title */}
        <div className="mb-15">
          <h2
            style={{
              color: '#2e7b78',
              fontWeight: 700,
              fontSize: '18px',
              textTransform: 'uppercase',
              margin: 0,
              letterSpacing: '0.5px'
            }}
          >
            MƏHSULDARLIQ STATİSTİKASI
          </h2>
        </div>

        {/* Tab Pills */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '15px', flexWrap: 'wrap' }}>
          {Object.keys(CROP_DATA).map((cropKey) => {
            const crop = CROP_DATA[cropKey];
            const isActive = activeCropTab === cropKey;
            return (
              <button
                key={cropKey}
                type="button"
                onClick={() => setActiveCropTab(cropKey)}
                style={{
                  padding: '6px 18px',
                  borderRadius: '25px',
                  border: isActive ? 'none' : '1px solid #e2e8f0',
                  backgroundColor: isActive ? '#417d78' : '#ffffff',
                  color: isActive ? '#ffffff' : '#475569',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                {crop.name}
              </button>
            );
          })}
        </div>

        {/* Chart Canvas Card */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            padding: '14px 10px 18px 10px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
          }}
        >
          <svg viewBox="0 0 540 265" style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Horizontal Grid lines and Y-axis tick values */}
            {cropTicks.map((val) => {
              const y = originY - (val / currentCrop.maxY) * plotHeight;
              return (
                <g key={val}>
                  <line
                    x1={originX}
                    y1={y}
                    x2={originX + plotWidth}
                    y2={y}
                    stroke="#eaeaea"
                    strokeWidth="1"
                  />
                  <text
                    x={originX - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#64748b"
                    fontFamily="sans-serif"
                  >
                    {val.toLocaleString()}
                  </text>
                </g>
              );
            })}

            {/* Baseline */}
            <line
              x1={originX}
              y1={originY}
              x2={originX + plotWidth}
              y2={originY}
              stroke="#94a3b8"
              strokeWidth="1.2"
            />

            {/* Vertical Bars grouped together in the center with values on top */}
            {currentCrop.items.map((item, idx) => {
              const barCount = currentCrop.items.length;
              // Bar width and spacing
              const barWidth = 32;
              const barSpacing = 36;
              const totalClusterW = barCount * barSpacing;
              const startX = originX + (plotWidth - totalClusterW) / 2;
              const barX = startX + idx * barSpacing + (barSpacing - barWidth) / 2;
              const barH = item.value > 0 ? Math.max(3, (item.value / currentCrop.maxY) * plotHeight) : 0;
              const barY = originY - barH;

              return (
                <g key={idx}>
                  {barH > 0 && (
                    <rect
                      x={barX}
                      y={barY}
                      width={barWidth}
                      height={barH}
                      fill={item.color}
                      rx="1"
                    />
                  )}
                  {/* Number displayed right above each bar */}
                  <text
                    x={barX + barWidth / 2}
                    y={Math.max(16, barY - 5)}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#334155"
                    fontWeight="600"
                    fontFamily="sans-serif"
                  >
                    {item.value.toLocaleString()}
                  </text>
                </g>
              );
            })}

            {/* Bottom X-axis label */}
            <text
              x={originX + plotWidth / 2}
              y={originY + 24}
              textAnchor="middle"
              fontSize="12"
              fill="#475569"
              fontWeight="600"
            >
              {currentCrop.unitLabel}
            </text>
          </svg>

          {/* 2-Row Legend matching image.png */}
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* Row 1 (first 4 regions) */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '14px',
                flexWrap: 'wrap'
              }}
            >
              {currentCrop.items.slice(0, 4).map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span
                    style={{
                      width: '26px',
                      height: '11px',
                      backgroundColor: item.color,
                      borderRadius: '2px',
                      display: 'inline-block'
                    }}
                  />
                  <span style={{ fontSize: '11px', color: '#475569', fontWeight: 500 }}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Row 2 (next 4 regions if available) */}
            {currentCrop.items.length > 4 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '14px',
                  flexWrap: 'wrap'
                }}
              >
                {currentCrop.items.slice(4).map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        width: '26px',
                        height: '11px',
                        backgroundColor: item.color,
                        borderRadius: '2px',
                        display: 'inline-block'
                      }}
                    />
                    <span style={{ fontSize: '11px', color: '#475569', fontWeight: 500 }}>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
