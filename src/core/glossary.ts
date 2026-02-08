export const GLOSSARY = {
  confirm: { cn: "确认位", short: "当价格有效突破/站稳该价位，系统才允许“加仓/追随”。（保守型：不抢第一根）", example: "例：15m 连续2根站上确认位 + 资金流转强 → 加仓" },
  invalidate: { cn: "失效位", short: "跌破该价位代表本次结构/假设被破坏，系统会提示减仓/清仓/对冲。", example: "例：跌破失效位且资金背离 → 减仓或清仓" },
  support: { cn: "支撑位", short: "买盘防守更强的区域；跌破则风险上升。" },
  resistance: { cn: "压力位", short: "卖压更强的区域；突破后常转为支撑。" },
  breakout: { cn: "突破位", short: "关键阻力位被突破，趋势延续概率上升。" },
  cvdP: { cn: "CVD 分位", short: "当前CVD强度在历史分布中的位置：p70表示强于过去70%时段。" },
  imbP: { cn: "失衡分位", short: "当前买卖力量在历史分布中的位置。" },
  depth: { cn: "深度变化", short: "盘口厚度/流动性变化：负值表示流动性变薄、易波动。" },
  gex: { cn: "Gamma环境", short: "负Gamma更易扩波；正Gamma更易回归。个人版为proxy。" },
  putWall: { cn: "Put Wall（认沽墙）", short: "Put OI/Gamma集中区域，常被视为潜在支撑/磁吸位。" },
  callWall: { cn: "Call Wall（认购墙）", short: "Call OI/Gamma集中区域，常被视为潜在压力/磁吸位。" },
  snapshot: { cn: "信号快照", short: "结论对应一个时间点；开单以“快照+确认条件”执行。" },
} as const;
