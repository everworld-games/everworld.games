# EverWorld Omni 1.0 · V3

**AI 生成音视频与合成旁白，含剪辑、原创配乐、工作流和研究路线示意。** 中文版为普通话，英文版为英语。两种语言使用同一条原创合成女声参考。前 55 秒是产品介绍；完整片在此之后展示四组同题对照。

**AI-generated media and synthetic narration, with editing, original music and illustrative motion graphics.** English and Mandarin use one original synthetic voice reference. The first 55 seconds introduce the product. The full film continues with four comparisons.

[中文发布片](https://everworld.games/zh/omni/#film) · [English film](https://everworld.games/en/omni/#film) · [ComfyUI 上手指南 / Guide](https://github.com/everworld-games/EverWorld-Omni/blob/main/docs/COMFYUI.md) · [单文件与工作流 / Checkpoints and workflows](https://huggingface.co/EverWorld/EverWorld-Omni-1.0-ComfyUI)

## 今天能用什么 / Available now

- [Omni Base](https://huggingface.co/EverWorld/EverWorld-Omni-1.0) 与 [Omni Turbo](https://huggingface.co/EverWorld/EverWorld-Omni-1.0-Turbo) 都是完整的生成模型权重。两版各自覆盖文字、首帧、首尾帧和多模态参考，原生生成画面和立体声。两版文件不同，不能只把 Base 的步数改成 6 当作 Turbo。原版 H3 用 FL2VA 处理前三种、Ref2VA 处理多参考。数量只计生成主干，不包括编码器和音视频 VAE。「首款」仅指 EverWorld 的产品系列。
- 片中为 ComfyUI 操作示意，非软件录屏或量化模型实跑。保留 H3 文本编码器、视频 VAE 和音频 VAE。将片中的 `everworld_omni_1.0_turbo_int8_convrot.safetensors` 放到 `ComfyUI/models/diffusion_models/`，刷新并导入新版工作流。确认加载器选中 Turbo，关闭 `Use Base schedule`，即为原生 6 步，无需外接 LoRA。使用 Base 则要更换文件并打开该开关。首尾帧模式请分别选取两张输入图。
- 50 与 6 是去噪步数，不是实际耗时倍数。在项目组的 [MultiRef-Compass B1–B3 复测](https://github.com/everworld-games/EverWorld-Omni/blob/main/docs/MULTIREF_TURBO.md)中，300 组同题的九项评审均分（满分 5）：Turbo 4.5272、Base 4.5414、MiniMax-H3 Ref 4.4941。片中保留两位小数。不是官方排名，也不表示总体等效。Base 在实体保真、绑定和细节保持上更强。
- 片中 4–15 秒为产品示意。当前公开 SDK 接受 5–15 秒的目标时长，并按模型帧数规则对齐；首次试用建议 5 秒。海湾与门为本片原创图形动画，不是模型实拍或生成实测。1.5 探索约 45 秒，2.0 研究控制与世界记忆，3.0 研究流式实时响应；均为研究方向，不承诺上线日期。

Base and Turbo are separate full checkpoints, each covering all four modes with one 33B generator. Encoders and VAEs are separate. “First” refers to EverWorld's own product line. The ComfyUI scenes are illustrations, not an end-to-end compatibility test. In the latest graphs, select a Turbo file and turn **Use Base schedule** off for six steps, or select a Base file and turn it on for 50 steps. No external acceleration LoRA is required. For the current SDK, request 5–15 seconds, not the illustrative 4-second minimum in the film. Frame counts are aligned automatically.

Step count is not wall-clock speed. The scores are nine-metric judge means from our 300-case comparison, not official rankings or a claim of statistical equivalence. The door is original concept art. Longer clips, persistent memory and real-time interaction are research goals.

## 片源和声音 / Excerpts and sound

- 55–63 秒，同一题 `MultiOmni-board1-078`：左 [Turbo 6 步](https://huggingface.co/EverWorld/EverWorld-Omni-1.0-Turbo/blob/main/assets/velvet.mp4)，右 Base 50 步。对照原片 4.00–10.00 秒；两侧等量居中取景。观察换装后小猫的橘白花纹，不作总体优劣判断。
- 63–70 秒，海底摄影师：左 Omni Base，右 H3 Ref2VA，同点 5.25–9.75 秒。帽子和围巾来自参考图，不是文字硬性要求。70–76 秒，全息界面：同样的模型顺序，同点 6.75–10.00 秒，观察举手时的屏幕。多参考对照展示包含提示词扩写的完整流程。
- 76–86 秒，城市鲸鸣：先提示听点，然后 78–82 秒只放 MiniMax-H3 原声，82–86 秒只放 Omni Base 原声。双方均使用各自原片 4.50–8.50 秒，增益同为 −5.1 dB，仅在剪接边界短淡变。没有添加旁白、音乐、音效或单侧动态处理。末尾波形来自 Omni 片段及其自然余声，含原生配乐。

The kitten compares six-step Turbo (left) with 50-step Base (right), matched in time and framing. The reef and hologram compare Omni Base (left) with H3 Ref2VA (right). The native listening test plays H3 first, then Omni Base, using 4.50–8.50 s of each source with equal gain and short edit fades. There is no added narration, music or sound design during this test. Other excerpts include post-production sound.

## 署名与许可 / Credits and territory

- EverWorld Team. Omni is post-trained from [MiniMax-H3](https://huggingface.co/MiniMaxAI/MiniMax-H3). MiniMax H3 is licensed under the MiniMax H3 Community License Agreement, Copyright © 2026 MiniMax. All Rights Reserved.
- [MultiRef-Compass](https://huggingface.co/datasets/zxhhhhhh/MultiRef-Compass): reference images and prompts, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selections, crops, resizing, translations and editorial summaries. No endorsement implied.
- [VABench](https://github.com/tanABCC/VABench): heron still and whale prompt, Apache 2.0. See the accompanying licence notices. Character references are project-provided assets.
- Narration: [Qwen3-TTS VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) and [Base](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base), using a synthetic reference only. Original score synthesized for this edit. Inter and Noto Sans SC, SIL Open Font License 1.1.

未获另行授权，不在欧盟、英国、韩国或美国使用、复制、修改、分发或展示模型及其输出。发行前核对渠道地域限制和第三方权利，保留 AI 标识与署名。

The MiniMax H3 Community License (§V.4 and Exhibit A) covers works and outputs. Without separate authorization, do not use, reproduce, modify, distribute or display them in the EU, UK, Republic of Korea or USA. Verify distribution controls and third-party rights before release. Retain AI disclosure and attribution.
