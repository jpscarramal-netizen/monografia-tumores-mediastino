// Oral presentation (15 min) of the monograph on surgical approach for anterior mediastinal tumors.
// Source of every number: saida/monografia_tumores_mediastino_v3.docx (JP's last edited version).
// Run from trabalho/apresentacao (where node_modules live):  node ../scripts/gera_apresentacao.js
const path = require("path");
const NM = path.join(__dirname, "..", "apresentacao", "node_modules");
const req = (m) => require(path.join(NM, m));
const pptxgen = req("pptxgenjs");
const React = req("react");
const ReactDOMServer = req("react-dom/server");
const sharp = req("sharp");
const fa = req("react-icons/fa6");
const gi = req("react-icons/gi");
const SKILL = "C:/Users/joaop/AppData/Roaming/Claude/local-agent-mode-sessions/skills-plugin/cd0594ee-36f7-4e4f-a655-e4af8ae10be9/796a1f22-72d9-40d2-a6e9-96ccd6313327/skills/pptx";
const { applyTheme } = require(path.join(SKILL, "scripts", "apply_theme.js"));

const ROOT = path.join(__dirname, "..", "..");
const OUT = path.join(ROOT, "saida", "apresentacao", "apresentacao_congresso_mediastino.pptx");

const HEX = {
  ink: "1D252B", dark: "22303A", white: "FFFFFF", mist: "F1F4F5",
  coral: "D4543A", teal: "2F7A84", amber: "E3A03A", slate: "6E7C85",
};
const THEME = {
  name: "Mediastino",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: HEX.ink, lt1: HEX.white, dk2: HEX.dark, lt2: HEX.mist,
    accent1: HEX.coral, accent2: HEX.teal, accent3: HEX.amber, accent4: HEX.slate,
    accent5: "9DB8BD", accent6: "C9CFD3", hlink: HEX.teal, folHlink: HEX.slate,
  },
};

async function icon(Comp, color, size = 256) {
  if (!Comp) throw new Error("icon not found");
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: String(size) }));
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + png.toString("base64");
}

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
  pres.title = "Tratamento cirúrgico dos tumores do mediastino anterior";
  pres.author = "Grupo 6";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  const W = 13.333;

  const footer = { text: "Tumores do mediastino anterior | revisão sistemática", options: { x: 0.6, y: 7.0, w: 8, h: 0.3, fontSize: 10, color: C.accent4, margin: 0 } };
  pres.defineSlideMaster({
    title: "CONTEUDO",
    background: { color: C.background1 },
    objects: [{ text: footer }],
    slideNumber: { x: 12.2, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: C.accent4, align: "right" },
  });
  // pptxgenjs placeholders are declared inside objects
  pres.defineSlideMaster({
    title: "CONTEUDO_T",
    background: { color: C.background1 },
    objects: [
      { text: footer },
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.95, fontFace: "Cambria", fontSize: 32, bold: true, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    ],
    slideNumber: { x: 12.2, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: C.accent4, align: "right" },
  });
  pres.defineSlideMaster({
    title: "ESCURO",
    background: { color: C.text2 },
    objects: [],
  });

  const ic = {
    lungs: await icon(gi.GiLungs, HEX.white),
    scalpel: await icon(gi.GiScalpel, HEX.white),
    robot: await icon(gi.GiMechanicalArm, HEX.white),
    video: await icon(fa.FaVideo, HEX.white),
    search: await icon(fa.FaMagnifyingGlass, HEX.white),
    filter: await icon(fa.FaFilter, HEX.white),
    target: await icon(fa.FaBullseye, HEX.white),
    check: await icon(fa.FaClipboardCheck, HEX.white),
    drop: await icon(fa.FaDroplet, HEX.white),
    bed: await icon(fa.FaBed, HEX.white),
    warn: await icon(fa.FaTriangleExclamation, HEX.white),
    book: await icon(fa.FaBookMedical, HEX.white),
    hosp: await icon(fa.FaHospital, HEX.white),
    clock: await icon(fa.FaHourglassHalf, HEX.white),
    db: await icon(fa.FaDatabase, HEX.white),
    users: await icon(fa.FaUsers, HEX.white),
    money: await icon(fa.FaSackDollar, HEX.white),
    microscope: await icon(fa.FaMicroscope, HEX.white),
    ruler: await icon(fa.FaRulerHorizontal, HEX.white),
    scale: await icon(fa.FaScaleBalanced, HEX.white),
  };

  // helpers
  const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, fontFace: "Calibri", color: C.text1, margin: 0, valign: "top" }, o));
  const circleIcon = (s, img, x, y, d, fill, name) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill }, objectName: name + "_circulo" });
    const p = d * 0.22;
    s.addImage({ data: img, x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p, objectName: name + "_icone" });
  };
  const card = (s, x, y, w, h, name, fill) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.12, fill: { color: fill || C.background2 }, line: { color: fill || C.background2 }, objectName: name,
  });
  const src = (s, text) => T(s, text, { x: 0.6, y: 6.55, w: 12.1, h: 0.35, fontSize: 11, italic: true, color: C.accent4 });
  const content = (title, section) => {
    const s = pres.addSlide({ masterName: "CONTEUDO_T", sectionTitle: section });
    s.addText(title, { placeholder: "title" });
    return s;
  };
  const chartText = { catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", legendFontFace: "+mn-lt", titleFontFace: "+mn-lt" };

  // ============ 1 TITULO ============
  pres.addSection({ title: "Abertura" });
  let s = pres.addSlide({ masterName: "ESCURO", sectionTitle: "Abertura" });
  circleIcon(s, ic.lungs, 0.8, 0.8, 1.1, C.accent1, "titulo");
  T(s, "Estado atual do tratamento cirúrgico dos tumores do mediastino anterior", { x: 0.8, y: 2.25, w: 11.2, h: 1.9, fontFace: "Cambria", fontSize: 40, bold: true, color: C.background1, valign: "bottom" });
  T(s, "Revisão sistemática das abordagens aberta, videotoracoscópica e robótica", { x: 0.8, y: 4.3, w: 11.2, h: 0.6, fontSize: 24, color: "F3C2B6" });
  T(s, "[NOMES DO GRUPO 6]", { x: 0.8, y: 5.45, w: 11.2, h: 0.45, fontSize: 18, bold: true, color: C.background1 });
  T(s, "Universidade Federal de Ouro Preto (UFOP)", { x: 0.8, y: 5.9, w: 11.2, h: 0.4, fontSize: 16, color: "C9D3D8" });
  s.addNotes("(cerca de 30 segundos) Bom dia a todos. Vou apresentar a nossa revisão sistemática sobre o estado atual do tratamento cirúrgico dos tumores do mediastino anterior, comparando as três vias de acesso usadas hoje: a via aberta, por esternotomia, a videotoracoscopia, que chamamos de VATS, e a cirurgia robótica, a RATS. A pergunta central é simples: a via de acesso muda o resultado oncológico e o pós-operatório desses pacientes?");

  // ============ 2 CONTEXTO ============
  s = content("Tumores raros, prognóstico definido pela R0", "Abertura");
  const stats = [
    ["~2", "casos por milhão de habitantes por ano: timoma (EUA)"],
    ["0,48", "caso por milhão por ano: carcinoma tímico (EUA)"],
    ["R0", "ressecção completa: principal objetivo oncológico e um dos maiores fatores prognósticos"],
  ];
  stats.forEach(([n, l], i) => {
    const x = 0.6 + i * 2.05;
    card(s, x, 1.6, 1.85, 3.0, "contexto_card_" + i);
    T(s, n, { x: x + 0.15, y: 1.8, w: 1.55, h: 0.95, fontFace: "Cambria", fontSize: 40, bold: true, color: C.accent1, align: "center", valign: "middle" });
    T(s, l, { x: x + 0.15, y: 2.85, w: 1.55, h: 1.6, fontSize: 14, align: "center" });
  });
  T(s, "Da esternotomia à robótica", { x: 7.1, y: 1.6, w: 5.6, h: 0.45, fontFace: "Cambria", fontSize: 20, bold: true });
  const steps = [
    [ic.scalpel, C.accent4, "Esternotomia mediana", "via tradicional"],
    [ic.video, C.accent2, "1992: primeira timectomia por VATS", "Japão: cerca de 30% das timectomias já por VATS"],
    [ic.robot, C.accent1, "Cirurgia robótica (RATS)", "visão 3D, filtro de tremor, instrumentos articulados"],
  ];
  steps.forEach(([img, col, h, d], i) => {
    const y = 2.15 + i * 0.95;
    circleIcon(s, img, 7.1, y, 0.72, col, "evolucao_" + i);
    T(s, h, { x: 8.0, y: y - 0.02, w: 4.7, h: 0.38, fontSize: 16, bold: true });
    T(s, d, { x: 8.0, y: y + 0.36, w: 4.7, h: 0.45, fontSize: 13, color: C.accent4 });
  });
  card(s, 0.6, 5.05, 12.1, 1.3, "contexto_china", "FBE6E1");
  T(s, [
    { text: "7,1% → 66,2%  ", options: { fontFace: "Cambria", fontSize: 30, bold: true, color: C.accent1 } },
    { text: "uso da via minimamente invasiva em tumores localmente avançados, em pouco mais de uma década (centro chinês)", options: { fontSize: 16 } },
  ], { x: 0.9, y: 5.15, w: 11.6, h: 1.1, valign: "middle" });
  src(s, "Riely et al., 2025; Fang et al., 2026; Yang et al., 2020; Agatsuma et al., 2017; Gu et al., 2023; Shen et al., 2026");
  s.addNotes("(cerca de 1 minuto) Os tumores epiteliais tímicos são as neoplasias mais frequentes do mediastino anterior, mas são raros: nos Estados Unidos, cerca de dois casos por milhão de habitantes por ano para o timoma e 0,48 por milhão para o carcinoma tímico. A cirurgia é o tratamento predominante, e a ressecção completa, a R0, é o principal objetivo oncológico e um dos fatores prognósticos mais importantes. Tradicionalmente, essa ressecção é feita por esternotomia. Desde a primeira timectomia videotoracoscópica, em 1992, a via minimamente invasiva evoluiu para a robótica. No Japão, cerca de 30% das timectomias já eram feitas por VATS, e num centro chinês o uso da via minimamente invasiva em tumores localmente avançados passou de 7,1% para 66,2% em pouco mais de uma década.");

  // ============ 3 CONTROVERSIA ============
  s = content("A dúvida: menos trauma, mas a mesma ressecção?", "Abertura");
  card(s, 0.6, 1.6, 5.85, 2.9, "beneficio_card");
  circleIcon(s, ic.check, 0.85, 1.85, 0.75, C.accent2, "beneficio");
  T(s, "O que se espera", { x: 1.8, y: 1.95, w: 4.4, h: 0.5, fontSize: 20, bold: true, color: C.accent2 });
  T(s, [
    { text: "Menos sangramento e complicações", options: { bullet: true, breakLine: true } },
    { text: "Recuperação mais rápida", options: { bullet: true, breakLine: true } },
    { text: "Robótica: talvez mais ressecções completas", options: { bullet: true } },
  ], { x: 0.95, y: 2.8, w: 5.3, h: 1.6, fontSize: 16, paraSpaceAfter: 6 });
  card(s, 6.85, 1.6, 5.85, 2.9, "risco_card");
  circleIcon(s, ic.warn, 7.1, 1.85, 0.75, C.accent1, "risco");
  T(s, "O que se teme", { x: 8.05, y: 1.95, w: 4.4, h: 0.5, fontSize: 20, bold: true, color: C.accent1 });
  T(s, [
    { text: "Ressecção incompleta", options: { bullet: true, breakLine: true } },
    { text: "Implante tumoral e recorrência local", options: { bullet: true, breakLine: true } },
    { text: "Robótica: maior custo hospitalar", options: { bullet: true } },
  ], { x: 7.2, y: 2.8, w: 5.3, h: 1.6, fontSize: 16, paraSpaceAfter: 6 });
  T(s, "As diretrizes discordam", { x: 0.6, y: 4.75, w: 6, h: 0.4, fontFace: "Cambria", fontSize: 18, bold: true });
  T(s, [
    { text: "NCCN: ", options: { bold: true } },
    { text: "via minimamente invasiva no estádio I a II só em centros especializados", options: { breakLine: true } },
    { text: "Falkson et al. (2022): ", options: { bold: true } },
    { text: "padrão no estádio I a II; via aberta mantida no estádio III" },
  ], { x: 0.6, y: 5.2, w: 7.3, h: 1.2, fontSize: 15, paraSpaceAfter: 4 });
  card(s, 8.2, 4.8, 4.5, 1.6, "objetivo_card", HEX.dark);
  circleIcon(s, ic.target, 8.4, 5.05, 0.6, C.accent1, "objetivo");
  T(s, "Objetivo: avaliar se a via de acesso influencia R0, desfechos perioperatórios, recorrência e sobrevida", { x: 9.15, y: 4.95, w: 3.4, h: 1.35, fontSize: 14, color: C.background1, valign: "middle" });
  src(s, "Gu et al., 2023; Friedant et al., 2016; Shen et al., 2026; Riely et al., 2025; Falkson et al., 2022");
  s.addNotes("(cerca de 1 minuto) Postula-se que a via minimamente invasiva, ao reduzir o trauma cirúrgico, diminua o sangramento e as complicações e acelere a recuperação. Esse benefício, porém, poderia vir acompanhado de maior risco de ressecção incompleta e de implante tumoral, com mais recorrência local e menor sobrevida. A robótica poderia ampliar a taxa de ressecção completa, à custa de maior despesa hospitalar. Os dados comparativos são limitados e quase só observacionais, e não há consenso: o NCCN admite a via minimamente invasiva no estádio I a II apenas em centros especializados, enquanto a diretriz de Falkson e colaboradores a considera padrão nesses estádios e mantém a via aberta no estádio III. Por isso, fizemos uma revisão sistemática para avaliar se a via de acesso influencia a ressecção completa, os desfechos perioperatórios, a recorrência e a sobrevida.");

  // ============ 4 METODOS ============
  pres.addSection({ title: "Métodos" });
  s = content("Métodos", "Métodos");
  const met = [
    [ic.search, C.accent2, "Busca", "PubMed, Scopus e Web of Science, de 1º/01/2015 a 19/11/2026. Cochrane Handbook e PRISMA 2020."],
    [ic.filter, C.accent2, "Elegibilidade", "Metanálises, ensaios randomizados, registros multicêntricos ou nacionais e coortes unicêntricas só em doença localmente avançada (T3/T4 ou Masaoka-Koga ≥ III). Adultos com tumor do mediastino anterior."],
    [ic.scale, C.accent1, "Comparações", "Minimamente invasiva (VATS ou RATS) x aberta; RATS x aberta; RATS x VATS."],
    [ic.target, C.accent1, "Desfechos", "Eficácia oncológica: R0 ou margem, recorrência, sobrevida global e livre de doença. Segurança: sangramento, tempo operatório, conversão, complicações, internação, mortalidade em 30 e 90 dias, custo."],
    [ic.check, C.accent3, "Extração e qualidade", "Dois revisores independentes; cada número conferido no texto completo. Nível de evidência pelo OCEBM 2011."],
  ];
  met.forEach(([img, col, h, d], i) => {
    const y = 1.5 + i * 1.02;
    circleIcon(s, img, 0.6, y, 0.72, col, "metodo_" + i);
    T(s, h, { x: 1.55, y: y + 0.02, w: 2.6, h: 0.7, fontSize: 18, bold: true, valign: "middle" });
    T(s, d, { x: 4.2, y: y, w: 8.5, h: 0.85, fontSize: 15, valign: "middle" });
  });
  s.addNotes("(cerca de 1 minuto) Seguimos o Cochrane Handbook e o PRISMA 2020. A busca foi feita no PubMed, no Scopus e no Web of Science, de janeiro de 2015 até 19 de novembro de 2026. Incluímos metanálises, ensaios randomizados, registros multicêntricos ou nacionais e, de centro único, só coortes de doença localmente avançada, todos com adultos com tumor do mediastino anterior. Foram três comparações: via minimamente invasiva contra a aberta, robótica contra a aberta e robótica contra a videotoracoscopia. Os desfechos foram agrupados em eficácia oncológica, que inclui ressecção completa, recorrência e sobrevida, e segurança, com sangramento, tempo operatório, conversão, complicações, internação, mortalidade e custo. A extração foi feita por dois revisores independentes, com cada número conferido no texto completo, e o nível de evidência foi classificado pelo Oxford Centre for Evidence-Based Medicine.");

  // ============ 5 PRISMA ============
  pres.addSection({ title: "Resultados" });
  s = content("Seleção dos estudos", "Resultados");
  const flow = [
    ["1.467", "registros identificados", "PubMed 415 | Scopus 589 | WoS 463"],
    ["712", "triados por título e resumo", "755 duplicatas removidas"],
    ["50", "lidos no texto completo", "662 excluídos na triagem"],
    ["40", "estudos incluídos", "10 excluídos: população mista"],
  ];
  flow.forEach(([n, l, ex], i) => {
    const x = 0.6 + i * 3.15;
    const last = i === flow.length - 1;
    card(s, x, 1.75, 2.65, 2.3, "prisma_" + i, last ? HEX.dark : undefined);
    T(s, n, { x, y: 1.95, w: 2.65, h: 1.0, fontFace: "Cambria", fontSize: 44, bold: true, align: "center", valign: "middle", color: last ? C.background1 : C.accent1 });
    T(s, l, { x: x + 0.15, y: 3.0, w: 2.35, h: 0.85, fontSize: 16, align: "center", color: last ? C.background1 : C.text1 });
    T(s, ex, { x: x + 0.1, y: 4.25, w: 2.45, h: 0.7, fontSize: 13, align: "center", color: C.accent4 });
    if (!last) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 2.72, y: 2.7, w: 0.4, h: 0.4, fill: { color: C.accent4 }, line: { color: C.accent4 }, objectName: "seta_" + i });
  });
  T(s, "Motivos de exclusão na triagem: população fora do escopo (287), desenho fora dos critérios (196), comparação fora da pergunta (101), sem comparação entre vias (76), sem desfecho de interesse (2).", { x: 0.6, y: 5.3, w: 12.1, h: 0.8, fontSize: 15 });
  s.addNotes("(cerca de 50 segundos) Identificamos 1.467 registros nas três bases. Após remover 755 duplicatas, triamos 712 registros por título e resumo e excluímos 662, a maioria por população fora do escopo ou por desenho fora dos critérios. Cinquenta artigos foram lidos no texto completo, e dez saíram por misturar pacientes com miastenia sem tumor ou tumores de outros compartimentos, sem resultados separados. Ao final, 40 estudos foram incluídos.");

  // ============ 6 ESTUDOS INCLUIDOS ============
  s = content("40 estudos, todos observacionais", "Resultados");
  s.addChart(pres.charts.DOUGHNUT, [{ name: "Estudos", labels: ["Metanálises", "Registros multicêntricos ou nacionais", "Coortes unicêntricas (doença avançada)"], values: [12, 24, 4] }],
    Object.assign({ x: 0.5, y: 1.45, w: 5.2, h: 4.9, holeSize: 58, chartColors: [HEX.teal, HEX.coral, HEX.amber], showValue: true, showPercent: false, showLegend: true, legendPos: "b", legendFontSize: 13, legendColor: HEX.ink, dataLabelColor: HEX.white, dataLabelFontSize: 16, dataLabelFontBold: true, showTitle: false, objectName: "grafico_desenhos" }, chartText));
  const facts = [
    [ic.users, C.accent1, "39.250 pacientes", "nos 24 registros, antes do pareamento e sem descontar a sobreposição entre bases"],
    [ic.db, C.accent2, "10 registros do NCDB", "banco nacional de câncer dos EUA, em períodos que se sobrepõem"],
    [ic.scale, C.accent3, "14 registros com pareamento por propensão", "7 só com regressão multivariável; 2 sem ajuste"],
    [ic.warn, C.accent4, "Nenhum ensaio randomizado", "todos os estudos no nível de evidência 3"],
  ];
  facts.forEach(([img, col, h, d], i) => {
    const y = 1.6 + i * 1.2;
    circleIcon(s, img, 6.2, y, 0.75, col, "fato_" + i);
    T(s, h, { x: 7.2, y: y - 0.02, w: 5.5, h: 0.45, fontSize: 18, bold: true });
    T(s, d, { x: 7.2, y: y + 0.42, w: 5.5, h: 0.6, fontSize: 14, color: C.accent4 });
  });
  s.addNotes("(cerca de 1 minuto) Os 40 estudos incluídos foram publicados entre 2016 e 2026: 12 metanálises, 24 registros multicêntricos ou nacionais e 4 coortes de centro único com doença localmente avançada. Os registros somaram 39.250 pacientes antes do pareamento, mas há sobreposição: dez deles analisaram o NCDB, o banco nacional de câncer americano, em períodos coincidentes. Catorze registros usaram pareamento por escore de propensão. Nenhum ensaio randomizado preencheu os critérios, e todos os estudos ficaram no nível de evidência 3. Isso é importante para interpretar tudo o que vem a seguir.");

  // ============ 7 R0 ============
  s = content("Ressecção completa (R0): sem diferença entre as vias", "Resultados");
  s.addChart(pres.charts.BAR, [
    { name: "Minimamente invasiva", labels: ["ITMIG (pareado)", "KART, Masaoka I-II (pareado)", "Masaoka III (pareado)"], values: [96, 97.35, 98.6] },
    { name: "Aberta", labels: ["ITMIG (pareado)", "KART, Masaoka I-II (pareado)", "Masaoka III (pareado)"], values: [96, 97.35, 98.6] },
  ], Object.assign({
    x: 0.5, y: 1.45, w: 7.3, h: 4.95, barDir: "col", barGapWidthPct: 60, chartColors: [HEX.teal, HEX.slate],
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0#", dataLabelFontSize: 13, dataLabelColor: HEX.ink,
    valAxisMinVal: 0, valAxisMaxVal: 100, valAxisLabelColor: HEX.slate, catAxisLabelColor: HEX.ink, catAxisLabelFontSize: 12, valAxisLabelFontSize: 11,
    valGridLine: { color: "E3E7E9", size: 0.5 }, catGridLine: { style: "none" }, showLegend: true, legendPos: "b", legendFontSize: 13,
    showTitle: true, title: "R0 (%): via minimamente invasiva x aberta", titleFontSize: 15, titleColor: HEX.ink, objectName: "grafico_r0",
  }, chartText));
  card(s, 8.2, 1.6, 4.5, 4.75, "r0_robotica");
  circleIcon(s, ic.robot, 8.45, 1.8, 0.7, C.accent1, "r0");
  T(s, "RATS x VATS", { x: 9.3, y: 1.9, w: 3.2, h: 0.5, fontSize: 20, bold: true, color: C.accent1 });
  T(s, "94,7% → 98,3%", { x: 8.45, y: 2.75, w: 4.1, h: 0.75, fontFace: "Cambria", fontSize: 32, bold: true, color: C.text1 });
  T(s, "R0 na VATS e na RATS, banco da ESTS pareado (366 x 366)", { x: 8.45, y: 3.5, w: 4.0, h: 0.65, fontSize: 14, color: C.accent4 });
  T(s, "OR 1,65", { x: 8.45, y: 4.35, w: 4.1, h: 0.7, fontFace: "Cambria", fontSize: 32, bold: true });
  T(s, "(IC 95% 1,12 a 2,42) a favor da RATS, 8 estudos e 2.198 pacientes (Shen et al., 2026)", { x: 8.45, y: 5.05, w: 4.0, h: 0.9, fontSize: 14, color: C.accent4 });
  src(s, "Burt et al., 2017; Hwang et al., 2022; Yang et al., 2024; Patel et al., 2024; Shen et al., 2026");
  s.addNotes("(cerca de 1 minuto e 10 segundos) Começando pelo desfecho oncológico principal. Comparando a via minimamente invasiva com a aberta, a ressecção completa foi praticamente idêntica nos grupos pareados: 96% nos dois grupos no registro internacional do ITMIG, 97,35% nos dois no banco coreano, e 98,6% nos dois na doença em estádio Masaoka III. Na metanálise de Rusidanmu, a R0 foi de 94,4% na VATS e 96,9% na esternotomia, sem diferença significativa. Entre as técnicas minimamente invasivas, a robótica teve vantagem: no banco europeu da ESTS, a R0 subiu de 94,7% na VATS para 98,3% na RATS, e a metanálise de Shen encontrou chance de R0 1,65 vez maior com a robótica. Ressalto, porém, que essa diferença desapareceu na análise pareada do NCDB.");

  // ============ 8 RECORRENCIA E SOBREVIDA ============
  s = content("Recorrência e sobrevida: semelhantes, com viés de seleção", "Resultados");
  const rs = [
    ["RR 0,58", "recorrência, via minimamente invasiva x aberta", "IC 95% 0,31 a 1,08; 3,6% x 8,5%; 7 estudos (Falkson et al., 2023)"],
    ["HR 0,61", "sobrevida global", "IC 95% 0,43 a 0,85; 11 estudos (Falkson et al., 2023)"],
    ["HR 1,06", "sobrevida livre de doença", "IC 95% 0,58 a 1,92; 4 estudos (Falkson et al., 2023)"],
  ];
  rs.forEach(([n, l, d], i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.6, 3.8, 2.75, "sobrevida_" + i);
    T(s, n, { x: x + 0.25, y: 1.8, w: 3.3, h: 0.85, fontFace: "Cambria", fontSize: 38, bold: true, color: i === 1 ? C.accent1 : C.accent2 });
    T(s, l, { x: x + 0.25, y: 2.7, w: 3.3, h: 0.6, fontSize: 16, bold: true });
    T(s, d, { x: x + 0.25, y: 3.35, w: 3.3, h: 0.9, fontSize: 13, color: C.accent4 });
  });
  card(s, 0.6, 4.6, 12.1, 1.8, "sobrevida_leitura", "FBE6E1");
  circleIcon(s, ic.microscope, 0.85, 4.85, 0.7, C.accent1, "leitura");
  T(s, [
    { text: "Como ler: ", options: { bold: true, color: C.accent1 } },
    { text: "os autores classificaram a certeza como baixa e atribuíram o ganho de sobrevida à seleção de pacientes de melhor prognóstico. Ganho de sobrevida sem redução da recorrência não tem mecanismo plausível num tumor indolente. No banco coreano, com seguimento médio acima de 11 anos, a sobrevida em 10 anos não diferiu entre as vias." },
  ], { x: 1.75, y: 4.75, w: 10.75, h: 1.55, fontSize: 15, valign: "middle" });
  src(s, "Falkson et al., 2023; Hwang et al., 2022; Riely et al., 2025");
  s.addNotes("(cerca de 1 minuto e 10 segundos) Na metanálise que embasou a diretriz de Ontário, a recorrência foi de 3,6% na via minimamente invasiva e 8,5% na aberta, sem diferença significativa. A sobrevida global foi melhor com a via minimamente invasiva, com razão de riscos de 0,61, mas a sobrevida livre de doença não diferiu. Como interpretar isso? Os próprios autores classificaram essa certeza como baixa e atribuíram o efeito à seleção de pacientes de melhor prognóstico para a via minimamente invasiva. Um ganho de sobrevida sem redução da recorrência não tem mecanismo plausível num tumor indolente. Os registros com seguimento mais longo reforçam essa leitura: no banco coreano, com seguimento médio acima de 11 anos, a sobrevida em 10 anos não diferiu, e no banco japonês a recorrência também não diferiu.");

  // ============ 9 PERIOPERATORIO ============
  s = content("Via minimamente invasiva: melhor recuperação", "Resultados");
  const peri = [
    [ic.drop, C.accent1, "109 mL", "a menos de perda sanguínea", "IC 95% 62,47 a 155,55 mL; 10 estudos"],
    [ic.hosp, C.accent2, "12,0% x 20,9%", "complicações, minimamente invasiva x aberta", "RR 0,53 (IC 95% 0,36 a 0,79); 13 estudos"],
    [ic.bed, C.accent3, "2,86 dias", "a menos de internação", "IC 95% 1,77 a 3,86; 11 estudos"],
  ];
  peri.forEach(([img, col, n, l, d], i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.6, 3.8, 3.6, "peri_" + i);
    circleIcon(s, img, x + 1.45, 1.85, 0.9, col, "peri_" + i);
    T(s, n, { x: x + 0.15, y: 2.9, w: 3.5, h: 0.8, fontFace: "Cambria", fontSize: 34, bold: true, align: "center", valign: "middle" });
    T(s, l, { x: x + 0.25, y: 3.75, w: 3.3, h: 0.6, fontSize: 15, bold: true, align: "center" });
    T(s, d, { x: x + 0.25, y: 4.4, w: 3.3, h: 0.6, fontSize: 13, align: "center", color: C.accent4 });
  });
  T(s, [
    { text: "Achado mais reprodutível: ", options: { bold: true } },
    { text: "menor sangramento e internação mais curta em todas as metanálises; menos complicações em quatro delas. Tempo operatório sem diferença consistente." },
  ], { x: 0.6, y: 5.45, w: 12.1, h: 0.9, fontSize: 16 });
  src(s, "Falkson et al., 2023 (metanálise da diretriz de Ontário); Friedant 2016; Yang 2016; Rusidanmu 2020; Lv 2021; Liang 2026");
  s.addNotes("(cerca de 1 minuto) Os benefícios perioperatórios foram o achado mais reprodutível. Na metanálise de Falkson, a via minimamente invasiva teve 109 mililitros a menos de perda sanguínea, complicações em 12,0% contra 20,9% na via aberta, com risco relativo de 0,53, e internação quase três dias mais curta. A menor perda sanguínea e a internação mais curta apareceram em todas as metanálises, e a menor taxa de complicações, em quatro delas. O mecanismo é a preservação do esterno: sem a divisão óssea, há menos trauma, menos dor e recuperação mais rápida. O tempo operatório não diferiu de forma consistente. A magnitude exata é incerta, porque a heterogeneidade foi alta.");

  // ============ 10 RATS x ABERTA ============
  s = content("Robótica x via aberta: menos complicações maiores", "Resultados");
  s.addChart(pres.charts.BAR, [
    { name: "Via aberta", labels: ["Margem positiva", "Complicações", "Complicações maiores"], values: [13.1, 17.2, 14.8] },
    { name: "RATS", labels: ["Margem positiva", "Complicações", "Complicações maiores"], values: [16.9, 10.1, 5.8] },
  ], Object.assign({
    x: 0.5, y: 1.45, w: 7.6, h: 4.95, barDir: "col", barGapWidthPct: 60, chartColors: [HEX.slate, HEX.coral],
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0", dataLabelFontSize: 13, dataLabelColor: HEX.ink,
    valAxisMinVal: 0, valAxisMaxVal: 25, valAxisLabelColor: HEX.slate, catAxisLabelColor: HEX.ink, catAxisLabelFontSize: 13, valAxisLabelFontSize: 11,
    valGridLine: { color: "E3E7E9", size: 0.5 }, catGridLine: { style: "none" }, showLegend: true, legendPos: "b", legendFontSize: 13,
    showTitle: true, title: "Metanálise de estudos pareados (%)", titleFontSize: 15, titleColor: HEX.ink, objectName: "grafico_rats_aberta",
  }, chartText));
  const ra = [
    ["Margem", "sem diferença: diferença de risco 0,01 (IC 95% -0,04 a 0,05)"],
    ["Complicações maiores", "14,8% x 5,8%: RR 2,01 (IC 95% 1,18 a 3,42), aberta x RATS; 5 estudos"],
    ["Internação", "2,31 dias a menos na RATS (IC 95% 1,87 a 2,75)"],
    ["Mortalidade em 90 dias", "0,7% x 0,8% (RR 0,91; IC 95% 0,23 a 3,56)"],
  ];
  ra.forEach(([h, d], i) => {
    const y = 1.6 + i * 1.2;
    T(s, h, { x: 8.5, y, w: 4.2, h: 0.4, fontSize: 17, bold: true, color: i === 1 ? C.accent1 : C.text1 });
    T(s, d, { x: 8.5, y: y + 0.4, w: 4.2, h: 0.7, fontSize: 14, color: C.accent4 });
  });
  src(s, "Ahmed et al., 2025 (metanálise só de estudos pareados por escore de propensão)");
  s.addNotes("(cerca de 1 minuto) Na comparação direta entre robótica e via aberta, a melhor evidência é a metanálise de Ahmed, que incluiu apenas estudos pareados por propensão. A margem positiva não diferiu: 13,1% na via aberta e 16,9% na robótica, com diferença de risco praticamente nula. As complicações maiores foram de 14,8% na via aberta contra 5,8% na robótica, com risco relativo de 2,01 para a via aberta em relação à robótica, e a internação foi 2,31 dias mais curta com a robótica. A mortalidade em 90 dias foi baixa e semelhante, abaixo de 1% nos dois grupos. No NCDB, a vantagem de R0 da robótica sobre a via aberta limitou-se aos tumores de até quatro centímetros.");

  // ============ 11 RATS x VATS ============
  s = content("Robótica x videotoracoscopia: menos conversão, mais custo", "Resultados");
  s.addChart(pres.charts.BAR, [
    { name: "VATS", labels: ["NCDB pareado", "Tumores > 8 cm"], values: [12, 20] },
    { name: "RATS", labels: ["NCDB pareado", "Tumores > 8 cm"], values: [6, 7] },
  ], Object.assign({
    x: 0.5, y: 1.45, w: 6.4, h: 4.95, barDir: "col", barGapWidthPct: 60, chartColors: [HEX.teal, HEX.coral],
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0\"%\"", dataLabelFontSize: 14, dataLabelColor: HEX.ink,
    valAxisMinVal: 0, valAxisMaxVal: 25, valAxisLabelColor: HEX.slate, catAxisLabelColor: HEX.ink, catAxisLabelFontSize: 13, valAxisLabelFontSize: 11,
    valGridLine: { color: "E3E7E9", size: 0.5 }, catGridLine: { style: "none" }, showLegend: true, legendPos: "b", legendFontSize: 13,
    showTitle: true, title: "Conversão para a via aberta (%)", titleFontSize: 15, titleColor: HEX.ink, objectName: "grafico_conversao",
  }, chartText));
  const rv = [
    [ic.robot, C.accent1, "Conversão: OR 0,34", "IC 95% 0,26 a 0,44; 15 estudos, 3.940 pacientes"],
    [ic.money, C.accent3, "Custo hospitalar maior", "diferença de médias 0,45 (IC 95% 0,35 a 0,55); 8 estudos"],
    [ic.drop, C.accent4, "Sangramento: -6,50 mL", "diferença de poucos mililitros, sem relevância clínica"],
    [ic.scale, C.accent2, "Complicações divergentes", "OR 0,53 (Shen) x OR 0,89 (Yu); sobrevida sem diferença"],
  ];
  rv.forEach(([img, col, h, d], i) => {
    const y = 1.6 + i * 1.2;
    circleIcon(s, img, 7.3, y, 0.7, col, "ratsvats_" + i);
    T(s, h, { x: 8.2, y: y - 0.02, w: 4.5, h: 0.42, fontSize: 17, bold: true });
    T(s, d, { x: 8.2, y: y + 0.4, w: 4.5, h: 0.65, fontSize: 13, color: C.accent4 });
  });
  src(s, "Kamel et al., 2019; Sakowitz et al., 2026; Shen et al., 2026; Yu et al., 2026");
  s.addNotes("(cerca de 1 minuto e 10 segundos) Entre as duas técnicas minimamente invasivas, a redução da conversão para a via aberta foi o achado mais consistente. Na metanálise de Shen, com 15 estudos e quase 4 mil pacientes, a chance de conversão foi cerca de três vezes menor com a robótica. No NCDB pareado, a conversão foi de 12% na VATS e 6% na robótica, e nos tumores maiores que 8 centímetros, 20% contra 7%. O mecanismo proposto é a visão tridimensional e os instrumentos articulados no espaço restrito do mediastino. Por outro lado, a redução do sangramento foi de poucos mililitros, sem relevância clínica, as complicações divergiram entre as metanálises, a sobrevida não diferiu e o custo hospitalar foi maior.");

  // ============ 12 SUBGRUPOS ============
  s = content("Onde a incerteza é maior", "Resultados");
  const sub = [
    [ic.ruler, C.accent2, "Tumores grandes", [
      "Metanálise: menos complicações (OR 0,27) e menor recorrência (OR 0,54) com a via minimamente invasiva",
      "Registros de tumores ≥ 4 a 5 cm: sem perda de R0 nem de sobrevida",
    ]],
    [ic.lungs, C.accent1, "Doença localmente avançada", [
      "VATS subxifoide x esternotomia (Masaoka III): complicações 5,6% x 23,6%; recorrência 13,9% x 15,3%",
      "Conversão de 13,8% em centro chinês",
    ]],
    [ic.microscope, C.accent3, "Carcinoma tímico", [
      "Três registros pequenos, sem diferença entre as vias",
      "Sobrevida em 5 anos 78,6% x 54,6% (p = 0,15): número insuficiente para recomendar",
    ]],
  ];
  sub.forEach(([img, col, h, items], i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.6, 3.8, 3.65, "subgrupo_" + i);
    circleIcon(s, img, x + 0.25, 1.85, 0.75, col, "subgrupo_" + i);
    T(s, h, { x: x + 1.15, y: 1.85, w: 2.5, h: 0.75, fontSize: 18, bold: true, valign: "middle" });
    T(s, items.map((t, k) => ({ text: t, options: { bullet: true, breakLine: k < items.length - 1 } })), { x: x + 0.25, y: 2.85, w: 3.35, h: 2.3, fontSize: 14, paraSpaceAfter: 8 });
  });
  card(s, 0.6, 5.5, 12.1, 0.9, "subgrupo_alerta", "FBE6E1");
  T(s, [
    { text: "Viés de seleção pesa mais aqui: ", options: { bold: true, color: C.accent1 } },
    { text: "a diretriz de Falkson et al. (2022) mantém a via aberta como padrão no estádio III." },
  ], { x: 0.9, y: 5.55, w: 11.6, h: 0.8, fontSize: 16, valign: "middle" });
  src(s, "Liang et al., 2026; Manyak 2024; Al-Thani 2024; Nachira 2025; Yang 2024; Gu 2023; Jeon 2020; Holleran 2022; Hurd 2022");
  s.addNotes("(cerca de 1 minuto) Os tumores grandes, a doença localmente avançada e o carcinoma tímico concentram a maior incerteza. Nos tumores grandes, uma metanálise mostrou menos complicações e até menor recorrência com a via minimamente invasiva, e os registros com tumores de quatro ou cinco centímetros ou mais não mostraram perda de R0 nem de sobrevida. Na doença localmente avançada, a VATS subxifoide reduziu as complicações a cerca de um quarto das da esternotomia, com recorrência semelhante. Mas aqui o viés de seleção pesa muito, e por isso a diretriz de Ontário mantém a via aberta como padrão no estádio III. No carcinoma tímico, há apenas três registros pequenos, sem diferença entre as vias, número insuficiente para qualquer recomendação.");

  // ============ 13 DIRETRIZES E LACUNAS ============
  pres.addSection({ title: "Discussão" });
  s = content("O que dizem as diretrizes e o que falta", "Discussão");
  const gl = [
    ["Ontário (Falkson et al., 2022)", "Aberta e minimamente invasiva igualmente padrão nos estádios I e II, com certeza muito baixa; via aberta no estádio III."],
    ["NCCN (Riely et al., 2025)", "Minimamente invasiva no estádio clínico I a II só se todos os objetivos oncológicos forem atingidos, em centros especializados."],
    ["IASLC (Ardeshir-Larinani et al., 2026)", "Escolha da técnica pela experiência do cirurgião e do serviço; acima de 5 cm pode ser segura, sem limite superior padronizado."],
  ];
  gl.forEach(([h, d], i) => {
    const y = 1.55 + i * 1.3;
    circleIcon(s, ic.book, 0.6, y + 0.05, 0.7, C.accent2, "diretriz_" + i);
    T(s, h, { x: 1.55, y, w: 6.2, h: 0.42, fontSize: 17, bold: true });
    T(s, d, { x: 1.55, y: y + 0.42, w: 6.2, h: 0.8, fontSize: 14, color: C.accent4 });
  });
  card(s, 8.2, 1.6, 4.5, 3.4, "lacuna_card", HEX.dark);
  circleIcon(s, ic.clock, 8.45, 1.85, 0.75, C.accent1, "lacuna");
  T(s, "Lacuna", { x: 9.4, y: 1.95, w: 3.1, h: 0.55, fontSize: 22, bold: true, color: C.background1 });
  T(s, [
    { text: "Primeiro ensaio randomizado RATS x VATS (estádios I e II) em andamento", options: { bullet: true, breakLine: true } },
    { text: "Desfecho primário: drenagem torácica total, e não R0 nem sobrevida", options: { bullet: true, breakLine: true } },
    { text: "Faltam ensaios com desfecho oncológico e seguimento longo", options: { bullet: true } },
  ], { x: 8.45, y: 2.75, w: 4.05, h: 2.15, fontSize: 15, color: C.background1, paraSpaceAfter: 8 });
  card(s, 0.6, 5.3, 12.1, 1.05, "tnm_card");
  circleIcon(s, ic.ruler, 0.85, 5.45, 0.75, C.accent3, "tnm");
  T(s, [
    { text: "TNM, 9ª edição: ", options: { bold: true } },
    { text: "tumores T1a e T1b passaram a ser separados no limite de 5 cm (Ruffini et al., 2023)." },
  ], { x: 1.85, y: 5.35, w: 10.65, h: 0.95, fontSize: 15, valign: "middle" });
  src(s, "Falkson et al., 2022; Riely et al., 2025; Ardeshir-Larinani et al., 2026; Ruffini et al., 2023; Wang et al., 2025");
  s.addNotes("(cerca de 1 minuto) As diretrizes refletem esse cenário. A diretriz de Ontário considera as vias aberta e minimamente invasiva igualmente padrão nos estádios I e II, mas com certeza de evidência muito baixa. O NCCN é mais restritivo e admite a via minimamente invasiva apenas quando todos os objetivos oncológicos podem ser atingidos, em centros especializados. A IASLC atribui a escolha à experiência do cirurgião e do serviço; e a nona edição do TNM passou a separar os tumores T1a e T1b no limite de cinco centímetros. A principal lacuna: o primeiro ensaio randomizado entre robótica e videotoracoscopia está em andamento, mas o desfecho primário é a drenagem torácica total, e não a ressecção completa nem a sobrevida.");

  // ============ 14 LIMITACOES ============
  s = content("Limitações", "Discussão");
  const lim = [
    [ic.scale, "Só estudos observacionais e retrospectivos", "Nenhum ensaio randomizado elegível; o pareamento por propensão não elimina a seleção de tumores menores e mais precoces para a via minimamente invasiva."],
    [ic.db, "Sobreposição de pacientes", "Dez registros analisaram o NCDB em períodos coincidentes, e as metanálises compartilham estudos; por isso a síntese foi narrativa, sem metanálise própria."],
    [ic.hosp, "Centros de alto volume", "Limita a extrapolação para serviços com menor experiência."],
    [ic.clock, "Seguimento curto", "Num tumor indolente, a recorrência pode surgir mais de uma década após a operação."],
  ];
  lim.forEach(([img, h, d], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.6 + col * 6.15, y = 1.6 + row * 2.45;
    card(s, x, y, 5.95, 2.2, "limitacao_" + i);
    circleIcon(s, img, x + 0.25, y + 0.25, 0.7, C.accent4, "limitacao_" + i);
    T(s, h, { x: x + 1.15, y: y + 0.25, w: 4.6, h: 0.7, fontSize: 17, bold: true, valign: "middle" });
    T(s, d, { x: x + 0.3, y: y + 1.05, w: 5.4, h: 1.05, fontSize: 14 });
  });
  s.addNotes("(cerca de 50 segundos) Esta revisão tem limitações. Primeiro, todos os estudos foram observacionais e retrospectivos; mesmo o pareamento por propensão não elimina o viés de seleção, porque tumores menores e mais precoces tendem a ir para a via minimamente invasiva. Segundo, houve sobreposição de pacientes: dez registros usaram o NCDB em períodos coincidentes, e as metanálises compartilham estudos; isso, somado à heterogeneidade das definições, impediu uma metanálise própria. Terceiro, a maior parte dos dados vem de centros de alto volume, e o seguimento é curto para um tumor indolente, em que a recorrência pode surgir mais de dez anos após a cirurgia.");

  // ============ 15 CONCLUSAO ============
  pres.addSection({ title: "Conclusão" });
  s = pres.addSlide({ masterName: "ESCURO", sectionTitle: "Conclusão" });
  T(s, "Conclusão", { x: 0.8, y: 0.55, w: 11.7, h: 0.9, fontFace: "Cambria", fontSize: 36, bold: true, color: C.background1 });
  const concl = [
    [ic.video, C.accent2, "No estádio inicial, a via minimamente invasiva alcança R0, recorrência e sobrevida semelhantes às da via aberta, com menos sangramento, menos complicações e internação mais curta."],
    [ic.robot, C.accent1, "A robótica reduz a conversão, sobretudo nos tumores maiores, mas sem ganho de sobrevida demonstrado e com custo maior."],
    [ic.warn, C.accent3, "Em tumores volumosos, doença avançada e carcinoma tímico, os dados são escassos: via minimamente invasiva em centros experientes, quando a R0 sem ruptura da cápsula pode ser garantida."],
  ];
  concl.forEach(([img, col, t], i) => {
    const y = 1.75 + i * 1.6;
    circleIcon(s, img, 0.8, y, 0.95, col, "conclusao_" + i);
    T(s, t, { x: 2.05, y: y - 0.1, w: 10.4, h: 1.2, fontSize: 19, color: C.background1, valign: "middle" });
  });
  T(s, "Obrigado!  |  [NOMES DO GRUPO 6]  |  UFOP", { x: 0.8, y: 6.65, w: 11.7, h: 0.45, fontSize: 14, color: "C9D3D8" });
  s.addNotes("(cerca de 1 minuto) Concluindo: no estádio inicial, a ressecção minimamente invasiva dos tumores epiteliais tímicos alcança taxas de ressecção completa, recorrência e sobrevida semelhantes às da via aberta, com menos sangramento, menos complicações e internação mais curta. A cirurgia robótica associou-se a menos conversões que a videotoracoscopia, sobretudo nos tumores maiores, mas sem ganho de sobrevida demonstrado e com custo hospitalar maior. Nos tumores volumosos, na doença localmente avançada e no carcinoma tímico, os dados são escassos e sujeitos a viés de seleção. A via minimamente invasiva é uma opção razoável no estádio inicial, em centros com experiência, quando a ressecção completa sem ruptura da cápsula pode ser garantida. Ensaios com desfechos oncológicos ainda precisam definir até que tamanho e estádio ela preserva a ressecção completa. Obrigado.");

  require("fs").mkdirSync(path.dirname(OUT), { recursive: true });
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log(OUT);
})().catch((e) => { console.error(e); process.exit(1); });
