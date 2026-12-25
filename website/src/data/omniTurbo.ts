// Matched Ref2VA runs. Source tables are pinned with the checkpoint in the report.
export const resultsRevision = "9ccc1a556c8ecad0ddc52c88af8cc6392acd23dd";
export const turbo = {
  checkpoint: "R5 step 60 EMA",
  pairs: 300,
  baseSeconds: 811.017333,
  turboSeconds: 112.076000,
  baseMean: 4.5414,
  turboMean: 4.5406,
  metrics: [
    // Code, Turbo, Base, H3 Ref, matched n vs Base, paired delta, 95% interval
    ["VTQ", 0.2189, 0.2141, 0.2027, 300, 0.0047, 0.0028, 0.0067],
    ["ATQ", 7.4923, 7.4222, 7.4254, 300, 0.0701, 0.0276, 0.1134],
    ["EF", 0.5906, 0.6024, 0.5997, 287, -0.0139, -0.0223, -0.0054],
    ["SLS", 4.2895, 4.1659, 4.0723, 103, 0.2073, 0.0738, 0.3439],
    ["AQ", 3.6258, 3.7333, 3.7500, 300, -0.1075, -0.2175, 0.0000],
    ["BC", 4.8678, 4.9300, 4.9044, 300, -0.0622, -0.1067, -0.0200],
    ["DP", 4.3261, 4.3196, 4.2324, 300, 0.0065, -0.1226, 0.1376],
    ["ESM", 4.4079, 4.2667, 4.2417, 204, 0.1471, -0.0147, 0.3137],
    ["SC", 4.9397, 4.9798, 4.7055, 197, -0.0406, -0.1218, 0.0406],
    ["VT", 4.5652, 4.5617, 4.5747, 294, 0.0035, -0.0756, 0.0843],
    ["AT", 4.5266, 4.4444, 4.3527, 207, 0.0821, -0.0773, 0.2415],
    ["SCA", 4.9010, 4.8861, 4.8762, 202, 0.0149, -0.0198, 0.0693],
    ["TO", 4.7054, 4.7511, 4.8097, 215, -0.0465, -0.1581, 0.0651],
  ],
} as const;
export const speedup = (turbo.baseSeconds / turbo.turboSeconds).toFixed(2);
