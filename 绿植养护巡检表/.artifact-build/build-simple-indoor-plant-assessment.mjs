import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = path.join(process.cwd(), "outputs", "simple_indoor_plant_assessment_20260701");
const outputPath = path.join(outputDir, "室内绿植养护简易考核表.xlsx");

await fs.mkdir(outputDir, { recursive: true });

const workbook = Workbook.create();
const sheet = workbook.worksheets.add("简易考核表");
sheet.showGridLines = false;

const green = "#2F6F4E";
const lightGreen = "#E8F3EC";
const line = "#C9D7CE";
const yellow = "#FFF4D6";

function border(range, preset = "all") {
  range.format.borders = { preset, style: "thin", color: line };
}

sheet.getRange("A1:H1").merge();
sheet.getRange("A1:H1").values = [["室内绿植养护简易考核表"]];
sheet.getRange("A1:H1").format = {
  fill: green,
  font: { bold: true, color: "#FFFFFF", size: 16 },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
sheet.getRange("A1:H1").format.rowHeight = 34;

sheet.getRange("A3:H4").values = [
  ["日期", "", "区域/点位", "", "养护人员", "", "考核人", ""],
  ["植物数量", "", "整体结论", "", "总分", "", "是否需整改", ""],
];
sheet.getRange("A3:A4,C3:C4,E3:E4,G3:G4").format = {
  fill: lightGreen,
  font: { bold: true },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
sheet.getRange("B3:B4,D3:D4,F3:F4,H3:H4").format = {
  fill: "#FFFFFF",
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
sheet.getRange("B3").setNumberFormat("yyyy-mm-dd");
sheet.getRange("D4").dataValidation = { rule: { type: "list", values: ["合格", "需整改", "不合格"] } };
sheet.getRange("H4").dataValidation = { rule: { type: "list", values: ["否", "是"] } };
border(sheet.getRange("A3:H4"));

sheet.getRange("A6:H6").values = [["序号", "考核项", "要求", "结果", "扣分", "问题简述", "整改人", "完成情况"]];
sheet.getRange("A6:H6").format = {
  fill: green,
  font: { bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  wrapText: true,
};
border(sheet.getRange("A6:H6"));

const rows = [
  [1, "叶片状态", "无明显黄叶、枯叶、萎蔫", "合格", 0, "", "", ""],
  [2, "浇水湿度", "不缺水、不积水", "合格", 0, "", "", ""],
  [3, "叶面/盆器", "叶面干净，盆器无污渍", "合格", 0, "", "", ""],
  [4, "修剪造型", "株型整齐，无枯枝乱枝", "合格", 0, "", "", ""],
  [5, "病虫害", "无虫害、病斑、霉菌", "合格", 0, "", "", ""],
  [6, "摆放安全", "不挡通道，盆器稳固", "合格", 0, "", "", ""],
  [7, "补植更换", "死亡/严重退化已处理", "合格", 0, "", "", ""],
  [8, "响应记录", "问题有记录，整改有跟进", "合格", 0, "", "", ""],
];
sheet.getRange("A7:H14").values = rows;
sheet.getRange("A7:H14").format = { fill: "#FFFFFF", verticalAlignment: "center", wrapText: true };
sheet.getRange("A7:A14,D7:E14,H7:H14").format = { horizontalAlignment: "center", verticalAlignment: "center" };
sheet.getRange("D7:D14").dataValidation = { rule: { type: "list", values: ["合格", "轻微问题", "需整改", "不合格"] } };
sheet.getRange("E7:E14").dataValidation = { rule: { type: "whole", operator: "between", formula1: 0, formula2: 10 } };
sheet.getRange("H7:H14").dataValidation = { rule: { type: "list", values: ["无需整改", "未完成", "已完成"] } };
sheet.getRange("E7:E14").setNumberFormat("0");
border(sheet.getRange("A7:H14"));

sheet.getRange("F4").formulas = [["=100-SUM(E7:E14)"]];
sheet.getRange("D4").formulas = [["=IF(F4>=90,\"合格\",IF(F4>=80,\"需整改\",\"不合格\"))"]];
sheet.getRange("H4").formulas = [["=IF(COUNTIF(D7:D14,\"需整改\")+COUNTIF(D7:D14,\"不合格\")>0,\"是\",\"否\")"]];

sheet.getRange("A16:H16").merge();
sheet.getRange("A16:H16").values = [["备注/整改要求："]];
sheet.getRange("A16:H16").format = { fill: yellow, font: { bold: true }, verticalAlignment: "center" };
border(sheet.getRange("A16:H16"));

sheet.getRange("A17:H19").merge();
sheet.getRange("A17:H19").values = [[""]];
sheet.getRange("A17:H19").format = { fill: "#FFFFFF", wrapText: true, verticalAlignment: "top" };
border(sheet.getRange("A17:H19"));

sheet.getRange("A21:H22").values = [
  ["养护人员签字", "", "", "考核人签字", "", "", "日期", ""],
  ["", "", "", "", "", "", "", ""],
];
sheet.getRange("A21:C22").merge();
sheet.getRange("D21:F22").merge();
sheet.getRange("G21:H22").merge();
sheet.getRange("A21:H22").format = { fill: "#FFFFFF", verticalAlignment: "center" };
sheet.getRange("A21,D21,G21").format = { font: { bold: true } };
border(sheet.getRange("A21:H22"));

const widths = { A: 8, B: 14, C: 28, D: 12, E: 8, F: 24, G: 12, H: 12 };
for (const [col, width] of Object.entries(widths)) {
  sheet.getRange(`${col}1:${col}22`).format.columnWidth = width;
}
sheet.getRange("A6:H14").format.rowHeight = 28;
sheet.freezePanes.freezeRows(6);

const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
});
console.log(errors.ndjson);

const preview = await workbook.render({ sheetName: "简易考核表", autoCrop: "all", scale: 1, format: "png" });
await fs.writeFile(path.join(outputDir, "简易考核表.png"), new Uint8Array(await preview.arrayBuffer()));

const xlsx = await SpreadsheetFile.exportXlsx(workbook);
await xlsx.save(outputPath);
console.log(outputPath);
