#!/usr/bin/env python
"""Generate a habit-themed WeChat package as JPG image cards plus a Word doc."""

from __future__ import annotations

import argparse
from io import BytesIO
import re
import tempfile
from datetime import datetime
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Cm, Pt
from docx.shared import RGBColor
from PIL import Image, ImageDraw, ImageFilter, ImageFont

try:
    import resvg_py
    import vtracer
except ImportError:  # Keep the pack generator usable if the optional vector tools are unavailable.
    resvg_py = None
    vtracer = None


WIDTH = 1080
HEIGHT = 1440
FONT_REGULAR = Path("C:/Windows/Fonts/msyh.ttc")
FONT_BOLD = Path("C:/Windows/Fonts/msyhbd.ttc")
SKILL_DIR = Path(__file__).resolve().parents[1]
CAT_SHEET = SKILL_DIR / "assets" / "monthly-cat-grid.png"
CAT_VECTOR_DIR = SKILL_DIR / "assets" / "monthly-cat-vectors"
WORKSPACE_DIR = SKILL_DIR.parents[2]
SAMPLE_CAT_DIR = WORKSPACE_DIR / "04-习惯公众号" / "样图"
SAMPLE_CATS = {
    "thermos": "月薪喵｜简笔画合集_7_寥寥几笔简笔画_来自小红书网页版.jpg",
    "tired": "月薪喵｜简笔画合集_7_寥寥几笔简笔画_来自小红书网页版.jpg",
    "heart": "月薪喵｜简笔画合集_3_寥寥几笔简笔画_来自小红书网页版.jpg",
    "sparkle": "月薪喵｜简笔画合集_4_寥寥几笔简笔画_来自小红书网页版.jpg",
    "mirror": "月薪喵｜简笔画合集_9_寥寥几笔简笔画_来自小红书网页版.jpg",
    "work": "月薪喵｜简笔画合集_4_寥寥几笔简笔画_来自小红书网页版.jpg",
    "sleep": "月薪喵｜简笔画合集_10_寥寥几笔简笔画_来自小红书网页版.jpg",
    "walk": "月薪喵｜简笔画合集_8_寥寥几笔简笔画_来自小红书网页版.jpg",
    "belly": "月薪喵｜简笔画合集_5_寥寥几笔简笔画_来自小红书网页版.jpg",
    "sign": "月薪喵｜简笔画合集_2_寥寥几笔简笔画_来自小红书网页版.jpg",
}


PALETTES = {
    "beauty": {"bg": "#fff7f2", "ink": "#241816", "accent": "#d83b2d", "muted": "#7d625c", "soft": "#f3d7ce", "cat": "sparkle"},
    "energy": {"bg": "#f7fbef", "ink": "#182019", "accent": "#26734d", "muted": "#607063", "soft": "#d8e8cd", "cat": "tired"},
    "sleep": {"bg": "#f4f1ff", "ink": "#18172a", "accent": "#4f46a5", "muted": "#65617d", "soft": "#ddd7ff", "cat": "sleep"},
    "skin": {"bg": "#fff6f3", "ink": "#221716", "accent": "#c94635", "muted": "#7a625c", "soft": "#f0d5ce", "cat": "skincare"},
    "aging30": {"bg": "#fffaf3", "ink": "#211715", "accent": "#b9382b", "muted": "#725f55", "soft": "#edd7c7", "editorial": "1", "stamp": "30+状态", "cat": "mirror"},
    "qixue": {"bg": "#fff8f0", "ink": "#211715", "accent": "#b83a2d", "muted": "#765f57", "soft": "#efd8c6", "editorial": "1", "stamp": "气色", "cat": "thermos", "cat_bg": "#ffffff"},
    "women": {"bg": "#fff8ef", "ink": "#201713", "accent": "#a7352a", "muted": "#756258", "soft": "#efd8c3"},
    "alone": {"bg": "#f8f6ef", "ink": "#1f1c18", "accent": "#8f3d2d", "muted": "#71685f", "soft": "#e4d7c4"},
    "legs": {"bg": "#f7f8f1", "ink": "#1c1d18", "accent": "#7d4a2f", "muted": "#68695f", "soft": "#dce3cf", "cat": "walk"},
    "belly": {"bg": "#fff7ed", "ink": "#211915", "accent": "#b23b2a", "muted": "#746158", "soft": "#efd4bd", "cat": "belly"},
    "selfcare": {"bg": "#fff9f0", "ink": "#211916", "accent": "#9b4a2f", "muted": "#71645d", "soft": "#eadac5", "cat": "heart"},
    "returns": {"bg": "#fff9f0", "ink": "#211916", "accent": "#9b4a2f", "muted": "#71645d", "soft": "#eadac5", "cat": "work", "cat_bg": "#ffffff"},
    "default": {"bg": "#f8f5ee", "ink": "#1e1b18", "accent": "#b83225", "muted": "#6f675f", "soft": "#e8ddca", "cat": "sign"},
}


HABITS = {
    "beauty": [
        ("醒来先看手机", "眼睛和脑子一早就被拉满，脸上的疲惫感会更明显。", "先把手机放远，起床喝两口水再看。"),
        ("早餐只靠甜咖啡", "糖和咖啡因来得快，掉得也快，上午很容易没精神。", "加一个鸡蛋、酸奶或一小把坚果。"),
        ("防晒只看天气", "阴天也有紫外线，皮肤暗沉常常就是慢慢攒出来的。", "出门前把防晒放在护肤最后一步。"),
        ("总是低头刷屏", "脖子紧、下巴线模糊，很多时候不是胖，是姿势太久。", "刷十分钟就抬头转转肩颈。"),
        ("洗脸越干净越好", "过度清洁会让皮肤更慌，反而容易干、红、粗糙。", "晚上认真洗，早上温和一点就够。"),
        ("睡前情绪复盘", "越想越清醒，第二天的脸色也跟着受影响。", "写下明天一件小事，就先停。"),
        ("喝水全靠想起来", "身体缺水时，皮肤和嘴唇会先悄悄告诉你。", "杯子放手边，看到就喝两口。"),
        ("坐着一整天不动", "循环变慢，人会显得肿、沉、没气色。", "每小时站起来走一分钟。"),
    ],
    "energy": [
        ("醒来就刷消息", "一天还没开始，注意力先被别人牵走了。", "前十分钟只做洗漱、喝水、开窗。"),
        ("事情全堆到晚上", "晚上越忙越不想睡，第二天又继续疲惫。", "白天先完成一个最小版本。"),
        ("累了只靠硬撑", "硬撑不是自律，很多时候只是把电量透支了。", "闭眼休息三分钟，比继续刷手机更管用。"),
        ("吃饭总是太快", "身体还没反应过来，人已经开始困了。", "前五口慢一点，别边看边吃。"),
        ("桌面长期很乱", "眼睛一直在处理杂物，脑子也会更难安静。", "每天只清一个角落。"),
        ("不敢拒绝小事", "小事一多，真正重要的事就被挤没了。", "先说'我看下时间再回复你'。"),
        ("休息时继续内耗", "身体停了，脑子没停，当然不恢复。", "把担心写下来，不在脑里反复播。"),
        ("只等状态好了再做", "状态常常是做起来以后才慢慢回来的。", "先做两分钟，允许自己停。"),
    ],
    "skin": [
        ("防晒别只看天气", "阴天也有紫外线，皮肤暗沉常常就是慢慢攒出来的。", "出门前把防晒放在护肤最后一步。"),
        ("洗脸别太用力", "皮肤不是越洗越干净，过度清洁反而容易紧绷。", "晚上认真洗，早上温和一点。"),
        ("少碰少挤痘痘", "手上细菌多，越抠越容易留下红印和小烦恼。", "想碰脸时，先去洗个手。"),
        ("甜饮别天天续杯", "糖分太多时，很多人的皮肤会更容易闹情绪。", "奶茶先减半糖，或换成无糖茶。"),
        ("睡前别一直刷", "熬出来的疲惫，第二天很容易写在脸上。", "睡前二十分钟把手机放远。"),
        ("枕套毛巾勤换", "脸每天贴着它们，干净一点皮肤也少受点折腾。", "枕套一周换一次，毛巾晒干。"),
    ],
    "aging30": [
        ("防晒别总偷懒", "30+以后，很多显老感不是突然来的，是日晒一点点攒的。", "出门前把防晒放在护肤最后一步。"),
        ("睡前别刷太久", "熬夜后的疲惫，第二天真的很容易写在脸上。", "睡前二十分钟把手机放远。"),
        ("早餐吃点蛋白质", "只靠咖啡和面包，人容易没精神，脸色也容易垮。", "鸡蛋、酸奶、豆浆先选一个。"),
        ("少喝甜饮奶茶", "糖分太多时，很多人的皮肤和状态都会更容易闹情绪。", "先从半糖或无糖开始。"),
        ("练一点背和肩", "体态一挺起来，人会更精神，也没那么显疲惫。", "每天靠墙站两分钟。"),
        ("给自己一点松弛", "长期紧绷的人，脸上也容易带着累感。", "今天留十分钟，只做让自己舒服的事。"),
    ],
    "qixue": [
        ("先把早饭吃热", "早上随便糊弄，上午很容易没精神，脸色也跟着淡淡的。", "明早吃点热的，别只喝冰咖啡。"),
        ("每餐加点蛋白质", "身体要有力气，不能只靠面包、粉面和甜饮撑着。", "鸡蛋、鱼肉、豆腐先选一样。"),
        ("别天天喝冷饮", "冷饮不是不能喝，但天天喝，很多女生会觉得身体更沉。", "这周先少喝两杯冰的。"),
        ("睡前别刷太晚", "熬夜最容易偷走气色，第二天脸上会很明显。", "睡前二十分钟把手机放远。"),
        ("每天走一小会儿", "气色不是躺出来的，轻轻动一动，人会更有精神。", "饭后慢走十分钟就够。"),
        ("少把情绪憋心里", "长期委屈和紧绷，也会让整个人看起来很累。", "今晚写下最堵的那句话。"),
    ],
    "women": [
        ("不把委屈留过夜", "有些难受不说清，只会在心里越滚越大，慢慢消耗自己。", "睡前写下真正介意的点，明天找机会说清。"),
        ("把钱花在自己身上", "不是乱买，而是愿意为健康、见识和体面留一点预算。", "这个月给自己留一笔固定成长钱。"),
        ("不急着讨好所有人", "人越怕冷场，越容易把自己的感受放到最后。", "不想答应时，先停三秒再回复。"),
        ("每天收拾一个小角落", "环境一清爽，心也会跟着松一点，做事没那么乱。", "今天只整理包里或床头那一处。"),
        ("有自己的小目标", "女人最稳的底气，常常来自手里一直在推进的事。", "把目标缩小到今天能完成的一步。"),
        ("允许自己慢慢变好", "别总拿自己和别人比，很多好状态都是一点点养出来的。", "少责怪一句，多做一个小动作。"),
    ],
    "alone": [
        ("把房间收出一小块", "独处时最先影响心情的，往往就是眼前那一点乱。", "只收桌面或床头，不用一次整理全屋。"),
        ("给自己做顿热饭", "认真吃一顿饭，会让人重新感觉自己被照顾着。", "哪怕只煮面，也加一个喜欢的小菜。"),
        ("关掉消息待一会儿", "不用一直在线，脑子才有机会慢慢安静下来。", "给自己留二十分钟不回消息。"),
        ("洗个舒服的澡", "水一冲，很多绷着的情绪也会松一点。", "洗完涂身体乳，慢一点也没关系。"),
        ("写下最近的烦心事", "有些事写出来，就不会一直在脑子里绕。", "只写三句：烦什么、怕什么、能做什么。"),
        ("做一件不求结果的小事", "不是所有时间都要有用，轻松一点也很养人。", "听歌、涂色、看几页书都可以。"),
        ("早点把灯关掉", "独处最好的收尾，是让身体知道今天可以结束了。", "睡前半小时把灯调暗，手机放远。"),
    ],
    "legs": [
        ("少久坐，多起身", "坐太久腿会更容易沉、胀，线条也容易显得不轻盈。", "每坐一小时，起来走两分钟。"),
        ("睡前靠墙抬腿", "不是神奇瘦腿，但能让累了一天的腿放松一点。", "靠墙抬腿十分钟，舒服就好。"),
        ("走路别拖着脚", "拖着走会让小腿一直紧，整个人也显得没精神。", "走路时脚跟先落地，步子放轻。"),
        ("少跷二郎腿", "跷久了腿部受力不均，站起来会更容易觉得酸。", "想跷腿时，换成双脚踩地。"),
        ("洗完澡按按小腿", "很多腿粗感其实来自紧绷和肿胀，放松后会舒服很多。", "从脚踝往膝盖方向轻轻推。"),
        ("喝水别全堆晚上", "白天喝得少、晚上猛喝，第二天更容易觉得肿。", "上午和下午各放一杯水在手边。"),
        ("少吃太咸的夜宵", "太咸容易让身体留水，腿也可能看起来更胀。", "晚上想吃东西，先避开重口味。"),
        ("每天拉伸大腿前侧", "大腿前侧太紧，腿型会更容易显得厚重。", "扶墙站稳，每边拉伸三十秒。"),
        ("鞋子别总太累脚", "鞋不合适，走路姿势会变，腿也更容易紧。", "通勤先选一双走路舒服的鞋。"),
        ("站着时别锁膝", "膝盖一直顶死，腿会更僵，体态也不够松。", "站立时膝盖微微放松一点。"),
    ],
    "belly": [
        ("吃饭先慢下来", "吃太快容易吃多，也更容易觉得肚子胀胀的。", "前五口先放慢，别边刷边吃。"),
        ("少喝甜饮奶茶", "很多小肚肚不是突然来的，是甜饮一杯杯攒出来的。", "想喝时先换成无糖茶或温水。"),
        ("饭后别立刻坐下", "刚吃完就窝着，肚子会更容易有沉沉的感觉。", "饭后站十分钟，慢慢走一会儿。"),
        ("睡前少吃重口夜宵", "太咸太油的夜宵，第二天人容易肿，肚子也显得鼓。", "晚上饿了先选清淡一点的。"),
        ("每天收紧核心几次", "不是要练很狠，而是让身体记得把腹部轻轻带住。", "站着时轻收小腹，坚持十秒。"),
        ("别总含胸塌腰坐", "姿势一塌，小肚子会被挤出来，看起来更明显。", "坐下时把背拉直，肩膀放松。"),
        ("把便便这件事养顺", "肚子胀不胀，和作息、喝水、蔬菜都有关系。", "早上留五分钟，不急着冲出门。"),
        ("睡够一点再谈变瘦", "睡太少时，人更想吃甜的，也更难管住嘴。", "今晚先提前二十分钟上床。"),
    ],
    "selfcare": [
        ("每天留一段安静时间", "人一直被消息推着走，心里会越来越乱。", "给自己留十分钟不看手机。"),
        ("认真吃一顿热饭", "低成本富养不是乱花钱，是先把身体照顾好。", "今天至少有一顿饭慢慢吃。"),
        ("把房间收出一角", "环境清爽一点，心也会跟着没那么堵。", "只整理桌面、床头或包里一处。"),
        ("固定存一小笔钱", "哪怕不多，也会让人慢慢有底气。", "每周先存一杯奶茶钱。"),
        ("买真正用得上的东西", "少买情绪，多买能让生活变舒服的小物。", "下单前问自己会不会常用。"),
        ("坚持一点点运动", "身体动起来，人会更轻，也更不容易内耗。", "散步十分钟就算完成。"),
        ("睡前不再反复刷", "睡前越刷越精神，第二天状态也容易塌。", "睡前二十分钟把手机放远。"),
        ("学会夸自己一句", "富养自己，也包括少用挑剔的眼光看自己。", "今天做成一件小事，就认真夸一句。"),
    ],
    "returns": [
        ("每天留20分钟成长时间", "不用一下子学很多，稳定留一点时间给自己，才不会总被生活推着走。", "今晚挑二十分钟看书、练表达或学个小技能。"),
        ("每周存一小笔钱", "钱不一定要存得很猛，但有一点自己的缓冲，心里会更踏实。", "先从每周存一杯奶茶钱开始。"),
        ("认真吃一顿热饭", "把身体照顾好，看起来是日常小事，其实最不容易亏待自己。", "今天至少留一顿饭，坐下来慢慢吃。"),
        ("买高频耐用的东西", "少买一时兴起的，生活里真正常用的东西，反而更值得花心思。", "下单前问自己，这件东西一周会用几次。"),
        ("整理一个小角落", "眼前清爽一点，找东西和做事都少一点慌，心也跟着松下来。", "只收桌面、包里或床头的一处就够。"),
        ("每天走十分钟", "人动一动，脑子也会清醒些，不用把运动想得太难。", "饭后慢慢走十分钟，舒服就好。"),
        ("睡前半小时不刷手机", "睡前越刷越停不下，第二天的精神和耐心都容易被透支。", "给手机定个提醒，时间到就放到够不着的地方。"),
        ("不想答应就晚点回复", "给自己一点缓冲，不是冷漠，是把时间和精力留给真正重要的事。", "先回一句我看下时间再回复。"),
    ],
}


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    path = FONT_BOLD if bold and FONT_BOLD.exists() else FONT_REGULAR
    return ImageFont.truetype(str(path), size=size)


def slugify(text: str) -> str:
    cleaned = re.sub(r"[^\w\u4e00-\u9fff-]+", "-", text).strip("-")
    return cleaned or "habit-pack"


def text_units(text: str) -> int:
    return sum(2 if "\u4e00" <= char <= "\u9fff" else 1 for char in text)


def wrap_text(text: str, max_units: int) -> list[str]:
    lines: list[str] = []
    current = ""
    for char in text:
        # Keep punctuation attached to the preceding text instead of leaving it on a line alone.
        if char in "，。！？、：；" and current:
            current += char
        elif current and text_units(current + char) > max_units:
            lines.append(current)
            current = char
        else:
            current += char
    if current:
        lines.append(current)
    return lines


def draw_lines(draw: ImageDraw.ImageDraw, lines: list[str], xy: tuple[int, int], font_obj, fill: str, line_gap: int = 16) -> int:
    x, y = xy
    for line in lines:
        draw.text((x, y), line, font=font_obj, fill=fill)
        bbox = draw.textbbox((x, y), line, font=font_obj)
        y += bbox[3] - bbox[1] + line_gap
    return y


def draw_centered_lines(
    draw: ImageDraw.ImageDraw,
    lines: list[str],
    y: int,
    font_obj,
    fill: str,
    line_gap: int = 16,
) -> int:
    """Draw consistently centered copy without relying on font-specific offsets."""
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=font_obj)
        line_width = bbox[2] - bbox[0]
        draw.text(((WIDTH - line_width) // 2, y), line, font=font_obj, fill=fill)
        y += bbox[3] - bbox[1] + line_gap
    return y


def cover_title_font(lines: list[str]) -> ImageFont.FreeTypeFont:
    """Fit every title line inside the cover width while keeping it as large as possible."""
    for size in range(170, 87, -2):
        candidate = font(size, True)
        widest = max((ImageDraw.Draw(Image.new("RGB", (1, 1))).textbbox((0, 0), line, font=candidate)[2] for line in lines), default=0)
        if widest <= 950:
            return candidate
    return font(86, True)


def draw_cartoon_motif(draw: ImageDraw.ImageDraw, palette: dict[str, str], cover: bool = False) -> None:
    face_box = (762, 120, 972, 330) if cover else (780, 118, 972, 310)
    draw.ellipse(face_box, fill="#ffe1d3", outline=palette["accent"], width=5)
    draw.arc((786, 108, 952, 236), start=190, end=350, fill=palette["ink"], width=10)
    draw.ellipse((820, 205, 836, 222), fill=palette["ink"])
    draw.ellipse((900, 205, 916, 222), fill=palette["ink"])
    draw.arc((838, 228, 900, 268), start=10, end=170, fill=palette["accent"], width=5)
    draw.ellipse((802, 235, 826, 258), fill="#f6b6aa")
    draw.ellipse((910, 235, 934, 258), fill="#f6b6aa")

    draw.ellipse((704, 116, 778, 190), fill=palette["bg"], outline=palette["accent"], width=5)
    draw.line((741, 153, 741, 130), fill=palette["accent"], width=4)
    draw.line((741, 153, 760, 160), fill=palette["accent"], width=4)

    draw.rounded_rectangle((870, 312, 948, 410), radius=16, fill="#fffaf5", outline=palette["ink"], width=4)
    draw.rectangle((892, 290, 926, 320), fill=palette["accent"])
    draw.line((892, 348, 926, 348), fill=palette["soft"], width=5)

    for x, y in [(720, 250), (952, 384), (786, 386)]:
        draw.line((x, y - 16, x, y + 16), fill=palette["accent"], width=4)
        draw.line((x - 16, y, x + 16, y), fill=palette["accent"], width=4)


def draw_editorial_motif(draw: ImageDraw.ImageDraw, palette: dict[str, str], cover: bool = False) -> None:
    draw.rectangle((720, 116, 970, 172), fill=palette["soft"])
    draw.line((728, 166, 964, 122), fill=palette["accent"], width=4)
    draw.line((740, 190, 970, 190), fill=palette["ink"], width=3)
    draw.line((740, 204, 930, 204), fill=palette["ink"], width=3)

    stamp_box = (760, 228, 954, 330) if cover else (782, 226, 952, 316)
    draw.rounded_rectangle(stamp_box, radius=8, outline=palette["accent"], width=5)
    stamp_text = palette.get("stamp", "状态")
    draw.text((stamp_box[0] + 26, stamp_box[1] + 25), stamp_text, font=font(38, True), fill=palette["accent"])

    draw.rectangle((820, 352, 948, 392), fill=palette["accent"])
    draw.rectangle((846, 384, 976, 424), fill=palette["soft"])
    for x, y in [(724, 264), (956, 356), (788, 392)]:
        draw.line((x - 18, y, x + 18, y), fill=palette["accent"], width=4)
        draw.line((x, y - 18, x, y + 18), fill=palette["accent"], width=4)


def draw_star(draw: ImageDraw.ImageDraw, cx: int, cy: int, size: int, fill: str, outline: str) -> None:
    points = [
        (cx, cy - size),
        (cx + size // 4, cy - size // 4),
        (cx + size, cy),
        (cx + size // 4, cy + size // 4),
        (cx, cy + size),
        (cx - size // 4, cy + size // 4),
        (cx - size, cy),
        (cx - size // 4, cy - size // 4),
    ]
    draw.polygon(points, fill=fill, outline=outline)
    draw.line(points + [points[0]], fill=outline, width=8, joint="curve")


def remove_connected_white_background(image: Image.Image) -> Image.Image:
    """Remove only white pixels connected to the crop boundary; keep the cat's white body."""
    rgba = image.convert("RGBA")
    pixels = rgba.load()
    width, height = rgba.size
    seen: set[tuple[int, int]] = set()
    stack: list[tuple[int, int]] = []

    def is_background_pixel(x: int, y: int) -> bool:
        r, g, b, _ = pixels[x, y]
        return min(r, g, b) >= 232 and max(r, g, b) - min(r, g, b) <= 16

    for x in range(width):
        stack.extend(((x, 0), (x, height - 1)))
    for y in range(1, height - 1):
        stack.extend(((0, y), (width - 1, y)))

    while stack:
        x, y = stack.pop()
        if (x, y) in seen or not is_background_pixel(x, y):
            continue
        seen.add((x, y))
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < width and 0 <= ny < height and (nx, ny) not in seen:
                stack.append((nx, ny))

    for x, y in seen:
        r, g, b, _ = pixels[x, y]
        pixels[x, y] = (r, g, b, 0)
    return rgba


def cat_crop_for_mood(mood: str) -> tuple[int, int, int, int]:
    mapping = {
        "sleep": (0, 0, 360, 360),
        "sparkle": (360, 0, 720, 360),
        "tired": (720, 0, 1080, 360),
        "mirror": (0, 360, 360, 720),
        "work": (360, 360, 720, 720),
        "belly": (720, 360, 1080, 720),
        "heart": (0, 720, 360, 1080),
        "walk": (360, 720, 720, 1080),
        "thermos": (720, 742, 1080, 1080),
        "skincare": (720, 742, 1080, 1080),
        "sign": (360, 0, 720, 360),
    }
    return mapping.get(mood, mapping["sign"])


def load_cat_sprite(mood: str) -> Image.Image | None:
    if not CAT_SHEET.exists():
        return None
    sheet = Image.open(CAT_SHEET)
    sprite = sheet.crop(cat_crop_for_mood(mood))
    return remove_connected_white_background(sprite)


def load_vector_cat_sprite(mood: str) -> Image.Image | None:
    """Trace the cleaned reference crop to SVG, then render it large for smooth cover edges."""
    sprite = load_cat_sprite(mood)
    if sprite is None or resvg_py is None or vtracer is None:
        return sprite

    CAT_VECTOR_DIR.mkdir(parents=True, exist_ok=True)
    svg_path = CAT_VECTOR_DIR / f"monthly-cat-{mood}.svg"
    if not svg_path.exists():
        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as temp:
            temp_path = Path(temp.name)
        try:
            sprite.save(temp_path)
            vtracer.convert_image_to_svg_py(
                str(temp_path),
                str(svg_path),
                colormode="color",
                hierarchical="stacked",
                mode="spline",
                filter_speckle=4,
                color_precision=6,
                layer_difference=16,
                corner_threshold=60,
                length_threshold=4.0,
                max_iterations=10,
                splice_threshold=45,
                path_precision=8,
            )
        finally:
            temp_path.unlink(missing_ok=True)

    png = resvg_py.svg_to_bytes(svg_path=str(svg_path), width=1400, shape_rendering="geometric_precision")
    return Image.open(BytesIO(png)).convert("RGBA")


def load_sample_cat_sprite(mood: str) -> Image.Image | None:
    """Use the user-provided high-resolution monthly-cat samples when a matching pose exists."""
    name = SAMPLE_CATS.get(mood)
    path = SAMPLE_CAT_DIR / name if name else None
    if path and path.exists():
        image = Image.open(path).convert("RGBA")
        # The source samples contain generous paper margins. Trim them before scaling so the
        # visible cat body has nearly the same visual width as the cover title.
        side = int(min(image.width, image.height) * 0.70)
        left = (image.width - side) // 2
        top = (image.height - side) // 2
        return image.crop((left, top, left + side, top + side))
    return load_vector_cat_sprite(mood)


def paste_cat_sprite(base: Image.Image, palette: dict[str, str], number: str) -> None:
    draw = ImageDraw.Draw(base)
    panel = (70, 545, 1010, 1320)
    panel_color = palette.get("cat_bg", "#d9f4f7")
    draw.rectangle(panel, fill=panel_color)

    mood = palette.get("cat", "sign")
    sprite = load_sample_cat_sprite(mood)
    if sprite is None:
        draw.text((245, 855), number, font=font(160, True), fill=palette["accent"])
        return

    max_w, max_h = (720, 720) if mood in SAMPLE_CATS else (640, 640)
    scale = min(max_w / sprite.width, max_h / sprite.height)
    new_size = (int(sprite.width * scale), int(sprite.height * scale))
    sprite = sprite.resize(new_size, Image.Resampling.LANCZOS)
    x = panel[0] + (panel[2] - panel[0] - sprite.width) // 2
    # Original sample images should sit close to the cover subline rather than float in the panel center.
    y = panel[1] + 8 if mood in SAMPLE_CATS else panel[1] + (panel[3] - panel[1] - sprite.height) // 2

    if mood in {"thermos", "skincare"} and mood not in SAMPLE_CATS:
        # The reference sheet leaves this cat's white torso open to its white canvas.
        # Restore that body layer before compositing the original linework on top.
        body = Image.new("RGBA", base.size, (0, 0, 0, 0))
        body_draw = ImageDraw.Draw(body)
        body_draw.ellipse((x + 220, y + 138, x + 492, y + 525), fill="#fffdf9")
        body_draw.ellipse((x + 166, y + 244, x + 342, y + 468), fill="#fffdf9")
        base.alpha_composite(body)
    base.alpha_composite(sprite, (x, y))

    caption = "月薪猫小提醒"
    bbox = draw.textbbox((0, 0), caption, font=font(30, True))
    draw.text(((WIDTH - (bbox[2] - bbox[0])) // 2, 1268), caption, font=font(30, True), fill="#5c9aa4")


def draw_cover_card(
    path: Path,
    title: str,
    body: str,
    action: str,
    number: str,
    palette: dict[str, str],
) -> None:
    image = Image.new("RGBA", (WIDTH, HEIGHT), "#ffffff")
    draw = ImageDraw.Draw(image)

    if "先养" in title:
        before, after = title.split("先养", 1)
        title_lines = [before, "先养" + after]
    elif "就养" in title:
        before, after = title.split("就养", 1)
        title_lines = [before, "就养" + after]
    elif "先改" in title:
        before, after = title.split("先改", 1)
        title_lines = [before, "先改" + after]
    else:
        title_lines = wrap_text(title, 16)
    # Large two-line headlines should feel like a real cover without being clipped at the edges.
    title_font = cover_title_font(title_lines[:3])
    y = draw_centered_lines(draw, title_lines[:3], 70, title_font, "#000000", 28)

    # Use one calm, compact subline close to the illustration, like a real public-account cover.
    small_y = min(max(y + 8, 438), 492)
    draw_centered_lines(draw, wrap_text(action, 28)[:1], small_y, font(35), "#555555", 10)

    paste_cat_sprite(image, palette, number)
    footer = "公众号：小妍爱自己"
    bbox = draw.textbbox((0, 0), footer, font=font(28))
    draw.text(((WIDTH - (bbox[2] - bbox[0])) // 2, 1362), footer, font=font(28), fill="#111111")
    image.convert("RGB").save(path, "JPEG", quality=95, optimize=True)


def draw_wrapped_text(draw: ImageDraw.ImageDraw, text: str, xy: tuple[int, int], font_obj, fill: str, max_units: int, line_gap: int = 18) -> int:
    return draw_lines(draw, wrap_text(text, max_units), xy, font_obj, fill, line_gap)


def draw_centered_wrapped_text(draw: ImageDraw.ImageDraw, text: str, y: int, font_obj, fill: str, max_units: int, line_gap: int = 18) -> int:
    return draw_centered_lines(draw, wrap_text(text, max_units), y, font_obj, fill, line_gap)


def draw_content_card(
    path: Path,
    title: str,
    reason: str,
    action: str,
    index: int,
    count: int,
    palette: dict[str, str],
) -> None:
    image = Image.new("RGB", (WIDTH, HEIGHT), "#ffffff")
    draw = ImageDraw.Draw(image)
    accent = "#1fa4ed"
    green = "#04c83b"
    ink = "#111111"
    muted = "#888888"

    draw.rounded_rectangle((70, 70, 1010, 182), radius=54, fill=accent)
    heading = f"{index}. {title}"
    heading_size = 54 if text_units(heading) <= 22 else 48
    bbox = draw.textbbox((0, 0), heading, font=font(heading_size, True))
    draw.text(((WIDTH - (bbox[2] - bbox[0])) / 2, 97), heading, font=font(heading_size, True), fill="#ffffff")

    y = 255
    marker = str(index)
    draw.rounded_rectangle((515, y + 4, 565, y + 54), radius=12, fill=green)
    marker_bbox = draw.textbbox((0, 0), marker, font=font(38, True))
    draw.text(((1080 - (marker_bbox[2] - marker_bbox[0])) // 2, y + 3), marker, font=font(38, True), fill="#ffffff")
    y = draw_centered_lines(draw, [title], y + 78, font(60, True), ink, 16)
    y += 44

    y = draw_centered_lines(draw, ["原因"], y, font(42, True), ink, 18)
    y = draw_centered_wrapped_text(draw, reason, y, font(42), ink, 21, 22)
    y += 48

    y = draw_centered_lines(draw, ["今天试试"], y, font(42, True), ink, 18)
    y = draw_centered_wrapped_text(draw, action, y, font(42), ink, 18, 22)

    draw.line((78, y + 75, 1002, y + 75), fill="#eeeeee", width=3)
    draw_centered_lines(draw, ["重点"], y + 112, font(38, True), ink, 12)
    focus = "先做一个很小的动作，不用一下子全改。"
    draw_centered_wrapped_text(draw, focus, y + 166, font(38, True), accent, 20, 18)

    footer = f"{index}/{count} 小习惯｜公众号：小妍爱自己"
    footer_bbox = draw.textbbox((0, 0), footer, font=font(28, True))
    draw.text(((WIDTH - (footer_bbox[2] - footer_bbox[0])) // 2, 1320), footer, font=font(28, True), fill=muted)
    image.save(path, "JPEG", quality=95, optimize=True)


def draw_content_pair_card(
    path: Path,
    habits: list[tuple[str, str, str]],
    first_index: int,
    page_index: int,
    page_count: int,
) -> None:
    """Draw two concise habits per page in the reference-style left-aligned information layout."""
    image = Image.new("RGB", (WIDTH, HEIGHT), "#ffffff")
    draw = ImageDraw.Draw(image)
    accent = "#1fa4ed"
    green = "#04c83b"
    ink = "#111111"
    muted = "#888888"

    last_index = first_index + len(habits) - 1
    heading = f"{first_index}-{last_index}. 高回报习惯"
    draw.rounded_rectangle((70, 70, 1010, 182), radius=54, fill=accent)
    heading_font = font(54 if text_units(heading) <= 22 else 48, True)
    heading_box = draw.textbbox((0, 0), heading, font=heading_font)
    draw.text(((WIDTH - (heading_box[2] - heading_box[0])) // 2, 97), heading, font=heading_font, fill="#ffffff")

    y = 255
    for offset, (habit, reason, _action) in enumerate(habits):
        number = first_index + offset
        draw.rounded_rectangle((78, y + 8, 132, y + 62), radius=14, fill=green)
        number_box = draw.textbbox((0, 0), str(number), font=font(38, True))
        draw.text((105 - (number_box[2] - number_box[0]) // 2, y + 8), str(number), font=font(38, True), fill="#ffffff")
        draw.text((158, y), habit, font=font(56, True), fill=ink)
        y += 92
        y = draw_wrapped_text(draw, reason, (78, y), font(42), ink, 40, 22)
        if offset < len(habits) - 1:
            draw.line((78, y + 45, 1002, y + 45), fill="#eeeeee", width=3)
            y += 125

    footer = f"第 {page_index}/{page_count} 组｜公众号：小妍爱自己"
    draw.text((78, 1320), footer, font=font(28, True), fill=muted)
    image.save(path, "JPEG", quality=95, optimize=True)


def draw_ending_card(path: Path, palette: dict[str, str]) -> None:
    image = Image.new("RGB", (WIDTH, HEIGHT), "#ffffff")
    draw = ImageDraw.Draw(image)
    accent = "#1fa4ed"
    ink = "#111111"
    muted = "#888888"

    draw.rounded_rectangle((70, 90, 1010, 205), radius=54, fill=accent)
    ending_title = "先收藏，慢慢做"
    bbox = draw.textbbox((0, 0), ending_title, font=font(58, True))
    draw.text(((WIDTH - (bbox[2] - bbox[0])) / 2, 118), ending_title, font=font(58, True), fill="#ffffff")

    y = 345
    y = draw_wrapped_text(
        draw,
        "不用一下子全改掉。先选一个最容易的习惯，今天做一次就很好。",
        (78, y),
        font(60, True),
        ink,
        30,
        22,
    )
    draw.line((78, y + 45, 1002, y + 45), fill="#eeeeee", width=4)
    y += 112
    draw.text((78, y), "小提醒", font=font(44, True), fill=ink)
    draw_wrapped_text(
        draw,
        "真正养人的习惯，都是一点点变轻松的。别急，慢慢来。",
        (78, y + 68),
        font(42),
        ink,
        36,
        22,
    )
    footer = "公众号：小妍爱自己"
    footer_bbox = draw.textbbox((0, 0), footer, font=font(28))
    draw.text(((WIDTH - (footer_bbox[2] - footer_bbox[0])) // 2, 1320), footer, font=font(28), fill=muted)
    image.save(path, "JPEG", quality=95, optimize=True)


def draw_card(
    path: Path,
    title: str,
    kicker: str,
    body: str,
    action: str,
    number: str,
    palette: dict[str, str],
    cover: bool = False,
) -> None:
    image = Image.new("RGB", (WIDTH, HEIGHT), palette["bg"])
    draw = ImageDraw.Draw(image)

    draw.rounded_rectangle((72, 72, 1008, 1368), radius=34, outline=palette["ink"], width=6)
    if palette.get("cartoon"):
        draw_cartoon_motif(draw, palette, cover)
    elif palette.get("editorial"):
        draw_editorial_motif(draw, palette, cover)
    else:
        draw.ellipse((780, 118, 972, 310), fill=palette["soft"])

    draw.text((104, 150), kicker, font=font(34, True), fill=palette["muted"])
    draw.text((104, 245 if cover else 235), number, font=font(190 if cover else 96, True), fill=palette["accent"])

    title_y = 525 if cover else 455
    title_size = 70 if cover and text_units(title) > 20 else (76 if cover else 66)
    title_lines = wrap_text(title, 24 if cover else 16)
    draw_lines(draw, title_lines, (104, title_y), font(title_size, True), palette["ink"], 20)

    rule_y = 810 if cover else 730
    draw.line((104, rule_y, 976, rule_y), fill=palette["ink"], width=4)

    draw_lines(draw, wrap_text(body, 24), (104, 900 if cover else 845), font(42), palette["ink"], 20)
    draw.rounded_rectangle((104, 1110, 976, 1288), radius=18, fill=palette["ink"])
    draw_lines(draw, wrap_text(action, 22), (144, 1146), font(32, True), palette["bg"], 10)
    draw.text((104, 1324), "习惯不是一下子改完的，先从一个小动作开始。", font=font(25), fill=palette["muted"])

    image.save(path, "JPEG", quality=95, optimize=True)


def build_title(topic: str, count: int, angle: str) -> str:
    if angle == "beauty":
        return f"女生想变美先养{count}个习惯"
    if angle == "energy":
        return f"女生总是累就养{count}个习惯"
    if angle == "sleep":
        return f"女生睡醒还累先改{count}个习惯"
    if angle == "skin":
        return f"女生想皮肤好先养{count}个习惯"
    if angle == "aging30":
        return f"30+女生怕显老就养{count}个习惯"
    if angle == "qixue":
        return f"女生气色差就养{count}个习惯"
    if angle == "women":
        return f"女人越过越顺靠{count}个习惯"
    if angle == "alone":
        return f"女生独处时养{count}个习惯"
    if angle == "legs":
        return f"女生腿想细先改{count}个习惯"
    if angle == "belly":
        return f"女生小肚肚先改{count}个习惯"
    if angle == "selfcare":
        return f"女生别省自己先养{count}个习惯"
    if angle == "returns":
        return f"女生最有回报的{count}个习惯"
    return f"女生悄悄变好先养{count}个习惯"


def build_note(angle: str) -> str:
    if angle == "alone":
        return "独处不是没人陪，而是把时间还给自己。房间收一小块，热饭慢慢吃，手机先放远一点。你不用立刻变得很厉害，只要在一个人的时间里，慢慢把身体、心情和生活照顾回来，就已经很养人了。今晚先做一件小事。"
    if angle == "beauty":
        return "变漂亮不是一下子换张脸，而是把气色、体态和状态一点点养回来。早睡一点、少低头、好好吃饭、认真防晒，这些看着很小的事，坚持久了，真的会悄悄写在脸上。先做一个就好，别给自己太大压力呀。"
    if angle == "skin":
        return "想要皮肤慢慢变好，不一定要买很多东西。先把清洁、防晒、睡眠和甜饮这些小事做好，皮肤会少一点折腾，也更容易稳定下来。今天不用全改，先挑一个最顺手的习惯做起来，慢慢养，脸上的状态会给你回应。"
    if angle == "aging30":
        return "30+以后不想突然显老，真的不用一上来就折腾自己。先把防晒、睡眠、吃饭、体态和情绪这些小事稳住。每天养一点，脸上的疲惫感会慢慢少一些，人也会更有精神。别急，先从最容易的一个习惯开始。"
    if angle == "qixue":
        return "女生想把气色慢慢养回来，不一定要一下子大补。先把热饭吃好、睡眠稳住、少喝冷饮、每天轻轻动一动。身体被照顾到了，脸上的疲惫感也会慢慢少一点。别急，先从一个最容易做到的小习惯开始，舒服最重要。"
    if angle == "legs":
        return "腿变细不是靠狠折腾，更多是少一点肿胀和紧绷。少久坐、少重口、走路轻一点，睡前再放松一下小腿。先挑一个最容易的做起来，不急着看结果，线条会慢慢显得轻盈。坚持比用力更重要，别太为难自己。"
    if angle == "belly":
        return "小肚肚想慢慢变小，不一定要一上来就狠练。先从少甜饮、饭后走一走、坐姿别塌、睡前少吃重口开始。每天只改一点点，肚子没那么胀，人也会轻松很多。也别每天盯着肚子焦虑，把注意力放回能做到的小事上。"
    if angle == "selfcare":
        return "低成本富养自己，不是买很多东西，而是把时间、身体和钱慢慢放回自己手里。好好吃饭，认真休息，存一点小钱，给房间留一点干净。你会发现，真正让人变贵气的，常常是这些不贵的小习惯，日子也会慢慢顺起来。"
    if angle == "returns":
        return "对女生来说，真正高回报的事，往往不靠一下子拼很猛。留一点时间成长，存一点钱，好好吃饭，把生活收拾顺一点，再把精力留给重要的人和事。看着都很小，可是做久了，底气、状态和日子都会慢慢回到自己手里。今天先挑一个试试。"
    return "这篇不是催你一下子全改掉。很多状态变好，都是从一个很小的习惯开始的。先挑最容易做到的那一个，今天试一试，等它慢慢变轻松，再换下一个也不迟。别急，慢慢来，身体会记得你的改变，也会慢慢给你回应。"


def build_cover_copy(angle: str) -> tuple[str, str, str]:
    if angle == "alone":
        return (
            "一个人待着的时候，也可以把自己照顾得很舒服。",
            "看看哪件最适合今晚做",
            "先把时间还给自己",
        )
    if angle == "beauty":
        return (
            "漂亮不是突然变的，是靠小习惯一点点养出来的。",
            "看看你少了哪一个",
            "先别急着划走",
        )
    if angle == "skin":
        return (
            "皮肤状态想稳一点，很多时候先从少折腾开始。",
            "看看你少了哪一个",
            "先别急着划走",
        )
    if angle == "aging30":
        return (
            "30+以后怕突然显老，先别急着猛折腾，很多状态是靠小习惯稳住的。",
            "看看你少了哪一个",
            "先别急着划走",
        )
    if angle == "qixue":
        return (
            "气色差不一定要猛补，先看看这些小习惯有没有被你忽略。",
            "看看你少了哪一个",
            "先别急着划走",
        )
    if angle == "legs":
        return (
            "腿部线条想变轻盈，很多时候先从少肿、少紧开始。",
            "看看你能先做哪一个",
            "先别急着划走",
        )
    if angle == "belly":
        return (
            "小肚肚明显的人，很多时候先从少胀、少塌、少熬开始。",
            "看看你中了哪几个",
            "先别急着划走",
        )
    if angle == "selfcare":
        return (
            "富养自己不一定花很多钱，先把日子一点点照顾好。",
            "看看哪个最适合今天做",
            "先别急着划走",
        )
    if angle == "returns":
        return (
            "把时间身体和钱一点点放回自己手里。",
            "越早开始越轻松",
            "先把自己经营好",
        )
    return (
        "有些习惯看起来很小，但它们会一点点偷走你的气色、精力和好状态。",
        "看看你中了几个，先改最容易的那个",
        "先别急着划走",
    )


def write_manifest(out_dir: Path, title: str, note: str, habits: list[tuple[str, str, str]], files: list[str], docx_name: str) -> None:
    habit_lines = "\n".join(f"{i + 1}. {item[0]}：{item[1]} 今天试试：{item[2]}" for i, item in enumerate(habits))
    asset_lines = "\n".join(f"- {file}" for file in files)
    manifest = f"""# {title}

## 百字内说明

{note}

## Word 文档

- {docx_name}

## JPG 图片文件

{asset_lines}

## 页面文案

{habit_lines}
"""
    (out_dir / "manifest.md").write_text(manifest, encoding="utf-8")


def write_docx(out_dir: Path, title: str, note: str, habits: list[tuple[str, str, str]], files: list[str]) -> str:
    doc = Document()
    section = doc.sections[0]
    section.top_margin = Cm(2.6)
    section.bottom_margin = Cm(2.6)
    section.left_margin = Cm(2.4)
    section.right_margin = Cm(2.4)

    style = doc.styles["Normal"]
    style.font.name = "Microsoft YaHei"
    style._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    style.font.size = Pt(12)
    style.paragraph_format.line_spacing = 1.35
    style.paragraph_format.space_after = Pt(8)

    title_paragraph = doc.add_paragraph("公众号贴图文案")
    title_paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_paragraph.paragraph_format.space_before = Pt(18)
    title_paragraph.paragraph_format.space_after = Pt(22)
    title_run = title_paragraph.runs[0]
    title_run.font.name = "Microsoft YaHei"
    title_run._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    title_run.font.size = Pt(20)
    title_run.font.bold = True
    title_run.font.color.rgb = RGBColor(32, 23, 19)

    body_paragraph = doc.add_paragraph(note)
    body_paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    body_paragraph.paragraph_format.first_line_indent = Cm(0.74)
    body_paragraph.paragraph_format.line_spacing = 1.45
    body_paragraph.paragraph_format.space_after = Pt(0)
    body_run = body_paragraph.runs[0]
    body_run.font.name = "Microsoft YaHei"
    body_run._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    body_run.font.size = Pt(12)
    body_run.font.color.rgb = RGBColor(32, 23, 19)

    docx_name = f"{slugify(title)}-公众号贴图文案.docx"
    doc.save(out_dir / docx_name)
    return docx_name


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--topic", default="习惯")
    parser.add_argument("--angle", default="beauty", choices=["beauty", "energy", "sleep", "skin", "aging30", "qixue", "women", "alone", "legs", "belly", "selfcare", "returns", "default"])
    parser.add_argument("--count", type=int, default=8)
    parser.add_argument("--out", default="04-习惯公众号")
    parser.add_argument("--title", default="")
    args = parser.parse_args()

    palette = PALETTES.get(args.angle, PALETTES["default"])
    source = HABITS.get(args.angle, HABITS["energy"])
    habits = source[: args.count]
    count = len(habits)
    title_subject = args.title or args.topic
    title = build_title(title_subject, count, args.angle)
    note = build_note(args.angle)
    cover_body, cover_action, cover_kicker = build_cover_copy(args.angle)

    stamp = datetime.now().strftime("%Y%m%d-%H%M")
    out_dir = Path(args.out) / f"{stamp}-{slugify(title)}"
    out_dir.mkdir(parents=True, exist_ok=True)

    files: list[str] = []
    cover_name = "01-cover.jpg"
    draw_cover_card(
        out_dir / cover_name,
        title=title,
        body=cover_body,
        action=cover_action,
        number=str(count),
        palette=palette,
    )
    files.append(cover_name)

    content_groups = [habits[index:index + 2] for index in range(0, count, 2)]
    for group_index, group in enumerate(content_groups, start=1):
        first_index = (group_index - 1) * 2 + 1
        last_index = first_index + len(group) - 1
        filename = f"{group_index + 1:02d}-habits-{first_index}-{last_index}.jpg"
        draw_content_pair_card(
            out_dir / filename,
            habits=group,
            first_index=first_index,
            page_index=group_index,
            page_count=len(content_groups),
        )
        files.append(filename)

    end_name = f"{len(content_groups) + 2:02d}-ending.jpg"
    draw_ending_card(out_dir / end_name, palette=palette)
    files.append(end_name)

    docx_name = write_docx(out_dir, title, note, habits, files)
    write_manifest(out_dir, title, note, habits, files, docx_name)
    print(out_dir)


if __name__ == "__main__":
    main()
