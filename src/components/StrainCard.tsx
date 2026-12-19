import { motion, useMotionValue, useSpring } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Droplets,
  FlaskConical,
  GitCompare,
  Plus,
  Sparkles,
  Thermometer,
} from 'lucide-react';
import { forwardRef, useCallback, useRef } from 'react';
import { useAppStore, MAX_COMPARE } from '../store/useAppStore';
import type { RankedStrain } from '../types/strain';
import { CATEGORY_STYLE, DIFFICULTY_STYLE, GRAM_STYLE, OXYGEN_STYLE, scoreTone } from '../utils/ui';
import CountUp from './CountUp';

interface StrainCardProps {
  item: RankedStrain;
  index: number;
  isSearching: boolean;
  isTop?: boolean;
}

const StrainCard = forwardRef<HTMLElement, StrainCardProps>(function StrainCard(
  { item, index, isSearching, isTop = false },
  forwardedRef,
) {
  const { strain, matchScore, matchedReasons } = item;
  const compareIds = useAppStore((s) => s.compareIds);
  const toggleCompare = useAppStore((s) => s.toggleCompare);
  const openStrain = useAppStore((s) => s.openStrain);
  const openEvidence = useAppStore((s) => s.openEvidence);

  const inCompare = compareIds.includes(strain.id);
  const compareFull = compareIds.length >= MAX_COMPARE && !inCompare;

  const cardRef = useRef<HTMLElement | null>(null);
  const setCardRef = useCallback(
    (node: HTMLElement | null) => {
      cardRef.current = node;
      if (typeof forwardedRef === 'function') forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 220, damping: 22, mass: 0.4 });
  const springY = useSpring(rotateY, { stiffness: 220, damping: 22, mass: 0.4 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    rotateY.set(px * 7);
    rotateX.set(-py * 7);
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const tone = scoreTone(matchScore);
  const firstEvidence = strain.evidence[0];
  const topScore = isSearching && matchScore >= 80;

  return (
    <motion.article
      layout
      ref={setCardRef}
      initial={{ opacity: 0, y: 26, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.97 }}
      transition={{ duration: 0.42, delay: Math.min(index * 0.055, 0.5), ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX: springX, rotateY: springY, transformPerspective: 1100 }}
      className={`tilt-card group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-gradient-to-b from-white/[0.055] via-white/[0.028] to-white/[0.015] p-5 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 ${
        inCompare
          ? 'border-bio-400/45 shadow-[0_0_0_1px_rgba(34,211,238,0.18),0_18px_50px_-24px_rgba(34,211,238,0.55)]'
          : 'border-white/10 hover:border-white/20'
      } ${topScore ? 'shadow-[0_18px_50px_-30px_rgba(34,211,238,0.65)]' : ''}`}
    >
      {/* 鼠标跟随光斑 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(34,211,238,0.13), rgba(129,140,248,0.06) 35%, transparent 60%)',
        }}
      />
      {/* 顶部高光描边 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-bio-300/50 to-transparent opacity-60"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-wide ${CATEGORY_STYLE[strain.category]}`}
          >
            {strain.category}
          </span>
          {topScore && (
            <span className="inline-flex items-center gap-1 rounded-full border border-bio-400/40 bg-bio-400/15 px-2 py-0.5 text-[10px] font-medium text-bio-200">
              <Sparkles className="h-2.5 w-2.5" />
              {isTop ? '首选推荐' : '高匹配'}
            </span>
          )}
        </div>

        {isSearching && (
          <div className={`flex shrink-0 flex-col items-end rounded-xl border px-2.5 py-1.5 ${tone.border} ${tone.bg} ${tone.glow}`}>
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-400">MATCH</span>
            <div className="flex items-baseline gap-1">
              <CountUp
                value={matchScore}
                duration={900}
                delay={180 + index * 60}
                className={`num-mono text-lg font-semibold leading-none ${tone.text}`}
              />
              <span className={`text-[10px] ${tone.text} opacity-75`}>%</span>
            </div>
            <div className="mt-1.5 h-1 w-14 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${matchScore}%` }}
                transition={{ duration: 0.9, delay: 0.25 + index * 0.06, ease: 'easeOut' }}
                className={`h-full rounded-full bg-gradient-to-r ${tone.bar}`}
              />
            </div>
          </div>
        )}
      </div>

      {/* 名称 */}
      <div className="relative mt-3.5">
        <button
          type="button"
          onClick={() => openStrain(strain.id)}
          className="group/name block text-left"
        >
          <h3 className="flex items-start gap-1.5 text-[17px] font-semibold leading-snug text-slate-50 transition group-hover/name:text-bio-100">
            <span>{strain.chineseName}</span>
            <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-600 opacity-0 transition group-hover/name:-translate-y-0.5 group-hover/name:translate-x-0.5 group-hover/name:text-bio-300 group-hover/name:opacity-100" />
          </h3>
        </button>
        <p className="mt-0.5 truncate text-xs italic text-slate-400/90" title={strain.latinName}>
          {strain.latinName}
        </p>
      </div>

      {/* 属性标签 */}
      <div className="relative mt-3 flex flex-wrap gap-1.5">
        <span className={`rounded-md border px-1.5 py-0.5 text-[10px] ${GRAM_STYLE[strain.gram]}`}>
          {strain.gram === '真菌' ? '真菌' : `革兰氏${strain.gram}`}
        </span>
        <span className={`rounded-md border px-1.5 py-0.5 text-[10px] ${OXYGEN_STYLE[strain.oxygen]}`}>
          {strain.oxygen}
        </span>
        <span className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
          {strain.biosafety}
        </span>
        <span
          className={`rounded-md border px-1.5 py-0.5 text-[10px] ${
            strain.gras
              ? 'border-glow-400/35 bg-glow-400/10 text-glow-300'
              : 'border-slate-500/30 bg-slate-500/10 text-slate-400'
          }`}
        >
          {strain.gras ? 'GRAS 食品级' : '非 GRAS'}
        </span>
        <span className={`rounded-md border px-1.5 py-0.5 text-[10px] ${DIFFICULTY_STYLE[strain.geneticDifficulty]}`}>
          遗传操作 · {strain.geneticDifficulty}
        </span>
      </div>

      {/* 关键参数 */}
      <div className="relative mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-2.5 py-2">
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <Thermometer className="h-3 w-3 text-amber-300/80" />
            最适温度
          </div>
          <div className="num-mono mt-1 truncate text-xs font-medium text-slate-100">{strain.optimalTemp}</div>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-2.5 py-2">
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <Droplets className="h-3 w-3 text-bio-300/80" />
            最适 pH
          </div>
          <div className="num-mono mt-1 truncate text-xs font-medium text-slate-100">{strain.optimalPh}</div>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-2.5 py-2">
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <FlaskConical className="h-3 w-3 text-tech-300/80" />
            常用培养基
          </div>
          <div className="mt-1 truncate text-xs font-medium text-slate-100" title={strain.media.join(' / ')}>
            {strain.media.slice(0, 2).join(' / ')}
            {strain.media.length > 2 ? ' …' : ''}
          </div>
        </div>
      </div>

      {/* 代表产物与应用 */}
      <div className="relative mt-3.5 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0 font-mono text-[10px] uppercase tracking-wider text-slate-500">产物</span>
          <div className="flex flex-wrap gap-1">
            {strain.products.slice(0, 2).map((product) => (
              <span
                key={product}
                className="max-w-full truncate rounded-md border border-tech-400/20 bg-tech-400/[0.08] px-1.5 py-0.5 text-[11px] text-tech-100/90"
              >
                {product}
              </span>
            ))}
            {strain.products.length > 2 && (
              <span className="rounded-md px-1 py-0.5 text-[11px] text-slate-500">+{strain.products.length - 2}</span>
            )}
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0 font-mono text-[10px] uppercase tracking-wider text-slate-500">应用</span>
          <p className="line-clamp-1 text-[11px] text-slate-400">{strain.applications.join(' · ')}</p>
        </div>
      </div>

      {/* 匹配理由 */}
      {isSearching && matchedReasons.length > 0 && (
        <div className="relative mt-3.5 flex items-start gap-1.5 rounded-lg border border-bio-400/15 bg-bio-400/[0.06] px-2.5 py-2">
          <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-bio-300" />
          <p className="line-clamp-2 text-[11px] leading-relaxed text-bio-100/85">
            {matchedReasons.slice(0, 3).join(' · ')}
          </p>
        </div>
      )}

      {/* 操作区 */}
      <div className="relative mt-auto flex items-center gap-1.5 pt-4">
        <div className="mr-auto truncate font-mono text-[10px] text-slate-600" title={strain.deposit}>
          {strain.deposit}
        </div>
        <button
          type="button"
          onClick={() =>
            firstEvidence &&
            openEvidence({
              refId: firstEvidence.refId,
              strainId: strain.id,
              field: firstEvidence.field,
              text: firstEvidence.text,
            })
          }
          disabled={!firstEvidence}
          title="查看字段级证据来源"
          className="inline-flex items-center gap-1 rounded-lg border border-white/[0.07] px-2 py-1.5 text-[11px] text-slate-400 transition hover:border-white/20 hover:bg-white/[0.05] hover:text-slate-100 disabled:opacity-40"
        >
          <BookOpen className="h-3 w-3" />
          来源 [1]
        </button>
        <button
          type="button"
          onClick={() => toggleCompare(strain.id)}
          disabled={compareFull}
          title={compareFull ? '对比栏已满（最多 4 株）' : inCompare ? '移出对比' : '加入对比'}
          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] transition ${
            inCompare
              ? 'border-bio-400/50 bg-bio-400/15 text-bio-100'
              : 'border-white/[0.07] text-slate-300 hover:border-bio-400/40 hover:bg-bio-400/10 hover:text-bio-100 disabled:cursor-not-allowed disabled:opacity-35'
          }`}
        >
          {inCompare ? <Check className="h-3 w-3 text-bio-300" /> : compareFull ? <GitCompare className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
          {inCompare ? '已加入' : '加入对比'}
        </button>
        <button
          type="button"
          onClick={() => openStrain(strain.id)}
          className="inline-flex items-center gap-1 rounded-lg border border-bio-400/25 bg-bio-400/10 px-2.5 py-1.5 text-[11px] font-medium text-bio-100 transition hover:border-bio-400/60 hover:bg-bio-400/20 hover:shadow-[0_0_18px_-6px_rgba(34,211,238,0.7)]"
        >
          查看档案
        </button>
      </div>
    </motion.article>
  );
});

export default StrainCard;
