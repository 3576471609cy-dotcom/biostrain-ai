import { motion } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import PetriArt from '../components/PetriArt';
import RadarChart from '../components/RadarChart';
import { getReference } from '../data/references';
import { FEATURE_LABELS, STRAINS } from '../data/strains';
import type { FeatureScores, Strain } from '../types/strain';
import { getStrainTheme } from '../utils/appleTheme';

interface StrainPageProps {
  strain: Strain;
  onBack: () => void;
  onOpenStrain: (id: string) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const FEATURE_KEYS = Object.keys(FEATURE_LABELS) as (keyof FeatureScores)[];

function SectionHeading({
  eyebrow,
  title,
  desc,
  center = false,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? 'text-center' : ''}>
      <p className="text-[13px] font-medium tracking-wide text-[#0071e3]">{eyebrow}</p>
      <h2 className="mt-2 text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#1d1d1f] sm:text-[40px] md:text-[48px]">
        {title}
      </h2>
      {desc && (
        <p
          className={`mt-3 max-w-[600px] text-[16px] leading-relaxed text-[#6e6e73] md:text-[17px] ${
            center ? 'mx-auto' : ''
          }`}
        >
          {desc}
        </p>
      )}
    </div>
  );
}

export default function StrainPage({ strain, onBack, onOpenStrain }: StrainPageProps) {
  const index = STRAINS.findIndex((s) => s.id === strain.id);
  const prev = STRAINS[(index - 1 + STRAINS.length) % STRAINS.length];
  const next = STRAINS[(index + 1) % STRAINS.length];
  const recordNo = String(index + 1).padStart(2, '0');
  const totalNo = String(STRAINS.length).padStart(2, '0');
  const theme = getStrainTheme(index);

  const facts: { label: string; value: string }[] = [
    { label: '革兰氏染色', value: strain.gram },
    { label: '氧需求', value: strain.oxygen },
    { label: '最适温度', value: strain.optimalTemp },
    { label: '最适 pH', value: strain.optimalPh },
    { label: '生物安全', value: strain.biosafety },
    { label: 'GRAS 状态', value: strain.gras ? 'GRAS · 食品级安全' : '非 GRAS' },
    { label: '遗传操作难度', value: strain.geneticDifficulty },
    { label: '全基因组测序', value: strain.genomeSequenced ? '已完成' : '未完成' },
    { label: '常用培养基', value: strain.media.join(' · ') },
    { label: '保藏条目', value: strain.deposit },
  ];

  return (
    <div>
      {/* 菌株页局部导航 */}
      <div className="apple-glass sticky top-[45px] z-30 border-b border-black/[0.08]">
        <div className="mx-auto flex h-12 max-w-[1024px] items-center justify-between gap-3 px-5 md:px-8">
          <button
            type="button"
            onClick={onBack}
            className="apple-focus inline-flex shrink-0 items-center gap-0.5 rounded-sm text-[13px] font-medium text-[#0066cc] hover:underline"
          >
            <ChevronLeft className="h-4 w-4" />
            全部菌株
          </button>
          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <span className="truncate font-semibold text-[#1d1d1f]">{strain.chineseName}</span>
            <span className="hidden text-[#86868b] sm:inline">·</span>
            <span className="hidden shrink-0 text-[#86868b] sm:inline">{strain.category}</span>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <span className="apple-mono mr-1.5 text-[11px] text-[#86868b]">
              {recordNo} / {totalNo}
            </span>
            <button
              type="button"
              aria-label="上一株"
              onClick={() => onOpenStrain(prev.id)}
              className="apple-focus flex h-8 w-8 items-center justify-center rounded-full text-[#1d1d1f] transition hover:bg-black/[0.06]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="下一株"
              onClick={() => onOpenStrain(next.id)}
              className="apple-focus flex h-8 w-8 items-center justify-center rounded-full text-[#1d1d1f] transition hover:bg-black/[0.06]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1024px] px-5 pb-24 pt-12 md:px-8 md:pt-16">
        {/* 档案抬头 */}
        <header className="text-center">
          <motion.p
            className="text-[13px] font-medium tracking-wide"
            style={{ color: theme.accent }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            {strain.category} · 第 {recordNo} / {totalNo} 号档案
          </motion.p>
          <motion.h1
            className="mx-auto mt-3 max-w-[920px] text-[38px] font-semibold leading-[1.07] tracking-[-0.035em] text-[#1d1d1f] sm:text-[56px] md:text-[72px]"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            {strain.chineseName}
          </motion.h1>
          <motion.p
            className="mt-2 text-[17px] text-[#6e6e73] md:text-[22px]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
          >
            {strain.latinName}
          </motion.p>
          <motion.div
            className="mt-6 flex flex-wrap items-center justify-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.16 }}
          >
            {strain.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-[13px] font-medium text-[#1d1d1f]/80"
              >
                {tag}
              </span>
            ))}
          </motion.div>
        </header>

        {/* 主视觉 */}
        <motion.div
          className="relative mt-10 h-[300px] overflow-hidden rounded-[32px] sm:h-[380px] md:mt-12 md:h-[430px]"
          style={{ background: theme.visualBg }}
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.12, ease: EASE }}
        >
          <div
            className="pointer-events-none absolute -left-16 -top-20 h-72 w-72 rounded-full opacity-60 blur-3xl"
            style={{ background: theme.glowA }}
          />
          <div
            className="pointer-events-none absolute -bottom-24 -right-10 h-80 w-80 rounded-full opacity-55 blur-3xl"
            style={{ background: theme.glowB }}
          />

          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          >
            <PetriArt
              accent={theme.accent}
              secondary={theme.secondary}
              variant={index}
              className="h-[210px] w-[210px] sm:h-[280px] sm:w-[280px] md:h-[330px] md:w-[330px]"
            />
          </motion.div>

          <motion.div
            className="absolute left-4 top-4 z-10 rounded-2xl border border-white/70 bg-white/70 px-3.5 py-2.5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:left-8 sm:top-8 sm:px-4"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="block text-[11px] leading-tight text-[#6e6e73]">最适温度</span>
            <span className="mt-0.5 block text-[15px] font-semibold leading-tight text-[#1d1d1f]">
              {strain.optimalTemp}
            </span>
          </motion.div>

          <motion.div
            className="absolute right-4 top-4 z-10 hidden rounded-2xl border border-white/70 bg-white/70 px-4 py-2.5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:right-8 sm:top-8 sm:block"
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          >
            <span className="block text-[11px] leading-tight text-[#6e6e73]">最适 pH</span>
            <span className="mt-0.5 block text-[15px] font-semibold leading-tight text-[#1d1d1f]">
              {strain.optimalPh}
            </span>
          </motion.div>

          <motion.div
            className="absolute bottom-4 left-4 z-10 hidden rounded-2xl border border-white/70 bg-white/70 px-4 py-2.5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:bottom-8 sm:left-8 sm:block"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          >
            <span className="block text-[11px] leading-tight text-[#6e6e73]">生物安全</span>
            <span className="mt-0.5 block text-[15px] font-semibold leading-tight text-[#1d1d1f]">
              {strain.biosafety}
            </span>
          </motion.div>

          <motion.div
            className="absolute bottom-4 right-4 z-10 rounded-2xl border border-white/70 bg-white/70 px-3.5 py-2.5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:bottom-8 sm:right-8 sm:px-4"
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          >
            <span className="block text-[11px] leading-tight text-[#6e6e73]">GRAS 状态</span>
            <span className="mt-0.5 block text-[15px] font-semibold leading-tight text-[#1d1d1f]">
              {strain.gras ? '食品级安全' : '非 GRAS'}
            </span>
          </motion.div>
        </motion.div>

        {/* 技术规格 */}
        <section id="specs" className="scroll-mt-28 pt-20 md:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <SectionHeading eyebrow="技术规格" title="基础参数与培养条件" />
            <dl className="mt-8 grid overflow-hidden rounded-[28px] bg-[#f5f5f7] p-2 sm:grid-cols-2 sm:gap-x-2 md:p-3">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-baseline justify-between gap-6 border-b border-black/[0.06] px-5 py-4 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0"
                >
                  <dt className="shrink-0 text-[14px] text-[#6e6e73]">{fact.label}</dt>
                  <dd className="text-right text-[15px] font-medium leading-snug text-[#1d1d1f]">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </section>

        {/* 应用与产物 */}
        <section id="applications" className="scroll-mt-28 pt-20 md:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <SectionHeading eyebrow="应用与产物" title="主要用途与代表产物" />
            <div className="mt-8 grid gap-5 md:grid-cols-[0.9fr_1.1fr]">
              <div className="flex flex-col rounded-[28px] bg-[#f5f5f7] p-7 md:p-9">
                <h3 className="text-[13px] font-medium text-[#6e6e73]">应用领域</h3>
                <div className="mt-5 flex flex-wrap gap-2">
                  {strain.applications.map((app) => (
                    <span
                      key={app}
                      className="rounded-full bg-white px-4 py-2 text-[14px] font-medium text-[#1d1d1f] shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                    >
                      {app}
                    </span>
                  ))}
                </div>
                <p className="mt-auto pt-8 text-[12px] leading-relaxed text-[#86868b]">
                  教学化整理，用于快速了解该菌株的主要应用方向。
                </p>
              </div>

              <div className="rounded-[28px] bg-[#f5f5f7] p-7 md:p-9">
                <h3 className="text-[13px] font-medium text-[#6e6e73]">代表产物</h3>
                <ul className="mt-3 divide-y divide-black/[0.07]">
                  {strain.products.map((product, i) => (
                    <li key={product} className="flex items-start gap-4 py-3.5">
                      <span className="apple-mono mt-0.5 text-[12px] font-medium text-[#86868b]">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[15px] leading-relaxed text-[#1d1d1f]">{product}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 优势与局限 */}
        <section id="pros" className="scroll-mt-28 pt-20 md:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <SectionHeading eyebrow="优势与局限" title="它的长板与注意事项" />
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <div className="rounded-[28px] bg-[#f5f5f7] p-7 md:p-9">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#34c759]/15 text-[#248a3d]">
                    <Plus className="h-4 w-4" strokeWidth={2.5} />
                  </span>
                  <h3 className="text-[17px] font-semibold text-[#1d1d1f]">优势</h3>
                </div>
                <ul className="mt-5 space-y-4">
                  {strain.pros.map((item) => (
                    <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-[#1d1d1f]/80">
                      <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#34c759]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[28px] bg-[#f5f5f7] p-7 md:p-9">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ff9500]/15 text-[#c77700]">
                    <Minus className="h-4 w-4" strokeWidth={2.5} />
                  </span>
                  <h3 className="text-[17px] font-semibold text-[#1d1d1f]">局限</h3>
                </div>
                <ul className="mt-5 space-y-4">
                  {strain.cons.map((item) => (
                    <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-[#1d1d1f]/80">
                      <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff9500]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 六维能力画像：黑色面板 */}
        <section id="capabilities" className="scroll-mt-28 pt-20 md:pt-28">
          <motion.div
            className="relative overflow-hidden rounded-[32px] bg-black px-6 py-12 text-white md:px-14 md:py-16"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#0071e3]/25 blur-[100px]" />
            <div className="relative">
              <p className="text-[13px] font-medium text-[#2997ff]">六维能力画像</p>
              <h2 className="mt-2 text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] sm:text-[42px]">
                六维能力评分
              </h2>
              <p className="mt-3 max-w-[560px] text-[15px] leading-relaxed text-white/55 md:text-[16px]">
                从表达、分泌、抗逆、遗传工具、工业成熟到食品安全，每项按 0–100 打分，方便和其他菌株横向比较。
              </p>

              <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
                <div className="-mx-2">
                  <RadarChart
                    series={[{ name: strain.chineseName, scores: strain.featureScores, color: '#2997FF' }]}
                    height={340}
                  />
                </div>
                <div className="space-y-5">
                  {FEATURE_KEYS.map((key, i) => (
                    <div key={key}>
                      <div className="flex items-baseline justify-between">
                        <span className="text-[14px] text-white/65">{FEATURE_LABELS[key]}</span>
                        <span className="apple-mono text-[14px] font-semibold text-white">
                          {strain.featureScores[key]}
                        </span>
                      </div>
                      <div className="mt-2 h-[6px] overflow-hidden rounded-full bg-white/[0.12]">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: 'linear-gradient(90deg,#0071e3,#64d2ff)' }}
                          initial={{ width: 0 }}
                          whileInView={{ width: `${strain.featureScores[key]}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.9, delay: 0.06 * i, ease: 'easeOut' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 证据与参考文献 */}
        <section id="evidence" className="scroll-mt-28 pt-20 md:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <SectionHeading
              eyebrow="证据与参考文献"
              title="本页引用的证据与文献"
              desc="每条证据都对应具体字段和一篇参考文献，点开就能看到文献片段。"
            />
            <div className="mt-8 space-y-4">
              {strain.evidence.map((ev, i) => {
                const ref = getReference(ev.refId);
                return (
                  <article key={`${ev.refId}-${i}`} className="rounded-[24px] bg-[#f5f5f7] p-6 md:p-8">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className="apple-mono text-[12px] font-semibold"
                        style={{ color: theme.accent }}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="rounded-full bg-white px-3 py-1 text-[12px] font-medium text-[#1d1d1f]/70">
                        {ev.field}
                      </span>
                    </div>
                    <p className="mt-4 text-[17px] leading-[1.65] text-[#1d1d1f] md:text-[19px]">
                      {ev.text}
                    </p>
                    {ref && (
                      <div className="mt-5 border-t border-black/[0.07] pt-4">
                        <p className="text-[13px] leading-relaxed text-[#6e6e73]">
                          <span className="font-medium text-[#1d1d1f]">{ref.title}</span>
                          <span>
                            {' '}
                            · {ref.source} · {ref.year}
                          </span>
                          <span className="apple-mono ml-2 text-[11px] text-[#86868b]">{ref.id}</span>
                        </p>
                        <details className="apple-details mt-2.5">
                          <summary className="apple-focus inline-flex cursor-pointer list-none items-center gap-1 rounded-sm text-[14px] font-medium text-[#0066cc] hover:underline">
                            查看文献片段
                            <ChevronDown className="apple-chevron h-4 w-4 transition-transform duration-200" />
                          </summary>
                          <blockquote className="mt-3 rounded-2xl bg-white p-4 text-[14px] leading-relaxed text-[#4a4a4d] md:p-5">
                            {ref.snippet}
                          </blockquote>
                        </details>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </motion.div>
        </section>

        {/* 继续探索 */}
        <section className="pt-20 md:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <SectionHeading eyebrow="继续看看" title="再看看别的菌株" center />
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onOpenStrain(prev.id)}
                className="apple-focus group flex items-center gap-4 rounded-[28px] bg-[#f5f5f7] p-6 text-left transition-colors duration-300 hover:bg-[#ebebef] md:p-8"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#1d1d1f] shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition-transform duration-300 group-hover:-translate-x-1">
                  <ChevronLeft className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[12px] font-medium text-[#6e6e73]">上一株</span>
                  <span className="mt-0.5 block truncate text-[17px] font-semibold text-[#1d1d1f] md:text-[19px]">
                    {prev.chineseName}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenStrain(next.id)}
                className="apple-focus group flex items-center justify-between gap-4 rounded-[28px] bg-[#f5f5f7] p-6 text-right transition-colors duration-300 hover:bg-[#ebebef] md:p-8"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-medium text-[#6e6e73]">下一株</span>
                  <span className="mt-0.5 block truncate text-[17px] font-semibold text-[#1d1d1f] md:text-[19px]">
                    {next.chineseName}
                  </span>
                </span>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#1d1d1f] shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition-transform duration-300 group-hover:translate-x-1">
                  <ChevronRight className="h-5 w-5" />
                </span>
              </button>
            </div>

            <div className="mt-8 text-center">
              <button type="button" onClick={onBack} className="apple-pill apple-focus">
                查看全部菌株
              </button>
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
}
