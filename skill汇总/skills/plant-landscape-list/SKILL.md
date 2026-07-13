---
name: plant-landscape-list
description: Use when the user asks to create, update, summarize, or export a plant landscape preparation list, plant造景清单, 植物准备清单, 植物采购清单, 绿植造景配置表, or planting bill of materials from a rendering, photo, design size, or plant scheme.
---

# Plant Landscape List

## Overview

Create plant landscape preparation lists as an Excel workbook following the user's preferred format from `植物造景内部植物准备清单.xlsx`.

Use the spreadsheet creation workflow when producing `.xlsx` files. Save the final workbook in the user's requested folder, or in the current project folder when no folder is specified.

## Required Format

Use one worksheet named `植物准备清单`.

Top rows:
- `A1:E1`: merged title `植物造景内部植物准备清单`
- `A2:E2`: merged note with dimensions and quantity basis, for example `造景尺寸：长 6.75 米 × 宽 1.2 米；数量按图面效果估算，采购时可按现场疏密微调 10%-15%。`
- Row 3 blank
- Row 4 headers: `序号`, `植物名称`, `建议规格`, `准备数量`, `备注`

Do not include `类别` or `位置` columns unless the user explicitly asks for them.

## Content Rules

- Estimate plants from the provided rendering/photo and stated dimensions.
- Keep plant names practical for procurement: use common market names, with slash alternatives when either plant can achieve the same visual effect.
- Use Chinese field text and concise procurement wording.
- Preserve quantity ranges where visual density may vary, such as `12-16 盆`.
- Use `株` for larger structural plants, `盆` for potted small/medium plants, `组` for grouped flowering material, and `㎡` for moss or surface covering.
- Include a final merged summary row: `汇总建议：总盆数约 X-Y 盆，另配苔藓/仿真苔藓约 Z㎡；可根据现场采购规格和实际丰满度适当增减。`
- If the image includes artificial rocks, gravel, edging, lights, irrigation, or base materials, list those only when the user asks for non-plant materials. Otherwise keep the table plant-only.

## Styling

Match this visual style:
- Title row dark green fill, white bold centered text.
- Dimension note row pale green fill, wrapped text.
- Header row medium green fill, white bold centered text.
- Body rows white, wrapped text, light horizontal borders.
- Final summary row pale yellow fill, bold dark text.
- Hide gridlines.
- Freeze the first four rows.
- Use readable column widths: narrow `序号`, medium `准备数量`, wider `植物名称`, `建议规格`, and `备注`.

## Verification

Before final response:
- Inspect the populated range to confirm headers and rows are present.
- Scan for formula errors if formulas are used.
- Render a preview and check that Chinese text is legible and not clipped.
- Link only the final `.xlsx` file in the final response.
