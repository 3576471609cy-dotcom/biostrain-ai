import { useId } from 'react';

interface PetriArtProps {
  accent: string;
  secondary: string;
  /** 不同菌株使用不同布局，使培养皿菌落分布各不相同 */
  variant?: number;
  className?: string;
}

/**
 * 玻璃质感的培养皿插画：透明皿盖 + 琼脂底色 + 带高光的菌落。
 * 用于首页菌株卡片与档案页主视觉。
 */
export default function PetriArt({ accent, secondary, variant = 0, className }: PetriArtProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const plateId = `plate-${uid}`;
  const agarId = `agar-${uid}`;
  const shadowId = `shadow-${uid}`;

  const colonies = Array.from({ length: 12 }, (_, i) => {
    const angle = i * 2.399963 + variant * 0.9;
    const radius = 17 + ((i * 29 + variant * 13) % 50);
    const x = 120 + Math.cos(angle) * radius;
    const y = 120 + Math.sin(angle) * radius;
    const size = 4.6 + ((i * 17 + variant * 5) % 5.4);
    const useSecondary = i % 3 === 0;
    return {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      size: Number(size.toFixed(1)),
      color: useSecondary ? secondary : accent,
      opacity: i % 4 === 0 ? 0.55 : 0.9,
    };
  });

  return (
    <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={plateId} cx="34%" cy="26%" r="78%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="58%" stopColor="#FFFFFF" stopOpacity="0.94" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.16" />
        </radialGradient>
        <radialGradient id={agarId} cx="38%" cy="32%" r="76%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="62%" stopColor="#FFFFFF" stopOpacity="0.82" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.2" />
        </radialGradient>
        <filter id={shadowId} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="14" stdDeviation="13" floodColor={accent} floodOpacity="0.22" />
        </filter>
      </defs>

      <g filter={`url(#${shadowId})`}>
        {/* 皿盖外圈 */}
        <circle cx="120" cy="120" r="104" fill={`url(#${plateId})`} stroke="rgba(0,0,0,0.06)" strokeWidth="1" />
        {/* 琼脂层 */}
        <circle cx="120" cy="120" r="90" fill={`url(#${agarId})`} />
        <circle cx="120" cy="120" r="90" fill="none" stroke={accent} strokeOpacity="0.16" strokeWidth="1" />
        <circle
          cx="120"
          cy="120"
          r="74"
          fill="none"
          stroke={accent}
          strokeOpacity="0.08"
          strokeWidth="1"
          strokeDasharray="2 6"
        />

        {/* 菌落 */}
        {colonies.map((c, i) => (
          <g key={i}>
            <circle cx={c.x} cy={c.y} r={c.size * 1.65} fill={c.color} opacity="0.13" />
            <circle cx={c.x} cy={c.y} r={c.size} fill={c.color} opacity={c.opacity} />
            <circle
              cx={c.x - c.size * 0.32}
              cy={c.y - c.size * 0.34}
              r={c.size * 0.3}
              fill="#FFFFFF"
              opacity="0.55"
            />
          </g>
        ))}

        {/* 玻璃高光 */}
        <path
          d="M 48 88 A 86 86 0 0 1 98 38"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.9"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="196" cy="176" r="5" fill="#FFFFFF" opacity="0.45" />
      </g>
    </svg>
  );
}
