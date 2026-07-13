# 番茄 Top 20 公开数据采集：TDD 证据

## 用户目标

将榜单中的 20 本小说可公开收集的数据保存到本地，同时排除小说正文。

## RED / GREEN

- 初始 RED：测试引用尚不存在的 `collect_books` 模块，测试以 `ModuleNotFoundError` 失败。
- 初始 GREEN：实现页面状态解析、卷目录展开、文件名清理和数据包校验后，4 项测试通过。
- 回归 RED：真实页面的 `chapterListWithVolume` 使用裸数组结构，新增测试复现 `AttributeError`。
- 回归 GREEN：解析器兼容对象卷和裸数组卷后，5 项测试全部通过。

## 测试规格

| 保证 | 测试 | 类型 | 结果 |
|---|---|---|---|
| 能从服务端 HTML 提取书籍状态 | `test_extracts_page_state_from_server_html` | 单元 | PASS |
| 能展开对象形式的分卷目录 | `test_flattens_volume_catalog` | 单元 | PASS |
| 能展开真实页面使用的裸数组分卷目录 | `test_flattens_catalog_when_volumes_are_bare_arrays` | 回归 | PASS |
| 生成 Windows 安全目录名 | `test_sanitizes_windows_directory_names` | 单元 | PASS |
| 能识别完整的数据包 | `test_validates_complete_bundle` | 集成 | PASS |

验证命令：`python -m unittest discover -s fanqie\\tests -v`

## 实采完整性

- 书籍：20/20
- 目录条目：22,765
- 封面：20/20
- 作者头像：20/20
- 必需文件缺失或目录数量不符：0
- 数据文件总大小：19,853,954 字节
- 疑似硬编码密钥：0

## 覆盖率与已知限制

当前环境未安装 Python `coverage` 包，因此无法给出语句覆盖率百分比；未通过网络安装新依赖。核心纯函数和两个实际出现的目录结构均有测试。网络重试和远端响应异常路径通过运行时错误报告保护，但未做离线模拟覆盖。

小说正文未采集。保存内容限于官方详情页公开的元数据、页面状态、目录标题、封面和作者头像。
