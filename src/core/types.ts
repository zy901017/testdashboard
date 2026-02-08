export type Regime = "扩波" | "收敛" | "中性";
export type Bias = "偏多" | "偏空" | "中性";
export type Action = "观望" | "建仓" | "加仓" | "减仓" | "清仓" | "对冲(Put)" | "持有";

export type Levels = {
  support: number;
  resistance: number;
  breakout: number;
  confirm: number;
  invalidate: number;
  putWall?: number;
  callWall?: number;
};

export type Evidence = {
  cvdP: number;
  imbP: number;
  depthChg: number;
  gexEnv: "负Gamma" | "正Gamma" | "中性";
};

export type Snapshot = {
  at: string;
  validFor: string;
  triggerRule: string;
};

export type ScanRow = {
  symbol: string;
  price: number;
  bias: Bias;
  regime: Regime;
  confidence: number;
  levels: Levels;
  evidence: Evidence;
  snapshot: Snapshot;
  thesis: string;
  action: Action;
};

export type Trade = {
  id: string;
  symbol: string;
  asset: "stock" | "option";
  side: "buy" | "sell";
  qty: number;
  price: number;
  fee?: number;
  ts: string;
  note?: string;
  expiry?: string;
  strike?: number;
  right?: "C" | "P";
};
