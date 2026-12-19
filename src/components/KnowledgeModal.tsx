import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  BrainCircuit,
  Cpu,
  Database,
  FileText,
  Layers,
  Server,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import { EVIDENCE_COUNT, SCHEMA_FIELDS, type SchemaField } from '../data/schema';
import { REFERENCES } from '../data/references';
import { STRAINS } from '../data/strains';
import { useAppStore } from '../store/useAppStore';

const GROUP_ORDER: SchemaField['group'][] = ['基础标识', '生理生化', '安全与合规', '工程与应用', '能力与证据'];

const GROUP_DOT: Record<SchemaField['group'], string> = {
  基础标识: 'bg-bio-400',
  生理生化: 'bg-tech-400',
  安全与合规: 'bg-glow-400',
  工程与应用: 'bg-amber-400',
  能力与证据: 'bg-rose-400',
};

function FlowNode({
  icon: Icon,
  title,
  sub,
  accent = false,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  sub: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border px-3 py-2.5 ${
        accent
          ? 'border-bio-400/30 bg-bio-400/[0.08] shadow-[0_0_24px_-10px_rgba(34,211,238,0.6)]'
          : 'border-white/[0.08] bg-white/[0.03]'
      }`}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
          accent ? 'border-bio-400/35 bg-bio-400/10 text-bio-200' : 'border-white/10 bg-white/[0.04] text-slate-300'
        }`}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <div className="truncate text-[11.5px] font-semibold text-slate-100">{title}</div>
        <div className="mt-0.5 text-[10px] leading-snug text-slate-500">{sub}</div>
      </div>
    </div>
  );
}

function FlowArrow() {
  return (
    <div className="flex shrink-0 items-center justify-center text-slate-600">
      <ArrowDown className="h-4 w-4 sm:hidden" />
      <ArrowRight className="hidden h-4 w-4 sm:block" />
    </div>
  );
}

export default function KnowledgeModal() {
  const docsOpen = useAppStore((s) => s.docsOpen);
  const closeDocs = useAppStore((s) => s.closeDocs);

  useEffect(() => {
    if (!docsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDocs();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [docsOpen, closeDocs]);

  const grouped = GROUP_ORDER.map((group) => ({
    group,
    fields: SCHEMA_FIELDS.filter((f) => f.group === group),
  }));

  return (
    <AnimatePresence>
      {docsOpen && (
        <>
          <motion.div
            key="docs-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDocs}
            className="fixed inset-0 z-[65] bg-ink-950/75 backdrop-blur-md"
          />
          <motion.div
            key="docs-modal"
            initial={{ opacity: 0, y: 26, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            role="dialog"
            aria-modal="true"
            aria-label="知识库与数据说明"
            className="fixed inset-x-0 z-[65] mx-auto flex h-fit max-h-[92vh] w-[calc(100%-1.5rem)] max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-850/95 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)] backdrop-blur-2xl sm:w-[calc(100%-2.5rem)]"
            style={{ top: '4vh' }}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(480px_140px_at_25%_0%,rgba(34,211,238,0.14),transparent_65%),radial-gradient(420px_140px_at_85%_0%,rgba(129,140,248,0.15),transparent_65%)]" />

            {/* 头部 */}
            <div className="relative flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-tech-400/30 bg-gradient-to-br from-tech-400/25 to-bio-400/15 text-tech-200 shadow-[0_0_24px_-8px_rgba(129,140,248,0.8)]">
                  <Database className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-tight text-slate-50">知识库与数据说明</h2>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
                    Data Schema · Sources · Architecture · Extension
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDocs}
                aria-label="关闭知识库说明"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-400 transition hover:border-white/25 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 内容 */}
            <div className="relative min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {/* 定位 */}
              <section>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-bio-400/20 bg-bio-400/[0.06] p-3.5 sm:col-span-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-bio-100">
                      <Sparkles className="h-3.5 w-3.5 text-bio-300" />
                      系统定位
                    </div>
                    <p className="mt-2 text-[12px] leading-relaxed text-slate-300">
                      本系统是“<span className="text-slate-100">结构化菌株知识库 + RAG / AI 选型前端原型</span>”。
                      事实字段（革兰氏、氧需求、温度、pH、安全等级、产物等）全部来自本地结构化数据；
                      AI 层负责自然语言条件解析、候选排序解释与摘要生成，并通过 <span className="text-bio-200">[n] 证据角标</span> 追溯到字段级证据与文献。
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { label: '菌株', value: STRAINS.length, unit: '株' },
                      { label: 'Schema 字段', value: SCHEMA_FIELDS.length, unit: '项' },
                      { label: '证据条目', value: EVIDENCE_COUNT, unit: '条' },
                      { label: '参考文献', value: REFERENCES.length, unit: '篇' },
                    ].map((s) => (
                      <div key={s.label} className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5">
                        <div className="text-[10px] text-slate-500">{s.label}</div>
                        <div className="mt-1 flex items-baseline gap-1">
                          <span className="num-mono text-xl font-semibold text-slate-50">{s.value}</span>
                          <span className="text-[10px] text-slate-500">{s.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Schema */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Layers className="h-4 w-4 text-bio-300" />
                  <h3 className="text-sm font-semibold text-slate-100">数据 Schema（Strain）</h3>
                  <span className="font-mono text-[10px] text-slate-600">
                    src/types/strain.ts · {SCHEMA_FIELDS.length} fields
                  </span>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {grouped.map(({ group, fields }) => (
                    <div key={group} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3">
                      <div className="mb-2 flex items-center gap-2 px-1">
                        <span className={`h-1.5 w-1.5 rounded-full ${GROUP_DOT[group]}`} />
                        <span className="text-[11.5px] font-semibold text-slate-200">{group}</span>
                        <span className="font-mono text-[10px] text-slate-600">{fields.length}</span>
                      </div>
                      <div className="space-y-1">
                        {fields.map((f) => (
                          <div
                            key={f.name}
                            className="grid grid-cols-[auto_1fr] gap-x-3 rounded-lg px-2 py-1.5 transition hover:bg-white/[0.03]"
                          >
                            <span className="font-mono text-[11px] font-medium text-bio-200">{f.name}</span>
                            <span className="justify-self-end rounded border border-white/[0.06] bg-white/[0.03] px-1.5 py-px font-mono text-[9.5px] text-slate-400">
                              {f.type}
                            </span>
                            <p className="col-span-2 mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{f.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 数据来源 */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-tech-300" />
                  <h3 className="text-sm font-semibold text-slate-100">数据来源与证据规范</h3>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {[
                    {
                      title: '教材与专著（风格）',
                      body: '《微生物学教程（第 4 版）》《发酵工程（第 2 版）》《工业微生物学》等，用于革兰氏分类、生理生化、发酵工程与工业底盘基础字段。',
                    },
                    {
                      title: '菌种保藏中心条目（摘要）',
                      body: 'ATCC、BacDive、CBS-KNAW 等保藏条目摘要，用于菌株号、保藏号、培养条件、生物安全等级与 GRAS 属性。',
                    },
                    {
                      title: '专题综述（风格）',
                      body: '覆盖酵母分泌表达、芽孢杆菌细胞工厂、谷氨酸棒杆菌氨基酸发酵、链霉菌次级代谢、黑曲霉蛋白分泌、KT2440 环境修复等方向。',
                    },
                    {
                      title: '证据条目 evidence',
                      body: '每条 evidence 由 field（字段）、refId（文献编号）、text（证据说明）组成；点击界面中的 [n] 即可查看对应文献原文片段并人工确认。',
                    },
                  ].map((item) => (
                    <div key={item.title} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                        <ShieldCheck className="h-3.5 w-3.5 text-glow-300" />
                        {item.title}
                      </div>
                      <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">{item.body}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-100/80">
                  说明：内置参考文献与原文片段为课程演示而整理的规范化文本（非逐字引用）；正式研究、论文写作或实验设计请以原始文献、ATCC / BacDive / CGMCC 等官方条目与实验验证为准。
                </div>
              </section>

              {/* 扩展机制 */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-glow-300" />
                  <h3 className="text-sm font-semibold text-slate-100">扩展机制</h3>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <ol className="space-y-2">
                    {[
                      {
                        title: '追加菌株数据',
                        body: '在 src/data/strains.ts 的 STRAINS 中新增符合 Strain 类型的对象；页面统计、筛选、对比与 AI 检索会自动纳入。',
                      },
                      {
                        title: '补充证据与文献',
                        body: '在 src/data/references.ts 新增 Reference 与 snippet，并在菌株 evidence 中通过 refId 关联即可生成可点击的引用角标。',
                      },
                      {
                        title: '扩展自然语言规则',
                        body: '在 src/utils/matching.ts 的 RULES 中追加正则规则与权重，即可识别新的领域说法（如“耐高温”“产 PHA”）。',
                      },
                      {
                        title: '接入真实大模型',
                        body: '复制 .env.example 为 .env，填写 VITE_AI_BASE_URL / VITE_AI_API_KEY / VITE_AI_MODEL，重启后自动切换为 OpenAI-compatible 流式回答，无需改动界面。',
                      },
                    ].map((step, idx) => (
                      <li key={step.title} className="flex items-start gap-2.5">
                        <span className="num-mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-bio-400/30 bg-bio-400/10 text-[10px] font-semibold text-bio-300">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="text-xs font-medium text-slate-200">{step.title}</div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{step.body}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <pre className="overflow-x-auto rounded-2xl border border-white/[0.07] bg-ink-950/70 p-3.5 font-mono text-[10.5px] leading-relaxed text-slate-300">
{`// src/data/strains.ts —— 最小新增示例
{
  id: 'new-chassis',
  chineseName: '新型工业底盘',
  latinName: 'Genus species NEW01',
  strainCode: 'NEW01',
  category: '工业底盘',
  gram: '阳性', oxygen: '好氧',
  optimalTemp: '30℃', optimalPh: 'pH 6.8–7.2',
  media: ['LB'], biosafety: 'BSL-1',
  gras: true, geneticDifficulty: '中',
  genomeSequenced: true,
  applications: ['酶制剂'],
  products: ['目标产物'],
  pros: ['…'], cons: ['…'],
  deposit: 'ATCC XXXXX',
  tags: ['工业底盘', '分泌表达'],
  featureScores: {
    expression: 80, secretion: 90,
    robustness: 80, geneticTooling: 70,
    industrialMaturity: 85, foodSafety: 88,
  },
  evidence: [
    { field: '分泌能力', refId: 'REF-05', text: '…' },
  ],
}`}
                  </pre>
                </div>
              </section>

              {/* 架构图 */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Server className="h-4 w-4 text-bio-300" />
                  <h3 className="text-sm font-semibold text-slate-100">系统架构与生产环境迁移路径</h3>
                </div>

                <div className="space-y-3">
                  <div className="rounded-2xl border border-bio-400/20 bg-gradient-to-br from-bio-400/[0.06] to-transparent p-3.5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-semibold text-bio-100">当前演示 · 纯前端离线可运行</span>
                      <span className="rounded-full border border-glow-400/30 bg-glow-400/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-glow-300">
                        Offline Ready
                      </span>
                    </div>
                    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                      <FlowNode icon={Layers} title="React 视图层" sub="搜索 / 卡片 / 抽屉 / 对比 / 图表" />
                      <FlowArrow />
                      <FlowNode icon={Database} title="本地知识库" sub="strains.ts · references.ts" />
                      <FlowArrow />
                      <FlowNode icon={Cpu} title="规则检索引擎" sub="条件解析 · 过滤 · 加权排序" />
                      <FlowArrow />
                      <FlowNode icon={BrainCircuit} title="生成层" sub="Mock 流式 / 可选 LLM API" accent />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-tech-400/20 bg-gradient-to-br from-tech-400/[0.06] to-transparent p-3.5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-semibold text-tech-100">生产环境 · 可迁移架构</span>
                      <span className="rounded-full border border-tech-400/30 bg-tech-400/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-tech-300">
                        Scalable
                      </span>
                    </div>
                    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                      <FlowNode icon={Layers} title="React 前端" sub="同一套 UI 与交互协议" />
                      <FlowArrow />
                      <FlowNode icon={Server} title="API 网关 / BFF" sub="鉴权 · 限流 · SSE 流式转发" />
                      <FlowArrow />
                      <FlowNode icon={Database} title="检索服务" sub="PostgreSQL + pgvector / 向量库" />
                      <FlowArrow />
                      <FlowNode icon={BrainCircuit} title="LLM 编排层" sub="RAG Prompt · 引用回溯 · 审核" accent />
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 px-1 font-mono text-[9.5px] tracking-wide text-slate-500">
                      <span>STRUCTURED DB → strains / evidence / references</span>
                      <span className="text-slate-700">|</span>
                      <span>VECTOR INDEX → 字段级证据 embedding</span>
                      <span className="text-slate-700">|</span>
                      <span>HUMAN-IN-THE-LOOP → 字段确认与审计</span>
                    </div>
                  </div>
                </div>
              </section>

              <p className="text-center font-mono text-[9.5px] uppercase tracking-[0.2em] text-slate-600">
                BioStrain AI · Front-end RAG Prototype · Data Stored Locally
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
