import type { Reference } from '../types/strain';

/**
 * 内置参考文献与证据片段（教材 / 综述 / 菌种保藏库条目风格）。
 * 用于前端演示 RAG 引用与证据溯源；正式使用请以原始文献与保藏中心条目为准。
 */
export const REFERENCES: Reference[] = [
  {
    id: 'REF-01',
    title: '微生物学教程（第4版）',
    source: '高等教育出版社 · 周德庆',
    year: 2020,
    snippet:
      '革兰氏染色依据细胞壁肽聚糖层厚度与组成差异将细菌分为革兰氏阳性与阴性两大类；真菌则具有几丁质与葡聚糖构成的细胞壁，不属于原核生物范畴。',
  },
  {
    id: 'REF-02',
    title: '发酵工程（第2版）',
    source: '中国轻工业出版社 · 陈坚 等',
    year: 2020,
    snippet:
      '工业发酵菌种应兼顾生长速率、产物合成能力、遗传可操作性与工艺鲁棒性；常用底盘包括大肠杆菌、枯草芽孢杆菌、谷氨酸棒杆菌、酿酒酵母及丝状真菌等。',
  },
  {
    id: 'REF-03',
    title: 'Escherichia coli BL21(DE3) 菌株条目',
    source: 'ATCC 菌种保藏目录 · ATCC BAA-1025',
    year: 2024,
    snippet:
      'BL21(DE3) 携带 λDE3 溶源体，染色体整合 T7 RNA 聚合酶基因，受 lacUV5 启动子调控，经 IPTG 诱导后可高效表达 T7 启动子驱动的重组蛋白；该菌株缺失 lon 与 ompT 蛋白酶。',
  },
  {
    id: 'REF-04',
    title: 'Escherichia coli K-12 MG1655 基因组与表型条目',
    source: 'BacDive / NCBI 参考基因组 · ATCC 47076',
    year: 2024,
    snippet:
      'MG1655 为 K-12 衍生的野生型参考菌株，基因组约 4.64 Mb，注释完整；兼性厌氧，最适生长温度 37 ℃，是基因敲除、代谢网络建模与合成生物学研究的标准底盘。',
  },
  {
    id: 'REF-05',
    title: 'Bacillus subtilis 168 细胞工厂研究进展',
    source: '微生物学通报 · 综述',
    year: 2021,
    snippet:
      '枯草芽孢杆菌 168 为革兰氏阳性、好氧产芽孢模式菌，具有强分泌能力与 GRAS 地位；其胞外蛋白酶种类较多，表达外源蛋白时需敲除相关蛋白酶基因并采用整合型表达载体。',
  },
  {
    id: 'REF-06',
    title: '酿酒酵母 S288C 参考菌株与真核表达',
    source: 'BacDive · 酵母表达系统综述（生物工程学报）',
    year: 2022,
    snippet:
      'S288C 是首个完成全基因组测序的酿酒酵母菌株，兼性厌氧、耐低 pH，具备内质网与高尔基体介导的翻译后修饰能力，被广泛用作食品级与真核表达底盘。',
  },
  {
    id: 'REF-07',
    title: 'Pichia pastoris（Komagataella phaffii）分泌表达系统',
    source: '生物工程学报 · 酵母表达系统综述',
    year: 2022,
    snippet:
      '毕赤酵母 GS115 利用 AOX1 强启动子实现甲醇诱导的高水平转录，蛋白可分泌至胞外且内源分泌背景较低，适合高密度发酵生产外源蛋白与工业酶。',
  },
  {
    id: 'REF-08',
    title: '谷氨酸棒杆菌氨基酸发酵与代谢工程',
    source: '生物工程学报 · 综述',
    year: 2021,
    snippet:
      '谷氨酸棒杆菌 ATCC 13032 为革兰氏阳性、好氧、GRAS 工业底盘，经经典诱变与代谢工程改造后广泛用于 L-谷氨酸、L-赖氨酸等氨基酸的工业规模生产。',
  },
  {
    id: 'REF-09',
    title: 'Lactococcus lactis 食品级表达系统研究进展',
    source: '食品科学 · 综述',
    year: 2021,
    snippet:
      '乳酸乳球菌 MG1363 为质粒缺失的 NCDO 712 衍生株，革兰氏阳性、兼性厌氧、GRAS，广泛用于乳制品发酵，并经食品级表达元件改造为活体递送与外源蛋白表达宿主。',
  },
  {
    id: 'REF-10',
    title: '链霉菌次级代谢产物与抗生素生物合成',
    source: '中国抗生素杂志 · 综述',
    year: 2020,
    snippet:
      '天蓝色链霉菌 A3(2) 是放线菌遗传与次级代谢研究的模式菌，基因组编码多个聚酮合酶与非核糖体肽合成酶基因簇，可产生放线紫红素等色素类抗生素；其生长较慢、遗传操作难度较高。',
  },
  {
    id: 'REF-11',
    title: 'Aspergillus niger 工业酶与柠檬酸发酵',
    source: '食品与发酵工业 · 综述 / CBS-KNAW 条目',
    year: 2022,
    snippet:
      '黑曲霉 CBS 513.88 为丝状真菌工业底盘，耐低 pH，蛋白分泌能力极强，是柠檬酸、糖化酶与淀粉酶的主要生产菌；发酵中菌丝形态显著影响料液流变与溶氧传递，孢子操作需注意吸入防护。',
  },
  {
    id: 'REF-12',
    title: 'Pseudomonas putida KT2440 环境生物修复与代谢工程',
    source: '应用与环境生物学报 · 综述 / ATCC 47054',
    year: 2022,
    snippet:
      '恶臭假单胞菌 KT2440 为革兰氏阴性、好氧的非模式工业菌，对有机溶剂与氧化应激具有较强耐受性，底物谱广，可降解芳香族污染物并合成 PHA 等高值产物。',
  },
  {
    id: 'REF-13',
    title: 'Trichoderma reesei QM6a 纤维素酶生产菌株条目',
    source: 'ATCC 菌种保藏目录 / 纤维素酶诱导表达综述',
    year: 2023,
    snippet:
      '里氏木霉 QM6a 为丝状真菌，好氧，最适生长温度 28–30 ℃、偏好微酸性环境；其纤维素酶与半纤维素酶分泌能力极强，是工业酶制剂的主要生产菌，但遗传转化与同源重组效率较低，基因敲除与编辑周期较长。',
  },
  {
    id: 'REF-14',
    title: 'Yarrowia lipolytica Po1f 油脂与萜类代谢工程',
    source: '生物工程学报 · 酵母代谢工程综述 / ATCC MYA-2613',
    year: 2023,
    snippet:
      '解脂耶氏酵母 Po1f 为严格好氧、GRAS 认定的非常规酵母，具有高效的乙酰辅酶 A 与油脂合成代谢流，广泛用于脂肪酸、类胡萝卜素与萜类化合物合成；其高密度发酵工艺成熟且遗传工具不断完善，但外源蛋白高效分泌仍受限于表达与加工效率。',
  },
  {
    id: 'REF-15',
    title: 'Synechocystis sp. PCC 6803 光合底盘研究进展',
    source: '生物工程学报 · 光合微生物底盘综述 / ATCC 27184',
    year: 2022,
    snippet:
      '集胞藻 PCC 6803 为单细胞蓝细菌，革兰氏阴性，可在 BG-11 等无机培养基中通过光合作用固定二氧化碳并自养生长，是最早完成基因组测序的蓝细菌模式菌；其遗传转化与同源重组效率高，已用于光合制氢、PHB 与类胡萝卜素合成，但生长缓慢、光能利用效率低限制了工业化。',
  },
  {
    id: 'REF-16',
    title: 'Clostridium acetobutylicum ATCC 824 丙酮丁醇（ABE）发酵',
    source: '发酵工程 · 溶剂发酵综述 / ATCC 824',
    year: 2021,
    snippet:
      '丙酮丁醇梭菌 ATCC 824 为严格厌氧、革兰氏阳性产芽孢梭菌，在 pH 5.5–6.8、35–37 ℃ 下经产酸期转入产溶剂期，可发酵糖类生成丁醇、丙酮与乙醇（ABE 发酵）；其遗传转化效率低、外源表达工具匮乏，且溶剂产物对细胞具有毒性，工艺放大需强化厌氧控制。',
  },
  {
    id: 'REF-17',
    title: 'Zymomonas mobilis ZM4 乙醇发酵与代谢工程',
    source: '生物工程学报 · 工业微生物底盘综述 / ATCC 31821',
    year: 2022,
    snippet:
      '运动发酵单胞菌 ZM4 为革兰氏阴性、兼性厌氧、GRAS 认定的产乙醇菌，经 Entner-Doudoroff 途径高效将葡萄糖转化为乙醇，具有底物消耗速率快、生物量合成低等优点；其遗传转化与基因组编辑体系相对成熟，但可发酵底物范围较窄，需引入木糖利用等途径拓展原料适应性。',
  },
  {
    id: 'REF-18',
    title: 'Bacillus licheniformis ATCC 14580 工业酶生产与基因组条目',
    source: '应用与环境生物学报 · 芽孢杆菌综述 / ATCC 14580',
    year: 2023,
    snippet:
      '地衣芽孢杆菌 ATCC 14580 为革兰氏阳性、好氧产芽孢的 GRAS 菌株，耐热与抗逆性较强，最适生长温度 30–37 ℃，可分泌高水平蛋白酶与 α-淀粉酶，是国内工业酶的主要生产菌之一；其遗传操作难度中等，常用整合型载体将外源基因稳定整合至染色体。',
  },
  {
    id: 'REF-19',
    title: 'Lacticaseibacillus rhamnosus GG 益生菌菌株条目',
    source: 'ATCC 菌种保藏目录 / 食品科学综述',
    year: 2023,
    snippet:
      '鼠李糖乳酪杆菌 GG 为革兰氏阳性、兼性厌氧的乳酸菌，ATCC 53103，GRAS 认定并广泛用作益生菌，耐胃酸与胆盐，可在肠道定植并调节微生态；其营养要求较复杂，需要 MRS 等丰富培养基，异源基因转化与表达效率低，遗传操作难度较大。',
  },
  {
    id: 'REF-20',
    title: 'Lactiplantibacillus plantarum WCFS1 基因组与发酵特性',
    source: '食品与发酵工业 · 乳酸菌综述 / NCIMB 8826',
    year: 2022,
    snippet:
      '植物乳杆菌 WCFS1 是首个完成全基因组测序的植物乳杆菌菌株，革兰氏阳性、兼性厌氧、GRAS，广泛存在于发酵蔬菜、酸面包与肠道中；其基因组编码多个糖转运与代谢基因，适应植物基质发酵，遗传操作工具中等成熟，可表达异源蛋白并合成细菌素。',
  },
  {
    id: 'REF-21',
    title: 'Gluconobacter oxydans 621H 维生素 C 前体发酵',
    source: '发酵工程 · 有机酸发酵综述 / ATCC 621H',
    year: 2021,
    snippet:
      '氧化葡糖杆菌 621H 为革兰氏阴性、严格好氧的醋酸菌，具有不完全氧化特性，可将糖类与醇类高效氧化为葡萄糖酸、二羟基丙酮及 2-酮基-L-古龙酸等产物，后者是维生素 C 化学-生物法合成的关键中间体；其遗传转化困难、基因组编辑工具匮乏。',
  },
  {
    id: 'REF-22',
    title: 'Halomonas bluephagenesis TD01 开放非无菌 PHA 发酵',
    source: '生物工程学报 · 嗜盐菌底盘综述 / 实验室保藏',
    year: 2023,
    snippet:
      '盐单胞菌 TD01（Halomonas bluephagenesis）为革兰氏阴性、好氧嗜盐菌，适宜 pH 7.5–9.0，可在高盐环境中生长并合成积累聚羟基脂肪酸酯（PHA）；利用高盐高碱条件可抑制杂菌生长，实现开放非无菌连续发酵，但菌株多由实验室自行保藏，非 GRAS，食品安全性有限。',
  },
];

export const referenceMap: Record<string, Reference> = Object.fromEntries(
  REFERENCES.map((ref) => [ref.id, ref]),
);

export function getReference(refId: string): Reference | undefined {
  return referenceMap[refId];
}
