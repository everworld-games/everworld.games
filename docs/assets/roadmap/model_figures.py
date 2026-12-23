"""Module-level model figures; authored alongside the cumulative overview."""


def build_models(Figure, colors):
    BG, PANEL, LINE, INK, MUTED, MINT, BLUE, AMBER, PURPLE = colors

    def box(f, x, y, w, h, title, lines=(), accent=None):
        f.rect(x, y, w, h, PANEL, accent or LINE, radius=9)
        f.text(x+18, y+32, title, 22 if f.lang=='en' else 23, INK, 500, maxw=w-36)
        f.lines(x+18, y+63, lines, 17, MUTED, 27, maxw=w-36)

    def link(f, d, color=MINT, dash=None):
        f.path(d, color, 1.8, arrow=True, dash=dash)

    def streaming(lang):
        f = Figure('v1-stream', 900, lang,
            '1.0 / Interactive scene generation' if lang=='en' else '1.0 / 交互式场景生成',
            'State, geometry and semantics condition one streaming AV backbone.' if lang=='en' else '状态、几何与语义共同约束一套持续音视频生成底座。',
            'H3 U and state tokens build a Looped MoT bank; spatial/media and fast-control paths condition G. Only the bank loops. Valid outputs become history.' if lang=='en' else 'U 与状态 token 构建 Looped MoT 条件 bank；空间媒体与快速控制直接约束 G。仅 bank 循环，检查后的输出成为有效历史。')
        t=f.tr
        f.rect(40,180,1120,565,'#102327',LINE,radius=12)
        f.text(64,214,t('Persistent context','持久上下文'),19,MINT,500)
        f.text(228,384,t('Geometry evidence','几何证据'),17,MUTED)
        link(f,'M200 410V342')
        link(f,'M380 277H500')
        box(f,64,240,316,102,t('Persistent state & memory','状态与长期记忆'),[t('IDs / relations / events / looks','身份 · 关系 · 事件 · 外观'),t('Valid retrieval / versioned updates','有效检索 / 版本化更新')])
        box(f,500,240,320,102,t('State encoder','场景状态编码器'),[t('Entities / events → bounded tokens','实体 / 事件 → 有界 token'),t('Bind identity, time and provenance','绑定身份、时间与来源')])
        box(f,860,240,276,102,t('Player & references','玩家输入与参考'),[t('Text / image / video / input','文本 · 图像 · 视频 · 控制'),t('Refresh semantics on demand','按需更新语义上下文')])
        # State readout and U meet at the condition bank, not in a serial pipeline.
        link(f,'M820 315H845V535H660V558')
        link(f,'M884 342V380H442V582H420',BLUE)
        link(f,'M998 342V398',BLUE)
        box(f,64,410,316,102,t('3D reconciliation','3D 感知与几何一致化'),[t('Static / dynamic evidence','静态几何 + 动态前景证据'),t('Preserve actual state changes','保留真实状态变化')])
        box(f,500,410,320,102,t('Media / spatial adapter','媒体 / 空间 Adapter'),[t('Depth / masks / validity','深度 · 掩码 · 可见性 · 质量'),t('Aligned latent-grid conditioning','与视频 latent 网格对齐')])
        link(f,'M380 461H500',BLUE)
        link(f,'M820 461H842V526H990V558',BLUE)
        box(f,860,398,276,114,t('Fast control','快速控制编码'),[t('Camera / actions / dt','相机 / 动作 / 时间步'),t('FiLM at G control ports','FiLM 接入 G 控制端口')])
        link(f,'M1100 512V558',BLUE)
        f.text(64,550,t('H3 / native U–MoT–G','H3 / 原生 U—MoT—G'),18,MUTED)
        box(f,64,558,356,110,t('Understanding U','理解分支 U'),[t('Text / image / video semantics','文本 / 图像 / 视频语义'),t('Retain the native U → G outlet','保留原生 U → G 出口')])
        box(f,500,558,320,110,'Looped MoT',[t('Refine only the condition bank','只循环细化条件 bank'),t('Read-only candidate G summary','只读 G 候选摘要')],PURPLE)
        box(f,880,558,256,110,t('Joint AV G','联合音视频生成 G'),[t('Video + audio flow outputs','视频 + 音频联合输出'),t('No internal Looped blocks','G 内部不加 Looped')],MINT)
        link(f,'M420 606H500');link(f,'M820 606H880')
        link(f,'M880 640H820',MUTED,'5 5')
        link(f,'M800 586C818 586 818 641 800 641',PURPLE)
        link(f,'M244 668V707H936V668')
        f.text(270,697,t('Native semantic outlet + clean history / reference media','原生语义出口 + 已提交历史 / 参考媒体'),17,MUTED,maxw=625)
        link(f,'M64 492H48V727H1038V668',BLUE)
        box(f,780,772,380,73,t('Validate / commit / continue','检查 / 提交 / 继续生成'),[t('Eligible history and state updates','有效历史与状态增量')])
        link(f,'M1100 668V772')
        link(f,'M780 829H24V291H64',MUTED,'5 5')
        f.text(65,801,t('Block-causal AV · bounded context · long-term retrieval','块因果 AV · 有界上下文 · 长期检索'),19,MINT,maxw=690)
        f.footer(t('Quality → Stream → RT. Open-ended time and spatial extent are qualified separately.','Quality → Stream → RT；时间无限流与空间规模分别验收。'))
        return f

    def generative_objects(lang):
        f=Figure('v2-generative-objects',1030,lang,
            '2.0 / Execution-conditioned generation' if lang=='en' else '2.0 / 可执行场景约束的生成架构',
            'Existing coding MLLM + executable representation + the inherited AV model.' if lang=='en' else '现有 Coding MLLM + 可执行表征 + 继承的音视频生成模型。',
            'Authoring agent proposes and revises C/E/A programs. Runtime state S and appearance memory M remain distinct. Sparse state tokens enter MoT; dense geometry and references directly condition G.' if lang=='en' else '创作 Agent 生成并修订 C/E/A 程序；执行状态 S 与外观记忆 M 分开维护。稀疏状态进入 MoT，稠密几何与参考直接约束 G。')
        t=f.tr
        f.rect(40,178,1120,193,'#13232e',LINE,radius=12)
        f.text(64,208,t('AUTHORING / on creation or editing','创作侧 / 创建或编辑时运行'),18,BLUE,500)
        box(f,64,224,310,113,t('Multimodal coding agent','多模态 Coding Agent'),[t('Plan / code / DSL / parameters','规划 · 代码 / DSL / 参数'),t('Diagnose and revise locally','诊断并局部修订')])
        box(f,428,224,352,113,t('Executable program p','可执行场景程序 p'),[t('C composition · E dynamics','C 空间与实体 · E 动态'),t('A appearance / sound definition','A 外观 / 声音定义')],BLUE)
        box(f,836,224,300,113,t('Execute & verify','执行预览与验证'),[t('Instantiate / preview / compare','实例化 / 预览 / 约束检查'),t('Accept or return discrepancies','通过或返回差异诊断')])
        link(f,'M374 278H428',BLUE);link(f,'M780 278H836',BLUE)
        link(f,'M988 337V354H215V337',MUTED,'5 5')
        # The program, live state and appearance memory have separate lifecycles.
        link(f,'M552 337V418',BLUE);link(f,'M718 337V393H990V418',BLUE)
        box(f,64,418,268,113,t('Input / camera / dt','输入 / 相机 / 时间步'),[t('Player actions and local edits','玩家动作与局部编辑'),t('Fast control; cached program','快速控制；不逐帧写代码')])
        box(f,398,418,382,113,t('Executor + live state S','执行器 + 当前状态 S'),[t('Physics / skills / rules / events','物理 / 技能 / 规则 / 事件'),t('Regional and event-driven updates','分区加载与事件驱动推进')],BLUE)
        box(f,836,418,300,113,t('Appearance memory M','外观记忆 M'),[t('Entity ID / local coordinates','实体 ID / 局部坐标'),t('Bound references and style','绑定参考与风格')])
        link(f,'M332 472H398',BLUE)
        f.text(64,574,t('RUNTIME READOUT → LEARNED CONDITIONING','执行读取 → 可训练条件接入'),18,BLUE,500)
        box(f,64,600,268,110,t('Inherited H3 U','继承 H3 理解流 U'),[t('Prompt / reference features','指令 / 参考语义'),t('Refresh on semantic changes','语义变化时刷新')])
        box(f,398,600,382,110,t('Hierarchical state encoder','层级状态编码器'),[t('Active regions / entities / events','活跃区域 / 实体 / 事件'),t('Relation attention + resampling','关系注意力 + 有界汇聚')])
        box(f,836,600,300,110,t('Spatial / media adapter','空间 / 媒体 Adapter'),[t('RGB / depth / IDs / motion','RGB / 深度 / ID / 运动'),t('Reference latents / reprojection','参考 latent / 视角重投影')])
        link(f,'M590 531V600',BLUE);link(f,'M752 531V560H926V600',BLUE);link(f,'M1030 531V600')
        f.rect(40,752,1120,189,'#102327',LINE,radius=12)
        f.text(560,783,t('INHERITED 1.0 GENERATION CORE','继承 1.0 生成核心'),18,MINT,500)
        box(f,80,803,374,103,'Looped MoT',[t('U features + sparse state bank','U 特征 + 稀疏状态 bank'),t('Only bank refinement loops','仅条件 bank 循环')],PURPLE)
        box(f,602,803,510,103,t('Joint audiovisual generator G','联合音视频生成 G'),[t('Dense geometry / appearance + fast control','稠密几何 / 外观 + 快速控制'),t('Continuous AV; no internal Looped blocks','持续 AV；G 内部不加 Looped')],MINT)
        link(f,'M197 710V803');link(f,'M580 710V738H371V803');link(f,'M986 710V803',BLUE)
        link(f,'M454 852H602');link(f,'M602 882H454',MUTED,'5 5')
        f.text(472,835,t('Fusion','融合'),18,MINT)
        link(f,'M1040 906V958H1180V474H1136',MUTED,'5 5')
        f.text(65,966,t('Validated visual evidence updates M; rendering errors cannot overwrite executed state S.','验证后的外观证据更新 M；画面偏差不能覆盖已经执行的状态 S。'),18,MUTED,maxw=1090)
        f.footer(t('Train state/geometry-to-AV alignment and interventions. High-quality presentation still uses generation.','训练状态 / 几何与 AV 的绑定及不同干预结果；高质量呈现仍依赖生成。'))
        return f

    def living_world(lang):
        f=Figure('v3-live-world',1140,lang,
            '3.0 / Multimodal agents in executable space' if lang=='en' else '3.0 / 可执行空间中的多模态智能体',
            'Shared model weights; independent cognition, goals and experience for each role.' if lang=='en' else '共享模型参数；每个角色独立维护认知、目标与经历。',
            'Streaming multimodal input and role context feed a shared MLLM. Dialogue, action and cognition outputs connect to speech, isolated rollouts and a 2.0 executor. Beliefs, hypotheses and live facts stay separate.' if lang=='en' else '流式输入与角色上下文进入共享 MLLM，输出对话、动作与认知更新；连接流式语音、独立推演和 2.0 执行器。认知、假设与正式事实分离。')
        t=f.tr
        box(f,40,184,506,115,t('Streaming multimodal encoders','流式多模态编码'),[t('Speech / vision / text / operations / events','语音 / 视觉 / 文本 / 操作 / 事件'),t('Keep listening while speaking and acting','说话与行动时仍持续监听')])
        box(f,654,184,506,115,t('Independent role context','独立角色上下文'),[t('Local knowledge / memory / goals / relations','可知状态 / 记忆 / 目标 / 关系'),t('Retrieved experiences, not omniscient facts','检索角色经历；不读取全知事实')])
        f.rect(40,345,1120,333,'#292539','#66577f',radius=12)
        f.text(64,379,t('LEARNED AGENT CORE','可训练智能体核心'),18,PURPLE,500)
        box(f,290,403,620,91,t('Shared multimodal MLLM backbone','共享多模态 MLLM 主干'),[t('Incremental context · role-conditioned action decisions','增量上下文 · 基于角色状态的行动决策')],PURPLE)
        link(f,'M290 299V327H430V403');link(f,'M912 299V327H772V403')
        box(f,64,543,312,101,t('Dialogue control','对话与发声控制'),[t('Content / timing / interruption','内容 / 时机 / 打断'),t('Incremental dialogue response','增量对话响应')])
        box(f,444,543,312,101,t('Action / skill policy','动作 / 技能策略'),[t('Candidates / targets / parameters','候选动作 / 目标 / 参数'),t('Controllers handle fast motion','控制器处理高频运动')])
        box(f,824,543,312,101,t('Cognition update','认知与记忆更新'),[t('Experiences / goals / relations','经历 / 目标 / 关系'),t('Beliefs do not rewrite scene facts','认知不改写场景事实')])
        for x in [220,600,980]:
            origin=430 if x==220 else 772 if x==980 else 600
            link(f,f'M{origin} 494V518H{x}V543')
        link(f,'M1136 594H1180V249H1160',MUTED,'5 5')
        box(f,40,728,336,115,t('Streaming speech decoder','流式语音解码'),[t('Speech / timestamps / expression','语音 / 时间戳 / 表情'),t('Dialogue ownership prevents repeats','指定对白归属，避免重复')],AMBER)
        box(f,444,728,312,115,t('Isolated rollout & value','独立推演与评价'),[t('2.0 executor + behavior prediction','2.0 执行器 + 行为预测'),t('Role knowledge / uncertainty','基于角色认知，保留不确定性')],PURPLE)
        box(f,824,728,336,115,t('2.0 live executor','2.0 正式场景执行器'),[t('Selected skills / physics / rules','选定技能 / 物理 / 规则'),t('Authoritative executed state','维护已执行的场景事实')],BLUE)
        link(f,'M220 644V728',AMBER)
        link(f,'M566 644V728',PURPLE);link(f,'M635 728V644',PURPLE)
        link(f,'M756 594H798V711H987V728',BLUE)
        f.text(821,706,t('Selected action only','仅提交选定动作'),17,BLUE)
        f.text(444,873,t('State-space rollouts; no HD video per candidate','在状态空间推演；无需逐候选生成高清视频'),16,MUTED,maxw=700)
        # Perception feedback is local; generated views and event readouts share time.
        link(f,'M1160 801H1190V168H80V184',BLUE)
        box(f,40,918,712,105,t('Inherited scene-conditioned AV model','继承的场景条件 AV 模型'),[t('U / state encoder / spatial adapter / Looped MoT / G','U / 状态编码 / 空间 Adapter / Looped MoT / G'),t('Speech timing drives lips, expressions and actions','发声时间约束口型、表情与动作')],MINT)
        box(f,824,918,336,105,t('Synchronize & commit','同步 / 检查 / 提交'),[t('Speech + video + ambient events','对白 + 画面 + 环境事件'),t('One shared time and event system','统一时间与事件系统')])
        link(f,'M990 843V895H660V918',BLUE)
        link(f,'M220 843V918',AMBER);link(f,'M40 804H22V1049H984V1023',AMBER)
        link(f,'M752 970H824')
        f.text(40,1080,t('Live facts ≠ role beliefs ≠ hypothetical branches. Stop speech, tasks and actions independently.','正式事实 ≠ 角色认知 ≠ 假设分支；停止说话、取消任务和停止动作分别处理。'),19,MUTED,maxw=1120)
        f.footer(t('Train multimodal interaction, long-term goals, rollout evaluation and multi-agent execution feedback.','训练多模态互动、长期目标、推演评价与多智能体执行反馈。'))
        return f

    return streaming, generative_objects, living_world
