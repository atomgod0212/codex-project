import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = path.join(process.cwd(), "outputs", "indoor_plant_assessment_20260701");
const outputPath = path.join(outputDir, "室内绿植养护考核表.xlsx");

await fs.mkdir(outputDir, { recursive: true });

const workbook = Workbook.create();
const assessment = workbook.worksheets.add("考核表");
const standards = workbook.worksheets.add("评分标准");
const summary = workbook.worksheets.add("月度汇总");

const palette = {
  green: "#2F6F4E",
  green2: "#E8F3EC",
  green3: "#D7EADF",
  text: "#1F2933",
  muted: "#667085",
  line: "#C9D7CE",
  header: "#F5F7F4",
  yellow: "#FFF4D6",
  red: "#FDE2E1",
  blue: "#E7F0FF",
};

function styleTitle(sheet, rangeAddress, title) {
  const range = sheet.getRange(rangeAddress);
  range.merge();
  range.values = [[title]];
  range.format = {
    fill: palette.green,
    font: { bold: true, color: "#FFFFFF" },
    horizontalAlignment: "center",
    verticalAlignment: "center",
  };
  range.format.rowHeight = 34;
}

function setWidths(sheet, widths) {
  for (const [col, width] of Object.entries(widths)) {
    sheet.getRange(`${col}1:${col}40`).format.columnWidth = width;
  }
}

function border(range, preset = "all", color = palette.line) {
  range.format.borders = { preset, style: "thin", color };
}

function formatInputBlock(range) {
  range.format = {
    fill: "#FFFFFF",
    font: { color: palette.text },
    verticalAlignment: "center",
  };
  border(range);
}

function setHeader(range) {
  range.format = {
    fill: palette.green,
    font: { bold: true, color: "#FFFFFF" },
    horizontalAlignment: "center",
    verticalAlignment: "center",
    wrapText: true,
  };
  border(range, "all", "#9CB8A7");
}

// Sheet 1: assessment form.
assessment.showGridLines = false;
styleTitle(assessment, "A1:R1", "室内绿植养护考核表");

assessment.getRange("A3:R4").values = [
  [
    "考核月份",
    "",
    "项目/区域",
    "",
    "养护单位",
    "",
    "考核人",
    "",
    "考核日期",
    "",
    "平均得分",
    "",
    "综合等级",
    "",
    "合格率",
    "",
    "需整改数",
    "",
  ],
  [
    "合格线",
    85,
    "优秀线",
    90,
    "点位数量",
    "",
    "考核周期",
    "月度",
    "满分",
    100,
    "实际得分",
    "",
    "考核结论",
    "",
    "复核人",
    "",
    "复核日期",
    "",
  ],
];
assessment.getRange("A3:R4").format = { verticalAlignment: "center" };
assessment.getRange("A3:A4,C3:C4,E3:E4,G3:G4,I3:I4,K3:K4,M3:M4,O3:O4,Q3:Q4").format = {
  fill: palette.green2,
  font: { bold: true, color: palette.text },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
assessment.getRange("B3:B4,D3:D4,F3:F4,H3:H4,J3:J4,L3:L4,N3:N4,P3:P4,R3:R4").format = {
  fill: "#FFFFFF",
  font: { color: palette.text },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
border(assessment.getRange("A3:R4"));

assessment.getRange("L3").formulas = [["=IFERROR(AVERAGEIF(M8:M32,\">0\",M8:M32),0)"]];
assessment.getRange("N3").formulas = [["=IF(F4=0,\"\",IF(L3>=90,\"优秀\",IF(L3>=85,\"合格\",IF(L3>=70,\"需整改\",\"不合格\"))))"]];
assessment.getRange("P3").formulas = [["=IF(F4=0,0,(COUNTIF(N8:N32,\"优秀\")+COUNTIF(N8:N32,\"合格\"))/F4)"]];
assessment.getRange("R3").formulas = [["=COUNTIF(N8:N32,\"需整改\")+COUNTIF(N8:N32,\"不合格\")"]];
assessment.getRange("F4").formulas = [["=COUNTA(B8:B32)"]];
assessment.getRange("L4").formulas = [["=L3"]];
assessment.getRange("N4").formulas = [["=IF(N3=\"\",\"\",IF(N3=\"优秀\",\"养护质量稳定，建议保持\",IF(N3=\"合格\",\"达到合同/管理要求\",IF(N3=\"需整改\",\"限期整改并复核\",\"需专项整改或扣款处理\"))))"]];
assessment.getRange("R4").setNumberFormat("yyyy-mm-dd");
assessment.getRange("P3").setNumberFormat("0%");
assessment.getRange("L3:L4").setNumberFormat("0.0");

assessment.getRange("A6:R6").merge();
assessment.getRange("A6:R6").values = [[
  "评分说明：每个点位按 8 项打分，满分 100 分；90 分及以上为优秀，85-89 分为合格，70-84 分需整改，70 分以下不合格。",
]];
assessment.getRange("A6:R6").format = {
  fill: palette.yellow,
  font: { color: palette.text },
  verticalAlignment: "center",
  wrapText: true,
};
border(assessment.getRange("A6:R6"), "outside", "#E3C870");

const headers = [
  "序号",
  "区域/点位",
  "植物名称",
  "数量(盆)",
  "生长状态\n20分",
  "叶面清洁\n10分",
  "浇水湿度\n15分",
  "修剪整形\n10分",
  "病虫害\n15分",
  "摆放安全\n10分",
  "补植更换\n10分",
  "记录响应\n10分",
  "得分",
  "等级",
  "问题描述",
  "整改期限",
  "责任人",
  "复核结果",
];
assessment.getRange("A7:R7").values = [headers];
setHeader(assessment.getRange("A7:R7"));
assessment.getRange("A8:A32").formulas = Array.from({ length: 25 }, (_, i) => [`=IF(B${i + 8}=\"\",\"\",${i + 1})`]);
assessment.getRange("M8").formulas = [["=IF(COUNTA(B8:C8)=0,\"\",SUM(E8:L8))"]];
assessment.getRange("M8:M32").fillDown();
assessment.getRange("N8").formulas = [["=IF(M8=\"\",\"\",IF(M8>=90,\"优秀\",IF(M8>=85,\"合格\",IF(M8>=70,\"需整改\",\"不合格\"))))"]];
assessment.getRange("N8:N32").fillDown();
assessment.getRange("A8:R32").format = {
  fill: "#FFFFFF",
  font: { color: palette.text },
  verticalAlignment: "center",
  wrapText: true,
};
assessment.getRange("A8:A32,D8:N32,P8:P32,R8:R32").format = {
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
assessment.getRange("O8:O32").format = { wrapText: true, verticalAlignment: "top" };
assessment.getRange("E8:M32").setNumberFormat("0.0");
assessment.getRange("P8:P32").setNumberFormat("yyyy-mm-dd");
border(assessment.getRange("A8:R32"), "all", "#D9E2DC");

assessment.tables.add("A7:R32", true, "IndoorPlantAssessment");
assessment.freezePanes.freezeRows(7);

assessment.dataValidations.add({ range: "E8:E32", rule: { type: "whole", operator: "between", formula1: 0, formula2: 20 } });
assessment.dataValidations.add({ range: "F8:F32", rule: { type: "whole", operator: "between", formula1: 0, formula2: 10 } });
assessment.dataValidations.add({ range: "G8:G32", rule: { type: "whole", operator: "between", formula1: 0, formula2: 15 } });
assessment.dataValidations.add({ range: "H8:H32", rule: { type: "whole", operator: "between", formula1: 0, formula2: 10 } });
assessment.dataValidations.add({ range: "I8:I32", rule: { type: "whole", operator: "between", formula1: 0, formula2: 15 } });
assessment.dataValidations.add({ range: "J8:L32", rule: { type: "whole", operator: "between", formula1: 0, formula2: 10 } });
assessment.getRange("R8:R32").dataValidation = {
  rule: { type: "list", values: ["未复核", "已通过", "退回整改"] },
};

assessment.getRange("N8:N32").conditionalFormats.add("containsText", {
  text: "优秀",
  format: { fill: "#DDF6E5", font: { bold: true, color: "#166534" } },
});
assessment.getRange("N8:N32").conditionalFormats.add("containsText", {
  text: "合格",
  format: { fill: palette.blue, font: { bold: true, color: "#1D4ED8" } },
});
assessment.getRange("N8:N32").conditionalFormats.add("containsText", {
  text: "需整改",
  format: { fill: palette.yellow, font: { bold: true, color: "#A16207" } },
});
assessment.getRange("N8:N32").conditionalFormats.add("containsText", {
  text: "不合格",
  format: { fill: palette.red, font: { bold: true, color: "#B91C1C" } },
});

assessment.getRange("A34:R36").values = [
  ["考核人签字", "", "", "", "养护单位确认", "", "", "", "现场负责人", "", "", "", "复核人", "", "", "", "日期", ""],
  ["", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
  ["备注", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
];
assessment.getRange("A34:D35").merge();
assessment.getRange("E34:H35").merge();
assessment.getRange("I34:L35").merge();
assessment.getRange("M34:P35").merge();
assessment.getRange("Q34:R35").merge();
assessment.getRange("A36:R36").merge();
assessment.getRange("A34:R36").format = { fill: "#FFFFFF", verticalAlignment: "center", wrapText: true };
assessment.getRange("A34:A36,E34,I34,M34,Q34").format = { font: { bold: true, color: palette.text } };
border(assessment.getRange("A34:R36"));

setWidths(assessment, {
  A: 7,
  B: 16,
  C: 16,
  D: 9,
  E: 11,
  F: 11,
  G: 11,
  H: 11,
  I: 11,
  J: 11,
  K: 11,
  L: 11,
  M: 9,
  N: 10,
  O: 24,
  P: 12,
  Q: 12,
  R: 12,
});
assessment.getRange("A7:R7").format.rowHeight = 38;
assessment.getRange("A8:R32").format.rowHeight = 28;

// Sheet 2: scoring standards.
standards.showGridLines = false;
styleTitle(standards, "A1:F1", "室内绿植养护评分标准");
standards.getRange("A3:F3").values = [["考核项目", "满分", "优秀标准", "合格标准", "主要扣分情形", "建议整改措施"]];
setHeader(standards.getRange("A3:F3"));
const standardRows = [
  ["生长状态", 20, "枝叶舒展、色泽正常，新叶生长稳定，无明显枯萎。", "整体长势正常，少量黄叶或轻微萎蔫不影响观感。", "黄叶、枯叶、萎蔫、徒长、缺株；每处视程度扣 2-8 分。", "调整光照与浇水频次，及时清理枯黄叶并跟踪恢复。"],
  ["叶面清洁", 10, "叶面无明显积尘、水渍和污斑，盆器表面整洁。", "轻微灰尘，整体可接受。", "叶面积尘、盆器污渍、托盘积水或泥渍；每处扣 1-4 分。", "擦拭叶面，清理盆器和托盘，保持周边整洁。"],
  ["浇水湿度", 15, "土壤湿度适宜，无缺水或积水，浇水记录清晰。", "偶有偏干/偏湿但未造成明显伤害。", "长期缺水、积水烂根、托盘积水、浇水不均；每项扣 3-8 分。", "按植物品种调整浇水周期，检查排水并记录。"],
  ["修剪整形", 10, "株型美观，枯枝败叶及时修剪，无遮挡通道。", "株型基本整齐，个别枝叶需整理。", "未修剪、枝叶凌乱、遮挡标识/通道；每处扣 2-5 分。", "修剪徒长枝、枯枝和过密叶片，保持株型协调。"],
  ["病虫害", 15, "未见病斑、虫害、霉菌和异常虫卵。", "轻微问题已处理并有跟踪。", "发现虫害、病斑、霉菌、异味或传播风险；每项扣 3-10 分。", "隔离处理，使用合规药剂，复查并记录结果。"],
  ["摆放安全", 10, "摆放稳固、美观，不影响通行、消防和办公安全。", "位置基本合理，个别点位需微调。", "阻挡通道/消防设施、盆器倾斜、托盘漏水；每处扣 2-6 分。", "调整点位，固定盆器，增设防水托盘或警示。"],
  ["补植更换", 10, "缺株、死亡或严重退化植株能及时更换。", "更换略有延迟但已纳入计划。", "死亡植株未更换、空盆未处理、规格不符；每处扣 2-8 分。", "按合同/清单补植，更新植物台账。"],
  ["记录响应", 10, "巡检记录完整，问题闭环及时，沟通响应顺畅。", "记录基本完整，个别问题需补充说明。", "记录缺失、照片缺失、整改逾期、复核不到位；每项扣 2-6 分。", "补齐巡检记录、照片和整改闭环，明确责任人。"],
];
standards.getRange("A4:F11").values = standardRows;
standards.getRange("A4:F11").format = {
  fill: "#FFFFFF",
  font: { color: palette.text },
  verticalAlignment: "top",
  wrapText: true,
};
standards.getRange("A4:B11").format = { horizontalAlignment: "center", verticalAlignment: "center" };
standards.getRange("B4:B11").setNumberFormat("0");
border(standards.getRange("A4:F11"), "all", "#D9E2DC");

standards.getRange("A13:F17").values = [
  ["等级", "分数范围", "管理口径", "处理建议", "", ""],
  ["优秀", ">=90", "养护质量稳定，现场观感好。", "保持现有养护频次，可作为样板点位。", "", ""],
  ["合格", "85-89", "达到基本管理要求。", "列出轻微问题，下次巡检复核。", "", ""],
  ["需整改", "70-84", "存在明显短板或多项扣分。", "限期整改，完成后复核。", "", ""],
  ["不合格", "<70", "养护质量不达标。", "启动专项整改、扣款或更换服务要求。", "", ""],
];
standards.getRange("A13:D13").format = {
  fill: palette.green,
  font: { bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
standards.getRange("A14:D17").format = { fill: "#FFFFFF", wrapText: true, verticalAlignment: "center" };
border(standards.getRange("A13:D17"), "all", "#D9E2DC");
setWidths(standards, { A: 14, B: 10, C: 34, D: 34, E: 32, F: 32 });
standards.getRange("A4:F11").format.rowHeight = 58;

// Sheet 3: monthly summary.
summary.showGridLines = false;
styleTitle(summary, "A1:H1", "室内绿植养护月度汇总");
summary.getRange("A3:H5").values = [
  ["平均得分", "", "综合等级", "", "点位数量", "", "合格率", ""],
  ["需整改点位", "", "不合格点位", "", "已通过复核", "", "退回整改", ""],
  ["统计说明", "数据自动取自《考核表》，录入点位与分项得分后自动更新。", "", "", "", "", "", ""],
];
summary.getRange("A3:A5,C3:C4,E3:E4,G3:G4").format = {
  fill: palette.green2,
  font: { bold: true, color: palette.text },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
summary.getRange("B3:B4,D3:D4,F3:F4,H3:H4").format = {
  fill: "#FFFFFF",
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
summary.getRange("B3").formulas = [["='考核表'!L3"]];
summary.getRange("D3").formulas = [["='考核表'!N3"]];
summary.getRange("F3").formulas = [["='考核表'!F4"]];
summary.getRange("H3").formulas = [["='考核表'!P3"]];
summary.getRange("B4").formulas = [["=COUNTIF('考核表'!N8:N32,\"需整改\")"]];
summary.getRange("D4").formulas = [["=COUNTIF('考核表'!N8:N32,\"不合格\")"]];
summary.getRange("F4").formulas = [["=COUNTIF('考核表'!R8:R32,\"已通过\")"]];
summary.getRange("H4").formulas = [["=COUNTIF('考核表'!R8:R32,\"退回整改\")"]];
summary.getRange("B3").setNumberFormat("0.0");
summary.getRange("H3").setNumberFormat("0%");
summary.getRange("B5:H5").merge();
summary.getRange("A5:H5").format = { fill: palette.yellow, wrapText: true, verticalAlignment: "center" };
border(summary.getRange("A3:H5"));

summary.getRange("A7:D7").values = [["评分维度", "满分", "平均得分", "得分率"]];
setHeader(summary.getRange("A7:D7"));
const dimensions = [
  ["生长状态", 20, "E"],
  ["叶面清洁", 10, "F"],
  ["浇水湿度", 15, "G"],
  ["修剪整形", 10, "H"],
  ["病虫害", 15, "I"],
  ["摆放安全", 10, "J"],
  ["补植更换", 10, "K"],
  ["记录响应", 10, "L"],
];
summary.getRange("A8:B15").values = dimensions.map(([name, max]) => [name, max]);
summary.getRange("C8:C15").formulas = dimensions.map(([, , col]) => [
  `=IFERROR(AVERAGEIF('考核表'!$B$8:$B$32,"<>",'考核表'!$${col}$8:$${col}$32),0)`,
]);
summary.getRange("D8:D15").formulas = dimensions.map((_, idx) => [`=IF(B${idx + 8}=0,0,C${idx + 8}/B${idx + 8})`]);
summary.getRange("A8:D15").format = { fill: "#FFFFFF", wrapText: true, verticalAlignment: "center" };
summary.getRange("B8:C15").setNumberFormat("0.0");
summary.getRange("D8:D15").setNumberFormat("0%");
summary.getRange("A8:D15").format = { horizontalAlignment: "center", verticalAlignment: "center" };
border(summary.getRange("A8:D15"), "all", "#D9E2DC");

summary.getRange("F7:H7").values = [["整改跟踪", "数量", "备注"]];
setHeader(summary.getRange("F7:H7"));
summary.getRange("F8:H11").values = [
  ["需整改", "", "等级为“需整改”的点位数量"],
  ["不合格", "", "等级为“不合格”的点位数量"],
  ["退回整改", "", "复核结果为“退回整改”的点位数量"],
  ["已通过", "", "复核结果为“已通过”的点位数量"],
];
summary.getRange("G8:G11").formulas = [
  ["=B4"],
  ["=D4"],
  ["=H4"],
  ["=F4"],
];
summary.getRange("F8:H11").format = { fill: "#FFFFFF", wrapText: true, verticalAlignment: "center" };
summary.getRange("G8:G11").setNumberFormat("0");
border(summary.getRange("F8:H11"), "all", "#D9E2DC");
setWidths(summary, { A: 16, B: 12, C: 14, D: 12, E: 12, F: 16, G: 12, H: 30 });
summary.freezePanes.freezeRows(7);

const inspectAssessment = await workbook.inspect({
  kind: "table",
  range: "考核表!A1:R12",
  include: "values,formulas",
  tableMaxRows: 12,
  tableMaxCols: 18,
});
console.log(inspectAssessment.ndjson);

const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 300 },
  summary: "final formula error scan",
});
console.log(errors.ndjson);

for (const sheetName of ["考核表", "评分标准", "月度汇总"]) {
  const preview = await workbook.render({
    sheetName,
    autoCrop: "all",
    scale: 1,
    format: "png",
  });
  await fs.writeFile(
    path.join(outputDir, `${sheetName}.png`),
    new Uint8Array(await preview.arrayBuffer()),
  );
}

const xlsx = await SpreadsheetFile.exportXlsx(workbook);
await xlsx.save(outputPath);
console.log(outputPath);
