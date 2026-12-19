export type GramType = '阴性' | '阳性' | '真菌';
export type OxygenType = '好氧' | '兼性厌氧' | '厌氧';
export type BiosafetyLevel = 'BSL-1' | 'BSL-2';
export type GeneticDifficulty = '易' | '中' | '难';
export type StrainCategory =
  | '原核模式菌'
  | '工业底盘'
  | '真核表达宿主'
  | '光合底盘'
  | '环境工程菌'
  | '食品级菌株';

export interface Reference {
  id: string;
  title: string;
  source: string;
  year: number;
  snippet: string;
}

export interface FeatureScores {
  expression: number; // 表达能力 0-100
  secretion: number; // 分泌能力
  robustness: number; // 鲁棒性/抗逆性
  geneticTooling: number; // 遗传工具成熟度
  industrialMaturity: number; // 工业成熟度
  foodSafety: number; // 食品安全性
}

export interface StrainEvidence {
  field: string;
  refId: string;
  text: string;
}

export interface Strain {
  id: string;
  chineseName: string;
  latinName: string;
  strainCode: string;
  category: StrainCategory;
  gram: GramType;
  oxygen: OxygenType;
  optimalTemp: string;
  optimalPh: string;
  media: string[];
  biosafety: BiosafetyLevel;
  gras: boolean;
  geneticDifficulty: GeneticDifficulty;
  genomeSequenced: boolean;
  applications: string[];
  products: string[];
  pros: string[];
  cons: string[];
  deposit: string;
  tags: string[];
  featureScores: FeatureScores;
  evidence: StrainEvidence[];
}

export interface ExplainTag {
  key: string;
  label: string;
  value: string;
}

export interface ParsedFilters {
  gram?: GramType[];
  oxygen?: OxygenType[];
  biosafety?: BiosafetyLevel[];
  gras?: boolean;
  geneticDifficulty?: GeneticDifficulty[];
  categories?: StrainCategory[];
  /** 软性应用领域偏好：参与匹配度加权，不做硬过滤 */
  applications?: string[];
  /** 硬性应用领域过滤：来自左侧筛选器 */
  hardApplications?: string[];
  /** 软性关键词：出现在名称 / 标签 / 应用 / 产物中可加分 */
  keywords?: string[];
  /** 硬性命中词：如“酵母”“链霉菌”，必须出现在菌株文本中 */
  strictKeywords?: string[];
  temperature?: string;
  ph?: string;
  /** 由自然语言推断出的能力维度偏好 */
  featureIntents?: (keyof FeatureScores)[];
  /** 供 UI 展示的结构化条件胶囊 */
  explainTags?: ExplainTag[];
  /** 手动筛选与自然语言条件冲突时为 true */
  infeasible?: boolean;
}

export interface ManualFilters {
  gram: GramType[];
  oxygen: OxygenType[];
  biosafety: BiosafetyLevel[];
  gras: 'all' | 'yes' | 'no';
  geneticDifficulty: GeneticDifficulty[];
  applications: string[];
  category: StrainCategory | null;
}

export interface RankedStrain {
  strain: Strain;
  matchScore: number;
  matchedReasons: string[];
  missingReasons: string[];
}

export interface RagStep {
  id: string;
  label: string;
  detail: string;
  status: 'pending' | 'running' | 'done';
}

export interface Citation {
  /** 回答中展示的角标编号，从 1 开始 */
  index: number;
  refId: string;
  strainId?: string;
  field?: string;
  text: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
  /** 是否为在线模型生成（false 表示本地知识库模拟） */
  fromLLM?: boolean;
  citations?: Citation[];
  createdAt: number;
}

export interface EvidenceTarget {
  refId: string;
  strainId?: string;
  field?: string;
  text?: string;
  citationIndex?: number;
}
