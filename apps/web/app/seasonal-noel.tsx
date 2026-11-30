'use client';

import React from 'react';
import type { CategoryKind } from './api';

export type SeasonalThemeState = {
 mode: 'auto' | 'noel' | 'off';
 activeTheme: 'noel' | 'standard';
};

export function isClientDateInNoelWindow(date = new Date()): boolean {
 try {
  const vn = new Intl.DateTimeFormat('en-CA', {
   timeZone: 'Asia/Ho_Chi_Minh',
   month: '2-digit',
   day: '2-digit',
  }).format(date);
  const [mmStr, ddStr] = vn.split('-');
  const mm = Number(mmStr);
  const dd = Number(ddStr);
  return (mm === 11 && dd >= 25) || mm === 12 || (mm === 1 && dd <= 3);
 } catch {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return (m === 11 && d >= 25) || m === 12 || (m === 1 && d <= 3);
 }
}

export function getNoelMealGreeting(
 hour: number,
 kind: CategoryKind,
 occasion?: 'date' | 'solo' | null,
): { heading: string; accent: string } {
 if (occasion === 'date') {
  if (kind === 'drink') {
   return { heading: 'Noel lãng mạn bên nhau,', accent: 'hẹn người thương quán nào đây?' };
  }
  return { heading: 'Mùa Giáng Sinh ấm áp,', accent: 'dẫn người thương ăn gì đây?' };
 }
 if (occasion === 'solo') {
  if (kind === 'drink') {
   return { heading: 'Góc nhỏ mùa Giáng Sinh,', accent: 'ngồi một mình chill quán nào?' };
  }
  return { heading: 'Noel thảnh thơi một mình,', accent: 'tự thưởng bữa ngon nào đây?' };
 }
 if (kind === 'drink') {
  if (hour >= 5 && hour < 11) return { heading: 'Sáng Giáng Sinh se lạnh,', accent: 'nhâm nhi ly gì ấm tay?' };
  if (hour >= 11 && hour < 17) return { heading: 'Chiều mùa lễ hội,', accent: 'uống gì tươi tỉnh ngay?' };
  return { heading: 'Đêm Noel lung linh,', accent: 'ngồi đâu trò chuyện ấm cúng?' };
 }
 if (hour >= 5 && hour < 10) return { heading: 'Sáng mùa Noel lành lạnh,', accent: 'ăn gì ấm bụng đây?' };
 if (hour >= 10 && hour < 14) return { heading: 'Trưa mùa lễ hội,', accent: 'đổi vị món ngon nào?' };
 if (hour >= 14 && hour < 17) return { heading: 'Chiều đông gió lạnh,', accent: 'ăn nhẹ món gì nóng hổi?' };
 if (hour >= 17 && hour < 22) return { heading: 'Đêm Giáng Sinh rộn ràng,', accent: 'hẹn nhau quán nào đây?' };
 return { heading: 'Đêm đông khuya rồi,', accent: 'xì xụp món gì nóng ấm?' };
}

/**
 * Vector SVG Santa Hat perched cleanly on the top-left corner of the 36x36 brand mark
 */
export function SantaHatBadge() {
 return (
  <svg
   className="brand-santa-hat"
   viewBox="0 0 46 36"
   xmlns="http://www.w3.org/2000/svg"
   aria-hidden="true"
  >
   <defs>
    <linearGradient id="tqnHatRed" x1="0%" y1="0%" x2="100%" y2="100%">
     <stop offset="0%" stopColor="#fb7185" />
     <stop offset="45%" stopColor="#e11d48" />
     <stop offset="100%" stopColor="#9f1239" />
    </linearGradient>
   </defs>
   {/* Velvet crimson cap draping toward upper-left */}
   <path
    d="M 12 24 C 13 11, 23 4, 34 11 C 38 14, 40 18, 41 22 C 31 19, 21 20, 12 24 Z"
    fill="url(#tqnHatRed)"
   />
   {/* Drooping tip toward left pom-pom */}
   <path
    d="M 24 8 C 16 6, 9 10, 6 18 C 10 16, 15 15, 20 16 Z"
    fill="#be123c"
   />
   {/* Plush white fur brim */}
   <path
    d="M 10 23.5 C 18 19.2, 31 18.6, 42 22.2 C 43.8 22.8, 43.6 26.8, 41.2 26.5 C 31 23.5, 19 24, 11.2 27.6 C 8.8 28.4, 8 24.5, 10 23.5 Z"
    fill="#ffffff"
    stroke="#cbd5e1"
    strokeWidth="0.9"
   />
   {/* Fluffy snow-white pom-pom */}
   <circle cx="5.8" cy="18.8" r="4.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.9" />
  </svg>
 );
}

/**
 * Delicate pine wire & glowing fairy bulbs hanging under .discovery-topbar
 */
const BULB_COLORS = ['#ef4444', '#fbbf24', '#10b981', '#38bdf8', '#f43f5e', '#f59e0b', '#22c55e'];

export function FestiveLightsGarland() {
 const bulbs = Array.from({ length: 14 }, (_, i) => {
  const x = 34 + i * 72;
  const sag = i % 2 === 0 ? 11 : 15;
  const color = BULB_COLORS[i % BULB_COLORS.length];
  return { x, y: sag, color, delay: `${(i % 4) * 0.65}s` };
 });

 return (
  <div className="noel-lights-garland" aria-hidden="true">
   <svg viewBox="0 0 1040 24" preserveAspectRatio="none" className="noel-lights-svg">
    <path
     d="M 0 3 Q 36 14 72 4 T 144 4 T 216 4 T 288 4 T 360 4 T 432 4 T 504 4 T 576 4 T 648 4 T 720 4 T 792 4 T 864 4 T 936 4 T 1040 3"
     fill="none"
     stroke="#15803d"
     strokeWidth="1.5"
     strokeOpacity="0.55"
    />
    {bulbs.map((b, idx) => (
     <g key={idx} className="noel-bulb-group" style={{ animationDelay: b.delay }}>
      <rect x={b.x - 1.6} y={b.y - 5.5} width="3.2" height="3.2" rx="0.8" fill="#166534" />
      <circle cx={b.x} cy={b.y} r="5.5" fill={b.color} fillOpacity="0.24" />
      <ellipse cx={b.x} cy={b.y} rx="3.1" ry="4.2" fill={b.color} />
      <circle cx={b.x - 0.9} cy={b.y - 1.2} r="0.9" fill="#ffffff" fillOpacity="0.8" />
     </g>
    ))}
   </svg>
  </div>
 );
}

/**
 * Dense, multi-layered 80-flake GPU snowfall backdrop (deterministic, zero hydration mismatch)
 */
const SNOWFLAKES = Array.from({ length: 80 }, (_, i) => {
 const left = ((i * 19 + (i % 7) * 13 + 3) % 99) + 0.5;
 const duration = 6.8 + (i % 9) * 1.05;
 const delay = -((i * 0.83) % 15);
 const crystal = i % 4 === 0;
 const size = crystal ? 12 + (i % 3) * 2.5 : i % 3 === 0 ? 8.5 : i % 2 === 0 ? 6.5 : 4.8;
 const swayMag = 16 + (i % 5) * 5;
 const drift = i % 2 === 0 ? `${swayMag}px` : `-${swayMag}px`;
 const opacity = crystal ? 0.88 : i % 3 === 0 ? 0.85 : 0.7;
 return { id: i, left, duration, delay, size, drift, opacity, crystal };
});

export function SnowfallBackdrop({ enabled }: { enabled: boolean }) {
 if (!enabled) return null;
 return (
  <div className="noel-snow-layer" aria-hidden="true">
   {SNOWFLAKES.map((f) => (
    <span
     key={f.id}
     className={`noel-flake${f.crystal ? ' is-crystal' : ''}`}
     style={
      {
       left: `${f.left}%`,
       width: `${f.size}px`,
       height: `${f.size}px`,
       opacity: f.opacity,
       animationDuration: `${f.duration}s`,
       animationDelay: `${f.delay}s`,
       '--snow-drift': f.drift,
      } as React.CSSProperties
     }
    >
     {f.crystal && (
      <svg viewBox="0 0 24 24" width={f.size} height={f.size}>
       <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none">
        <line x1="12" y1="2" x2="12" y2="22" />
        <line x1="3.3" y1="7" x2="20.7" y2="17" />
        <line x1="20.7" y1="7" x2="3.3" y2="17" />
       </g>
      </svg>
     )}
    </span>
   ))}
  </div>
 );
}

/**
 * Universal vector icons (100% immune to Windows 10 missing emoji glyphs)
 */
export function FoodBowlIcon() {
 return (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
   <path
    d="M4 11h16a1 1 0 0 1 1 1.1C20.4 16.6 16.8 20 12 20s-8.4-3.4-9-7.9A1 1 0 0 1 4 11Z"
    fill="currentColor"
    fillOpacity="0.18"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinejoin="round"
   />
   <path d="M9 20h6M7 7l12-3M8 9.5l11-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
 );
}

export function DrinkCupIcon() {
 return (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
   <path
    d="M7 9h10l-1.2 10.2a2 2 0 0 1-2 1.8h-3.6a2 2 0 0 1-2-1.8L7 9Z"
    fill="currentColor"
    fillOpacity="0.18"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinejoin="round"
   />
   <path d="M5.5 9h13M13 9l2-6h2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
   <circle cx="10.2" cy="16.5" r="1" fill="currentColor" />
   <circle cx="13.5" cy="17" r="1" fill="currentColor" />
  </svg>
 );
}

export function SnowflakeIcon({ size = 14 }: { size?: number }) {
 return (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
   <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="12" y1="2" x2="12" y2="22" />
    <line x1="3.4" y1="7" x2="20.6" y2="17" />
    <line x1="20.6" y1="7" x2="3.4" y2="17" />
    <path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5" />
   </g>
  </svg>
 );
}

export function SantaHatButtonIcon({ size = 20 }: { size?: number }) {
 return (
  <svg
   width={size}
   height={size}
   viewBox="0 0 28 24"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
   aria-hidden="true"
   style={{ flexShrink: 0, filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.28))' }}
  >
   {/* Crimson cap outlined in crisp white so it pops vividly on a red button */}
   <path
    d="M5.5 17C7 8.2 14.2 3.2 21.2 8.4C23.2 10 24.4 12.8 24.8 15.8C18.5 14 11.6 14.4 5.5 17Z"
    fill="#b91c1c"
    stroke="#ffffff"
    strokeWidth="1.6"
    strokeLinejoin="round"
   />
   {/* Drooping tip toward left pom-pom */}
   <path
    d="M15.5 6C10.5 4.8 6 7.4 3.8 12.6C6.8 11.2 10.2 10.8 13.2 11.4"
    fill="#ef4444"
    stroke="#ffffff"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   {/* Plush snow-white fur brim */}
   <rect x="4.5" y="15.2" width="21.5" height="4.8" rx="2.4" fill="#ffffff" />
   {/* Fluffy snow-white pom-pom */}
   <circle cx="3.6" cy="13" r="2.9" fill="#ffffff" />
  </svg>
 );
}

export function ChristmasTreeIcon({ size = 15 }: { size?: number }) {
 return (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
   <path
    d="M12 3 6.5 10h3.3L5 16.5h4.2L4.5 21h15l-4.7-4.5H19L14.2 10h3.3L12 3Z"
    fill="#16a34a"
    stroke="#ffffff"
    strokeWidth="1.4"
    strokeLinejoin="round"
   />
   <circle cx="12" cy="3" r="1.7" fill="#fde047" />
   <circle cx="10" cy="13.5" r="1.1" fill="#f43f5e" />
   <circle cx="13.8" cy="16.5" r="1.1" fill="#fde047" />
  </svg>
 );
}

export function HollyCornerSprig() {
 return (
  <svg className="noel-card-holly" width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
   <path
    d="M14 14C9 9 3 10 3 15c5 1 8 0 11-1Zm0 0c5-5 11-4 11 1-5 1-8 0-11-1Z"
    fill="#15803d"
    stroke="#dcfce7"
    strokeWidth="1"
   />
   <circle cx="14" cy="14" r="3" fill="#e11d48" stroke="#fff" strokeWidth="0.9" />
   <circle cx="11.4" cy="16.8" r="2.4" fill="#dc2626" stroke="#fff" strokeWidth="0.8" />
   <circle cx="16.6" cy="16.8" r="2.4" fill="#dc2626" stroke="#fff" strokeWidth="0.8" />
  </svg>
 );
}

/**
 * Crisp vector icons for Couple Date (intertwined twin hearts) & Solo Friendly (sleek headphones)
 * — zero emoji font discrepancy across Windows 10, macOS, iOS, and Android.
 */
export function CoupleHeartIcon({ size = 14 }: { size?: number }) {
 return (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
   <path
    d="M16.6 5.2c1.9 0 3.4 1.6 3.4 3.6 0 2.7-2.6 4.9-5.8 7.5L13.5 17l-.7-.6C9.6 13.7 7 11.5 7 8.8c0-2 1.5-3.6 3.4-3.6 1.2 0 2.3.6 3.1 1.6.8-1 1.9-1.6 3.1-1.6Z"
    fill="currentColor"
    fillOpacity="0.26"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinejoin="round"
   />
   <path
    d="M8.8 8.8c-1.1-.7-2.5-.5-3.4.5-1.1 1.3-.9 3.4.6 4.9L9.8 18l2.2-1.8"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
   />
  </svg>
 );
}

export function SoloHeadphoneIcon({ size = 14 }: { size?: number }) {
 return (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
   <path
    d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
   />
   <rect x="3.5" y="13" width="3.8" height="6.2" rx="1.8" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
   <rect x="16.7" y="13" width="3.8" height="6.2" rx="1.8" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
  </svg>
 );
}
