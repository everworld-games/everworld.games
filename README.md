<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="website/public/brand/everworld-logo-dark.svg">
    <img src="website/public/brand/everworld-logo-light.svg" alt="EverWorld" width="390">
  </picture>
</p>

<p align="center"><strong>Real-time interactive spatial video models</strong><br>
The next scene, shaped by you<br>Play · Compose · Evolve</p>

<p align="center">
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#v1">1.0</a> · <a href="#v2">2.0</a> · <a href="#v3">3.0</a> ·
  <a href="https://everworld.games/en/">Project site & films</a> ·
  <a href="#quick-start">Quick start</a> ·
</p>

EverWorld is a **real-time interactive spatial video model for interactive livestreams,
playable stories and immersive entertainment**. Explore continuously generated
spaces and let user input shape coherent scene dynamics and audiovisual feedback.
Your movement, actions and dialogue shape what happens next.

<p align="center">
  <a href="https://everworld.games/en/">
    <img src="website/public/media/og.webp" alt="EverWorld — The next scene, shaped by you. From a workshop to connected harbor spaces and autonomous characters: 1.0 Play, 2.0 Compose, 3.0 Evolve." width="1200">
  </a>
</p>

## Vision and applications

**The next scene, shaped by you.** Move from watching to playing: explore a scene,
operate its objects and interact with characters. Continuous generation, executable
scene rules and live conversation progressively deepen player participation.

| Application | Intended experience |
| --- | --- |
| **Interactive livestreams** | Audiences choose together and influence subsequent scenes. |
| **Playable stories** | Enter a role and change the next scene through actions and dialogue. |

The roadmap progresses from interactive scene generation to large-scale spatial
orchestration and agent-driven scene evolution.
The mission film follows a player's curiosity toward a harbor lighthouse: choose
a path, get a response and change direction. The three version films share its
shop, characters and destination, expanding interaction into spatial creation and
collaboration. They explain the freedom EverWorld aims to give players.

<a id="roadmap"></a>

## Roadmap

**Interactive scene generation → Large-scale spatial orchestration → Agent-driven scene evolution.**

<!-- progression:start -->
1.0 deepens interaction and continuous generation; 2.0 expands spatial scale and control; 3.0 adds autonomous agents and real-time multimodal interaction.
<!-- progression:end -->

[![EverWorld roadmap: interactive scene generation; large-scale spatial orchestration; agent-driven scene evolution. Each stage extends the same generative foundation.](docs/assets/roadmap/roadmap-en.png)](docs/assets/roadmap/roadmap-en.png)

<!-- showcase:start -->
| Version | Core capabilities | Status |
| --- | --- | --- |
| [**1.0 · Interactive scene generation**](#v1) | Playable interaction · open-ended AV · cross-view consistency · persistent consequences | In development |
| [**2.0 · Large-scale spatial orchestration**](#v2) | Connected spaces · language-based editing · generative objects · execution-constrained AV | Planned |
| [**3.0 · Agent-driven scene evolution**](#v3) | Full-duplex interaction · autonomous roles · action rollouts · persistent evolution | Research |
<!-- showcase:end -->

The versions extend one shared scene contract: **entity identities, spatial coordinates, actions,
state, events and audiovisual time**. The 1.0 generator remains the presentation
foundation for 2.0; the executable scene of 2.0 becomes the environment in which
3.0 agents perceive, deliberate and act.

<!-- ideas:start -->
- **Coherent scene dynamics, lasting consequences.** Entity behavior, interaction relations and environmental changes remain connected through shared state and event memory, preserving continuity across views and generated chunks.
- **Code represents executable scenes.** A coding MLLM proposes and validates C/E/A programs. Physical composition, input-conditioned dynamics and appearance definitions stay distinct from runtime state and appearance memory.
- **Simulation drives state; models produce the experience.** Controllers and physics move lightweight proxies. State-conditioned audiovisual generation supplies appearance, sound and detail from the same object definition.
- **Agents turn conversation into action.** A shared multimodal model uses independent role knowledge, memory and goals, evaluates isolated rollouts, and coordinates full-duplex dialogue with executed actions.
<!-- ideas:end -->

**Model architecture and evolution.** 1.0 supplies the shared generation core; 2.0 conditions it with executable space; 3.0 adds agents that converse, reason and act within that space.

[![Model architecture and connections across three versions](docs/assets/roadmap/model-overview-en.png)](docs/assets/roadmap/model-overview-en.png)

<a id="v1"></a>

## 1.0 · Interactive scene generation

**Goal: playable interaction, continuous audiovisual generation, spatiotemporal consistency and persistent consequences within a room or a small connected scene.** Scene dynamics cover entity behavior, interaction relations and environmental changes. Open-ended duration and spatial scale have separate qualification gates.

[![1.0 architecture: state and geometry memory, H3 understanding U, Looped MoT, joint audiovisual G, and validated history feedback.](docs/assets/roadmap/v1-stream-en.png)](docs/assets/roadmap/v1-stream-en.png)

<!-- features-v1:start -->
| Core feature | Technical optimization |
| --- | --- |
| **Playable scene interaction** | Bind player input to the actor, target, action phase and event. Semantic conditioning and fast control drive coherent scene dynamics and audiovisual responses. |
| **Continuous, open-ended AV generation** | Extend fixed clips with block-causal generation and self-history continuation. Bounded context, long-term retrieval and cache management support long streams; few-step generation targets lower interaction latency. |
| **Spatiotemporal consistency across views** | Add entity-level 3D perception, multi-view reconciliation and target-view reprojection. Treat static space and dynamic foregrounds separately, using depth, masks, tracks and pose evidence. |
| **Persistent interaction consequences** | Record changes in versioned state and event memory, and retrieve history valid for the current state. Prevent old appearance from overwriting new state or one-shot sounds from replaying. |

**Model focus.** Retain the H3 U—MoT—G backbone and strengthen state, geometry and history conditioning. Looped refinement updates only the MoT condition bank; G has no internal loops. Initially qualify rooms or small connected scenes, with open-ended duration and spatial extent evaluated separately.
<!-- features-v1:end -->

**Core problems.** Coherent input responses; identity, motion phase and spatial continuity across views; memory over long streams; and prevention of stale-state restoration or repeated one-shot sounds. Geometry reconciliation must retain genuine state changes, and non-rigid motion cannot be aligned as a static rigid body.

**Training focus.** Interaction/event timing, cross-view and occlusion consistency, state-aware retrieval, and continuation from self-generated history. Qualify **Quality → Stream → RT** separately. Bank refinement does not advance scene time. Physics execution is introduced in 2.0; autonomous agents and full-duplex speech are introduced in 3.0.



<a id="v2"></a>

## 2.0 · Large-scale spatial orchestration

**Goal: organize larger connected spaces through executable scenes, making layouts, entities and dynamics plannable, editable and controllable while retaining 1.0's generative presentation.**

**Architecture = multimodal coding agent + executable scene representation + execution-conditioned audiovisual model.** Start with an existing coding MLLM and tool feedback; a newly trained general-purpose planning network is not a prerequisite.

[![2.0 architecture: a coding agent constructs and validates a C/E/A scene program; execution state, geometry and events condition the inherited AV model through state encoding, MoT and spatial/media paths.](docs/assets/roadmap/v2-generative-objects-en.png)](docs/assets/roadmap/v2-generative-objects-en.png)

<!-- features-v2:start -->
| Core feature | Technical optimization |
| --- | --- |
| **Larger connected spaces** | A coding MLLM plans regions, buildings, rooms and entities hierarchically. Global topology, local coordinates, regional loading and event-driven updates preserve state across exploration. |
| **Create and edit scenes with natural language** | A coding agent generates executable C/E/A representations: composition C, dynamics E, and appearance/sound A. Execution previews, constraint checks and local revisions improve reliability. |
| **Instant generative objects and entity-level control** | Coarse geometry, collision proxies, joints and functional regions carry execution; generation adds appearance. Functional properties become rules and state changes; appearance stays bound to entity IDs and local coordinates. |
| **Execution-constrained audiovisual generation** | Use two conditioning paths: hierarchical state encoding → MoT for entities, relations and events; geometry/motion/appearance → G for position, occlusion, movement and visual identity. |

**Model focus.** Extend 1.0 with an external coding agent, an executable scene runtime and execution-conditioned encoders. Keep program p, live state S and appearance memory M separate. The executor advances modeled dynamics; the generator presents AV. High-quality imagery still depends on generation; the key challenge is sustained fidelity to execution.
<!-- features-v2:end -->

**Code as representation.** Code/DSL expresses structure and behavior; parameters instantiate mechanisms. Keep program **p**, current state **S** and appearance memory **M** distinct, bound by identity, coordinates, time and version. Dynamics implement `S_next = F_p(S, input)`, allowing new input to change the future rather than replaying a fixed trajectory. Three.js can organize scenes and render coarse previews; a suitable execution backend handles physics.

**Instant 3D Object + Scene Simulation.** A sword starts with a coarse elongated proxy, rigid-body properties, a grip point and interaction rules. Generation supplies steel, leather, textures and sound. Flame appearance belongs to A; burning effects require executable mechanisms in E. Refine local proxies where contact demands it, without first producing a complete high-detail asset. Rendering errors must not overwrite executed scene facts.

**Core problems and training.** Bind execution state to visual output, distinguish interventions from the same initial state, preserve identity and geometry across regions, and align continuous AV timing. Adapt state encoders, spatial adapters and MoT first; selectively tune G as control requires. Measure generation quality, throughput and action latency as spatial scale increases.

The design borrows executable representation and iterative verification from [Code as Worlds](https://arxiv.org/html/2608.27549v1#S3.SS1). Its [limitations section](https://arxiv.org/html/2608.27549v1#S5.SS5) discusses program discovery and revision. Regional execution, action-conditioned dynamics and streaming AV alignment are EverWorld design extensions.

<a id="v3"></a>

## 3.0 · Agent-driven scene evolution

**Goal: agents continuously perceive, converse, reason and act within 2.0's executable space, evolving the scene together with players.** Players can act while speaking, interrupt or change their minds while other characters and the scene continue running.

**Architecture = shared multimodal action model + independent role cognition and memory + isolated branch rollouts + full-duplex interaction.** Reuse the 2.0 executor and the 1.0/2.0 generation backbone.

[![3.0 architecture: streaming inputs and independent role context feed a shared MLLM with dialogue, skill/action and cognition outputs. Isolated rollouts evaluate candidates; 2.0 executes selected actions while speech and video share timing.](docs/assets/roadmap/v3-live-world-en.png)](docs/assets/roadmap/v3-live-world-en.png)

<!-- features-v3:start -->
| Core feature | Technical optimization |
| --- | --- |
| **Online full-duplex multimodal interaction** | Add streaming audio understanding, incremental multimodal context, dialogue control and speech decoding. Listen, speak and act concurrently; handle interruptions, corrections and cancellation while aligning lips, actions and sound. |
| **Autonomous characters with memory and goals** | Combine a shared multimodal MLLM with independent role context for knowledge, experiences, goals and relationships. Output dialogue, skills and action parameters; controllers execute high-frequency motion. |
| **Compare consequences before acting** | Build isolated branches from each role’s available knowledge. Reuse the 2.0 executor plus uncertain behavior predictions to evaluate candidate actions, mainly in state/coarse-model space to reduce cost. |
| **Ongoing multi-agent interaction and scene evolution** | Actions change tasks, resources and relationships; experiences inform later decisions. Shared time, action scheduling, conflict handling and hierarchical updates support continued evolution after the player leaves. |

**Model focus.** Add a streaming multimodal action model with memory, goals and rollout-based reasoning, reusing 2.0’s executor and generation core. Maintain live facts, role beliefs and hypothetical branches separately. State-bound 3D/4DGS reuse remains an optional way to reduce long-running presentation cost.
<!-- features-v3:end -->

**Three state domains.** Maintain live scene facts, role cognition and hypothetical branches separately. Most rollouts operate on state and coarse geometry without generating HD video for every candidate. Social predictions retain uncertainty and do not expose hidden facts to a role.

**Speech and action timing.** Immediate dialogue uses a dedicated streaming speech path while video remains chunked. Assign dialogue and G's other sounds explicitly to avoid duplicate speech. Native H3 U does not supply general-purpose audio understanding. Stopping speech, cancelling a task and stopping an action have distinct semantics; new input revises unexecuted plans while committed consequences persist.

**Core problems and training.** Learn continuous perception and interruption response, goal-directed action, long-term memory and relationships, branch evaluation and multi-agent coordination. Train on multimodal interaction/execution trajectories, long-horizon tasks and online feedback; evaluate response latency, executed outcomes, cognition consistency and long-term evolution together.

Mechanism extensions can invoke the 2.0 coding agent asynchronously and take effect after validation. State-bound 3D/4DGS caches remain optional presentation optimizations, not the defining objective or a fixed output format of 3.0.

## Shared foundation and milestones

| Contract | What stays consistent across versions |
| --- | --- |
| **Objects and space** | Stable IDs, coordinates, relationships, geometry and object state. |
| **Actions and events** | Action parameters, time, outcomes and cancellation semantics shared by players, agents and controllers. |
| **Scene state and evidence** | Versions and provenance distinguish observations, predictions, executed effects and committed changes. |
| **AV conditions** | Camera, geometry, appearance, identity and timed sound events describe the same scene snapshot. |
| **Beliefs and simulations** | Agent-local knowledge and isolated branches stay distinct from shared committed state. |

<!-- milestones:start -->
| Version | Progression | Acceptance gate |
| --- | --- | --- |
| **1.0** | Interaction response → scene continuity → long-stream / real-time qualification | User input produces coherent scene dynamics and audiovisual feedback; identities, motion, spatial structure and consequences persist across viewpoints and generated chunks. |
| **2.0** | Verified programs → state-conditioned AV → cross-region interaction | Navigate connected regions and revisit changed objects; geometry, topology and rule effects persist across boundaries. |
| **3.0** | Live duplex + one agent → multi-agent reasoning → persistent autonomous scene | Players can interrupt and redirect agents while other agents and the scene keep evolving coherently. |
<!-- milestones:end -->

Track progress against these milestones. Evaluation reports include the model,
configuration, session duration, generation throughput and response latency.

[Vision notes](docs/vision.md) ·
[Figures and publishing instructions](docs/assets/roadmap/README.md)

<a id="concept-films"></a>

## Product walkthroughs

Follow a journey from the harbor workshop to the lighthouse: interact with the
scene, design a route and coordinate with a character. Videos, subtitles and
production details are in the [media index](docs/media.md).

<details>
<summary>Explore the application scenarios</summary>

<!-- applications:start -->
| Application | Experience |
| --- | --- |
| **Interactive livestreams** | Audiences choose together, turning the story in a new direction. |
| **Playable stories** | Enter a role. Actions and dialogue change the next scene. |

[Watch the EverWorld film](https://everworld.games/en/#applications)
<!-- applications:end -->

</details>

[Application reel](https://everworld.games/en/#vision) ·
[All films and bilingual subtitles](docs/media.md)

## Quick start

**Node 22.12+ · no GPU or model weights required.** This repository holds the source of
[everworld.games](https://everworld.games/en/).

```bash
cd website
npm ci
npm run dev
```

Open the printed local URL under `/en/` or `/zh/`. Run `npm run verify` for the full
production checks and `npm test` for the browser suite.
[Site development and deployment](website/README.md) documents both.

## Research and development

| Entry | Purpose |
| --- | --- |
| [Vision](docs/vision.md) | Three-version design and component boundaries |
| [Roadmap figures](docs/assets/roadmap/README.md) | Diagrams and publishing instructions |
| [Media provenance](docs/media.md) | Product videos, architecture figures and sources |
| [EverWorld-Omni-1.0](https://github.com/everworld-games/EverWorld-Omni) | The 33B multimodal video model, code and weights |

**Acknowledgments.** Built on MiniMax-H3, SGLang and PyTorch.

## Join us

Help build the next generation of interactive video. Contact [wenxiang@zju.edu.cn](mailto:wenxiang@zju.edu.cn).
