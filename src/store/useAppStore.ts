import { create } from 'zustand';
import { getReference } from '../data/references';
import { STRAINS } from '../data/strains';
import {
  askFollowUp,
  buildMockAnswer,
  generateAnswerStream,
  isLLMConfigured,
  parseNaturalLanguageQuery,
  retrieveAndRankStrains,
} from '../services/aiService';
import type {
  BiosafetyLevel,
  ChatMessage,
  Citation,
  EvidenceTarget,
  GeneticDifficulty,
  GramType,
  ManualFilters,
  OxygenType,
  ParsedFilters,
  RagStep,
  RankedStrain,
  StrainCategory,
} from '../types/strain';
import {
  EMPTY_MANUAL_FILTERS,
  baselineRanking,
  combineFilters,
  rankStrains,
  sortRanked,
} from '../utils/matching';

export type SortMode = 'match' | 'temp' | 'difficulty';
export type AIStatus = 'idle' | 'parsing' | 'retrieving' | 'ranking' | 'generating' | 'done';

export const MAX_COMPARE = 4;

let messageSeq = 0;
let activeController: AbortController | null = null;

function nextId(prefix: string): string {
  messageSeq += 1;
  return `${prefix}-${Date.now()}-${messageSeq}`;
}

function makeSteps(overrides: Partial<Record<number, Partial<RagStep>>> = {}): RagStep[] {
  const base: RagStep[] = [
    { id: 'parse', label: '解析意图', detail: '抽取革兰氏、氧需求、安全等级等结构化条件', status: 'pending' },
    { id: 'retrieve', label: '检索菌株库', detail: '在 10 株内置菌株中执行硬性条件过滤', status: 'pending' },
    { id: 'rank', label: '规则匹配与重排', detail: '按应用 / 关键词 / 能力维度加权计算匹配度', status: 'pending' },
    { id: 'generate', label: '生成选型建议', detail: '组织推荐理由、风险提示与证据引用', status: 'pending' },
  ];
  return base.map((step, i) => ({ ...step, ...(overrides[i] ?? {}) }));
}

function abortableSleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

function deriveRanked(state: AppState): RankedStrain[] {
  const combined = state.parsed ? combineFilters(state.parsed, state.manual) : null;
  const hasSearchFilters = Boolean(
    state.parsed ||
      state.manual.gram.length ||
      state.manual.oxygen.length ||
      state.manual.biosafety.length ||
      state.manual.gras !== 'all' ||
      state.manual.geneticDifficulty.length ||
      state.manual.applications.length ||
      state.manual.category,
  );
  if (combined && hasSearchFilters) {
    return rankStrains(combined, state.activeQuery);
  }
  return baselineRanking();
}

/** 供组件直接订阅的派生选择器：返回当前过滤 + 排序后的菌株列表 */
export function selectVisibleStrains(state: AppState): { list: RankedStrain[]; isSearching: boolean } {
  const combined = state.parsed ? combineFilters(state.parsed, state.manual) : null;
  const manualActive = Boolean(
    state.manual.gram.length ||
      state.manual.oxygen.length ||
      state.manual.biosafety.length ||
      state.manual.gras !== 'all' ||
      state.manual.geneticDifficulty.length ||
      state.manual.applications.length ||
      state.manual.category,
  );
  const isSearching = Boolean(state.activeQuery.trim() || manualActive);
  const ranked = combined && isSearching ? rankStrains(combined, state.activeQuery) : baselineRanking();
  const sorted = sortRanked(ranked, state.sort);
  return { list: sorted, isSearching };
}

export interface AppState {
  /* 搜索与筛选 */
  queryInput: string;
  activeQuery: string;
  parsed: ParsedFilters | null;
  manual: ManualFilters;
  sort: SortMode;
  /* 对比 */
  compareIds: string[];
  /* 弹层 */
  drawerStrainId: string | null;
  evidenceTarget: EvidenceTarget | null;
  compareOpen: boolean;
  docsOpen: boolean;
  /* AI 面板 */
  messages: ChatMessage[];
  ragSteps: RagStep[];
  aiStatus: AIStatus;
  isAnswering: boolean;
  hasSearched: boolean;
  aiError: string | null;
  llmMode: boolean;

  /* 动作 */
  setQueryInput: (value: string) => void;
  submitSearch: (rawQuery?: string) => Promise<void>;
  runFollowUp: (question: string) => Promise<void>;
  stopGenerating: () => void;
  toggleManualOption: <K extends 'gram' | 'oxygen' | 'biosafety' | 'geneticDifficulty' | 'applications' | 'category'>(
    key: K,
    value: K extends 'category' ? StrainCategory : string,
  ) => void;
  setGras: (value: ManualFilters['gras']) => void;
  resetManualFilters: () => void;
  clearSearch: () => void;
  resetAll: () => void;
  setSort: (sort: SortMode) => void;
  addToCompare: (id: string) => void;
  removeFromCompare: (id: string) => void;
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  openStrain: (id: string) => void;
  closeStrain: () => void;
  openEvidence: (target: EvidenceTarget) => void;
  closeEvidence: () => void;
  openCompare: () => void;
  closeCompare: () => void;
  openDocs: () => void;
  closeDocs: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  queryInput: '',
  activeQuery: '',
  parsed: null,
  manual: { ...EMPTY_MANUAL_FILTERS },
  sort: 'match',
  compareIds: [],
  drawerStrainId: null,
  evidenceTarget: null,
  compareOpen: false,
  docsOpen: false,
  messages: [],
  ragSteps: makeSteps(),
  aiStatus: 'idle',
  isAnswering: false,
  hasSearched: false,
  aiError: null,
  llmMode: isLLMConfigured(),

  setQueryInput: (value) => set({ queryInput: value }),

  submitSearch: async (rawQuery) => {
    const text = (rawQuery ?? get().queryInput).trim();
    if (!text) {
      get().clearSearch();
      return;
    }

    activeController?.abort();
    const controller = new AbortController();
    activeController = controller;
    const { signal } = controller;

    const parsed = parseNaturalLanguageQuery(text);
    const state = get();
    const combined = combineFilters(parsed, state.manual);
    const ranked = retrieveAndRankStrains(combined, text);
    const selectedStrains = state.compareIds
      .map((id) => STRAINS.find((s) => s.id === id))
      .filter((s): s is (typeof STRAINS)[number] => Boolean(s));

    const userMessage: ChatMessage = {
      id: nextId('user'),
      role: 'user',
      content: text,
      createdAt: Date.now(),
    };
    const assistantId = nextId('assistant');

    set({
      queryInput: text,
      activeQuery: text,
      parsed,
      hasSearched: true,
      aiError: null,
      isAnswering: true,
      aiStatus: 'parsing',
      ragSteps: makeSteps({ 0: { status: 'running' } }),
      messages: [userMessage],
    });

    try {
      await abortableSleep(480, signal);
      set({
        aiStatus: 'retrieving',
        ragSteps: makeSteps({
          0: { status: 'done', detail: parsed.explainTags?.length ? `已抽取 ${parsed.explainTags.length} 组结构化条件` : '未识别到明确条件，转入语义关键词检索' },
          1: { status: 'running' },
        }),
      });
      await abortableSleep(520, signal);
      set({
        aiStatus: 'ranking',
        ragSteps: makeSteps({
          0: { status: 'done', detail: parsed.explainTags?.length ? `已抽取 ${parsed.explainTags.length} 组结构化条件` : '未识别到明确条件，转入语义关键词检索' },
          1: { status: 'done', detail: `命中 ${ranked.length} 株候选菌株` },
          2: {
            status: 'running',
            detail: ranked.length
              ? `最高匹配度 ${ranked[0].matchScore} 分 · ${ranked[0].strain.chineseName}`
              : '没有菌株通过全部硬性条件',
          },
        }),
      });
      await abortableSleep(420, signal);

      let previewCitations: Citation[] = [];
      if (!isLLMConfigured()) {
        previewCitations = buildMockAnswer(text, ranked, selectedStrains).citations;
      }

      const assistantMessage: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        streaming: true,
        fromLLM: isLLMConfigured(),
        citations: previewCitations,
        createdAt: Date.now(),
      };

      set((s) => ({
        aiStatus: 'generating',
        messages: [...s.messages, assistantMessage],
        ragSteps: makeSteps({
          0: { status: 'done', detail: parsed.explainTags?.length ? `已抽取 ${parsed.explainTags.length} 组结构化条件` : '未识别到明确条件，转入语义关键词检索' },
          1: { status: 'done', detail: `命中 ${ranked.length} 株候选菌株` },
          2: {
            status: 'done',
            detail: ranked.length
              ? `最高匹配度 ${ranked[0].matchScore} 分 · ${ranked[0].strain.chineseName}`
              : '没有菌株通过全部硬性条件',
          },
          3: { status: 'running' },
        }),
      }));

      const result = await generateAnswerStream(
        text,
        ranked,
        selectedStrains,
        (token) => {
          set((s) => ({
            messages: s.messages.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + token } : m,
            ),
          }));
        },
        signal,
      );

      if (signal.aborted) return;

      set((s) => ({
        isAnswering: false,
        aiStatus: 'done',
        ragSteps: makeSteps({
          0: { status: 'done', detail: parsed.explainTags?.length ? `已抽取 ${parsed.explainTags.length} 组结构化条件` : '未识别到明确条件，转入语义关键词检索' },
          1: { status: 'done', detail: `命中 ${ranked.length} 株候选菌株` },
          2: {
            status: 'done',
            detail: ranked.length
              ? `最高匹配度 ${ranked[0].matchScore} 分 · ${ranked[0].strain.chineseName}`
              : '没有菌株通过全部硬性条件',
          },
          3: { status: 'done', detail: result.fromLLM ? '在线模型已生成选型建议' : '已生成本地知识库选型建议' },
        }),
        messages: s.messages.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: m.content || result.text,
                streaming: false,
                fromLLM: result.fromLLM,
                citations: result.citations.length ? result.citations : previewCitations,
              }
            : m,
        ),
      }));
    } catch (err) {
      if ((err as Error)?.name === 'AbortError' || signal.aborted) return;
      set({
        isAnswering: false,
        aiStatus: 'done',
        aiError: err instanceof Error ? err.message : 'AI 生成失败，请稍后重试',
        ragSteps: get().ragSteps.map((s) => (s.status === 'running' ? { ...s, status: 'done' } : s)),
        messages: get().messages.map((m) => (m.streaming ? { ...m, streaming: false } : m)),
      });
    }
  },

  runFollowUp: async (question) => {
    const text = question.trim();
    if (!text || get().isAnswering) return;

    // 尚未检索过：将输入视为新的选型查询
    if (!get().hasSearched) {
      await get().submitSearch(text);
      return;
    }

    activeController?.abort();
    const controller = new AbortController();
    activeController = controller;
    const { signal } = controller;

    const state = get();
    const ranked = deriveRanked(state);
    const selectedStrains = state.compareIds
      .map((id) => STRAINS.find((s) => s.id === id))
      .filter((s): s is (typeof STRAINS)[number] => Boolean(s));

    const userMessage: ChatMessage = {
      id: nextId('user'),
      role: 'user',
      content: text,
      createdAt: Date.now(),
    };
    const assistantId = nextId('assistant');

    set((s) => ({
      isAnswering: true,
      aiStatus: 'generating',
      aiError: null,
      messages: [
        ...s.messages,
        userMessage,
        {
          id: assistantId,
          role: 'assistant',
          content: '',
          streaming: true,
          fromLLM: isLLMConfigured(),
          citations: [],
          createdAt: Date.now(),
        },
      ],
    }));

    try {
      const result = await askFollowUp(
        text,
        { query: state.activeQuery, ranked, selectedStrains, filters: state.parsed },
        (token) => {
          set((s) => ({
            messages: s.messages.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + token } : m,
            ),
          }));
        },
        signal,
      );
      if (signal.aborted) return;
      set((s) => ({
        isAnswering: false,
        aiStatus: 'done',
        messages: s.messages.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: m.content || result.text,
                streaming: false,
                fromLLM: result.fromLLM,
                citations: result.citations,
              }
            : m,
        ),
      }));
    } catch (err) {
      if ((err as Error)?.name === 'AbortError' || signal.aborted) return;
      set({
        isAnswering: false,
        aiStatus: 'done',
        aiError: err instanceof Error ? err.message : '追问生成失败，请稍后重试',
        messages: get().messages.map((m) => (m.streaming ? { ...m, streaming: false } : m)),
      });
    }
  },

  stopGenerating: () => {
    if (!get().isAnswering) return;
    activeController?.abort();
    activeController = null;
    set((s) => ({
      isAnswering: false,
      aiStatus: s.hasSearched ? 'done' : 'idle',
      ragSteps: s.ragSteps.map((step) => (step.status === 'running' ? { ...step, status: 'done' } : step)),
      messages: s.messages.map((m) => (m.streaming ? { ...m, streaming: false } : m)),
    }));
  },

  toggleManualOption: (key, value) => {
    set((s) => {
      if (key === 'category') {
        const next = s.manual.category === value ? null : (value as StrainCategory);
        return { manual: { ...s.manual, category: next } };
      }
      const list = s.manual[key] as string[];
      const exists = list.includes(value);
      const nextList = exists ? list.filter((v) => v !== value) : [...list, value];
      return {
        manual: {
          ...s.manual,
          [key]: nextList,
        } as ManualFilters,
      };
    });
  },

  setGras: (value) => set((s) => ({ manual: { ...s.manual, gras: value } })),

  resetManualFilters: () =>
    set((s) => ({
      manual: { ...EMPTY_MANUAL_FILTERS },
      sort: 'match',
      // 保留手动对比与搜索，仅重置侧栏筛选
      queryInput: s.queryInput,
    })),

  clearSearch: () => {
    activeController?.abort();
    activeController = null;
    set({
      queryInput: '',
      activeQuery: '',
      parsed: null,
      hasSearched: false,
      messages: [],
      ragSteps: makeSteps(),
      aiStatus: 'idle',
      isAnswering: false,
      aiError: null,
    });
  },

  resetAll: () => {
    activeController?.abort();
    activeController = null;
    set({
      queryInput: '',
      activeQuery: '',
      parsed: null,
      manual: { ...EMPTY_MANUAL_FILTERS },
      sort: 'match',
      hasSearched: false,
      messages: [],
      ragSteps: makeSteps(),
      aiStatus: 'idle',
      isAnswering: false,
      aiError: null,
    });
  },

  setSort: (sort) => set({ sort }),

  addToCompare: (id) => {
    set((s) => {
      if (s.compareIds.includes(id) || s.compareIds.length >= MAX_COMPARE) return s;
      return { compareIds: [...s.compareIds, id] };
    });
  },

  removeFromCompare: (id) =>
    set((s) => ({ compareIds: s.compareIds.filter((x) => x !== id) })),

  toggleCompare: (id) => {
    const exists = get().compareIds.includes(id);
    if (exists) get().removeFromCompare(id);
    else get().addToCompare(id);
  },

  clearCompare: () => set({ compareIds: [] }),

  openStrain: (id) => set({ drawerStrainId: id }),
  closeStrain: () => set({ drawerStrainId: null }),

  openEvidence: (target) => set({ evidenceTarget: target }),
  closeEvidence: () => set({ evidenceTarget: null }),

  openCompare: () => set({ compareOpen: true }),
  closeCompare: () => set({ compareOpen: false }),

  openDocs: () => set({ docsOpen: true }),
  closeDocs: () => set({ docsOpen: false }),
}));

/** 为证据抽屉补全所属菌株名称等展示信息 */
export function resolveEvidence(target: EvidenceTarget) {
  const strain = target.strainId ? STRAINS.find((s) => s.id === target.strainId) : undefined;
  const reference = getReference(target.refId);
  const evidence = strain?.evidence.find(
    (ev) => ev.refId === target.refId && (!target.field || ev.field === target.field),
  );
  return {
    strain,
    reference,
    evidence,
    field: target.field ?? evidence?.field ?? '菌株档案',
    text: target.text ?? evidence?.text ?? reference?.snippet ?? '',
  };
}

export type { GeneticDifficulty, GramType, OxygenType, BiosafetyLevel };
