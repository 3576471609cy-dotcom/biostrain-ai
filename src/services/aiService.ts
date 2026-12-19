import { getReference } from '../data/references';
import type {
  Citation,
  ChatMessage,
  ParsedFilters,
  RankedStrain,
  Strain,
} from '../types/strain';
import {
  hasAnyFilter,
  parseNaturalLanguageQuery,
  rankStrains,
} from '../utils/matching';

export { parseNaturalLanguageQuery };

/* -------------------------------------------------------------------------- */
/*                              运行模式检测                                   */
/* -------------------------------------------------------------------------- */

const env = import.meta.env;

export function getAIConfig() {
  return {
    baseUrl: (env.VITE_AI_BASE_URL as string | undefined)?.trim() ?? '',
    apiKey: (env.VITE_AI_API_KEY as string | undefined)?.trim() ?? '',
    model: (env.VITE_AI_MODEL as string | undefined)?.trim() ?? '',
  };
}

/** 仅当 Base URL、API Key 与模型名均已配置时启用在线 LLM */
export function isLLMConfigured(): boolean {
  const { baseUrl, apiKey, model } = getAIConfig();
  return Boolean(baseUrl && apiKey && model);
}

export function getAIModeLabel(): string {
  return isLLMConfigured() ? '在线 LLM 增强模式 · OpenAI-compatible' : 'AI 检索增强模式 · 本地知识库模拟';
}

/* -------------------------------------------------------------------------- */
/*                              检索与重排                                     */
/* -------------------------------------------------------------------------- */

export function retrieveAndRankStrains(filters: ParsedFilters, query: string): RankedStrain[] {
  return rankStrains(filters, query);
}

/* -------------------------------------------------------------------------- */
/*                              流式输出工具                                   */
/* -------------------------------------------------------------------------- */

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/** 将文本切成 1~4 字的 token，标点处附带更长停顿，模拟大模型打字机输出 */
async function mockStream(
  text: string,
  onToken: (token: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  let i = 0;
  while (i < text.length) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const size = 2 + Math.floor(Math.random() * 3);
    const token = text.slice(i, i + size);
    i += size;
    onToken(token);
    const pause = /[。！？\n]/.test(token) ? 70 : /[，、；：]/.test(token) ? 38 : 14;
    await sleep(pause, signal);
  }
}

/* -------------------------------------------------------------------------- */
/*                              引用与上下文                                   */
/* -------------------------------------------------------------------------- */

interface CitationDraft {
  strain: Strain;
  field: string;
  refId: string;
  text: string;
}

function toCitation(draft: CitationDraft, index: number): Citation {
  return {
    index,
    refId: draft.refId,
    strainId: draft.strain.id,
    field: draft.field,
    text: draft.text,
  };
}

/* -------------------------------------------------------------------------- */
/*                              Mock 回答生成                                  */
/* -------------------------------------------------------------------------- */

export interface AnswerResult {
  text: string;
  citations: Citation[];
  fromLLM: boolean;
}

function pickTop(ranked: RankedStrain[], n: number): RankedStrain[] {
  return ranked.slice(0, n);
}

function buildFallbackAnswer(query: string, ranked: RankedStrain[], selected: Strain[]): AnswerResult {
  const citations: Citation[] = [];
  const cite = (draft: CitationDraft): string => {
    const existing = citations.find((c) => c.refId === draft.refId && c.strainId === draft.strain.id);
    if (existing) return `[${existing.index}]`;
    const c = toCitation(draft, citations.length + 1);
    citations.push(c);
    return `[${c.index}]`;
  };

  const citeStrain = (strain: Strain, which: 0 | 1): string => {
    const ev = strain.evidence[which] ?? strain.evidence[0];
    if (!ev || !getReference(ev.refId)) return '';
    return cite({ strain, field: ev.field, refId: ev.refId, text: ev.text });
  };

  const lines: string[] = [];
  if (!ranked.length) {
    lines.push('### 选型结论');
    lines.push(
      `当前条件过于严格或存在冲突，本地知识库中没有完全符合「${query}」的菌株。建议减少限定条件（如放宽革兰氏类型、氧需求或 GRAS 要求）后重试。`,
    );
    if (selected.length) {
      lines.push('');
      lines.push('### 已选对比菌株');
      lines.push(selected.map((s) => `- **${s.chineseName}**（${s.category}，${s.gram}，${s.oxygen}）`).join('\n'));
    }
    lines.push('');
    lines.push('> 结果仅供选型参考，需核对原始资料与实验验证。');
    return { text: lines.join('\n'), citations, fromLLM: false };
  }

  const top = pickTop(ranked, Math.min(3, ranked.length));
  const [first, second] = top;

  lines.push('### 选型结论');
  lines.push(
    `针对「${query}」，本地知识库共检索到 **${ranked.length}** 株符合硬性条件的菌株。综合排序优先推荐 **${first.strain.chineseName}**（匹配度 ${first.matchScore}）${
      second ? `，其次为 **${second.strain.chineseName}**（匹配度 ${second.matchScore}）` : ''
    }。${citeStrain(first.strain, 0)}`,
  );

  lines.push('');
  lines.push('### 推荐理由');
  top.forEach((item, idx) => {
    const s = item.strain;
    const reasonText = item.matchedReasons.slice(0, 6).join('；') || '符合当前筛选条件';
    lines.push(
      `${idx + 1}. **${s.chineseName}**（*${s.latinName}*，${s.strainCode}）· 匹配度 ${item.matchScore}`,
    );
    lines.push(`   - 匹配点：${reasonText}。`);
    lines.push(
      `   - 生理参数：${s.oxygen}，最适 ${s.optimalTemp} / ${s.optimalPh}，培养基 ${s.media.join('、')}。`,
    );
    lines.push(`   - 代表产物：${s.products.join('、')}。`);
    lines.push(
      `   - 能力画像：${s.featureScores.secretion >= 85 ? '分泌能力突出' : '综合能力均衡'}（分泌 ${s.featureScores.secretion}、工业成熟度 ${s.featureScores.industrialMaturity}、遗传工具 ${s.featureScores.geneticTooling}）。`,
    );
  });

  if (selected.length) {
    lines.push('');
    lines.push('### 已选对比菌株速览');
    for (const s of selected) {
      lines.push(
        `- **${s.chineseName}**：${s.gram} / ${s.oxygen} / ${s.biosafety}${s.gras ? ' / GRAS' : ''}，遗传操作${s.geneticDifficulty}，代表产物 ${s.products.slice(0, 2).join('、')}。`,
      );
    }
  }

  lines.push('');
  lines.push('### 风险与局限');
  top.forEach((item) => {
    const s = item.strain;
    const c = citeStrain(s, 1);
    lines.push(`- **${s.chineseName}**：${s.cons.join('；')}。${c}`);
    if (item.missingReasons.length) {
      lines.push(`  - 需留意：${item.missingReasons.slice(0, 2).join('；')}。`);
    }
  });

  lines.push('');
  lines.push('### 参考来源');
  citations.forEach((c) => {
    const ref = getReference(c.refId);
    if (!ref) return;
    lines.push(`- [${c.index}] ${ref.title}，${ref.source}，${ref.year}。`);
  });

  lines.push('');
  lines.push('> 结果仅供选型参考，需核对原始资料与实验验证。');

  return { text: lines.join('\n'), citations, fromLLM: false };
}

/** 保留给需要同步获取 Mock 文本的场景（如导出 / 调试） */
export function buildMockAnswer(
  query: string,
  ranked: RankedStrain[],
  selectedStrains: Strain[] = [],
): AnswerResult {
  return buildFallbackAnswer(query, ranked, selectedStrains);
}

/* -------------------------------------------------------------------------- */
/*                              真实 LLM 调用                                  */
/* -------------------------------------------------------------------------- */

function buildRagMessages(
  query: string,
  ranked: RankedStrain[],
  selected: Strain[],
): { messages: { role: 'system' | 'user' | 'assistant'; content: string }[]; citations: Citation[] } {
  const top = pickTop(ranked, 3);
  const citations: Citation[] = [];
  const evidenceBlocks: string[] = [];

  top.forEach(({ strain }) => {
    strain.evidence.slice(0, 2).forEach((ev) => {
      const ref = getReference(ev.refId);
      if (!ref) return;
      const c = toCitation({ strain, field: ev.field, refId: ev.refId, text: ev.text }, citations.length + 1);
      citations.push(c);
      evidenceBlocks.push(
        `[${c.index}] 菌株：${strain.chineseName}｜字段：${ev.field}｜文献：${ref.title}（${ref.source}，${ref.year}）｜原文：${ref.snippet}｜证据说明：${ev.text}`,
      );
    });
  });

  const strainContext = top
    .map(({ strain, matchScore, matchedReasons, missingReasons }, i) => {
      const s = strain;
      return [
        `候选 ${i + 1}：${s.chineseName} (${s.latinName}) ${s.strainCode}，匹配度 ${matchScore}`,
        `  分类：${s.category}；革兰氏：${s.gram}；氧需求：${s.oxygen}；温度：${s.optimalTemp}；pH：${s.optimalPh}；培养基：${s.media.join(', ')}`,
        `  安全：${s.biosafety}${s.gras ? ' / GRAS' : ' / 非 GRAS'}；遗传难度：${s.geneticDifficulty}；保藏：${s.deposit}`,
        `  应用：${s.applications.join('、')}；产物：${s.products.join('、')}`,
        `  优点：${s.pros.join('；')}；缺点：${s.cons.join('；')}`,
        `  能力评分：${JSON.stringify(s.featureScores)}`,
        `  命中理由：${matchedReasons.join('；') || '无'}`,
        `  未覆盖点：${missingReasons.join('；') || '无'}`,
      ].join('\n');
    })
    .join('\n\n');

  const filterSummary = hasAnyFilter(parseNaturalLanguageQuery(query))
    ? JSON.stringify(parseNaturalLanguageQuery(query).explainTags ?? [])
    : '未识别到明确结构化条件';

  const system = [
    '你是 BioStrain AI，一名严谨的生物工程菌株选型助手。',
    '只能依据提供的“检索结果”和“证据片段”回答，不得编造不存在的菌株、参数或文献。',
    '回答使用中文 Markdown，结构为：### 选型结论 / ### 推荐理由 / ### 风险与局限 / ### 参考来源。',
    '在引用证据时使用 [n] 角标（n 为证据编号），不要使用其他引用格式。',
    '最后必须附上一行：> 结果仅供选型参考，需核对原始资料与实验验证。',
  ].join('\n');

  const user = [
    `用户问题：${query}`,
    `解析条件：${filterSummary}`,
    selected.length
      ? `用户已加入对比的菌株：${selected.map((s) => s.chineseName).join('、')}`
      : '用户尚未选择对比菌株。',
    '',
    '检索结果（按匹配度排序）：',
    strainContext || '无符合条件的菌株。',
    '',
    '证据片段：',
    evidenceBlocks.join('\n') || '无可用证据片段。',
  ].join('\n');

  return {
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    citations,
  };
}

async function callOpenAICompatibleStream(
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  onToken: (token: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const { baseUrl, apiKey, model } = getAIConfig();
  const url = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.3,
      stream: true,
    }),
    signal,
  });

  if (!response.ok || !response.body) {
    const detail = await response.text().catch(() => '');
    throw new Error(`LLM 请求失败：HTTP ${response.status} ${detail.slice(0, 160)}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  const handleLine = (rawLine: string) => {
    const line = rawLine.trim();
    if (!line.startsWith('data:')) return;
    const payload = line.slice(5).trim();
    if (!payload || payload === '[DONE]') return;
    try {
      const json = JSON.parse(payload);
      const token: string | undefined =
        json?.choices?.[0]?.delta?.content ?? json?.choices?.[0]?.message?.content;
      if (token) onToken(token);
    } catch {
      // 忽略无法解析的 SSE 行
    }
  };

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    lines.forEach(handleLine);
  }
  if (buffer) handleLine(buffer);
}

/* -------------------------------------------------------------------------- */
/*                              对外主入口                                     */
/* -------------------------------------------------------------------------- */

/**
 * 生成 AI 选型回答并以流式 token 回调输出。
 * 未配置真实 LLM 时走本地 Mock；配置后调用 OpenAI-compatible 接口，失败自动回退 Mock。
 */
export async function generateAnswerStream(
  query: string,
  ranked: RankedStrain[],
  selectedStrains: Strain[] = [],
  onToken: (token: string) => void = () => {},
  signal?: AbortSignal,
): Promise<AnswerResult> {
  if (isLLMConfigured()) {
    const { messages, citations } = buildRagMessages(query, ranked, selectedStrains);
    let emitted = false;
    try {
      await callOpenAICompatibleStream(
        messages,
        (token) => {
          emitted = true;
          onToken(token);
        },
        signal,
      );
      const suffix = '\n\n> 结果仅供选型参考，需核对原始资料与实验验证。';
      onToken(suffix);
      // 在线模式下的完整文本由 store 累加，这里返回空 text 占位
      return { text: '', citations, fromLLM: true };
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') throw err;
      if (!emitted) {
        const notice = '（在线模型调用失败，已自动切换为本地知识库模拟）\n\n';
        onToken(notice);
        const fallback = buildFallbackAnswer(query, ranked, selectedStrains);
        await mockStream(fallback.text, onToken, signal);
        return fallback;
      }
      throw err;
    }
  }

  const result = buildFallbackAnswer(query, ranked, selectedStrains);
  await mockStream(result.text, onToken, signal);
  return result;
}

export interface FollowUpContext {
  query: string;
  ranked: RankedStrain[];
  selectedStrains?: Strain[];
  filters?: ParsedFilters | null;
}

function buildFollowUpMock(question: string, ctx: FollowUpContext): AnswerResult {
  const citations: Citation[] = [];
  const cite = (draft: CitationDraft): string => {
    const existing = citations.find((c) => c.refId === draft.refId && c.strainId === draft.strain.id);
    if (existing) return `[${existing.index}]`;
    const c = toCitation(draft, citations.length + 1);
    citations.push(c);
    return `[${c.index}]`;
  };
  const citeStrain = (strain: Strain, which: 0 | 1): string => {
    const ev = strain.evidence[which] ?? strain.evidence[0];
    if (!ev || !getReference(ev.refId)) return '';
    return cite({ strain, field: ev.field, refId: ev.refId, text: ev.text });
  };

  const pool = (ctx.selectedStrains?.length ? ctx.selectedStrains : ctx.ranked.slice(0, 3).map((r) => r.strain));
  const top = pool.slice(0, 3);
  const q = question.trim();
  const lines: string[] = [];

  if (!top.length) {
    lines.push('当前上下文里还没有可分析的菌株。请先在上方输入选型需求，或直接点击示例问题。');
    return { text: lines.join('\n'), citations, fromLLM: false };
  }

  const names = top.map((s) => `**${s.chineseName}**`).join('、');

  if (/缺点|风险|局限|注意|坑|不足|问题/.test(q)) {
    lines.push('### 风险与注意事项');
    top.forEach((s) => {
      lines.push(`- **${s.chineseName}**：${s.cons.join('；')}。${citeStrain(s, 1)}`);
      lines.push(`  - 安全与操作：${s.biosafety}${s.gras ? ' / GRAS，可作为食品级宿主' : ' / 非 GRAS，食品与医药应用需额外评估'}；遗传操作难度为“${s.geneticDifficulty}”。`);
    });
    lines.push('');
    lines.push('> 结果仅供选型参考，需核对原始资料与实验验证。');
  } else if (/培养|温度|pH|pH值|培养基|条件|怎么养|发酵条件/.test(q)) {
    lines.push('### 培养条件速览');
    top.forEach((s) => {
      lines.push(
        `- **${s.chineseName}**：${s.oxygen}，最适温度 ${s.optimalTemp}，最适 ${s.optimalPh}，常用培养基 ${s.media.join('、')}。${citeStrain(s, 0)}`,
      );
    });
    lines.push('');
    lines.push('实操时建议结合溶氧、接种量与诱导时机做小试验证，尤其是好氧高密度发酵体系。');
    lines.push('');
    lines.push('> 结果仅供选型参考，需核对原始资料与实验验证。');
  } else if (/对比|区别|差异|哪个好|怎么选|比较/.test(q)) {
    lines.push('### 候选菌株对比要点');
    top.forEach((s, i) => {
      const f = s.featureScores;
      lines.push(
        `${i + 1}. **${s.chineseName}**：${s.gram} / ${s.oxygen}，遗传操作${s.geneticDifficulty}；表达 ${f.expression}、分泌 ${f.secretion}、工业成熟 ${f.industrialMaturity}、食品安全 ${f.foodSafety}${s.gras ? '（GRAS）' : ''}。`,
      );
    });
    lines.push('');
    lines.push(
      `- 若优先看分泌与工业放大，关注 ${top
        .slice()
        .sort((a, b) => b.featureScores.secretion - a.featureScores.secretion)
        .slice(0, 1)
        .map((s) => `**${s.chineseName}**`)
        .join('')}；若优先看遗传改造便利性，则看 ${top
        .slice()
        .sort((a, b) => b.featureScores.geneticTooling - a.featureScores.geneticTooling)
        .slice(0, 1)
        .map((s) => `**${s.chineseName}**`)
        .join('')}。`,
    );
    lines.push(`- 建议在“多菌株对比矩阵”中查看差异高亮与雷达图，再做最终取舍。`);
    lines.push('');
    lines.push('> 结果仅供选型参考，需核对原始资料与实验验证。');
  } else if (/遗传|改造|工具|编辑|敲除|转化|质粒/.test(q)) {
    lines.push('### 遗传操作与改造提示');
    top.forEach((s) => {
      lines.push(
        `- **${s.chineseName}**：遗传操作难度“${s.geneticDifficulty}”（工具成熟度 ${s.featureScores.geneticTooling}/100）；常见标签：${s.tags.slice(0, 4).join('、')}。${citeStrain(s, 0)}`,
      );
      lines.push(`  - 注意：${s.cons[0]}。`);
    });
    lines.push('');
    lines.push('> 结果仅供选型参考，需核对原始资料与实验验证。');
  } else if (/安全|gras|食品|内毒素|生物安全/i.test(q)) {
    lines.push('### 安全性与合规视角');
    top.forEach((s) => {
      lines.push(
        `- **${s.chineseName}**：${s.biosafety}，${s.gras ? 'GRAS（一般认为安全）' : '非 GRAS'}，革兰氏类型为${s.gram}。${citeStrain(s, 1)}`,
      );
    });
    lines.push('');
    lines.push('食品或医药相关应用还需结合内毒素、致敏性与法规要求做额外评估。');
    lines.push('');
    lines.push('> 结果仅供选型参考，需核对原始资料与实验验证。');
  } else if (/为什么|理由|原因|凭什么|为何/.test(q)) {
    lines.push('### 推荐依据');
    const rankedTop = ctx.ranked.length ? ctx.ranked.slice(0, 3) : top.map((s) => ({ strain: s, matchScore: 0, matchedReasons: [], missingReasons: [] }));
    rankedTop.forEach((r, i) => {
      lines.push(
        `${i + 1}. **${r.strain.chineseName}**（匹配度 ${r.matchScore}）：${r.matchedReasons.slice(0, 5).join('；') || '符合当前筛选条件'}。${citeStrain(r.strain, 0)}`,
      );
    });
    lines.push('');
    lines.push('> 结果仅供选型参考，需核对原始资料与实验验证。');
  } else {
    lines.push('### 基于当前菌株的回答');
    lines.push(`围绕「${q}」，当前上下文中最相关的菌株是 ${names}。结合知识库字段，可先关注以下信息：`);
    top.forEach((s) => {
      const f = s.featureScores;
      lines.push(
        `- **${s.chineseName}**：${s.gram} / ${s.oxygen}，最适 ${s.optimalTemp}、${s.optimalPh}；代表产物 ${s.products.slice(0, 2).join('、')}；表达 ${f.expression}、分泌 ${f.secretion}、工业成熟 ${f.industrialMaturity}。${citeStrain(s, 0)}`,
      );
    });
    lines.push('');
    lines.push('你可以继续追问“它们的缺点是什么”“培养条件如何”“遗传改造难度大吗”，或把菌株加入对比查看差异矩阵。');
    lines.push('');
    lines.push('> 结果仅供选型参考，需核对原始资料与实验验证。');
  }

  // 保证引用的文献都能在参考来源里找到
  if (citations.length) {
    lines.push('');
    lines.push('### 参考来源');
    citations.forEach((c) => {
      const ref = getReference(c.refId);
      if (ref) lines.push(`- [${c.index}] ${ref.title}，${ref.source}，${ref.year}。`);
    });
  }

  return { text: lines.join('\n'), citations, fromLLM: false };
}

const FOLLOW_UP_SYSTEM_PROMPT = [
  '你是 BioStrain AI，一名严谨的生物工程菌株选型助手。',
  '请仅根据提供的菌株上下文与证据片段回答用户的追问，使用中文 Markdown，简洁分点。',
  '引用证据时使用 [n] 角标，不要编造不存在的参数或文献。',
  '结尾附上：> 结果仅供选型参考，需核对原始资料与实验验证。',
].join('\n');

/**
 * 基于当前检索 / 选中上下文回答追问，同样支持流式输出。
 */
export async function askFollowUp(
  question: string,
  context: FollowUpContext,
  onToken: (token: string) => void = () => {},
  signal?: AbortSignal,
): Promise<AnswerResult> {
  if (isLLMConfigured()) {
    const pool = context.selectedStrains?.length
      ? context.selectedStrains
      : context.ranked.slice(0, 3).map((r) => r.strain);
    const citations: Citation[] = [];
    const evidenceBlocks: string[] = [];
    pool.slice(0, 3).forEach((strain) => {
      strain.evidence.slice(0, 2).forEach((ev) => {
        const ref = getReference(ev.refId);
        if (!ref) return;
        const c = toCitation({ strain, field: ev.field, refId: ev.refId, text: ev.text }, citations.length + 1);
        citations.push(c);
        evidenceBlocks.push(`[${c.index}] ${strain.chineseName}｜${ev.field}｜${ref.title}：${ref.snippet}`);
      });
    });
    const strainText = pool
      .slice(0, 4)
      .map(
        (s) =>
          `${s.chineseName} (${s.latinName})：${s.gram}/${s.oxygen}/${s.biosafety}${s.gras ? '/GRAS' : ''}，温度 ${s.optimalTemp}，${s.optimalPh}，培养基 ${s.media.join(',')}，遗传难度 ${s.geneticDifficulty}，产物 ${s.products.join('、')}，优点 ${s.pros.join('；')}，缺点 ${s.cons.join('；')}`,
      )
      .join('\n');

    const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
      { role: 'system', content: FOLLOW_UP_SYSTEM_PROMPT },
      {
        role: 'user',
        content: `原始选型问题：${context.query || '（未指定）'}\n\n当前上下文菌株：\n${strainText}\n\n证据片段：\n${evidenceBlocks.join('\n') || '无'}\n\n追问：${question}`,
      },
    ];

    let emitted = false;
    try {
      await callOpenAICompatibleStream(
        messages,
        (token) => {
          emitted = true;
          onToken(token);
        },
        signal,
      );
      return { text: '', citations, fromLLM: true };
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') throw err;
      if (!emitted) {
        onToken('（在线模型调用失败，已自动切换为本地知识库模拟）\n\n');
        const fallback = buildFollowUpMock(question, context);
        await mockStream(fallback.text, onToken, signal);
        return fallback;
      }
      throw err;
    }
  }

  const result = buildFollowUpMock(question, context);
  await mockStream(result.text, onToken, signal);
  return result;
}

/** 未使用参数占位：保留 ChatMessage 类型导出，便于外部按需引用 */
export type { ChatMessage };
