export const technicalFigures = [
  {
    id: "system", file: "system", source: "architecture", anchor: "system-architecture",
    title: { en: "From input to a coherent next moment", zh: "从一次输入，到连贯的下一刻" },
    description: { en: "Meaning, space, sound and control guide one audiovisual generator. Validated output and state are committed together before the next interaction.", zh: "语义、空间、声音和控制共同约束音视频生成；输出经过验证后，与状态一起提交，供下一轮交互使用。" },
  },
  {
    id: "memory", file: "memory", source: "state-memory", anchor: "worldstate-and-state-valid-memory",
    title: { en: "A world that remembers what changed", zh: "让世界记住已经发生的变化" },
    description: { en: "State, appearance and sound read the same world version. Returning to a scene preserves its consequences without replaying an event that has already happened.", zh: "状态、外观和声音读取同一版本的世界。离开再回来，互动后果仍然存在，已经发生的一次性声音不会重新播放。" },
  },
  {
    id: "stream", file: "stream", source: "streaming-runtime", anchor: "streaming-and-recovery",
    title: { en: "Continuous interaction, consistent history", zh: "交互持续进行，历史保持一致" },
    description: { en: "Generate and commit one interval at a time. New instructions affect work that is still changeable, while committed history remains consistent.", zh: "按时间片生成、验证和提交。新指令影响仍可调整的内容，已经提交的历史保持一致。" },
  },
  {
    id: "loop", file: "loop", source: "looped-mot", anchor: "looped-mot",
    title: { en: "Refine context before generation continues", zh: "先细化条件，再继续生成" },
    description: { en: "Looped MoT refines condition tokens using fixed inputs and a read-only generation summary. The generator and live world state stay outside the loop.", zh: "Looped MoT 根据固定输入和只读的生成摘要细化条件 token；生成器本身和正式世界状态不进入循环。" },
  },
  {
    id: "ports", file: "ports", source: "model-ports", anchor: "layer-connections",
    title: { en: "Connect understanding with generation", zh: "把理解接入生成的每个关键位置" },
    description: { en: "Ten matched connections carry understanding and state into generation, with condition refinement at ports 25 and 50 and the original U50 route preserved.", zh: "十个对应位置将理解与状态接入生成；25、50 两处细化条件，同时保留原生 U50 条件路径。" },
  },
];
