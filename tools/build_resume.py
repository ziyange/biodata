from pathlib import Path
import re

from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets" / "resume"
TMP = ROOT / "tmp" / "resume"
PHOTO_SRC = TMP / "original-image-1-1.jpeg"
PHOTO_OUT = ASSETS / "resume-photo.jpeg"

W, H = 1240, 1754
M = 72
INK = "#202326"
MUTED = "#5f666c"
SUBTLE = "#8d969d"
BLUE = "#385d66"
TEAL = "#2f7773"
AMBER = "#b98546"
PANEL = (255, 255, 255, 226)
LINE = "#d8dedc"


def font(name="msyh.ttc", size=28):
    for path in [
        Path("C:/Windows/Fonts") / name,
        Path("C:/Windows/Fonts/msyh.ttc"),
        Path("C:/Windows/Fonts/simhei.ttf"),
    ]:
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


F = {
    "name": font("msyhbd.ttc", 64),
    "title": font("msyhbd.ttc", 31),
    "h": font("msyhbd.ttc", 27),
    "body": font("msyh.ttc", 21),
    "small": font("msyh.ttc", 18),
    "tiny": font("msyh.ttc", 16),
    "bold": font("msyhbd.ttc", 21),
    "tag": font("msyh.ttc", 16),
    "mini_bold": font("msyhbd.ttc", 18),
}


def text_w(draw, text, f):
    return draw.textbbox((0, 0), text, font=f)[2]


def wrap(draw, text, f, max_w):
    rows = []
    for para in text.split("\n"):
        line = ""
        for ch in para:
            test = line + ch
            if text_w(draw, test, f) <= max_w:
                line = test
            else:
                if line:
                    rows.append(line)
                line = ch
        if line:
            rows.append(line)
    return rows


def draw_wrapped(draw, text, xy, f, max_w, fill=INK, line_gap=8):
    x, y = xy
    for row in wrap(draw, text, f, max_w):
        draw.text((x, y), row, font=f, fill=fill)
        y += f.size + line_gap
    return y


def rounded(draw, box, radius=18, fill=PANEL, outline=LINE, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def section_title(draw, title, x, y):
    draw.rounded_rectangle((x, y + 8, x + 9, y + 36), radius=3, fill=TEAL)
    draw.text((x + 20, y), title, font=F["h"], fill=INK)
    draw.line((x + 128, y + 20, W - M, y + 20), fill="#cfd8d5", width=2)
    return y + 44


def section_title_col(draw, title, x, y, w):
    draw.text((x, y), title, font=F["mini_bold"], fill=BLUE)
    draw.line((x, y + 30, x + w, y + 30), fill="#cfd8d5", width=2)
    return y + 43


def bullet(draw, text, x, y, max_w, f=F["small"]):
    draw.ellipse((x, y + 8, x + 7, y + 15), fill=TEAL)
    return draw_wrapped(draw, text, (x + 18, y), f, max_w - 18, fill=INK, line_gap=5)


def pill(draw, text, x, y, fill=(241, 247, 245, 235), fg=BLUE):
    pad_x, pad_y = 14, 7
    tw = text_w(draw, text, F["tag"])
    draw.rounded_rectangle(
        (x, y, x + tw + pad_x * 2, y + F["tag"].size + pad_y * 2),
        radius=8,
        fill=fill,
        outline="#d6e4df",
    )
    draw.text((x + pad_x, y + pad_y - 1), text, font=F["tag"], fill=fg)
    return x + tw + pad_x * 2 + 10


def pill_width(draw, text):
    return text_w(draw, text, F["tag"]) + 38


def paste_photo(img, x, y, w=150, h=208):
    if not PHOTO_SRC.exists():
        return
    photo = Image.open(PHOTO_SRC).convert("RGB").resize((w, h))
    # Light ink-like edge only; no white card.
    ImageDraw.Draw(img).rounded_rectangle((x - 2, y - 2, x + w + 2, y + h + 2), radius=8, outline="#b9c8c5", width=2)
    img.paste(photo, (x, y))


def item(draw, title, meta, bullets, x, y, max_w, compact=False):
    title_font = F["mini_bold"] if compact else F["bold"]
    meta_w = text_w(draw, meta, F["small"]) if meta else 0
    title_w = max_w - meta_w - 22 if meta else max_w
    title_lines = wrap(draw, title, title_font, title_w)
    for i, line in enumerate(title_lines):
        draw.text((x, y + i * (title_font.size + 5)), line, font=title_font, fill=INK)
    if meta:
        draw.text((x + max_w - text_w(draw, meta, F["small"]), y + 2), meta, font=F["small"], fill=MUTED)
    y += max(32, len(title_lines) * (title_font.size + 5) + 5)
    for b in bullets:
        y = bullet(draw, b, x, y, max_w, F["tiny"] if compact else F["small"])
        y += 4
    return y + (8 if compact else 12)


def page_base(bg_path):
    bg = Image.open(bg_path).convert("RGB").resize((W, H))
    # Keep the generated ink-wash background visible. A tiny translucent wash
    # only raises contrast, without creating a white card/mask.
    overlay = Image.new("RGBA", (W, H), (255, 255, 255, 26))
    return Image.alpha_composite(bg.convert("RGBA"), overlay)


def build_page_1():
    global page_img
    page_img = page_base(ASSETS / "resume-bg-page-1.png")
    draw = ImageDraw.Draw(page_img)
    left_x, left_w = M, 315
    right_x = M + left_w + 48
    right_w = W - right_x - M

    draw.text((M, 62), "张子扬", font=F["name"], fill=INK)
    draw.text((M, 143), "AI 智能体研发工程师 / Agent 工程师", font=F["title"], fill=BLUE)
    draw.text((M, 190), "擅长将真实业务流程拆解为可交付的 Agent 工作流", font=F["body"], fill=MUTED)
    paste_photo(page_img, W - M - 156, 58, 148, 205)

    ly = 286
    ly = section_title_col(draw, "联系方式", left_x, ly, left_w)
    for line in ["成都 / 四川", "180-1053-5062", "1927170154@qq.com", "微信：z1927170154", "GitHub：github.com/ziyange"]:
        draw.text((left_x, ly), line, font=F["small"], fill=INK)
        ly += 31
    ly += 18

    ly = section_title_col(draw, "求职方向", left_x, ly, left_w)
    for line in [
        "AI Agent 研发工程师",
        "AI 应用 / 全栈开发",
        "FDE / 解决方案工程",
    ]:
        ly = bullet(draw, line, left_x, ly, left_w, F["tiny"]) + 2
    ly += 18

    ly = section_title_col(draw, "教育背景", left_x, ly, left_w)
    draw_wrapped(draw, "莆田学院\n智能科学与技术（人工智能）本科\n2021.10 - 2025.06", (left_x, ly), F["small"], left_w, fill=INK, line_gap=7)
    ly += 116
    ly = bullet(draw, "三年综测总排名 23/245，前 10%。", left_x, ly, left_w, F["tiny"]) + 3
    ly = bullet(draw, "校一等奖学金 x2，校优秀学生干部 x2。", left_x, ly, left_w, F["tiny"]) + 22

    ly = section_title_col(draw, "核心能力", left_x, ly, left_w)
    for line in [
        "Agent 流程编排与状态管理",
        "RAG / Graph RAG / 向量检索",
        "工具调用 / Function Calling",
        "飞书机器人与 ERP 集成",
        "AI 编程提效与全栈交付",
        "业务现场建模 / FDE 实践",
    ]:
        ly = bullet(draw, line, left_x, ly, left_w, F["tiny"]) + 2
    ly += 18

    ly = section_title_col(draw, "技术关键词", left_x, ly, left_w)
    tag_y = ly
    tag_x = left_x
    for s in ["LangGraph", "LangChain", "Spring AI", "RAG", "Graph RAG", "FastAPI", "Java", "Vue", "MySQL", "Redis", "Docker", "Linux", "Codex", "Claude Code", "Antigravity", "Trae"]:
        if tag_x + pill_width(draw, s) > left_x + left_w:
            tag_x = left_x
            tag_y += 39
        tag_x = pill(draw, s, tag_x, tag_y, fill=(255, 255, 255, 78), fg=INK)
    ly = tag_y + 65

    ly = section_title_col(draw, "项目关键词", left_x, ly, left_w)
    for line in [
        "Nexsky 多 Agent 旅游计调",
        "GEO 全栈官网",
        "数据治理数字人",
        "Spring AI 教案大模型",
        "爬虫 / MinerU / LabelLLM",
    ]:
        ly = bullet(draw, line, left_x, ly, left_w, F["tiny"]) + 2

    y = 286
    y = section_title(draw, "个人优势", right_x, y)
    intro = "能在产品、工程与客户现场之间快速切换：先理解场景角色、数据与约束，再用 Agent 编排、RAG、工具调用和系统集成把流程跑起来。相比只做模型调用，更关注业务闭环、系统可用性与交付速度。"
    y = draw_wrapped(draw, intro, (right_x, y), F["body"], right_w, fill=INK, line_gap=8) + 30

    y = section_title(draw, "工作经历", right_x, y)
    y = item(
        draw,
        "成都天工智序 / 初创团队成员 · AI 智能体研发",
        "2026.03 - 2026.06",
        [
            "基于 LangGraph 构建调度、报价、资源等多 Agent 协作流程。",
            "打通飞书机器人与易途 ERP，支持查询、下单、审批和订单/库存/账单同步。",
            "将客户询价、方案生成、报价、资源履约等计调流程抽象为可追踪状态流。",
            "4 个月完成首个商业版本从 0 到 1 的研发与初步交付。",
        ],
        right_x,
        y,
        right_w,
        compact=True,
    )
    y = item(
        draw,
        "成都千井科技有限公司 / AI 应用开发工程师",
        "2025.03 - 2026.01",
        [
            "独立完成公司官网与后台管理界面的全栈开发，覆盖 MySQL、Redis、Java、Vue。",
            "搭建爬虫、数据清洗与格式化流水线，训练并落地翡翠识别模型。",
            "引入 AI 编程工具与 GEO 思路，为官网内容结构和业务流程提效。",
            "负责从需求拆解、接口开发、页面联调到问题修复的完整交付链路。",
        ],
        right_x,
        y,
        right_w,
        compact=True,
    )
    y = item(
        draw,
        "广州信安数据有限公司 / AI 训练开发实习生",
        "2024.08 - 2025.01",
        [
            "参与数据治理数字人「数灵童」研发，负责采集、清洗、PDF 转 Markdown 和服务器上传。",
            "设计训练数据集与标签体系，编写评估脚本，基于召回率、准确率等指标推动算法迭代。",
            "部署 LabelLLM 等 AI 标注工具，协助团队完成测试与使用培训。",
            "在商业项目中沉淀数据备份、上传、服务器安全与自动化处理规范。",
        ],
        right_x,
        y,
        right_w,
        compact=True,
    )
    y += 12
    y = section_title(draw, "精选项目", right_x, y)
    y = item(
        draw,
        "天工云调 · Nexsky / 多 Agent 旅游计调平台",
        "LangGraph / FastAPI / 飞书 / ERP",
        [
            "将询价、报价、资源匹配、下单与履约组织为可追踪的对话式 Agent 工作流。",
            "围绕旅游计调真实业务建模，兼顾系统集成、协作效率和商业版本交付。",
        ],
        right_x,
        y,
        right_w,
        compact=True,
    )
    y = item(
        draw,
        "菲姐缘 / 面向 GEO 的全栈官网",
        "Java / Vue / MySQL / Redis",
        [
            "独立交付前台、后台、数据库与接口，结合 GEO 思路优化产品内容结构。",
            "通过 AI 工具辅助页面结构分析、代码生成、联调和问题修复。",
        ],
        right_x,
        y,
        right_w,
        compact=True,
    )
    y = item(
        draw,
        "数灵童 / 数据治理数字人",
        "Python / MinerU / LabelLLM",
        [
            "负责资料采集、PDF 转 Markdown、训练资料整理和 AI 标注工具部署。",
        ],
        right_x,
        y,
        right_w,
        compact=True,
    )
    y = item(
        draw,
        "Spring AI 教案大模型 / 毕设项目",
        "RAG / Graph RAG / Function Calling",
        [
            "集成 SSE、Agent、Embedding、Vector DB、历史消息与多模态能力。",
        ],
        right_x,
        y,
        right_w,
        compact=True,
    )
    y += 8
    y = section_title(draw, "自我评价", right_x, y)
    summary = "学习和落地新工具速度快，愿意主动走进业务现场；具备需求理解、流程建模、代码实现、系统集成与交付验证的端到端意识。"
    draw_wrapped(draw, summary, (right_x, y), F["small"], right_w, fill=INK, line_gap=7)
    return page_img.convert("RGB")


def build_page_2():
    global page_img
    page_img = page_base(ASSETS / "resume-bg-page-2.png")
    draw = ImageDraw.Draw(page_img)
    draw.text((M, 70), "项目经历", font=F["name"], fill=INK)
    draw.text((M, 150), "围绕 Agent、RAG、GEO、数据治理与全栈交付的真实项目沉淀", font=F["title"], fill=BLUE)
    y = 232
    y = section_title(draw, "精选项目", M, y)
    projects = [
        (
            "天工云调 · Nexsky / 多 Agent 旅游计调平台",
            "LangGraph / LangChain / Python / FastAPI / 飞书开放平台 / 易途 ERP",
            [
                "项目定位：面向旅游计调业务的 AI 智能体协作平台，覆盖客户询价、方案生成、报价、资源匹配、下单与履约。",
                "个人贡献：参与 Agent 拓扑设计与流程实现，将调度 Agent、报价 Agent、资源 Agent 串联为可维护的状态流。",
                "集成落地：接入飞书机器人与易途 ERP，让计调人员在 IM 内完成查询、下单、审批和数据同步。",
                "价值结果：把原先依赖多个表格和群聊的协作方式收束为对话式工作流，完成首个商业版本交付。",
            ],
        ),
        (
            "菲姐缘 / 面向 GEO 的全栈官网",
            "Java / Vue / MySQL / Redis / Trae / 豆包 / 通义千问",
            [
                "项目定位：公司业务官网与后台管理系统，同时为 GEO（生成引擎优化）提前准备内容结构和页面表达。",
                "个人贡献：独立完成前台页面、后端管理、数据库设计与接口开发，覆盖 MySQL、Redis、Java、Vue。",
                "AI 工作流：通过豆包、通义千问辅助分析产品定位和页面结构，使用 Trae 贯穿代码生成、调试与问题修复。",
                "价值结果：在前端基础较弱的情况下完成完整应用交付，并在项目中快速补齐前端工程能力。",
            ],
        ),
        (
            "数灵童 / 数据治理数字人",
            "Python / Java / Linux / MinerU / LabelLLM / 自动化脚本",
            [
                "项目定位：国内首个数据治理「数字人」产品，用对话方式降低数据资产管理平台使用门槛。",
                "个人贡献：负责资料爬取、Python 整理分类、Shell 上传、MinerU PDF 转 Markdown 和训练资料规范化。",
                "工具落地：部署 LabelLLM 等 AI 标注工具到服务器，完成测试、团队培训和后续项目准备。",
                "工程沉淀：在服务器与脚本实践中沉淀文件备份、每日上传、安全配置和数据处理规范。",
            ],
        ),
        (
            "基于 Spring AI 的教案大模型 / 毕设项目",
            "Spring AI / RAG / Graph RAG / Function Calling / Vector DB / SSE",
            [
                "项目定位：面向教师的垂直领域 AI 教学辅助工具，用于个性化教案生成与教学方案设计。",
                "核心能力：集成 SSE 流式输出、Agent、Function Calling、Embedding、Vector Database、RAG、Graph RAG。",
                "功能扩展：包含历史消息管理、图片生成/理解等模块，为后续多模态教学场景预留能力。",
                "个人贡献：独立完成调研、流程设计、资料整理、编码实现与论文报告闭环。",
            ],
        ),
    ]
    for title, tech, bullets in projects:
        y = item(draw, title, tech, bullets, M, y, W - 2 * M, compact=True)

    y = section_title(draw, "补充能力", M, y + 4)
    left = M
    mid = M + 365
    right = M + 730
    colw = 330
    columns = [
        ("AI Agent", ["多 Agent 编排", "状态图建模", "工具调用", "RAG / Graph RAG"]),
        ("工程交付", ["Java / Python / Vue", "FastAPI / Spring AI", "MySQL / Redis", "Git / Docker / Linux"]),
        ("业务与协作", ["FDE 现场建模", "GEO 内容结构", "数据治理流程", "AI 辅助研发"]),
    ]
    for x, (title, lines) in zip([left, mid, right], columns):
        draw.text((x, y), title, font=F["bold"], fill=BLUE)
        yy = y + 35
        for line in lines:
            yy = bullet(draw, line, x, yy, colw, F["tiny"]) + 2
    y += 168

    y = section_title(draw, "技术栈", M, y)
    skills = [
        "LangGraph",
        "LangChain",
        "Spring AI",
        "RAG / Graph RAG",
        "Function Calling",
        "Embedding / Vector DB",
        "Python",
        "Java",
        "Vue",
        "FastAPI",
        "MySQL",
        "Redis",
        "Docker",
        "Linux",
        "Claude Code",
        "OpenAI Codex",
        "Antigravity",
        "Trae",
        "GEO",
        "Prompt Engineering",
    ]
    x = M
    for s in skills:
        if x + pill_width(draw, s) > W - M:
            x = M
            y += 44
        x = pill(draw, s, x, y, fill=(255, 255, 255, 232), fg=INK)
    y += 66

    y = section_title(draw, "自我评价", M, y)
    summary = (
        "学习和落地新工具速度快，愿意主动走进业务现场。具备从需求理解、流程建模、代码实现、系统集成到交付验证的端到端意识；"
        "能够把 AI 能力放进具体业务流程，而不是停留在演示层。对 AI Agent、GEO、自动化、数据治理与 AI 辅助开发方向保持持续关注。"
    )
    draw_wrapped(draw, summary, (M, y), F["body"], W - 2 * M, fill=INK, line_gap=9)
    return page_img.convert("RGB")


def save_pdf(pages, pdf_path):
    tmp_pdf = pdf_path.with_name("resume-build-temp.pdf")
    c = canvas.Canvas(str(tmp_pdf), pagesize=A4)
    page_w, page_h = A4
    for img_path in pages:
        c.drawImage(str(img_path), 0, 0, width=page_w, height=page_h)
        c.showPage()
    c.save()
    pdf_path.write_bytes(tmp_pdf.read_bytes())
    try:
        tmp_pdf.unlink(missing_ok=True)
    except PermissionError:
        pass


def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    if PHOTO_SRC.exists():
        PHOTO_OUT.write_bytes(PHOTO_SRC.read_bytes())

    page1 = ASSETS / "resume-page-1.png"
    pdf = ASSETS / "张子扬18010535062简历.pdf"
    build_page_1().save(page1, quality=95)
    save_pdf([page1], pdf)
    print(page1)
    print(pdf)


if __name__ == "__main__":
    main()
