"""Cumulative architecture: reviewed design, one source for README and website."""
from pathlib import Path
from html import escape
import json

HERE = Path(__file__).resolve().parent
TRANSLATIONS = json.loads((HERE / 'overview-en.json').read_text())

def overview_svg(lang):
    W, H = 1920, 1610
    C = {
        'bg': '#0b1318', 'panel': '#111e25', 'node': '#172730',
        'line': '#334a55', 'fg': '#edf3f3', 'muted': '#adc0c6',
        'quiet': '#8ea5ad', 'mint': '#9ad7c0', 'blue': '#9ac8f4',
        'gold': '#e6c493', 'purple': '#c5b0ed', 'dash': '#a7b5b5',
    }
    parts = [f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title desc">
    <title id="title">EverWorld：模型架构与版本演进</title>
    <desc id="desc">三个版本共享一套交互音视频生成底座。1.0 包含持久状态与长期记忆、3D感知与几何一致化、H3理解流U、仅条件bank循环的Looped MoT以及联合音视频生成流G。2.0增加多模态coding agent、物理组成C、动态演变E和外观A的可执行场景表征，经过执行验证与修订后，以粗模与动态执行器提供状态及当前视角几何。3.0增加流式多模态互动、具有独立认知记忆目标关系的智能体、复用2.0执行器的独立分支推演、流式语音输出。选定动作进入正式执行，执行器返回局部可观测状态。对白与视频统一时间同步。执行器决定已建模的物理和规则状态，生成结果只回写经验证的历史和外观证据。</desc>
    <defs>
    ''']
    for key in ('mint', 'blue', 'gold', 'purple', 'dash'):
        parts.append(f'<marker id="arrow-{key}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="10" markerHeight="10" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M 2 2 L 10 6 L 2 10" fill="none" stroke="{C[key]}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></marker>')
    parts.append('''</defs><style>
    text { font-family: "Noto Sans CJK SC", "Microsoft YaHei", sans-serif; }
    .edge { fill:none; stroke-linecap:round; stroke-linejoin:round; }
    </style>''')


    def rect(x, y, w, h, fill, stroke='none', radius=12, sw=1.5):
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')


    def text(x, y, value, size=24, color=None, weight=400, anchor='start', spacing=None, maxw=None):
        value = TRANSLATIONS.get(value, value) if lang == 'en' else value
        if lang == 'en': size *= 0.87
        limit = f' data-max-width="{maxw}"' if maxw is not None else ''
        attrs = f' letter-spacing="{spacing}"' if spacing else ''
        parts.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color or C["fg"]}" font-weight="{weight}" text-anchor="{anchor}"{attrs}{limit}>{escape(value)}</text>')


    def edge(d, key='mint', dash=False, both=False, sw=2.1, arrow=True):
        attrs = f' marker-end="url(#arrow-{key})"' if arrow else ''
        if both:
            attrs += f' marker-start="url(#arrow-{key})"'
        if dash:
            attrs += ' stroke-dasharray="6 7"'
        parts.append(f'<path class="edge" d="{d}" stroke="{C[key]}" stroke-width="{sw}"{attrs}/>')


    def node(x, y, w, h, title, lines=(), fill=None, stroke=None, title_size=26):
        rect(x, y, w, h, fill or C['node'], stroke or C['line'], 9)
        title_y = y + (35 if h < 105 else 39)
        text(x + 22, title_y, title, title_size, weight=500, maxw=w-44)
        for i, line in enumerate(lines):
            text(x + 22, title_y + 35 + i * 32, line, 22, C['muted'], maxw=w-44)


    rect(0, 0, W, H, C['bg'], radius=0)
    text(64, 64, 'EVERWORLD', 23, C['mint'], 500, spacing=4)
    text(64, 128, '模型架构与版本演进', 48, weight=500)
    text(1856, 80, '实时互动空间视频模型', 28, anchor='end', weight=500)
    text(1856, 123, '交互生成 → 空间编排 → 智能体演化', 23, C['muted'], anchor='end')

    # Version regions. Their location expresses extension of the same foundation.
    rect(64, 180, 848, 484, C['panel'], '#4a453b', 16)
    rect(948, 180, 908, 484, C['panel'], '#354d60', 16)
    rect(64, 834, 1792, 668, '#101f21', '#35574e', 16)
    rect(488, 940, 1334, 430, '#13252b', '#3c5963', 12)

    text(96, 222, '3.0 / 智能体交互与场景演化', 29, C['gold'], 500)
    text(96, 259, '自主决策 · 可推演演化 · 在线全双工', 22, C['muted'])
    text(980, 222, '2.0 / 大规模空间编排与执行', 29, C['blue'], 500)
    text(980, 259, '代码表征 · 粗模执行 · 分区组织', 22, C['muted'])
    text(96, 882, '1.0 / 共享交互生成底座', 30, C['mint'], 500)
    text(96, 918, '有限空间互动 · 状态与几何一致性 · 持续音视频生成', 23, C['muted'])
    text(1808, 867, '2.0 与 3.0 继承并扩展此底座', 22, C['muted'], anchor='end')
    text(514, 974, 'H3 / 理解与联合音视频生成', 22, C['muted'])

    # Cross-version relationships. All paths avoid the interiors of nodes.
    edge('M 880 346 H 928 V 700 H 1400 V 608', 'gold')
    text(1134, 688, '选定动作 → 正式执行', 23, C['gold'], anchor='middle')
    edge('M 1688 608 V 744 H 378 V 393 H 402', 'blue')
    text(1030, 775, '局部可观测状态 / 事件反馈', 23, C['blue'], anchor='middle')
    edge('M 1470 608 V 810 H 80 V 960 H 266 V 994', 'blue')
    text(673, 798, '执行状态 / 已发生事件', 23, C['blue'], anchor='middle')
    edge('M 1784 608 V 680 H 1840 V 924 H 1551 V 994', 'blue')
    text(1550, 910, '当前视角：深度 / 实例 / 运动', 22, C['blue'], anchor='middle')
    edge('M 226 608 V 643 H 44 V 1484 H 1580 V 1468', 'gold')
    text(881, 1474, '流式对白 / 发声时间戳', 22, C['gold'], anchor='middle')
    edge('M 1580 1484 H 1798 V 1222 H 1774', 'gold')

    # Version 3.0: a shared agent model, local role state, and isolated rollouts.
    edge('M 356 346 H 402', 'gold', both=True)
    edge('M 226 428 V 488', 'gold')
    text(246, 466, '发声控制', 20, C['muted'])
    edge('M 642 428 V 488', 'gold', both=True)
    text(665, 466, '候选 / 评价', 20, C['muted'])
    node(96, 282, 260, 146, '流式多模态交互', ['语音 / 视觉 / 操作', '增量感知 / 打断回应'], title_size=25)
    node(402, 282, 478, 146, '多模态智能体核心', ['独立认知 / 记忆 / 目标 / 关系', '对话策略 + 动作与技能选择'], title_size=27)
    node(96, 488, 260, 120, '流式语音输出', ['发声时序 · 口型条件'], title_size=25)
    node(402, 488, 478, 120, '独立分支推演与评价', ['复用 2.0 执行器 + 行为预测'], title_size=26)
    text(641, 641, '基于角色可知状态；推演不改写正式场景', 21, C['muted'], anchor='middle')

    # Version 2.0: code discovery is external; the structured program is executable.
    edge('M 1260 346 H 1300', 'blue')
    edge('M 1562 428 V 488', 'blue')
    text(1584, 466, '编译 / 实例化', 20, C['muted'])
    edge('M 1300 548 H 1260', 'blue')
    edge('M 1120 488 V 428', 'dash', dash=True)
    text(1141, 466, '验证反馈', 20, C['muted'])
    node(980, 282, 280, 146, '多模态 Coding Agent', ['创建 / 编辑 / 局部修改', '生成代码与结构化参数'], title_size=24)
    node(1300, 282, 524, 146, '可执行场景表征 p', ['C 空间与实体 · E 动态规则', 'A 外观与声音定义'], title_size=27)
    node(980, 488, 280, 120, '执行验证与修订', ['约束检查 · 差异诊断'], title_size=25)
    node(1300, 488, 524, 120, '粗模与动态执行器', ['物理 / 技能 / 事件 · 分区推进'], title_size=27)
    text(980, 641, '创作 / 编辑时运行', 21, C['muted'])

    # Shared foundation: sparse state and spatial/media conditions stay separate.
    edge('M 440 1058 H 472 V 1037 H 528', 'mint')
    edge('M 266 1196 V 1138', 'mint')
    text(287, 1176, '几何证据', 20, C['muted'])
    edge('M 830 1037 H 1087 V 1130', 'mint')
    text(973, 1022, '实体 / 关系 / 事件', 21, C['mint'], anchor='middle')
    edge('M 1551 1080 V 1130', 'blue')
    text(1575, 1111, '空间对齐条件', 21, C['blue'])
    edge('M 830 1194 H 936', 'mint')
    text(883, 1177, '语义', 21, C['mint'], anchor='middle')
    edge('M 1238 1194 H 1344', 'mint')
    text(1291, 1177, '联合融合', 21, C['mint'], anchor='middle')
    edge('M 1344 1230 H 1238', 'dash', dash=True)

    # Preserve the native semantic outlet and high-frequency media path.
    edge('M 660 1258 V 1296 H 1408 V 1258', 'mint', sw=1.6)
    text(962, 1287, '原生 U → G 条件路径', 20, C['muted'], anchor='middle')
    edge('M 440 1268 H 488 V 1336 H 1512 V 1258', 'mint')
    text(1000, 1362, '历史 / 参考 / 目标视角重投影媒体', 21, C['mint'], anchor='middle')

    # Only validated media evidence is written back; the execution state is authoritative.
    edge('M 1730 1258 V 1388', 'mint')
    edge('M 1344 1428 H 464 V 1124 H 440', 'dash', dash=True)
    text(915, 1415, '经验证的历史 / 外观证据回写', 21, C['dash'], anchor='middle')

    node(96, 994, 344, 144, '持久状态与长期记忆', ['实体 / 关系 / 事件 / 外观', '统一状态版本 · 长期检索'], title_size=26)
    node(96, 1196, 344, 144, '3D 感知与几何一致化', ['观测重建 / 视角对齐', '保留真实状态变化'], title_size=25)
    node(528, 994, 302, 86, '场景状态编码器', ['层级状态 → 有界 token'], title_size=25)
    node(1328, 994, 446, 86, '媒体编码与空间 Adapter', ['几何 / 可见性 / 运动 / 外观绑定'], title_size=25)
    node(528, 1130, 302, 128, '理解分支 U', ['文本 / 图像 / 视频语义', '语义更新与参考理解'], title_size=27)
    node(936, 1130, 302, 128, 'Looped MoT', ['仅条件 bank 循环细化', '只读 G 的候选摘要'], '#29283e', '#6c5e91', title_size=28)
    node(1344, 1130, 430, 128, '联合音视频生成 G', ['媒体 / 快速控制 / 发声条件', 'G 内部不加 Looped'], '#18372f', '#477665', title_size=28)
    node(1344, 1388, 430, 80, '时间同步 / 检查 / 提交', ['视听输出 · 合法历史与证据'], title_size=25)

    # A small loop on the bank only; G retains its original layer execution.
    edge('M 1210 1161 C 1236 1161 1236 1220 1210 1220', 'purple', sw=1.8)

    # Legend.
    edge('M 66 1555 H 122', 'mint')
    text(138, 1563, '生成条件', 22, C['muted'])
    edge('M 340 1555 H 396', 'blue')
    text(412, 1563, '执行状态与几何', 22, C['muted'])
    edge('M 703 1555 H 759', 'gold')
    text(775, 1563, '智能体控制 / 语音', 22, C['muted'])
    edge('M 1125 1555 H 1181', 'dash', dash=True)
    text(1197, 1563, '回读 / 验证 / 回写', 22, C['muted'])
    text(1856, 1563, '产品概览 · 2026.09', 22, C['quiet'], anchor='end')

    parts.append('</svg>')
    result = '\n'.join(line.rstrip() for part in parts for line in part.splitlines()) + '\n'
    if lang == 'en':
        start = result.index('<title id="title">')
        end = result.index('<defs>', start)
        result = result[:start] + '<title id="title">EverWorld model architecture and version evolution</title><desc id="desc">Shared 1.0 U / Looped MoT / G core with persistent state and geometry. 2.0 adds an external coding agent, verified C/E/A scene programs and execution-conditioned generation. 3.0 adds multimodal agents, independent role knowledge, isolated rollouts and full-duplex streaming speech. G has no internal Looped blocks; only the condition bank is refined recurrently. This is a proposed architecture.</desc>\n' + result[end:]
    return result

def build_overviews(check=False):
    for lang in ['en', 'zh']:
        path = HERE / f'model-overview-{lang}.svg'
        content = overview_svg(lang)
        if check:
            if not path.exists() or path.read_text() != content:
                raise SystemExit(f'Stale overview: {path.name}')
        else:
            path.write_text(content)
