import { STRAINS } from '../data/strains';
import type {
  BiosafetyLevel,
  ExplainTag,
  FeatureScores,
  GeneticDifficulty,
  GramType,
  ManualFilters,
  OxygenType,
  ParsedFilters,
  RankedStrain,
  Strain,
  StrainCategory,
} from '../types/strain';

const FEATURE_LABEL: Record<keyof FeatureScores, string> = {
  expression: '表达能力',
  secretion: '分泌能力',
  robustness: '抗逆鲁棒',
  geneticTooling: '遗传工具',
  industrialMaturity: '工业成熟',
  foodSafety: '食品安全',
};

const DIFFICULTY_ORDER: Record<GeneticDifficulty, number> = { 易: 0, 中: 1, 难: 2 };

/* -------------------------------------------------------------------------- */
/*                              自然语言解析                                   */
/* -------------------------------------------------------------------------- */

interface QueryRule {
  test: RegExp;
  apply: (acc: ParseAccumulator, query: string) => void;
}

interface ParseAccumulator {
  gram: Set<GramType>;
  oxygen: Set<OxygenType>;
  biosafety: Set<BiosafetyLevel>;
  gras?: boolean;
  difficulty: Set<GeneticDifficulty>;
  categories: Set<StrainCategory>;
  applications: Set<string>;
  keywords: Set<string>;
  strictKeywords: Set<string>;
  features: Set<keyof FeatureScores>;
  temperature?: string;
  ph?: string;
}

const addAll = <T,>(set: Set<T>, values: T[]) => values.forEach((v) => set.add(v));

function createAccumulator(): ParseAccumulator {
  return {
    gram: new Set(),
    oxygen: new Set(),
    biosafety: new Set(),
    difficulty: new Set(),
    categories: new Set(),
    applications: new Set(),
    keywords: new Set(),
    strictKeywords: new Set(),
    features: new Set(),
  };
}

const RULES: QueryRule[] = [
  // 革兰氏 / 真菌
  {
    test: /革兰氏?\s*阳性|革兰阳性|G\+/i,
    apply: (a) => {
      a.gram.add('阳性');
    },
  },
  {
    test: /革兰氏?\s*阴性|革兰阴性|G-/i,
    apply: (a) => {
      a.gram.add('阴性');
    },
  },
  {
    test: /真菌|真核/,
    apply: (a) => {
      a.gram.add('真菌');
    },
  },
  {
    test: /原核/,
    apply: (a) => {
      addAll(a.keywords, ['原核']);
    },
  },
  // 氧需求
  {
    test: /兼性厌氧|兼性/,
    apply: (a) => {
      a.oxygen.add('兼性厌氧');
    },
  },
  {
    test: /厌氧(?!菌)?/,
    apply: (a, q) => {
      // 避免“兼性厌氧”被重复识别为严格厌氧
      if (!/兼性厌氧/.test(q)) a.oxygen.add('厌氧');
    },
  },
  {
    test: /好氧|需氧/,
    apply: (a) => {
      a.oxygen.add('好氧');
    },
  },
  // 生物安全
  {
    test: /BSL-?2/i,
    apply: (a) => {
      a.biosafety.add('BSL-2');
    },
  },
  {
    test: /BSL-?1/i,
    apply: (a) => {
      a.biosafety.add('BSL-1');
    },
  },
  // GRAS / 食品级
  {
    test: /GRAS|食品级|食品级安全|食品安全|食用安全/i,
    apply: (a) => {
      a.gras = true;
      a.features.add('foodSafety');
      a.keywords.add('食品级');
    },
  },
  {
    test: /非\s*GRAS|非食品级/,
    apply: (a) => {
      a.gras = false;
    },
  },
  // 遗传操作难度
  {
    test: /遗传操作(容易|简单|易|友好)|操作容易|工具成熟|容易改造|易操作/,
    apply: (a) => {
      a.difficulty.add('易');
      a.features.add('geneticTooling');
    },
  },
  {
    test: /遗传操作(难|困难|复杂)|难改造|遗传操作难度高/,
    apply: (a) => {
      a.difficulty.add('难');
    },
  },
  // 类别
  {
    test: /工业底盘/,
    apply: (a) => {
      a.categories.add('工业底盘');
      a.keywords.add('工业');
      a.features.add('industrialMaturity');
    },
  },
  {
    test: /工业菌|工业生产菌|工业微生物|工业化菌/,
    apply: (a) => {
      a.keywords.add('工业');
      a.features.add('industrialMaturity');
    },
  },
  {
    test: /模式菌|模式生物|基础研究/,
    apply: (a) => {
      a.applications.add('基础研究');
      a.keywords.add('模式');
    },
  },
  {
    test: /环境工程菌|环境菌/,
    apply: (a) => {
      a.categories.add('环境工程菌');
    },
  },
  {
    test: /光合|固碳|二氧化碳|CO2|蓝细菌|自养|光照/i,
    apply: (a) => {
      a.categories.add('光合底盘');
      a.keywords.add('光合');
    },
  },
  // 应用领域
  {
    test: /产酶|酶制剂|工业酶|产工业酶|蛋白酶|淀粉酶|糖化酶|纤维素酶|半纤维素酶/,
    apply: (a) => {
      a.applications.add('酶制剂');
      a.keywords.add('酶');
      a.features.add('secretion');
      a.features.add('expression');
    },
  },
  {
    test: /纤维素酶|纤维素|半纤维素/,
    apply: (a) => {
      a.keywords.add('纤维素');
    },
  },
  {
    test: /丁醇|丙酮|梭菌|ABE/i,
    apply: (a) => {
      a.keywords.add('丁醇');
      a.features.add('industrialMaturity');
    },
  },
  {
    test: /乙醇|酒精发酵|产乙醇/,
    apply: (a) => {
      a.keywords.add('乙醇');
    },
  },
  {
    test: /油脂|脂肪酸|萜类|类胡萝卜素|产油/,
    apply: (a) => {
      a.keywords.add('油脂');
      a.keywords.add('萜类');
    },
  },
  {
    test: /益生菌|口服|黏膜|肠道|递送/,
    apply: (a) => {
      a.keywords.add('益生');
    },
  },
  {
    test: /维生素\s*C|维C|葡糖酸|古龙酸|不完全氧化/i,
    apply: (a) => {
      a.keywords.add('维生素');
      a.features.add('industrialMaturity');
    },
  },
  {
    test: /PHA|PHB|聚羟基/i,
    apply: (a) => {
      a.keywords.add('PHA');
    },
  },
  {
    test: /嗜盐|高盐|非无菌|开放式发酵/,
    apply: (a) => {
      a.keywords.add('嗜盐');
      a.features.add('robustness');
    },
  },
  {
    test: /产氨基酸|氨基酸(生产|发酵|工业|底盘)|谷氨酸|赖氨酸/,
    apply: (a) => {
      a.applications.add('氨基酸');
      a.keywords.add('氨基酸');
      a.features.add('secretion');
      a.features.add('industrialMaturity');
    },
  },
  {
    test: /有机酸|柠檬酸|产酸/,
    apply: (a) => {
      a.applications.add('有机酸');
      a.keywords.add('酸');
    },
  },
  {
    test: /抗生素|次级代谢|聚酮/,
    apply: (a) => {
      a.applications.add('抗生素');
      a.keywords.add('次级代谢');
    },
  },
  {
    test: /环境修复|生物修复|生物降解|降解|污染物/,
    apply: (a) => {
      a.applications.add('环境修复');
      a.keywords.add('降解');
      a.keywords.add('环境修复');
      a.features.add('robustness');
    },
  },
  {
    test: /食品发酵|乳制品|发酵剂|乳酸菌|酸奶|奶酪/,
    apply: (a) => {
      a.applications.add('食品发酵');
      a.keywords.add('食品发酵');
    },
  },
  {
    test: /代谢工程|合成生物|细胞工厂/,
    apply: (a) => {
      a.applications.add('代谢工程');
      a.keywords.add('代谢工程');
    },
  },
  // 蛋白表达与分泌
  {
    test: /重组蛋白|外源蛋白|蛋白表达|表达宿主|表达系统/,
    apply: (a) => {
      a.applications.add('重组蛋白');
      a.keywords.add('重组蛋白');
      a.features.add('expression');
    },
  },
  {
    test: /分泌(表达|型|蛋白|能力)?|外泌/,
    apply: (a) => {
      a.keywords.add('分泌');
      a.features.add('secretion');
    },
  },
  {
    test: /高表达|表达量高|表达量|表达/,
    apply: (a) => {
      a.features.add('expression');
    },
  },
  {
    test: /高密度发酵|高密度/,
    apply: (a) => {
      a.keywords.add('高密度');
      a.features.add('industrialMaturity');
    },
  },
  // 抗逆 / 鲁棒
  {
    test: /抗逆|耐受|鲁棒|有机溶剂|胁迫|抗性强/,
    apply: (a) => {
      a.features.add('robustness');
      a.keywords.add('抗逆');
    },
  },
  // 菌种名称类硬命中词
  {
    test: /酵母/,
    apply: (a) => {
      a.strictKeywords.add('酵母');
      a.features.add('expression');
    },
  },
  {
    test: /大肠杆菌|大肠埃希/,
    apply: (a) => {
      a.strictKeywords.add('大肠杆菌');
    },
  },
  {
    test: /芽孢杆菌|枯草/,
    apply: (a) => {
      a.strictKeywords.add('芽孢杆菌');
    },
  },
  {
    test: /链霉菌/,
    apply: (a) => {
      a.strictKeywords.add('链霉菌');
    },
  },
  {
    test: /曲霉/,
    apply: (a) => {
      a.strictKeywords.add('曲霉');
    },
  },
  {
    test: /乳酸(乳球菌|菌)/,
    apply: (a) => {
      a.strictKeywords.add('乳酸菌');
    },
  },
  {
    test: /假单胞菌/,
    apply: (a) => {
      a.strictKeywords.add('假单胞菌');
    },
  },
  {
    test: /谷氨酸棒杆菌|棒杆菌/,
    apply: (a) => {
      a.strictKeywords.add('棒杆菌');
    },
  },
  // 特殊培养特征
  {
    test: /产孢子?|芽孢/,
    apply: (a) => {
      a.keywords.add('芽孢');
    },
  },
  {
    test: /甲醇诱导|甲醇/,
    apply: (a) => {
      a.keywords.add('甲醇');
    },
  },
];

/**
 * 将自然语言查询解析为结构化过滤条件。
 * 完全基于本地关键词 / 正则规则，无需联网。
 */
export function parseNaturalLanguageQuery(rawQuery: string): ParsedFilters {
  const query = rawQuery.trim();
  if (!query) return {};

  const acc = createAccumulator();
  for (const rule of RULES) {
    if (rule.test.test(query)) rule.apply(acc, query);
  }

  // 温度：37℃ / 37°C / 37 度 / 28-30℃
  const tempMatch = query.match(/(\d{1,2}(?:\.\d)?)\s*(?:℃|°C|°c|度)/);
  if (tempMatch) acc.temperature = `${tempMatch[1]}℃`;

  // pH：pH 5.5 / pH 5.0-6.0
  const phMatch = query.match(/pH\s*([0-9]+(?:\.[0-9]+)?)(?:\s*[-–~至到]\s*([0-9]+(?:\.[0-9]+)?))?/i);
  if (phMatch) {
    acc.ph = phMatch[2] ? `pH ${phMatch[1]}–${phMatch[2]}` : `pH ${phMatch[1]}`;
  }
  if (acc.ph) acc.keywords.add('pH');

  // “安全”但未明确食品级时，仅作为软关键词
  if (/安全/.test(query) && acc.gras === undefined) {
    acc.keywords.add('安全');
  }

  const filters: ParsedFilters = {};
  if (acc.gram.size) filters.gram = [...acc.gram];
  if (acc.oxygen.size) filters.oxygen = [...acc.oxygen];
  if (acc.biosafety.size) filters.biosafety = [...acc.biosafety];
  if (acc.gras !== undefined) filters.gras = acc.gras;
  if (acc.difficulty.size) filters.geneticDifficulty = [...acc.difficulty];
  if (acc.categories.size) filters.categories = [...acc.categories];
  if (acc.applications.size) filters.applications = [...acc.applications];
  if (acc.keywords.size) filters.keywords = [...acc.keywords];
  if (acc.strictKeywords.size) filters.strictKeywords = [...acc.strictKeywords];
  if (acc.features.size) filters.featureIntents = [...acc.features];
  if (acc.temperature) filters.temperature = acc.temperature;
  if (acc.ph) filters.ph = acc.ph;
  filters.explainTags = buildExplainTags(filters);
  return filters;
}

function buildExplainTags(filters: ParsedFilters): ExplainTag[] {
  const tags: ExplainTag[] = [];
  if (filters.gram?.length) tags.push({ key: 'gram', label: '革兰氏', value: filters.gram.join(' / ') });
  if (filters.oxygen?.length) tags.push({ key: 'oxygen', label: '氧需求', value: filters.oxygen.join(' / ') });
  if (filters.gras !== undefined)
    tags.push({ key: 'gras', label: '安全等级', value: filters.gras ? 'GRAS 食品级' : '非 GRAS' });
  if (filters.biosafety?.length)
    tags.push({ key: 'biosafety', label: '生物安全', value: filters.biosafety.join(' / ') });
  if (filters.geneticDifficulty?.length)
    tags.push({ key: 'difficulty', label: '遗传操作', value: filters.geneticDifficulty.join(' / ') });
  if (filters.categories?.length)
    tags.push({ key: 'category', label: '菌株类别', value: filters.categories.join(' / ') });
  if (filters.applications?.length)
    tags.push({ key: 'applications', label: '应用偏好', value: filters.applications.join(' / ') });
  const kws = [...(filters.strictKeywords ?? []), ...(filters.keywords ?? [])];
  if (kws.length) tags.push({ key: 'keywords', label: '语义关键词', value: kws.join(' / ') });
  if (filters.temperature) tags.push({ key: 'temp', label: '培养温度', value: filters.temperature });
  if (filters.ph) tags.push({ key: 'ph', label: 'pH 条件', value: filters.ph });
  if (filters.featureIntents?.length)
    tags.push({
      key: 'features',
      label: '能力偏好',
      value: filters.featureIntents.map((f) => FEATURE_LABEL[f]).join(' / '),
    });
  return tags;
}

/* -------------------------------------------------------------------------- */
/*                              条件合并与判断                                 */
/* -------------------------------------------------------------------------- */

export const EMPTY_MANUAL_FILTERS: ManualFilters = {
  gram: [],
  oxygen: [],
  biosafety: [],
  gras: 'all',
  geneticDifficulty: [],
  applications: [],
  category: null,
};

function intersect<T>(a?: T[], b?: T[]): T[] | undefined {
  if (a && a.length && b && b.length) return a.filter((v) => b.includes(v));
  if (a && a.length) return a;
  if (b && b.length) return b;
  return undefined;
}

/** 将自然语言解析结果与左侧手动筛选器合并；冲突时标记 infeasible */
export function combineFilters(parsed: ParsedFilters | null, manual: ManualFilters): ParsedFilters {
  const p = parsed ?? {};
  const combined: ParsedFilters = {
    ...p,
    gram: intersect(p.gram, manual.gram),
    oxygen: intersect(p.oxygen, manual.oxygen),
    biosafety: intersect(p.biosafety, manual.biosafety),
    geneticDifficulty: intersect(p.geneticDifficulty, manual.geneticDifficulty),
    categories: manual.category ? intersect(p.categories, [manual.category]) : p.categories,
    gras: manual.gras === 'all' ? p.gras : manual.gras === 'yes',
    hardApplications: manual.applications,
  };

  const conflicts: boolean[] = [];
  if (p.gram?.length && manual.gram.length && !combined.gram?.length) conflicts.push(true);
  if (p.oxygen?.length && manual.oxygen.length && !combined.oxygen?.length) conflicts.push(true);
  if (p.biosafety?.length && manual.biosafety.length && !combined.biosafety?.length) conflicts.push(true);
  if (p.geneticDifficulty?.length && manual.geneticDifficulty.length && !combined.geneticDifficulty?.length)
    conflicts.push(true);
  if (p.categories?.length && manual.category && !combined.categories?.length) conflicts.push(true);
  if (conflicts.length) combined.infeasible = true;
  return combined;
}

export function hasAnyFilter(filters: ParsedFilters): boolean {
  return Boolean(
    filters.gram?.length ||
      filters.oxygen?.length ||
      filters.biosafety?.length ||
      filters.gras !== undefined ||
      filters.geneticDifficulty?.length ||
      filters.categories?.length ||
      filters.applications?.length ||
      filters.hardApplications?.length ||
      filters.keywords?.length ||
      filters.strictKeywords?.length ||
      filters.temperature ||
      filters.ph,
  );
}

/** 好氧条件兼容兼性厌氧菌（可在有氧条件下生长） */
export function oxygenMatches(strainOxygen: OxygenType, wanted: OxygenType): boolean {
  if (strainOxygen === wanted) return true;
  if (wanted === '好氧') return strainOxygen === '兼性厌氧';
  if (wanted === '厌氧') return strainOxygen === '兼性厌氧';
  return false;
}

function haystack(strain: Strain): string {
  return [
    strain.chineseName,
    strain.latinName,
    strain.strainCode,
    strain.category,
    strain.tags.join(' '),
    strain.applications.join(' '),
    strain.products.join(' '),
    strain.pros.join(' '),
  ].join(' ');
}

interface PassResult {
  pass: boolean;
  reasons: string[];
  misses: string[];
}

/** 检查硬性条件（手动筛选 + 自然语言中的确定性条件） */
export function checkHardFilters(strain: Strain, filters: ParsedFilters): PassResult {
  const reasons: string[] = [];
  const misses: string[] = [];
  if (filters.infeasible) {
    return { pass: false, reasons, misses: ['筛选条件之间存在冲突'] };
  }

  if (filters.gram?.length) {
    if (filters.gram.includes(strain.gram)) reasons.push(`革兰氏 / 类型：${strain.gram}`);
    else misses.push(`革兰氏 / 类型不符（需 ${filters.gram.join('/')}，实为 ${strain.gram}）`);
  }
  if (filters.oxygen?.length) {
    const ok = filters.oxygen.some((o) => oxygenMatches(strain.oxygen, o));
    if (ok) {
      const note = filters.oxygen.includes(strain.oxygen)
        ? strain.oxygen
        : `${strain.oxygen}（可兼容${filters.oxygen.join('/')}条件）`;
      reasons.push(`氧需求：${note}`);
    } else {
      misses.push(`氧需求不符（需 ${filters.oxygen.join('/')}，实为 ${strain.oxygen}）`);
    }
  }
  if (filters.biosafety?.length) {
    if (filters.biosafety.includes(strain.biosafety)) reasons.push(`生物安全：${strain.biosafety}`);
    else misses.push(`生物安全等级不符（需 ${filters.biosafety.join('/')}）`);
  }
  if (filters.gras !== undefined) {
    if (strain.gras === filters.gras) reasons.push(filters.gras ? 'GRAS 食品级安全' : '符合非 GRAS 条件');
    else misses.push(filters.gras ? '非 GRAS 菌株' : '属于 GRAS 菌株');
  }
  if (filters.geneticDifficulty?.length) {
    if (filters.geneticDifficulty.includes(strain.geneticDifficulty))
      reasons.push(`遗传操作难度：${strain.geneticDifficulty}`);
    else misses.push(`遗传操作难度不符（需 ${filters.geneticDifficulty.join('/')}）`);
  }
  if (filters.categories?.length) {
    if (filters.categories.includes(strain.category)) reasons.push(`菌株类别：${strain.category}`);
    else misses.push(`菌株类别不符（需 ${filters.categories.join('/')}）`);
  }
  if (filters.hardApplications?.length) {
    const matched = filters.hardApplications.filter((app) => strain.applications.includes(app));
    if (matched.length) reasons.push(`应用领域：${matched.join(' / ')}`);
    else misses.push(`未覆盖所选应用领域（${filters.hardApplications.join('/')}）`);
  }
  if (filters.strictKeywords?.length) {
    const text = haystack(strain);
    const ok = filters.strictKeywords.every((kw) => text.toLowerCase().includes(kw.toLowerCase()));
    if (ok) reasons.push(`菌种命中：${filters.strictKeywords.join(' / ')}`);
    else misses.push(`未命中菌种限定词（${filters.strictKeywords.join('/')}）`);
  }

  return { pass: misses.length === 0, reasons, misses };
}

/* -------------------------------------------------------------------------- */
/*                              匹配度计算                                     */
/* -------------------------------------------------------------------------- */

function parseTempMid(temp: string): number {
  const nums = temp.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  if (!nums.length) return NaN;
  return nums.length >= 2 ? (nums[0] + nums[1]) / 2 : nums[0];
}

function tempRange(temp: string): [number, number] {
  const nums = temp.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  if (!nums.length) return [NaN, NaN];
  return nums.length >= 2 ? [Math.min(nums[0], nums[1]), Math.max(nums[0], nums[1])] : [nums[0], nums[0]];
}

function parsePhRange(ph: string): [number, number] {
  const nums = ph.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  if (!nums.length) return [NaN, NaN];
  return nums.length >= 2 ? [Math.min(nums[0], nums[1]), Math.max(nums[0], nums[1])] : [nums[0], nums[0]];
}

function scoreStrain(strain: Strain, filters: ParsedFilters, query: string): RankedStrain {
  const hard = checkHardFilters(strain, filters);
  const reasons = [...hard.reasons];
  const misses = [...hard.misses];
  const text = haystack(strain).toLowerCase();
  const hasSoftCriteria = Boolean(
    filters.applications?.length ||
      filters.keywords?.length ||
      filters.featureIntents?.length ||
      filters.temperature ||
      filters.ph,
  );
  const hasHardCriteria = Boolean(
    filters.gram?.length ||
      filters.oxygen?.length ||
      filters.biosafety?.length ||
      filters.gras !== undefined ||
      filters.geneticDifficulty?.length ||
      filters.categories?.length ||
      filters.hardApplications?.length ||
      filters.strictKeywords?.length,
  );

  let score = 8; // 基础分
  if (hasHardCriteria) score += 12;

  // 氧需求精确命中加权（兼性厌氧只算兼容，不应排在严格厌氧 / 好氧之前）
  if (filters.oxygen?.length) {
    score += filters.oxygen.includes(strain.oxygen) ? 10 : 2;
  }

  // 1) 软性应用偏好（34 分）
  if (filters.applications?.length) {
    const matchedApps = filters.applications.filter((app) => strain.applications.includes(app));
    score += (matchedApps.length / filters.applications.length) * 34;
    if (matchedApps.length) reasons.push(`应用匹配：${matchedApps.join(' / ')}`);
    const missingApps = filters.applications.filter((a) => !matchedApps.includes(a));
    if (missingApps.length) misses.push(`应用方向未直接覆盖：${missingApps.join(' / ')}`);
  }

  // 2) 关键词命中（18 分）
  if (filters.keywords?.length) {
    const kws = filters.keywords;
    const hits = kws.filter((kw) => text.includes(kw.toLowerCase()));
    score += (hits.length / kws.length) * 18;
    if (hits.length) reasons.push(`关键词命中：${hits.join(' / ')}`);
    const missKws = kws.filter((k) => !hits.includes(k));
    if (missKws.length) misses.push(`未直接命中关键词：${missKws.join(' / ')}`);
  }

  // 3) 能力维度偏好（22 分）
  if (filters.featureIntents?.length) {
    const dims = filters.featureIntents;
    const avg = dims.reduce((sum, dim) => sum + strain.featureScores[dim], 0) / dims.length;
    score += (avg / 100) * 22;
    const strongest = [...dims].sort((a, b) => strain.featureScores[b] - strain.featureScores[a])[0];
    reasons.push(`${FEATURE_LABEL[strongest]}突出（${strain.featureScores[strongest]}/100）`);
  }

  // 4) 温度条件（6 分）
  if (filters.temperature) {
    const target = parseTempMid(filters.temperature);
    const [lo, hi] = tempRange(strain.optimalTemp);
    if (!Number.isNaN(target) && !Number.isNaN(lo)) {
      if (target >= lo - 1 && target <= hi + 1) {
        score += 6;
        reasons.push(`培养温度 ${filters.temperature} 落在最适范围 ${strain.optimalTemp} 附近`);
      } else {
        const delta = target < lo ? lo - target : target - hi;
        const partial = Math.max(0, 1 - delta / 15);
        score += partial * 6;
        misses.push(`最适温度 ${strain.optimalTemp} 与目标 ${filters.temperature} 存在偏差`);
      }
    }
  }

  // 5) pH 条件（6 分）
  if (filters.ph) {
    const nums = filters.ph.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    const [sLo, sHi] = parsePhRange(strain.optimalPh);
    if (nums.length && !Number.isNaN(sLo)) {
      const tLo = nums.length >= 2 ? Math.min(nums[0], nums[1]) : nums[0];
      const tHi = nums.length >= 2 ? Math.max(nums[0], nums[1]) : nums[0];
      const overlap = Math.min(tHi, sHi) - Math.max(tLo, sLo);
      if (overlap >= 0) {
        score += 6;
        reasons.push(`pH 条件 ${filters.ph} 与最适范围 ${strain.optimalPh} 匹配`);
      } else {
        const delta = Math.max(tLo - sHi, sLo - tHi);
        score += Math.max(0, 1 - delta / 3) * 6;
        misses.push(`最适 pH ${strain.optimalPh} 与目标 ${filters.ph} 存在偏差`);
      }
    }
  }

  // 未识别到任何结构化条件时，用原始查询做一次弱文本匹配，避免分数全部相同
  if (!hasSoftCriteria && query.trim()) {
    const tokens = query
      .split(/[\s,，、；;。]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2);
    if (tokens.length) {
      const hits = tokens.filter((t) => text.includes(t.toLowerCase()));
      score += (hits.length / tokens.length) * 10;
    }
  }

  return {
    strain,
    matchScore: Math.max(5, Math.min(99, Math.round(score))),
    matchedReasons: reasons,
    missingReasons: misses,
  };
}

/** 返回通过硬性条件的所有菌株，按匹配度从高到低排序 */
export function rankStrains(
  filters: ParsedFilters,
  query = '',
  strains: Strain[] = STRAINS,
): RankedStrain[] {
  if (filters.infeasible) return [];
  return strains
    .filter((strain) => checkHardFilters(strain, filters).pass)
    .map((strain) => scoreStrain(strain, filters, query))
    .sort((a, b) => b.matchScore - a.matchScore);
}

/** 不应用任何过滤，返回基础匹配结果（供未搜索状态使用） */
export function baselineRanking(strains: Strain[] = STRAINS): RankedStrain[] {
  return strains.map((strain) => ({
    strain,
    matchScore: 0,
    matchedReasons: [],
    missingReasons: [],
  }));
}

export function sortRanked(
  list: RankedStrain[],
  sort: 'match' | 'temp' | 'difficulty',
): RankedStrain[] {
  const copy = [...list];
  if (sort === 'match') return copy.sort((a, b) => b.matchScore - a.matchScore);
  if (sort === 'temp')
    return copy.sort((a, b) => parseTempMid(a.strain.optimalTemp) - parseTempMid(b.strain.optimalTemp));
  return copy.sort(
    (a, b) => DIFFICULTY_ORDER[a.strain.geneticDifficulty] - DIFFICULTY_ORDER[b.strain.geneticDifficulty],
  );
}

/** 导出单株菌的文本档案，用于复制 / 对比导出 */
export function formatStrainText(strain: Strain): string {
  return [
    `${strain.chineseName} (${strain.latinName}) · ${strain.strainCode}`,
    `类别：${strain.category}｜革兰氏：${strain.gram}｜氧需求：${strain.oxygen}｜安全：${strain.biosafety}${strain.gras ? ' / GRAS' : ''}`,
    `最适温度：${strain.optimalTemp}｜最适 pH：${strain.optimalPh}｜培养基：${strain.media.join(', ')}`,
    `遗传操作难度：${strain.geneticDifficulty}｜保藏号：${strain.deposit}`,
    `应用：${strain.applications.join('、')}`,
    `代表产物：${strain.products.join('、')}`,
  ].join('\n');
}
