// Oral congress presentation (15 min) of the systematic review on surgical approach for anterior mediastinal tumours.
// Source text: saida/monografia_tumores_mediastino_v3.docx (JP's edited version, 02/12/2026).
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa6");
const { applyTheme } = require("./apply_theme.js");

const OUT = path.resolve(__dirname, "..", "..", "saida", "apresentacao", "apresentacao_congresso_tumores_mediastino.pptx");
const PRISMA = path.resolve(__dirname, "..", "figuras", "figura1_prisma.png");

const THEME = {
  name: "Mediastino",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "17212E", lt1: "FFFFFF", dk2: "2E3B4C", lt2: "EEF2F5",
    accent1: "C2410C", // RATS (burnt orange)
    accent2: "0F766E", // VATS / minimally invasive (teal)
    accent3: "64748B", // open surgery (slate)
    accent4: "B91C1C", accent5: "1E3A5F", accent6: "CBD5E1",
    hlink: "0F766E", folHlink: "64748B",
  },
};
const HEX = THEME.colors;
const ROUTE = { aberta: HEX.accent3, mis: HEX.accent2, rats: HEX.accent1 };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Tratamento cirúrgico dos tumores do mediastino anterior";
const C = pres.SchemeColor;
const W = 13.333;

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "CAPA",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.0, w: 11.7, h: 1.9, fontFace: "Cambria", fontSize: 40, bold: true, color: C.background1, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTEUDO",
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontFace: "Cambria", fontSize: 28, bold: true, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: "Tumores do mediastino anterior: via aberta, VATS e RATS", options: { x: 0.6, y: 7.02, w: 9, h: 0.3, fontSize: 10, color: C.accent3, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 7.02, w: 0.5, h: 0.3, fontSize: 10, color: C.accent3, align: "right" },
});
pres.defineSlideMaster({
  title: "FECHO",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontFace: "Cambria", fontSize: 28, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 7.02, w: 0.5, h: 0.3, fontSize: 10, color: C.accent6, align: "right" },
});

// ---------- helpers ----------
async function icon(name, hex = "FFFFFF") {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(fa[name], { color: "#" + hex, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}
async function iconCircle(slide, name, x, y, d, fill) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill } });
  const pad = d * 0.24;
  slide.addImage({ data: await icon(name), x: x + pad, y: y + pad, w: d - 2 * pad, h: d - 2 * pad });
}
function card(slide, x, y, w, h, fill = C.background2) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.12 });
}
function txt(slide, text, o) {
  slide.addText(text, Object.assign({ isTextBox: true, margin: 0, fontSize: 16, color: C.text1, valign: "top" }, o));
}
function fonte(slide, text, dark = false) {
  txt(slide, "Fontes: " + text, { x: 0.6, y: 6.62, w: 12.1, h: 0.3, fontSize: 10, color: dark ? C.accent6 : C.accent3, italic: true });
}
function stat(slide, x, y, w, big, label, color) {
  txt(slide, big, { x, y, w, h: 0.95, fontFace: "Cambria", fontSize: 44, bold: true, color, valign: "bottom" });
  txt(slide, label, { x, y: y + 1.0, w, h: 0.9, fontSize: 15, color: C.text2 });
}
function legend(slide, x, y, items, color = C.text1) {
  let cx = x;
  for (const [label, hex] of items) {
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx, y, w: 0.28, h: 0.28, fill: { color: hex }, line: { color: hex }, rectRadius: 0.06 });
    txt(slide, label, { x: cx + 0.38, y: y - 0.02, w: 1.9, h: 0.32, fontSize: 14, valign: "middle", color });
    cx += items.length > 2 ? 1.6 : 2.3;
  }
}
const chartText = { catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", legendFontFace: "+mn-lt", titleFontFace: "+mn-lt" };
function bars(slide, labels, series, o) {
  slide.addChart(pres.charts.BAR, series.map((s) => ({ name: s.name, labels, values: s.values })), Object.assign({
    barDir: "col", barGrouping: "clustered", barGapWidthPct: 60,
    chartColors: series.map((s) => s.color),
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 13, dataLabelColor: HEX.dk1, dataLabelFormatCode: "0.0",
    catAxisLabelColor: HEX.dk2, catAxisLabelFontSize: 13, valAxisLabelColor: HEX.accent3, valAxisLabelFontSize: 11,
    valGridLine: { color: "E2E8F0", size: 0.75 }, catGridLine: { style: "none" },
    showLegend: false, valAxisMinVal: 0,
  }, chartText, o));
}

async function main() {
  // ===== 1. Capa =====
  pres.addSection({ title: "Abertura" });
  let s = pres.addSlide({ masterName: "CAPA", sectionTitle: "Abertura" });
  txt(s, "REVISÃO SISTEMÁTICA", { x: 0.8, y: 1.3, w: 8, h: 0.45, fontSize: 16, bold: true, color: C.accent6, charSpacing: 2 });
  s.addText("Estado atual do tratamento cirúrgico dos tumores do mediastino anterior", { placeholder: "title" });
  txt(s, "Via aberta, videotoracoscópica (VATS) ou robótica (RATS)? Uma síntese de 40 estudos comparativos", { x: 0.8, y: 3.95, w: 11, h: 0.8, fontSize: 20, color: C.background1 });
  legend(s, 0.8, 5.0, [["Aberta", ROUTE.aberta], ["VATS", ROUTE.mis], ["RATS", ROUTE.rats]], C.background1);
  txt(s, "[Nomes dos autores]", { x: 0.8, y: 5.75, w: 11, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  txt(s, "Escola de Medicina, Universidade Federal de Ouro Preto (UFOP)  ·  [Congresso, cidade, data]", { x: 0.8, y: 6.2, w: 11.5, h: 0.4, fontSize: 14, color: C.accent6 });
  s.addNotes("Bom dia a todos. Vou apresentar nossa revisão sistemática sobre o estado atual do tratamento cirúrgico dos tumores do mediastino anterior, com uma pergunta prática: operar esses pacientes por via aberta, por videotoracoscopia ou por cirurgia robótica. Reunimos 40 estudos comparativos publicados de 2016 a 2026. (cerca de 20 segundos)");

  // ===== 2. Contexto =====
  pres.addSection({ title: "Introdução" });
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Introdução" });
  s.addText("Tumores tímicos: raros, e a ressecção completa decide", { placeholder: "title" });
  const stats2 = [
    ["≈ 2", "casos por milhão de habitantes por ano: incidência do timoma nos EUA", C.accent5, "FaUsers"],
    ["0,48", "caso por milhão por ano: incidência do carcinoma tímico nos EUA", C.accent4, "FaRibbon"],
    ["R0", "ressecção completa por timectomia total: principal objetivo oncológico e fator prognóstico", C.accent2, "FaCircleCheck"],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.6, 3.8, 3.9);
    await iconCircle(s, stats2[i][3], x + 0.35, 1.9, 0.8, HEX[["accent5", "accent4", "accent2"][i]]);
    txt(s, stats2[i][0], { x: x + 0.35, y: 2.85, w: 3.2, h: 1.0, fontFace: "Cambria", fontSize: 48, bold: true, color: stats2[i][2], valign: "bottom" });
    txt(s, stats2[i][1], { x: x + 0.35, y: 3.95, w: 3.2, h: 1.4, fontSize: 16, color: C.text2 });
  }
  txt(s, "Os tumores epiteliais tímicos (TET) são as neoplasias mais frequentes do mediastino anterior. O tratamento é cirúrgico, e a via clássica é a esternotomia mediana.", { x: 0.6, y: 5.75, w: 12.1, h: 0.7, fontSize: 16, color: C.text1 });
  fonte(s, "Ruffini et al., 2023; Riely et al., 2025 (NCCN); Fang et al., 2026; Agatsuma et al., 2017.");
  s.addNotes("Os tumores epiteliais tímicos são as neoplasias mais frequentes do mediastino anterior, mas são raros: nos Estados Unidos, cerca de dois casos por milhão de habitantes por ano para o timoma e menos de meio caso por milhão para o carcinoma tímico. O tratamento é essencialmente cirúrgico. O ponto central é a ressecção completa, a R0, obtida por timectomia total, porque ela é o principal objetivo oncológico e um dos fatores prognósticos mais fortes. Tradicionalmente, essa ressecção é feita por esternotomia mediana. Guardem esta ideia: qualquer via nova precisa preservar a R0. (cerca de 50 segundos)");

  // ===== 3. Evolução =====
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Introdução" });
  s.addText("A via minimamente invasiva ganhou espaço em três décadas", { placeholder: "title" });
  const steps = [
    ["1992", "Primeira timectomia videotoracoscópica para timoma", ROUTE.mis, "FaVideo"],
    ["VATS", "Acessos intercostal lateral e subxifoide", ROUTE.mis, "FaArrowsLeftRight"],
    ["RATS", "Visão 3D, filtro de tremor e instrumentos articulados", ROUTE.rats, "FaRobot"],
  ];
  s.addShape(pres.shapes.LINE, { x: 1.3, y: 2.35, w: 9.0, h: 0, line: { color: HEX.accent6, width: 2.5 } });
  for (let i = 0; i < 3; i++) {
    const x = 0.6 + i * 4.3;
    await iconCircle(s, steps[i][3], x + 0.2, 1.75, 1.2, steps[i][2]);
    txt(s, steps[i][0], { x, y: 3.1, w: 3.8, h: 0.55, fontFace: "Cambria", fontSize: 24, bold: true, color: steps[i][2] === ROUTE.rats ? C.accent1 : C.accent2 });
    txt(s, steps[i][1], { x, y: 3.65, w: 3.6, h: 0.9, fontSize: 16, color: C.text2 });
  }
  card(s, 0.6, 4.85, 5.9, 1.55);
  txt(s, "≈ 30%", { x: 0.9, y: 5.0, w: 2.0, h: 0.8, fontFace: "Cambria", fontSize: 36, bold: true, color: C.accent2, valign: "middle" });
  txt(s, "das timectomias no Japão já eram feitas por VATS", { x: 2.9, y: 5.05, w: 3.4, h: 1.2, fontSize: 16, valign: "middle" });
  card(s, 6.8, 4.85, 5.9, 1.55);
  txt(s, "7,1% → 66,2%", { x: 7.1, y: 5.0, w: 2.9, h: 0.8, fontFace: "Cambria", fontSize: 30, bold: true, color: C.accent2, valign: "middle" });
  txt(s, "uso da via minimamente invasiva em doença localmente avançada, em um centro chinês", { x: 10.05, y: 5.0, w: 2.5, h: 1.3, fontSize: 14, valign: "middle" });
  fonte(s, "Yang et al., 2020; Agatsuma et al., 2017; Gu et al., 2023; Wang et al., 2024; Shen et al., 2026.");
  s.addNotes("Desde o primeiro relato de timectomia videotoracoscópica para timoma, em 1992, a via minimamente invasiva evoluiu. A videotoracoscopia se diversificou em acessos intercostal lateral e subxifoide, e a plataforma robótica acrescentou visão tridimensional, filtro de tremor e instrumentos articulados, pensados para o espaço apertado do mediastino anterior. A adoção foi rápida: no Japão, cerca de 30% das timectomias já eram feitas por VATS, e em um centro chinês o uso da via minimamente invasiva em tumores localmente avançados passou de 7% para 66% em pouco mais de uma década. A prática mudou mais rápido que a evidência. (cerca de 55 segundos)");

  // ===== 4. Controvérsia =====
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Introdução" });
  s.addText("O ganho perioperatório compensa o risco oncológico?", { placeholder: "title" });
  card(s, 0.6, 1.55, 5.9, 2.95, "E6F2F1");
  await iconCircle(s, "FaHeartPulse", 0.9, 1.8, 0.7, ROUTE.mis);
  txt(s, "O que se espera", { x: 1.8, y: 1.9, w: 4.4, h: 0.5, fontSize: 20, bold: true, color: C.accent2 });
  txt(s, [
    { text: "Menos trauma cirúrgico e sangramento", options: { bullet: true, breakLine: true } },
    { text: "Menos complicações", options: { bullet: true, breakLine: true } },
    { text: "Recuperação mais rápida", options: { bullet: true } },
  ], { x: 0.95, y: 2.7, w: 5.3, h: 1.6, fontSize: 17, paraSpaceAfter: 6 });
  card(s, 6.8, 1.55, 5.9, 2.95, "F8ECE6");
  await iconCircle(s, "FaTriangleExclamation", 7.1, 1.8, 0.7, ROUTE.rats);
  txt(s, "O que se teme", { x: 8.0, y: 1.9, w: 4.4, h: 0.5, fontSize: 20, bold: true, color: C.accent1 });
  txt(s, [
    { text: "Ressecção incompleta e implante tumoral", options: { bullet: true, breakLine: true } },
    { text: "Mais recorrência local e menor sobrevida", options: { bullet: true, breakLine: true } },
    { text: "Custo hospitalar maior com a robótica", options: { bullet: true } },
  ], { x: 7.15, y: 2.7, w: 5.3, h: 1.6, fontSize: 17, paraSpaceAfter: 6 });
  txt(s, "As diretrizes discordam", { x: 0.6, y: 4.75, w: 6, h: 0.45, fontSize: 18, bold: true });
  card(s, 0.6, 5.25, 5.9, 1.2);
  txt(s, [{ text: "NCCN 2025: ", options: { bold: true } }, { text: "minimamente invasiva no estádio I a II só em centros especializados" }], { x: 0.85, y: 5.4, w: 5.4, h: 0.95, fontSize: 15, valign: "middle" });
  card(s, 6.8, 5.25, 5.9, 1.2);
  txt(s, [{ text: "Ontário (Falkson 2022): ", options: { bold: true } }, { text: "minimamente invasiva é padrão no estádio I a II; aberta no estádio III" }], { x: 7.05, y: 5.4, w: 5.4, h: 0.95, fontSize: 15, valign: "middle" });
  fonte(s, "Gu et al., 2023; Friedant et al., 2016; Shen et al., 2026; Riely et al., 2025; Falkson et al., 2022.");
  s.addNotes("Daí vem a controvérsia. Do lado do benefício, a expectativa é que a via minimamente invasiva, ao poupar o esterno, reduza o sangramento e as complicações e acelere a recuperação. Do lado do risco, o receio é de ressecção incompleta e de implante tumoral, com mais recorrência e menor sobrevida, e, no caso da robótica, de um custo maior. Os dados comparativos são quase todos observacionais, e as diretrizes refletem isso: o NCCN admite a via minimamente invasiva no estádio I a II apenas em centros especializados, enquanto a diretriz de Ontário a considera padrão nesses estádios e mantém a via aberta no estádio III. (cerca de 55 segundos)");

  // ===== 5. Objetivo e métodos =====
  pres.addSection({ title: "Métodos" });
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Métodos" });
  s.addText("Objetivo e métodos", { placeholder: "title" });
  txt(s, "Avaliar se a via de acesso influencia a ressecção completa, os desfechos perioperatórios, a recorrência e a sobrevida nos tumores do mediastino anterior", { x: 0.6, y: 1.4, w: 12.1, h: 0.8, fontSize: 18, italic: true, color: C.accent5 });
  const pico = [
    ["P", "Adultos com tumor do mediastino anterior, sobretudo TET"],
    ["I", "Ressecção minimamente invasiva: VATS ou RATS"],
    ["C", "Ressecção aberta, ou RATS x VATS"],
    ["O", "R0, recorrência, sobrevida, sangramento, conversão, complicações, internação, mortalidade, custo"],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + i * 3.08;
    card(s, x, 2.4, 2.85, 2.15);
    s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: 2.6, w: 0.6, h: 0.6, fill: { color: C.accent5 }, line: { color: C.accent5 } });
    txt(s, pico[i][0], { x: x + 0.25, y: 2.6, w: 0.6, h: 0.6, fontFace: "Cambria", fontSize: 22, bold: true, color: C.background1, align: "center", valign: "middle" });
    txt(s, pico[i][1], { x: x + 0.25, y: 3.3, w: 2.4, h: 1.2, fontSize: 14, color: C.text2 });
  }
  const met = [
    ["FaMagnifyingGlass", "PubMed, Scopus e Web of Science", "1º/01/2015 a 19/11/2026"],
    ["FaFilter", "Metanálises, ECR, registros", "multicêntricos ou nacionais; unicêntricos só se T3 a T4"],
    ["FaClipboardCheck", "Dois revisores independentes", "cada número conferido no texto completo"],
    ["FaLayerGroup", "PRISMA 2020 e OCEBM 2011", "síntese narrativa por desfecho e comparação"],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + i * 3.08;
    await iconCircle(s, met[i][0], x, 4.85, 0.6, ROUTE.mis);
    txt(s, met[i][1], { x: x + 0.75, y: 4.82, w: 2.2, h: 0.65, fontSize: 14, bold: true, valign: "middle" });
    txt(s, met[i][2], { x: x + 0.75, y: 5.5, w: 2.2, h: 0.9, fontSize: 13, color: C.text2 });
  }
  s.addNotes("Nosso objetivo foi avaliar se a via de acesso influencia a ressecção completa, os desfechos perioperatórios, a recorrência e a sobrevida. A população foi de adultos com tumor do mediastino anterior, sobretudo tumores epiteliais tímicos; comparamos a ressecção minimamente invasiva, por VATS ou RATS, com a aberta, e também RATS com VATS. Buscamos no PubMed, no Scopus e no Web of Science, de 2015 a novembro de 2026, seguindo o PRISMA 2020. Para privilegiar a melhor evidência, incluímos metanálises, ensaios randomizados e registros multicêntricos ou nacionais; séries de um só centro entraram apenas na doença localmente avançada. Dois revisores extraíram os dados, cada número foi conferido no texto completo, e o nível de evidência foi classificado pela escala de Oxford. (cerca de 60 segundos)");

  // ===== 6. Seleção =====
  pres.addSection({ title: "Resultados" });
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Resultados" });
  s.addText("Seleção dos estudos", { placeholder: "title" });
  s.addImage({ path: PRISMA, x: 0.6, y: 1.35, w: 6.3, h: 5.2, sizing: { type: "contain", w: 6.3, h: 5.2 } });
  const funil = [["1.467", "registros identificados (PubMed 415, Scopus 589, WoS 463)"], ["712", "triados por título e resumo, após 755 duplicatas"], ["50", "avaliados no texto completo"], ["40", "estudos incluídos"]];
  for (let i = 0; i < 4; i++) {
    const y = 1.45 + i * 1.28;
    const last = i === 3;
    card(s, 7.3, y, 5.4, 1.1, last ? C.accent2 : C.background2);
    txt(s, funil[i][0], { x: 7.55, y, w: 1.8, h: 1.1, fontFace: "Cambria", fontSize: 32, bold: true, color: last ? C.background1 : C.accent5, valign: "middle" });
    txt(s, funil[i][1], { x: 9.4, y, w: 3.1, h: 1.1, fontSize: 14, color: last ? C.background1 : C.text2, valign: "middle" });
  }
  s.addNotes("A busca identificou 1.467 registros nas três bases. Depois de removidas 755 duplicatas, triamos 712 por título e resumo. Cinquenta artigos foram lidos no texto completo, e 10 foram excluídos porque misturavam pacientes sem tumor, como miastenia sem timoma, ou tumores de outros compartimentos, sem separar os resultados. Ao final, 40 estudos foram incluídos. (cerca de 35 segundos)");

  // ===== 7. Estudos incluídos =====
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Resultados" });
  s.addText("40 estudos, nenhum ensaio randomizado", { placeholder: "title" });
  s.addChart(pres.charts.DOUGHNUT, [{ name: "Desenho", labels: ["Registros multicêntricos ou nacionais", "Metanálises", "Coortes unicêntricas (doença avançada)"], values: [24, 12, 4] }], Object.assign({
    x: 0.6, y: 1.4, w: 5.6, h: 5.1, holeSize: 55, chartColors: [HEX.accent5, HEX.accent2, HEX.accent1],
    showValue: true, showPercent: false, dataLabelColor: "FFFFFF", dataLabelFontSize: 16, dataLabelFontBold: true,
    showLegend: true, legendPos: "b", legendFontSize: 13, legendColor: HEX.dk2,
  }, chartText));
  stat(s, 6.7, 1.4, 2.9, "39.250", "pacientes nos registros, antes do pareamento (com sobreposição)", C.accent5);
  stat(s, 9.8, 1.4, 2.9, "10", "registros do mesmo banco americano (NCDB)", C.accent1);
  stat(s, 6.7, 3.75, 2.9, "14", "registros com pareamento por escore de propensão", C.accent2);
  stat(s, 9.8, 3.75, 2.9, "Nível 3", "todos os estudos, pela escala de Oxford (OCEBM 2011)", C.text2);
  txt(s, "Registros dos EUA, ITMIG, ESTS, China, Japão, Coreia do Sul e Itália; coortes da China e da Alemanha", { x: 6.7, y: 5.85, w: 6.0, h: 0.7, fontSize: 14, color: C.text2 });
  s.addNotes("Os 40 estudos foram publicados entre 2016 e 2026: 12 metanálises, 24 registros multicêntricos ou nacionais e 4 coortes de um só centro em doença localmente avançada. Nenhum ensaio randomizado preencheu os critérios, e todos ficaram no nível 3 de evidência. Os registros somaram mais de 39 mil pacientes, mas atenção a este número: dez registros vieram do mesmo banco americano, o NCDB, em períodos que se sobrepõem, então muitos pacientes se repetem. Por isso não fizemos uma metanálise própria e apresentamos uma síntese narrativa. Catorze registros usaram pareamento por escore de propensão. (cerca de 50 segundos)");

  // ===== 8. R0 =====
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Resultados" });
  s.addText("Ressecção completa: taxas semelhantes entre as vias", { placeholder: "title" });
  legend(s, 0.6, 1.4, [["Minimamente invasiva", ROUTE.mis], ["Aberta", ROUTE.aberta]]);
  txt(s, "R0 (%), minimamente invasiva x aberta", { x: 4.9, y: 1.38, w: 3.3, h: 0.35, fontSize: 13, color: C.text2 });
  bars(s, ["Rusidanmu 2020\n(metanálise)", "ITMIG\n(Burt 2017)", "KART\n(Hwang 2022)", "Masaoka III\n(Yang 2024)"], [
    { name: "Minimamente invasiva", values: [94.4, 96, 97.35, 98.6], color: ROUTE.mis },
    { name: "Aberta", values: [96.9, 96, 97.35, 98.6], color: ROUTE.aberta },
  ], { x: 0.4, y: 1.85, w: 7.6, h: 4.65, valAxisMaxVal: 100, valAxisHidden: true, valGridLine: { style: "none" } });
  card(s, 8.3, 1.4, 4.4, 2.4, "F8ECE6");
  txt(s, "RATS x VATS", { x: 8.55, y: 1.55, w: 4, h: 0.4, fontSize: 16, bold: true, color: C.accent1 });
  txt(s, "OR 1,65", { x: 8.55, y: 1.95, w: 4, h: 0.75, fontFace: "Cambria", fontSize: 34, bold: true, color: C.accent1 });
  txt(s, "para R0 a favor da RATS (IC 95% 1,12 a 2,42; 8 estudos, 2.198 pacientes). ESTS: 98,3% x 94,7%", { x: 8.55, y: 2.7, w: 4, h: 1.0, fontSize: 13, color: C.text2 });
  card(s, 8.3, 4.05, 4.4, 2.4);
  txt(s, "RATS x aberta", { x: 8.55, y: 4.2, w: 4, h: 0.4, fontSize: 16, bold: true, color: C.text1 });
  txt(s, "16,9% x 13,1%", { x: 8.55, y: 4.6, w: 4, h: 0.75, fontFace: "Cambria", fontSize: 30, bold: true, color: C.text1 });
  txt(s, "margem positiva; diferença de risco 0,01 (IC 95% −0,04 a 0,05), em 5 estudos pareados", { x: 8.55, y: 5.35, w: 4, h: 1.0, fontSize: 13, color: C.text2 });
  fonte(s, "Rusidanmu et al., 2020; Burt et al., 2017; Hwang et al., 2022; Yang et al., 2024; Shen et al., 2026; Patel et al., 2024; Ahmed et al., 2025.");
  s.addNotes("Começo pela ressecção completa, o desfecho que mais importa. Na comparação entre via minimamente invasiva e aberta, as taxas de R0 foram praticamente iguais: 96% nos dois grupos pareados do registro internacional do ITMIG, 97% nos dois grupos do banco coreano e quase 99% nas duas vias em estádio Masaoka III. No ITMIG, a vantagem bruta da via minimamente invasiva desapareceu após o pareamento: a R0 dependeu do estádio e da extensão da timectomia, não da via. Entre as técnicas, a robótica teve maior chance de R0 que a videotoracoscopia na metanálise mais ampla, com OR de 1,65, e no banco europeu. Contra a via aberta, a robótica não diferiu na margem. (cerca de 60 segundos)");

  // ===== 9. Recorrência e sobrevida (forest) =====
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Resultados" });
  s.addText("Recorrência e sobrevida: sem prejuízo oncológico", { placeholder: "title" });
  const rows = [
    ["Recorrência", "Falkson 2023 · 7 estudos", "RR", 0.58, 0.31, 1.08],
    ["Recorrência, timomas grandes", "Liang 2026 · 3 estudos", "OR", 0.54, 0.35, 0.84],
    ["Sobrevida global (óbito)", "Falkson 2023 · 11 estudos", "HR", 0.61, 0.43, 0.85],
    ["Sobrevida livre de doença", "Falkson 2023 · 4 estudos", "HR", 1.06, 0.58, 1.92],
    ["Mortalidade, timomas de 4 a 13,5 cm", "Manyak 2024 · NCDB pareado", "HR", 0.88, 0.63, 1.24],
  ];
  const X0 = 5.9, X1 = 10.4, lo = Math.log10(0.2), hi = Math.log10(5);
  const px = (v) => X0 + ((Math.log10(v) - lo) / (hi - lo)) * (X1 - X0);
  const top = 1.75, rh = 0.7;
  txt(s, "Via minimamente invasiva x aberta", { x: 0.6, y: 1.3, w: 5, h: 0.35, fontSize: 14, bold: true, color: C.accent2 });
  txt(s, "Efeito (IC 95%)", { x: 10.65, y: 1.3, w: 2.1, h: 0.35, fontSize: 13, bold: true, color: C.text2 });
  s.addShape(pres.shapes.LINE, { x: px(1), y: top - 0.1, w: 0, h: rows.length * rh + 0.1, line: { color: HEX.dk2, width: 1.25, dashType: "dash" } });
  rows.forEach((r, i) => {
    const y = top + i * rh;
    if (i % 2 === 0) s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y, w: 12.1, h: rh, fill: { color: "F4F7F9" }, line: { color: "F4F7F9" } });
    txt(s, r[0], { x: 0.75, y: y + 0.06, w: 5.0, h: 0.36, fontSize: 15, bold: true });
    txt(s, r[1], { x: 0.75, y: y + 0.4, w: 5.0, h: 0.32, fontSize: 12, color: C.text2 });
    s.addShape(pres.shapes.LINE, { x: px(r[4]), y: y + rh / 2, w: px(r[5]) - px(r[4]), h: 0, line: { color: HEX.dk1, width: 2 } });
    s.addShape(pres.shapes.RECTANGLE, { x: px(r[3]) - 0.11, y: y + rh / 2 - 0.11, w: 0.22, h: 0.22, fill: { color: ROUTE.mis }, line: { color: ROUTE.mis } });
    const f = (v) => v.toFixed(2).replace(".", ",");
    txt(s, `${r[2]} ${f(r[3])} (${f(r[4])} a ${f(r[5])})`, { x: 10.65, y, w: 2.1, h: rh, fontSize: 13, valign: "middle" });
  });
  const ay = top + rows.length * rh + 0.08;
  s.addShape(pres.shapes.LINE, { x: X0, y: ay, w: X1 - X0, h: 0, line: { color: HEX.accent3, width: 1 } });
  for (const v of [0.2, 0.5, 1, 2, 5]) txt(s, String(v).replace(".", ","), { x: px(v) - 0.3, y: ay + 0.05, w: 0.6, h: 0.28, fontSize: 11, color: C.accent3, align: "center" });
  txt(s, "← favorece a minimamente invasiva", { x: X0 - 0.2, y: ay + 0.32, w: 2.6, h: 0.3, fontSize: 11, color: C.accent2 });
  txt(s, "favorece a aberta →", { x: px(1) + 0.3, y: ay + 0.32, w: 2.0, h: 0.3, fontSize: 11, color: C.accent3, align: "right" });
  txt(s, "O menor risco de óbito sem redução da recorrência sugere seleção de pacientes, não efeito da via (certeza baixa, segundo os autores)", { x: 0.6, y: 6.05, w: 12.1, h: 0.5, fontSize: 14, italic: true, color: C.accent5 });
  fonte(s, "Falkson et al., 2023; Liang et al., 2026; Manyak et al., 2024. Seguimento de mais de 11 anos sem diferença: Hwang et al., 2022.");
  s.addNotes("Na recorrência e na sobrevida, nenhum estudo mostrou prejuízo com a via minimamente invasiva. Na metanálise que embasou a diretriz de Ontário, a recorrência foi de 3,6% contra 8,5%, sem diferença significativa, e a sobrevida livre de doença foi igual. Essa mesma metanálise encontrou risco de óbito cerca de 40% menor com a via minimamente invasiva. Mas cuidado com essa leitura: um ganho de sobrevida sem menor recorrência não tem mecanismo plausível em um tumor indolente, e os próprios autores atribuíram o efeito à seleção de pacientes de melhor prognóstico. Nos registros com seguimento mais longo, como o coreano, com mais de 11 anos, a sobrevida em 10 anos não diferiu, e o receio de implante pleural não se confirmou. (cerca de 60 segundos)");

  // ===== 10. Perioperatório =====
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Resultados" });
  s.addText("Perioperatório: o benefício mais consistente", { placeholder: "title" });
  await iconCircle(s, "FaDroplet", 0.6, 1.5, 0.65, HEX.accent4);
  stat(s, 1.45, 1.35, 3.3, "−109 mL", "de perda sanguínea (10 estudos)", C.accent4);
  await iconCircle(s, "FaBed", 0.6, 3.6, 0.65, HEX.accent5);
  stat(s, 1.45, 3.45, 3.3, "−2,9 dias", "de internação (11 estudos)", C.accent5);
  txt(s, "Falkson et al., 2023; via minimamente invasiva x aberta", { x: 0.6, y: 5.55, w: 4.2, h: 0.6, fontSize: 12, italic: true, color: C.text2 });
  legend(s, 5.4, 1.4, [["Minimamente invasiva", ROUTE.mis], ["Aberta", ROUTE.aberta]]);
  txt(s, "Complicações pós-operatórias (%)", { x: 10.1, y: 1.38, w: 2.6, h: 0.35, fontSize: 13, color: C.text2 });
  bars(s, ["Metanálise, 13 estudos\nRR 0,53 (0,36 a 0,79)", "Masaoka III pareado\np = 0,005"], [
    { name: "Minimamente invasiva", values: [12.0, 5.6], color: ROUTE.mis },
    { name: "Aberta", values: [20.9, 23.6], color: ROUTE.aberta },
  ], { x: 5.2, y: 1.85, w: 7.5, h: 4.0, valAxisMaxVal: 30, valAxisHidden: true, valGridLine: { style: "none" } });
  txt(s, "Timomas grandes: OR 0,27 (0,19 a 0,39) para complicações. Tempo operatório sem diferença consistente.", { x: 5.4, y: 5.9, w: 7.3, h: 0.6, fontSize: 14, color: C.text1 });
  fonte(s, "Falkson et al., 2023; Yang et al., 2024; Liang et al., 2026.");
  s.addNotes("Os benefícios perioperatórios foram os achados mais reprodutíveis. Na metanálise de Falkson, a via minimamente invasiva teve cerca de 109 mililitros a menos de perda sanguínea, quase três dias a menos de internação e complicações de 12% contra 21%. A menor perda sanguínea e a internação mais curta apareceram em todas as metanálises que compararam as duas vias. O padrão se manteve nos timomas grandes e até em estádio Masaoka III, em que a VATS subxifoide reduziu as complicações a cerca de um quarto das da esternotomia. O mecanismo é a preservação do esterno. O tempo operatório não diferiu de forma consistente, e a heterogeneidade das variáveis contínuas foi alta, então a magnitude exata é incerta. (cerca de 60 segundos)");

  // ===== 11. RATS x aberta =====
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Resultados" });
  s.addText("RATS x via aberta: recuperação melhor, oncologia igual", { placeholder: "title" });
  txt(s, "Metanálise de estudos pareados por escore de propensão (Ahmed et al., 2025)", { x: 0.6, y: 1.3, w: 12, h: 0.4, fontSize: 15, italic: true, color: C.text2 });
  const hdrY = 1.85;
  txt(s, "RATS", { x: 5.2, y: hdrY, w: 2.6, h: 0.45, fontSize: 18, bold: true, color: C.accent1, align: "center" });
  txt(s, "Aberta", { x: 7.9, y: hdrY, w: 2.6, h: 0.45, fontSize: 18, bold: true, color: C.accent3, align: "center" });
  txt(s, "Efeito", { x: 10.6, y: hdrY, w: 2.1, h: 0.45, fontSize: 16, bold: true, color: C.text2, align: "center" });
  const ra = [
    ["Margem positiva", "16,9%", "13,1%", "DR 0,01 (−0,04 a 0,05)", false],
    ["Complicações maiores", "5,8%", "14,8%", "RR 2,01 (1,18 a 3,42)*", true],
    ["Internação", "2,31 dias menor", "", "IC 95% 1,87 a 2,75", true],
    ["Mortalidade em 90 dias", "0,8%", "0,7%", "RR 0,91 (0,23 a 3,56)", false],
  ];
  ra.forEach((r, i) => {
    const y = 2.4 + i * 0.95;
    card(s, 0.6, y, 12.1, 0.82, r[4] ? "F8ECE6" : C.background2);
    txt(s, r[0], { x: 0.85, y, w: 4.2, h: 0.82, fontSize: 17, bold: true, valign: "middle" });
    if (r[2]) {
      txt(s, r[1], { x: 5.2, y, w: 2.6, h: 0.82, fontFace: "Cambria", fontSize: 22, bold: true, color: C.accent1, align: "center", valign: "middle" });
      txt(s, r[2], { x: 7.9, y, w: 2.6, h: 0.82, fontFace: "Cambria", fontSize: 22, bold: true, color: C.accent3, align: "center", valign: "middle" });
    } else {
      txt(s, r[1], { x: 5.2, y, w: 5.3, h: 0.82, fontFace: "Cambria", fontSize: 22, bold: true, color: C.accent1, align: "center", valign: "middle" });
    }
    txt(s, r[3], { x: 10.6, y, w: 2.1, h: 0.82, fontSize: 13, color: C.text2, align: "center", valign: "middle" });
  });
  txt(s, "* aberta em relação à RATS. Sobrevida em 5 anos no NCDB pareado: 91% x 80% (p = 0,094); timomas ≥ 5 cm: 90% x 88% (p = 0,23)", { x: 0.6, y: 6.25, w: 12.1, h: 0.35, fontSize: 12, color: C.text2 });
  fonte(s, "Ahmed et al., 2025; Kamel et al., 2019; Al-Thani et al., 2024.");
  s.addNotes("Agora a robótica contra a via aberta. A melhor evidência é uma metanálise que só incluiu estudos pareados por escore de propensão. A margem positiva não diferiu. As complicações maiores foram de cerca de 6% na robótica contra 15% na via aberta, e a internação foi pouco mais de dois dias mais curta. A mortalidade em 90 dias foi inferior a 1% nas duas vias. Na sobrevida em 5 anos, os registros pareados do NCDB não mostraram diferença significativa, inclusive em timomas de 5 centímetros ou mais. Em resumo: a robótica repete o ganho perioperatório da via minimamente invasiva, sem ganho oncológico demonstrado. (cerca de 50 segundos)");

  // ===== 12. RATS x VATS =====
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Resultados" });
  s.addText("RATS x VATS: menos conversão, custo maior", { placeholder: "title" });
  legend(s, 0.6, 1.4, [["RATS", ROUTE.rats], ["VATS", ROUTE.mis]]);
  txt(s, "Conversão para a via aberta (%)", { x: 5.2, y: 1.38, w: 2.8, h: 0.35, fontSize: 13, color: C.text2 });
  bars(s, ["NCDB pareado\n(Kamel 2019), p = 0,031", "Tumores > 8 cm\n(Sakowitz 2026), p = 0,001"], [
    { name: "RATS", values: [6, 7], color: ROUTE.rats },
    { name: "VATS", values: [12, 20], color: ROUTE.mis },
  ], { x: 0.4, y: 1.85, w: 7.4, h: 4.6, valAxisMaxVal: 25, valAxisHidden: true, valGridLine: { style: "none" }, dataLabelFormatCode: "0" });
  const rv = [
    ["FaArrowRightArrowLeft", "OR 0,34", "conversão (IC 95% 0,26 a 0,44; 15 estudos, 3.940 pacientes)", C.accent1, HEX.accent1],
    ["FaCoins", "Custo maior", "diferença de médias 0,45 (0,35 a 0,55); I² = 98%", C.accent4, HEX.accent4],
    ["FaDroplet", "−6,5 mL", "de perda sanguínea: sem relevância clínica", C.text2, HEX.accent3],
    ["FaHeartPulse", "93% x 94%", "sobrevida em 5 anos, RATS x VATS (p = 0,57)", C.text2, HEX.accent3],
  ];
  for (let i = 0; i < 4; i++) {
    const y = 1.4 + i * 1.28;
    await iconCircle(s, rv[i][0], 8.2, y + 0.15, 0.6, rv[i][4]);
    txt(s, rv[i][1], { x: 9.0, y, w: 3.7, h: 0.55, fontFace: "Cambria", fontSize: 24, bold: true, color: rv[i][3] });
    txt(s, rv[i][2], { x: 9.0, y: y + 0.55, w: 3.7, h: 0.65, fontSize: 13, color: C.text2 });
  }
  fonte(s, "Kamel et al., 2019; Sakowitz et al., 2026; Shen et al., 2026. Complicações divergiram entre metanálises: OR 0,53 (Shen 2026) x 0,89 (Yu 2026).");
  s.addNotes("Entre as duas técnicas minimamente invasivas, o achado mais consistente foi a menor conversão com a robótica: chance cerca de três vezes menor na metanálise mais ampla, com quase 4 mil pacientes. No NCDB pareado, a conversão caiu de 12% para 6%, e a vantagem cresceu com o tamanho do tumor: acima de 8 centímetros, 20% na VATS contra 7% na RATS. A explicação proposta é a visão tridimensional e os instrumentos articulados. Por outro lado, a redução do sangramento foi de poucos mililitros, as complicações divergiram entre as metanálises, a sobrevida não diferiu e o custo hospitalar foi maior. (cerca de 50 segundos)");

  // ===== 13. Subgrupos =====
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Resultados" });
  s.addText("Onde a incerteza se concentra", { placeholder: "title" });
  const sg = [
    ["FaExpand", "Tumores grandes", HEX.accent5, C.accent5, [
      "Metanálise: menos complicações, OR 0,27",
      "Registros ≥ 4 a 5 cm sem perda de R0 ou de sobrevida",
      "TNM 9ª edição: T1a x T1b no limite de 5 cm",
    ]],
    ["FaLayerGroup", "Doença localmente avançada", HEX.accent1, C.accent1, [
      "VATS subxifoide: complicações 5,6% x 23,6%",
      "Recorrência 13,9% x 15,3%",
      "Conversão de até 13,8%; caiu de 1 em 2 para 1 em 9 com a curva de aprendizado",
    ]],
    ["FaRibbon", "Carcinoma tímico", HEX.accent4, C.accent4, [
      "Apenas 3 registros pequenos",
      "Sobrevida em 5 anos 78,6% x 54,6% (p = 0,15)",
      "Insuficiente para recomendação",
    ]],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.45, 3.8, 5.0);
    await iconCircle(s, sg[i][0], x + 0.3, 1.7, 0.75, sg[i][2]);
    txt(s, sg[i][1], { x: x + 0.3, y: 2.6, w: 3.3, h: 0.8, fontSize: 19, bold: true, color: sg[i][3] });
    txt(s, sg[i][4].map((t, k) => ({ text: t, options: { bullet: true, breakLine: k < sg[i][4].length - 1 } })), { x: x + 0.3, y: 3.45, w: 3.3, h: 2.9, fontSize: 15, color: C.text1, paraSpaceAfter: 8 });
  }
  fonte(s, "Liang et al., 2026; Manyak et al., 2024; Al-Thani et al., 2024; Ruffini et al., 2023; Yang et al., 2024; Gu et al., 2023; Hurd et al., 2022.");
  s.addNotes("Três cenários concentram a incerteza. Nos tumores grandes, a via minimamente invasiva teve menos complicações, e os registros de tumores de 4 ou 5 centímetros ou mais não mostraram perda de R0 nem de sobrevida; a nona edição do TNM passou a separar os tumores justamente em 5 centímetros. Na doença localmente avançada, a VATS subxifoide reduziu as complicações a um quarto, com recorrência semelhante, mas a conversão chega a 14% e cai com a curva de aprendizado, e a seleção de pacientes pesa muito, por isso a diretriz mantém a via aberta no estádio III. No carcinoma tímico, há apenas três registros pequenos, número insuficiente para qualquer recomendação. (cerca de 55 segundos)");

  // ===== 14. Diretrizes =====
  pres.addSection({ title: "Discussão" });
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Discussão" });
  s.addText("O que as diretrizes dizem e o que falta saber", { placeholder: "title" });
  const gl = [
    ["Ontário (Falkson 2022)", "Aberta e minimamente invasiva igualmente padrão no estádio I a II, com certeza muito baixa; aberta no estádio III"],
    ["NCCN 2025", "Minimamente invasiva no estádio clínico I a II só se todos os objetivos oncológicos forem atingíveis, em centros especializados"],
    ["IASLC 2026", "Escolha da técnica conforme a experiência do cirurgião e do serviço; sem limite superior de tamanho padronizado"],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.45, 3.8, 2.9);
    await iconCircle(s, "FaBookMedical", x + 0.3, 1.7, 0.6, HEX.accent5);
    txt(s, gl[i][0], { x: x + 1.05, y: 1.7, w: 2.6, h: 0.6, fontSize: 16, bold: true, valign: "middle" });
    txt(s, gl[i][1], { x: x + 0.3, y: 2.5, w: 3.3, h: 1.75, fontSize: 14, color: C.text2 });
  }
  card(s, 0.6, 4.65, 12.1, 1.8, "E6F2F1");
  await iconCircle(s, "FaHourglassHalf", 0.9, 4.95, 0.75, ROUTE.mis);
  txt(s, "Primeiro ensaio randomizado RATS x VATS em andamento (estádio I a II)", { x: 1.9, y: 4.85, w: 10.6, h: 0.5, fontSize: 18, bold: true, color: C.accent2 });
  txt(s, "Desfecho primário: drenagem torácica total, e não a ressecção completa nem a sobrevida. Faltam ensaios com desfechos oncológicos e seguimento longo.", { x: 1.9, y: 5.4, w: 10.6, h: 0.95, fontSize: 15 });
  fonte(s, "Falkson et al., 2022; Riely et al., 2025; Ardeshir-Larinani et al., 2026; Wang et al., 2025.");
  s.addNotes("As diretrizes refletem esse cenário. Ontário considera as duas vias igualmente padrão nos estádios I e II, mas com certeza de evidência muito baixa, e mantém a via aberta no estádio III. O NCCN é mais restritivo e exige centro especializado. A IASLC deixa a escolha para a experiência do cirurgião e do serviço, sem limite de tamanho definido. O primeiro ensaio randomizado entre robótica e videotoracoscopia está em andamento, mas o desfecho primário é a drenagem torácica, não a ressecção completa nem a sobrevida. Ou seja, as perguntas oncológicas continuam sem resposta de nível 1. (cerca de 45 segundos)");

  // ===== 15. Limitações =====
  s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Discussão" });
  s.addText("Limitações", { placeholder: "title" });
  const lim = [
    ["1", "Estudos observacionais e retrospectivos", "O pareamento por propensão não elimina o viés de seleção: tumores menores e mais iniciais vão para a via minimamente invasiva"],
    ["2", "Sobreposição de pacientes", "Dez registros do NCDB em períodos coincidentes e metanálises com estudos em comum impediram uma metanálise própria"],
    ["3", "Centros de alto volume e seguimento curto", "Extrapolação limitada para serviços menores; a recorrência de um tumor indolente pode surgir após mais de uma década"],
  ];
  for (let i = 0; i < 3; i++) {
    const y = 1.5 + i * 1.65;
    card(s, 0.6, y, 12.1, 1.45);
    s.addShape(pres.shapes.OVAL, { x: 0.9, y: y + 0.32, w: 0.8, h: 0.8, fill: { color: C.accent5 }, line: { color: C.accent5 } });
    txt(s, lim[i][0], { x: 0.9, y: y + 0.32, w: 0.8, h: 0.8, fontFace: "Cambria", fontSize: 26, bold: true, color: C.background1, align: "center", valign: "middle" });
    txt(s, lim[i][1], { x: 2.0, y: y + 0.2, w: 10.4, h: 0.45, fontSize: 18, bold: true });
    txt(s, lim[i][2], { x: 2.0, y: y + 0.68, w: 10.4, h: 0.7, fontSize: 15, color: C.text2 });
  }
  s.addNotes("Nosso trabalho tem limitações. Primeiro, todos os estudos foram observacionais e retrospectivos: mesmo com pareamento por propensão, persiste o viés de seleção, porque tumores menores e mais iniciais tendem a ser operados por via minimamente invasiva. Segundo, houve sobreposição de pacientes: dez registros usaram o NCDB em períodos coincidentes, e as metanálises compartilham estudos, o que nos impediu de fazer uma metanálise própria. Terceiro, a maior parte dos dados vem de centros de alto volume, e o seguimento é curto para um tumor que pode recidivar mais de uma década depois. (cerca de 40 segundos)");

  // ===== 16. Conclusão =====
  pres.addSection({ title: "Conclusão" });
  s = pres.addSlide({ masterName: "FECHO", sectionTitle: "Conclusão" });
  s.addText("Conclusão", { placeholder: "title" });
  const conc = [
    ["FaCircleCheck", ROUTE.mis, "No estádio inicial, a via minimamente invasiva tem R0, recorrência e sobrevida semelhantes às da aberta, com menos sangramento, menos complicações e internação mais curta"],
    ["FaRobot", ROUTE.rats, "A robótica reduz a conversão em relação à VATS, sobretudo em tumores maiores, sem ganho de sobrevida e com custo maior"],
    ["FaTriangleExclamation", HEX.accent4, "Tumores volumosos, doença localmente avançada e carcinoma tímico: dados escassos e sujeitos a viés de seleção"],
    ["FaUserDoctor", HEX.accent2, "Opção razoável no estádio inicial, em centros experientes, quando a R0 sem ruptura da cápsula pode ser garantida"],
  ];
  for (let i = 0; i < 4; i++) {
    const y = 1.45 + i * 1.2;
    await iconCircle(s, conc[i][0], 0.6, y + 0.12, 0.75, conc[i][1]);
    txt(s, conc[i][2], { x: 1.6, y, w: 11.1, h: 1.0, fontSize: 18, color: C.background1, valign: "middle" });
  }
  txt(s, "Obrigado!   [e-mail de contato]", { x: 0.6, y: 6.4, w: 12.1, h: 0.5, fontSize: 18, bold: true, color: C.accent6 });
  s.addNotes("Para concluir. No estádio inicial, a via minimamente invasiva alcança ressecção completa, recorrência e sobrevida semelhantes às da via aberta, com menos sangramento, menos complicações e internação mais curta. A robótica reduz a conversão em relação à videotoracoscopia, sobretudo nos tumores maiores, mas sem ganho de sobrevida demonstrado e com custo maior. Nos tumores volumosos, na doença avançada e no carcinoma tímico, os dados ainda são escassos. Na prática, a via minimamente invasiva é uma opção razoável no estádio inicial, em centros com experiência, desde que a ressecção completa sem ruptura da cápsula possa ser garantida. Obrigado, fico à disposição para perguntas. (cerca de 45 segundos)");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log(OUT);
}
main().catch((e) => { console.error(e); process.exit(1); });
