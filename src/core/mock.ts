import { ScanRow, Bias, Regime } from "./types";
import { decideAction, MarketState } from "./rules";

const SYMBOLS = ["SPY","QQQ","IWM","NVDA","TSLA","AAPL","MSFT","GOOGL","META","AMZN","AMD","NFLX","PLTR","COIN","SMH"];

export function makeSeries(seed = 0) {
  const base = 100 + seed * 3;
  const out: { t: string; price: number; flow: number }[] = [];
  let p = base;
  for (let i = 0; i < 60; i++) {
    const drift = (i < 15 ? -0.08 : i < 35 ? 0.05 : 0.02) + (seed % 3 === 0 ? 0.01 : -0.005);
    const wiggle = Math.sin(i / 4) * 0.12;
    p = Math.max(1, p + drift + wiggle);
    const flow = Math.sin(i / 5) * 1.2 + seed * 0.02;
    out.push({ t: `${i}m`, price: Number(p.toFixed(2)), flow: Number(flow.toFixed(2)) });
  }
  return out;
}

export function mockScan(): ScanRow[] {
  return SYMBOLS.map((s, i) => {
    const bias: Bias = i % 5 === 0 ? "偏空" : i % 4 === 0 ? "中性" : "偏多";
    const regime: Regime = i % 3 === 0 ? "扩波" : i % 3 === 1 ? "收敛" : "中性";
    const confidence = Math.max(52, Math.min(92, 62 + (i % 7) * 4));
    const price = Number((100 + i * 1.7 + (i % 3) * 0.6).toFixed(2));
    const resistance = Number((price + 1.8 + (i % 4) * 0.4).toFixed(2));
    const support = Number((price - 2.1 - (i % 4) * 0.35).toFixed(2));
    const breakout = resistance;
    const confirm = Number((resistance + 0.4).toFixed(2));
    const invalidate = Number((support - 0.4).toFixed(2));
    const putWall = Number((support + 0.6).toFixed(2));
    const callWall = Number((resistance + 0.9).toFixed(2));
    const gexEnv = i % 3 === 0 ? "负Gamma" : i % 3 === 1 ? "正Gamma" : "中性";

    const structure: MarketState["structure"] = i % 6 === 0 ? "失效风险" : i % 3 === 0 ? "已确认" : "未确认";
    const risk: MarketState["risk"] = i % 8 === 0 ? "顶部风险" : i % 4 === 0 ? "风险上升" : "正常";

    const st: MarketState = {
      bias,
      regime,
      confidence,
      evidence: { cvdP: 70 + (i % 10) * 2, imbP: 65 + (i % 9) * 2, depthChg: -10 - (i % 6) * 4, gexEnv },
      structure,
      risk,
      hasPosition: ["NVDA","SPY","GOOGL"].includes(s),
      inProfit: s !== "NVDA",
    };

    const { action, reason } = decideAction(st);

    const thesis =
      bias === "偏多"
        ? "资金先行转强 + 结构回踩不破，等待确认后加仓（保守：不追价）"
        : bias === "偏空"
        ? "动能/结构偏弱：优先减仓/对冲，等待资金吸收再评估"
        : "区间震荡概率高：观望或收敛策略（仅在结构确认后）";

    return {
      symbol: s,
      price,
      bias,
      regime,
      confidence,
      levels: { support, resistance, breakout, confirm, invalidate, putWall, callWall },
      evidence: st.evidence,
      snapshot: { at: "09:45", validFor: "30分钟（或直到失效位触发）", triggerRule: "保守触发：15m 连续2根站上确认位 + CVD分位>p75" },
      thesis: thesis + `｜动作理由：${reason}`,
      action,
    };
  });
}
