import { motion } from 'framer-motion';
import { ArrowUp, BookOpen, ChevronRight, FileText, Layers, ShieldCheck, Sparkles, WifiOff } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import AnimeMascot from '../components/AnimeMascot';
import { REFERENCES } from '../data/references';
import { APPLICATION_TAGS, STRAINS } from '../data/strains';

interface HomePageProps {
  onOpenLineup: () => void;
  onOpenAI: (query?: string) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const QUICK_ASKS = ['GRAS、耐低 pH 的产酶酵母', '食品级口服递送乳酸菌', '厌氧发酵产丁醇的工业菌'];

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function HomePage({ onOpenLineup, onOpenAI }: HomePageProps) {
  const [ask, setAsk] = useState('');
  const evidenceCount = STRAINS.reduce((sum, s) => sum + s.evidence.length, 0);
  const categories = Array.from(new Set(STRAINS.map((s) => s.category)));
  const categoryCounts = categories.map((name) => ({
    name,
    count: STRAINS.filter((s) => s.category === name).length,
  }));
  const applicationCounts = APPLICATION_TAGS.map((tag) => ({
    tag,
    count: STRAINS.filter((s) => s.applications.includes(tag)).length,
  })).filter((item) => item.count > 0);
  const grasCount = STRAINS.filter((s) => s.gras).length;
  const genomeCount = STRAINS.filter((s) => s.genomeSequenced).length;

  const handleAsk = (e: FormEvent) => {
    e.preventDefault();
    onOpenAI(ask.trim() || undefined);
  };

  const stats = [
    { value: STRAINS.length, unit: '株', label: '菌株档案', note: '每株都有独立页面' },
    { value: categories.length, unit: '类', label: '底盘类型', note: '原核、真核、工业与环境宿主' },
    { value: evidenceCount, unit: '条', label: '证据条目', note: '每条都标了对应字段与文献' },
    { value: REFERENCES.length, unit: '篇', label: '参考文献', note: '教材、综述与保藏库条目' },
  ];

  const trustItems = [
    {
      icon: ShieldCheck,
      title: `${evidenceCount} 条字段级证据`,
      desc: '每条结论都写明了依据，并标注对应的字段和文献编号，可以逐条核对。',
    },
    {
      icon: BookOpen,
      title: `${REFERENCES.length} 篇参考文献`,
      desc: '包括教材、综述，以及 ATCC、BacDive、CBS 等保藏与数据库条目。',
    },
    {
      icon: FileText,
      title: '原文片段可展开',
      desc: '在菌株页点开文献片段，直接看到证据的上下文，不用再去翻原文。',
    },
    {
      icon: WifiOff,
      title: '完全离线可用',
      desc: '数据全部打包在前端，不联网、不接后端，打开就能演示。',
    },
  ];

  return (
    <div className="pb-24 md:pb-32">
      {/* 首屏 */}
      <section className="mx-auto max-w-[1120px] px-5 pt-10 md:px-8 md:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-12">
          <div>
            <motion.p
              className="inline-flex items-center gap-2 rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-[12px] font-medium text-[#6e6e73]"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#34c759]" />
              生物工程菌株图鉴 · {STRAINS.length} 株离线档案
            </motion.p>
            <motion.h1
              className="mt-5 text-[42px] font-semibold leading-[1.06] tracking-[-0.035em] text-[#1d1d1f] sm:text-[56px] md:text-[66px]"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05, ease: EASE }}
            >
              做实验之前，
              <br />
              先把菌种选明白。
            </motion.h1>
            <motion.p
              className="mt-5 max-w-[540px] text-[17px] leading-[1.65] text-[#6e6e73] md:text-[19px]"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: EASE }}
            >
              这里整理了 {STRAINS.length} 株生物工程里常用的微生物，每一株都有一份独立档案：基础参数、应用方向、上手难度和文献出处，都在里面。
            </motion.p>

            <motion.form
              onSubmit={handleAsk}
              className="mt-7 flex max-w-[560px] items-center gap-2 rounded-full border border-black/[0.08] bg-white p-1.5 pl-4 shadow-[0_16px_44px_-26px_rgba(0,0,0,0.4)] transition-shadow focus-within:shadow-[0_20px_54px_-24px_rgba(0,113,227,0.5)]"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: EASE }}
            >
              <Sparkles className="h-[17px] w-[17px] shrink-0 text-[#0071e3]" />
              <input
                value={ask}
                onChange={(e) => setAsk(e.target.value)}
                placeholder="描述你的需求，让 AI 帮你挑菌株…"
                aria-label="描述选型需求"
                className="min-w-0 flex-1 bg-transparent px-1 py-2 text-[14px] text-[#1d1d1f] outline-none placeholder:text-[#86868b] md:text-[15px]"
              />
              <button
                type="submit"
                aria-label="让 AI 开始检索"
                className="apple-focus flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#0071e3] px-4 text-[13px] font-medium text-white transition hover:bg-[#0077ed] active:scale-[0.98]"
              >
                AI 检索
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            </motion.form>

            <motion.div
              className="mt-3.5 flex max-w-[560px] flex-wrap items-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <span className="text-[12px] text-[#86868b]">试试：</span>
              {QUICK_ASKS.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => onOpenAI(example)}
                  className="apple-focus rounded-full bg-[#f5f5f7] px-3 py-1 text-[12px] text-[#1d1d1f]/70 transition hover:bg-[#ebebef] hover:text-[#1d1d1f]"
                >
                  {example}
                </button>
              ))}
            </motion.div>

            <motion.div
              className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.36, ease: EASE }}
            >
              <button type="button" onClick={onOpenLineup} className="apple-pill apple-focus">
                浏览全部菌株
              </button>
              <button
                type="button"
                onClick={() => scrollToId('overview')}
                className="apple-link apple-focus inline-flex items-center gap-0.5 rounded-sm text-[16px]"
              >
                先看看整体情况
                <ChevronRight className="h-4 w-4" />
              </button>
            </motion.div>

            <motion.p
              className="mt-6 text-[12px] tracking-wide text-[#86868b]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.42 }}
            >
              {STRAINS.length} 株菌 · {categories.length} 类底盘 · {evidenceCount} 条证据 · {REFERENCES.length} 篇文献
            </motion.p>
          </div>

          {/* 深色舞台 + 科研少女吉祥物 */}
          <motion.div
            className="relative h-[430px] overflow-hidden rounded-[36px] sm:h-[470px]"
            style={{ background: 'linear-gradient(155deg,#0B1026 0%,#151B3D 46%,#251B4E 100%)' }}
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.16, ease: EASE }}
          >
            {/* 光斑 */}
            <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-[#3B82F6]/45 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-14 h-72 w-72 rounded-full bg-[#8B5CF6]/45 blur-3xl" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#22D3EE]/20 blur-3xl" />
            {/* 点阵 */}
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                backgroundImage: 'radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)',
                backgroundSize: '22px 22px',
                maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 78%)',
                WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 78%)',
              }}
            />
            {/* 光环 */}
            <div className="pointer-events-none absolute left-1/2 top-[46%] h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 sm:h-[320px] sm:w-[320px]" />
            <div className="pointer-events-none absolute left-1/2 top-[46%] h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#7DA8FF]/35 to-[#B58CFF]/25 blur-2xl sm:h-[250px] sm:w-[250px]" />

            <motion.div
              className="absolute inset-x-0 bottom-0 flex justify-center"
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <AnimeMascot className="h-[390px] w-[347px] drop-shadow-[0_24px_40px_rgba(0,0,0,0.35)] sm:h-[430px] sm:w-[382px]" />
            </motion.div>

            {/* 浮动玻璃信息卡 */}
            <motion.div
              className="absolute left-4 top-4 z-10 flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-white backdrop-blur-xl sm:left-6 sm:top-6"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                <Layers className="h-4 w-4" />
              </span>
              <span>
                <span className="apple-mono block text-[15px] font-semibold leading-tight">{STRAINS.length} 株</span>
                <span className="block text-[11px] leading-tight text-white/60">常用菌株</span>
              </span>
            </motion.div>

            <motion.div
              className="absolute right-4 top-[38%] z-10 flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-white backdrop-blur-xl sm:right-6"
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0071e3]">
                <Sparkles className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[13px] font-semibold leading-tight">AI 选型</span>
                <span className="block text-[11px] leading-tight text-white/60">一句话找菌</span>
              </span>
            </motion.div>

            <motion.div
              className="absolute bottom-5 left-4 z-10 flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-white backdrop-blur-xl sm:left-6"
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#34c759]/25 text-[#8CF0A8]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span>
                <span className="apple-mono block text-[15px] font-semibold leading-tight">{evidenceCount} 条</span>
                <span className="block text-[11px] leading-tight text-white/60">证据可追溯</span>
              </span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 整体情况 */}
      <section id="overview" className="mx-auto max-w-[1080px] scroll-mt-16 px-5 pt-24 md:px-8 md:pt-32">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: EASE }}
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0071e3]">整体情况</p>
          <h2 className="mt-2 text-[34px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#1d1d1f] sm:text-[44px] md:text-[52px]">
            这套图鉴里都有什么。
          </h2>
          <p className="mx-auto mt-3 max-w-[560px] text-[16px] leading-relaxed text-[#6e6e73] md:text-[17px]">
            先看整体：一共收录了多少株、分属哪些类型、覆盖哪些方向。每一株的具体内容，都放在它自己的页面里。
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-2 gap-4 md:mt-14 md:grid-cols-4 md:gap-5">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="rounded-[28px] bg-[#f5f5f7] p-6 md:p-7"
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: i * 0.06, ease: EASE }}
            >
              <p className="flex items-baseline gap-1 text-[#1d1d1f]">
                <span className="text-[42px] font-semibold leading-none tracking-[-0.04em] md:text-[52px]">
                  {stat.value}
                </span>
                <span className="text-[15px] font-medium text-[#6e6e73]">{stat.unit}</span>
              </p>
              <p className="mt-4 text-[15px] font-semibold text-[#1d1d1f]">{stat.label}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#6e6e73]">{stat.note}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <motion.div
            className="rounded-[28px] bg-[#f5f5f7] p-7 md:p-9"
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-[17px] font-semibold text-[#1d1d1f]">底盘类型分布</h3>
              <span className="text-[12px] text-[#6e6e73]">按收录株数</span>
            </div>
            <ul className="mt-6 space-y-5">
              {categoryCounts.map((item, i) => (
                <li key={item.name}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[15px] text-[#1d1d1f]">{item.name}</span>
                    <span className="apple-mono text-[13px] font-medium text-[#6e6e73]">{item.count} 株</span>
                  </div>
                  <div className="mt-2 h-[6px] overflow-hidden rounded-full bg-black/[0.06]">
                    <motion.div
                      className="h-full rounded-full bg-[#0071e3]"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(item.count / STRAINS.length) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.85, delay: 0.05 * i, ease: 'easeOut' }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            className="rounded-[28px] bg-[#f5f5f7] p-7 md:p-9"
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: 0.08, ease: EASE }}
          >
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-[17px] font-semibold text-[#1d1d1f]">应用方向覆盖</h3>
              <span className="text-[12px] text-[#6e6e73]">涉及该方向的株数</span>
            </div>
            <ul className="mt-6 space-y-4">
              {applicationCounts.map((item, i) => (
                <li key={item.tag}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[15px] text-[#1d1d1f]">{item.tag}</span>
                    <span className="apple-mono text-[13px] font-medium text-[#6e6e73]">{item.count} 株</span>
                  </div>
                  <div className="mt-1.5 h-[5px] overflow-hidden rounded-full bg-black/[0.06]">
                    <motion.div
                      className="h-full rounded-full bg-[#1d1d1f]"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(item.count / STRAINS.length) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.85, delay: 0.04 * i, ease: 'easeOut' }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <motion.p
          className="mt-8 text-center text-[13px] text-[#86868b]"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          其中 GRAS 菌株 {grasCount} 株 · 已完成全基因组测序 {genomeCount} 株 · 覆盖 {applicationCounts.length} 个应用方向
        </motion.p>
      </section>

      {/* 内容是怎么整理的 */}
      <section id="data" className="mx-auto max-w-[1080px] scroll-mt-16 px-5 pt-24 md:px-8 md:pt-32">
        <motion.div
          className="relative overflow-hidden rounded-[32px] bg-black px-7 py-14 text-white md:px-16 md:py-20"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <div className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[560px] -translate-x-1/2 rounded-full bg-[#0071e3]/25 blur-[100px]" />
          <div className="relative">
            <p className="text-[13px] font-medium text-[#2997ff]">内容是怎么整理的</p>
            <h2 className="mt-3 max-w-[680px] text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[48px]">
              每个结论，
              <br className="sm:hidden" />
              都标了出处。
            </h2>
            <p className="mt-4 max-w-[560px] text-[16px] leading-relaxed text-white/55 md:text-[17px]">
              参数、评分和证据都写在前端数据里；每条证据都对应到具体字段和一篇参考文献，点开就能看到原文片段。
            </p>

            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 md:mt-12">
              {trustItems.map((item) => (
                <div key={item.title}>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <p className="mt-4 text-[17px] font-semibold tracking-[-0.01em]">{item.title}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-white/55">{item.desc}</p>
                </div>
              ))}
            </div>

            <p className="mt-10 border-t border-white/10 pt-6 text-[12px] leading-relaxed text-white/40">
              内容用于课程展示与原型验证，经过教学化整理；六维能力评分是便于比较的相对分值，不是实验测量结果。
            </p>
          </div>
        </motion.div>
      </section>

      {/* 结尾入口 */}
      <section className="mx-auto max-w-[1080px] px-5 pt-24 md:px-8 md:pt-32">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: EASE }}
        >
          <h2 className="mx-auto max-w-[720px] text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#1d1d1f] sm:text-[44px]">
            {STRAINS.length} 株菌，总有一株适合你的课题。
          </h2>
          <p className="mx-auto mt-4 max-w-[480px] text-[16px] leading-relaxed text-[#6e6e73] md:text-[17px]">
            可以进菌株阵容慢慢挑，也可以直接把需求告诉 AI，让它按条件推荐。
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            <button type="button" onClick={onOpenLineup} className="apple-pill apple-focus">
              浏览全部菌株
            </button>
            <button
              type="button"
              onClick={() => onOpenAI()}
              className="apple-link apple-focus inline-flex items-center gap-1 rounded-sm text-[16px]"
            >
              <Sparkles className="h-4 w-4" />
              试试 AI 选型
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
