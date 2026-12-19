export interface SchemaField {
  name: string;
  type: string;
  group: '基础标识' | '生理生化' | '安全与合规' | '工程与应用' | '能力与证据';
  desc: string;
}

/** 菌株数据 Schema（与 src/types/strain.ts 保持一致），供知识库说明页与统计使用 */
export const SCHEMA_FIELDS: SchemaField[] = [
  { name: 'id', type: 'string', group: '基础标识', desc: '菌株唯一标识，用于对比与引用关联' },
  { name: 'chineseName', type: 'string', group: '基础标识', desc: '中文名称，如“枯草芽孢杆菌 168”' },
  { name: 'latinName', type: 'string', group: '基础标识', desc: '拉丁学名，界面以斜体展示' },
  { name: 'strainCode', type: 'string', group: '基础标识', desc: '菌株号 / 亚株名称' },
  { name: 'category', type: 'enum', group: '基础标识', desc: '原核模式菌 / 工业底盘 / 真核表达宿主 / 光合底盘 / 环境工程菌 / 食品级菌株' },
  { name: 'deposit', type: 'string', group: '基础标识', desc: '保藏号或保藏机构条目' },
  { name: 'tags', type: 'string[]', group: '基础标识', desc: '检索与语义匹配使用的标签' },
  { name: 'gram', type: '"阴性" | "阳性" | "真菌"', group: '生理生化', desc: '革兰氏染色类型或真菌类别' },
  { name: 'oxygen', type: '"好氧" | "兼性厌氧" | "厌氧"', group: '生理生化', desc: '氧需求类型' },
  { name: 'optimalTemp', type: 'string', group: '生理生化', desc: '最适培养温度范围' },
  { name: 'optimalPh', type: 'string', group: '生理生化', desc: '最适 pH 范围' },
  { name: 'media', type: 'string[]', group: '生理生化', desc: '常用培养基' },
  { name: 'genomeSequenced', type: 'boolean', group: '生理生化', desc: '全基因组是否已完成测序' },
  { name: 'biosafety', type: '"BSL-1" | "BSL-2"', group: '安全与合规', desc: '生物安全等级' },
  { name: 'gras', type: 'boolean', group: '安全与合规', desc: '是否为 GRAS（一般认为安全）菌株' },
  { name: 'geneticDifficulty', type: '"易" | "中" | "难"', group: '工程与应用', desc: '遗传操作难度评估' },
  { name: 'applications', type: 'string[]', group: '工程与应用', desc: '应用领域（重组蛋白、酶制剂、氨基酸等）' },
  { name: 'products', type: 'string[]', group: '工程与应用', desc: '代表产物' },
  { name: 'pros', type: 'string[]', group: '工程与应用', desc: '菌株优势' },
  { name: 'cons', type: 'string[]', group: '工程与应用', desc: '局限与风险' },
  { name: 'featureScores', type: 'Record<FeatureKey, number>', group: '能力与证据', desc: '六维能力评分（0–100）：表达 / 分泌 / 抗逆 / 遗传工具 / 工业成熟 / 食品安全' },
  { name: 'evidence', type: '{ field; refId; text }[]', group: '能力与证据', desc: '字段级证据条目，通过 refId 关联参考文献' },
];

export const EVIDENCE_COUNT = 60;
export const FEATURE_DIMENSION_COUNT = 6;
