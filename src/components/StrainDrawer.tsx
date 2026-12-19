import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BadgeCheck,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Dna,
  ExternalLink,
  FileText,
  FlaskConical,
  GitCompare,
  Info,
  Microscope,
  Plus,
  Quote,
  ShieldCheck,
  Sparkles,
  Target,
  Thermometer,
  TriangleAlert,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FEATURE_LABELS, STRAINS } from '../data/strains';
import { getReference } from '../data/references';
import { useAppStore, MAX_COMPARE } from '../store/useAppStore';
import type { FeatureScores, Strain, StrainEvidence } from '../types/strain';
import { combineFilters, rankStrains } from '../utils/matching';
import {
  CATEGORY_STYLE,
  DIFFICULTY_STYLE,
  GRAM_STYLE,
  OXYGEN_STYLE,
  difficultyBars,
  scoreTone,
  toolingHint,
} from '../utils/ui';
import CountUp from './CountUp';
import RadarChart from './RadarChart';

const STRAIN_LOOKUP = new Map(STRAINS.map((s) => [s.id, s]));

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-bio-300">
          <Icon className="h-3 w-3" />
        </span>
        <h4 className="text-[13px] font-semibold tracking-wide text-slate-100">{title}</h4>
        <div className="hairline flex-1" />
      </div>
      {children}
    </section>
  );
}

function InfoCell({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2.5">
      <div className="text-[10px] tracking-wide text-slate-500">{label}</div>
      <div className={`mt-1 text-xs font-medium text-slate-100 ${mono ? 'num-mono' : ''}`}>{value}</div>
    </div>
  );
}

function EvidenceItem({ strain, evidence }: { strain: Strain; evidence: StrainEvidence }) {
  const openEvidence = useAppStore((s) => s.openEvidence);
  const [expanded, setExpanded] = useState(false);
  const ref = getReference(evidence.refId);

  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 transition hover:border-white/[0.14]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="inline-flex items-center rounded-md border border-bio-400/25 bg-bio-400/10 px-1.5 py-0.5 font-mono text-[10px] text-bio-200">
            {evidence.field}
          </span>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">{evidence.text}</p>
        </div>
        <button
          type="button"
          onClick={() =>
            openEvidence({
              refId: evidence.refId,
              strainId: strain.id,
              field: evidence.field,
              text: evidence.text,
            })
          }
          title="在证据溯源抽屉中查看"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] text-slate-400 transition hover:border-bio-400/40 hover:bg-bio-400/10 hover:text-bio-100"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="mt-2.5 flex w-full items-center gap-1.5 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2 py-1.5 text-left text-[11px] text-slate-400 transition hover:border-white/15 hover:text-slate-200"
      >
        <BookOpen className="h-3 w-3 shrink-0 text-tech-300" />
        <span className="min-w-0 flex-1 truncate">
          {ref ? `${ref.title} · ${ref.source} · ${ref.year}` : `参考文献 ${evidence.refId} 未找到`}
        </span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence initial={false}>
        {expanded && ref && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="mt-2 rounded-lg border border-tech-400/15 bg-tech-400/[0.06] px-3 py-2.5">
              <div className="mb-1 flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-tech-300/80">
                <Quote className="h-2.5 w-2.5" />
                原文片段
              </div>
              <p className="text-[11.5px] leading-relaxed text-slate-300">{ref.snippet}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function StrainDrawer() {
  const drawerStrainId = useAppStore((s) => s.drawerStrainId);
  const closeStrain = useAppStore((s) => s.closeStrain);
  const compareIds = useAppStore((s) => s.compareIds);
  const toggleCompare = useAppStore((s) => s.toggleCompare);
  const parsed = useAppStore((s) => s.parsed);
  const manual = useAppStore((s) => s.manual);
  const activeQuery = useAppStore((s) => s.activeQuery);

  const strain = useMemo(() => STRAIN_LOOKUP.get(drawerStrainId ?? ''), [drawerStrainId]);

  const matchScore = useMemo(() => {
    if (!strain) return null;
    const manualActive = Boolean(
      manual.gram.length ||
        manual.oxygen.length ||
        manual.biosafety.length ||
        manual.gras !== 'all' ||
        manual.geneticDifficulty.length ||
        manual.applications.length ||
        manual.category,
    );
    const searching = Boolean(activeQuery.trim() || manualActive);
    if (!searching) return null;
    const combined = parsed ? combineFilters(parsed, manual) : combineFilters({}, manual);
    const ranked = rankStrains(combined, activeQuery);
    return ranked.find((r) => r.strain.id === strain.id)?.matchScore ?? null;
  }, [strain, parsed, manual, activeQuery]);

  useEffect(() => {
    if (!drawerStrainId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeStrain();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerStrainId, closeStrain]);

  const inCompare = strain ? compareIds.includes(strain.id) : false;
  const compareFull = compareIds.length >= MAX_COMPARE && !inCompare;

  return (
    <AnimatePresence>
      {strain && (
        <>
          <motion.div
            key="strain-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeStrain}
            className="fixed inset-0 z-50 bg-ink-950/65 backdrop-blur-md"
          />
          <motion.aside
            key="strain-drawer"
            initial={{ x: '104%' }}
            animate={{ x: 0 }}
            exit={{ x: '104%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 34, mass: 0.9 }}
            role="dialog"
            aria-label={`${strain.chineseName} 菌株档案`}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[580px] flex-col border-l border-white/10 bg-ink-900/95 shadow-[-30px_0_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
          >
            {/* 头部 */}
            <div className="relative overflow-hidden border-b border-white/[0.07] px-5 pb-4 pt-4">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(420px_180px_at_15%_0%,rgba(34,211,238,0.16),transparent_65%),radial-gradient(360px_200px_at_100%_20%,rgba(129,140,248,0.14),transparent_60%)]" />
              <div className="relative flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-bio-300/80">Strain Dossier</span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${CATEGORY_STYLE[strain.category]}`}
                  >
                    {strain.category}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={closeStrain}
                  aria-label="关闭菌株档案"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 transition hover:border-white/25 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative mt-3 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-slate-50">
                    {strain.chineseName}
                  </h2>
                  <p className="mt-1 truncate text-sm italic text-slate-400">{strain.latinName}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-slate-200">
                      {strain.strainCode}
                    </span>
                    <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                      {strain.deposit}
                    </span>
                  </div>
                </div>
                {matchScore !== null && (
                  <div className={`shrink-0 rounded-2xl border px-3.5 py-2 text-center ${scoreTone(matchScore).border} ${scoreTone(matchScore).bg} ${scoreTone(matchScore).glow}`}>
                    <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-400">Match</div>
                    <div className={`num-mono text-2xl font-semibold leading-tight ${scoreTone(matchScore).text}`}>
                      <CountUp value={matchScore} duration={800} />
                      <span className="text-xs opacity-70">%</span>
                    </div>
                    <div className={`text-[10px] ${scoreTone(matchScore).text}`}>{scoreTone(matchScore).label}</div>
                  </div>
                )}
              </div>

              <div className="relative mt-3.5 flex flex-wrap gap-1.5">
                <span className={`rounded-md border px-2 py-0.5 text-[11px] ${GRAM_STYLE[strain.gram]}`}>
                  {strain.gram === '真菌' ? '真菌' : `革兰氏${strain.gram}`}
                </span>
                <span className={`rounded-md border px-2 py-0.5 text-[11px] ${OXYGEN_STYLE[strain.oxygen]}`}>
                  {strain.oxygen}
                </span>
                <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-200">
                  {strain.biosafety}
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] ${
                    strain.gras
                      ? 'border-glow-400/35 bg-glow-400/10 text-glow-300'
                      : 'border-slate-500/30 bg-slate-500/10 text-slate-400'
                  }`}
                >
                  {strain.gras ? 'GRAS 食品级安全' : '非 GRAS'}
                </span>
                <span className={`rounded-md border px-2 py-0.5 text-[11px] ${DIFFICULTY_STYLE[strain.geneticDifficulty]}`}>
                  遗传操作 · {strain.geneticDifficulty}
                </span>
              </div>
            </div>

            {/* 滚动内容 */}
            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
              <Section icon={Info} title="基础信息">
                <div className="grid grid-cols-2 gap-2.5">
                  <InfoCell label="菌株类别" value={strain.category} />
                  <InfoCell label="革兰氏 / 类型" value={strain.gram === '真菌' ? '真菌' : `革兰氏${strain.gram}`} />
                  <InfoCell label="菌株号" value={strain.strainCode} mono />
                  <InfoCell label="保藏号 / 来源" value={strain.deposit} mono />
                  <InfoCell
                    label="基因组测序"
                    value={
                      strain.genomeSequenced ? (
                        <span className="inline-flex items-center gap-1 text-glow-300">
                          <BadgeCheck className="h-3.5 w-3.5" /> 已完成全基因组测序
                        </span>
                      ) : (
                        '未完成'
                      )
                    }
                  />
                  <InfoCell
                    label="生物安全等级"
                    value={
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5 text-bio-300" /> {strain.biosafety}
                      </span>
                    }
                  />
                </div>
              </Section>

              <Section icon={Thermometer} title="生理生化">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  <InfoCell label="氧需求" value={strain.oxygen} />
                  <InfoCell label="最适温度" value={strain.optimalTemp} mono />
                  <InfoCell label="最适 pH" value={strain.optimalPh} mono />
                </div>
                <div className="mt-2.5 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2.5">
                  <div className="flex items-center gap-1 text-[10px] text-slate-500">
                    <FlaskConical className="h-3 w-3 text-tech-300" />
                    常用培养基
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {strain.media.map((m) => (
                      <span
                        key={m}
                        className="rounded-lg border border-tech-400/20 bg-tech-400/[0.08] px-2 py-0.5 text-[11px] text-tech-100"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </Section>

              <Section icon={Dna} title="工程特性">
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-300">
                      遗传操作难度：
                      <span className={`ml-1 font-semibold ${DIFFICULTY_STYLE[strain.geneticDifficulty].split(' ').slice(-1)}`}>
                        {strain.geneticDifficulty}
                      </span>
                    </span>
                    <div className="flex items-center gap-1" title={`难度等级：${difficultyBars(strain.geneticDifficulty)} / 3`}>
                      {[1, 2, 3].map((level) => (
                        <span
                          key={level}
                          className={`h-1.5 w-6 rounded-full ${
                            level <= difficultyBars(strain.geneticDifficulty)
                              ? strain.geneticDifficulty === '易'
                                ? 'bg-glow-400'
                                : strain.geneticDifficulty === '中'
                                  ? 'bg-amber-400'
                                  : 'bg-rose-400'
                              : 'bg-white/10'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-2.5 text-[11.5px] leading-relaxed text-slate-400">
                    {toolingHint(strain.geneticDifficulty, strain.tags)}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {strain.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-slate-400"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Section>

              <Section icon={Target} title="应用与产物">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2.5">
                    <div className="panel-label mb-2">Applications</div>
                    <div className="flex flex-wrap gap-1.5">
                      {strain.applications.map((app) => (
                        <span
                          key={app}
                          className="rounded-lg border border-bio-400/20 bg-bio-400/[0.08] px-2 py-0.5 text-[11px] text-bio-100"
                        >
                          {app}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2.5">
                    <div className="panel-label mb-2">Products</div>
                    <ul className="space-y-1">
                      {strain.products.map((product) => (
                        <li key={product} className="flex items-start gap-1.5 text-[11.5px] leading-snug text-slate-300">
                          <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-tech-400" />
                          {product}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Section>

              <Section icon={Activity} title="优缺点评估">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-glow-400/20 bg-glow-400/[0.055] px-3 py-3">
                    <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-glow-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> 优势 Pros
                    </div>
                    <ul className="space-y-1.5">
                      {strain.pros.map((pro) => (
                        <li key={pro} className="flex items-start gap-1.5 text-[11.5px] leading-relaxed text-slate-300">
                          <Check className="mt-0.5 h-3 w-3 shrink-0 text-glow-400" />
                          <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.055] px-3 py-3">
                    <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-amber-200">
                      <TriangleAlert className="h-3.5 w-3.5" /> 局限 Cons
                    </div>
                    <ul className="space-y-1.5">
                      {strain.cons.map((con) => (
                        <li key={con} className="flex items-start gap-1.5 text-[11.5px] leading-relaxed text-slate-300">
                          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                          <span>{con}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Section>

              <Section icon={Microscope} title="六维能力画像">
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-2 pb-3 pt-1">
                  <RadarChart
                    series={[{ name: strain.chineseName, scores: strain.featureScores }]}
                    height={280}
                    compact
                  />
                  <div className="mt-1 grid grid-cols-2 gap-x-5 gap-y-2 px-3">
                    {(Object.keys(FEATURE_LABELS) as (keyof FeatureScores)[]).map((key) => {
                      const score = strain.featureScores[key];
                      return (
                        <div key={key}>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-400">{FEATURE_LABELS[key]}</span>
                            <span className="num-mono font-medium text-slate-200">{score}</span>
                          </div>
                          <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/[0.07]">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${score}%` }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                              className="h-full rounded-full bg-gradient-to-r from-bio-400 to-glow-400"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Section>

              <Section icon={FileText} title={`证据与参考文献（${strain.evidence.length}）`}>
                <div className="space-y-2.5">
                  {strain.evidence.map((ev, idx) => (
                    <EvidenceItem key={`${ev.refId}-${idx}`} strain={strain} evidence={ev} />
                  ))}
                </div>
                <p className="mt-2.5 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-slate-600">
                  <Sparkles className="mt-0.5 h-3 w-3 shrink-0" />
                  证据片段用于课程演示与快速溯源，正式实验设计请核对原始文献与保藏中心条目。
                </p>
              </Section>
            </div>

            {/* 底部操作 */}
            <div className="flex items-center gap-2 border-t border-white/[0.07] bg-ink-900/70 px-5 py-3 backdrop-blur-xl">
              <button
                type="button"
                onClick={() => toggleCompare(strain.id)}
                disabled={compareFull}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                  inCompare
                    ? 'border border-bio-400/50 bg-bio-400/15 text-bio-100 hover:bg-bio-400/20'
                    : 'bg-gradient-to-r from-bio-400 to-tech-400 text-ink-950 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40'
                }`}
              >
                {inCompare ? <Check className="h-3.5 w-3.5" /> : compareFull ? <GitCompare className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {inCompare ? '已加入对比（点击移出）' : compareFull ? '对比栏已满（最多 4 株）' : '加入多菌株对比'}
              </button>
              <button
                type="button"
                onClick={closeStrain}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-xs text-slate-300 transition hover:border-white/25 hover:text-white"
              >
                关闭
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
