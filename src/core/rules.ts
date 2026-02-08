import { Action, Bias, Evidence, Regime } from "./types";

export type MarketState = {
  bias: Bias;
  regime: Regime;
  confidence: number;
  evidence: Evidence;
  structure: "未确认" | "已确认" | "失效风险";
  risk: "正常" | "风险上升" | "顶部风险";
  hasPosition: boolean;
  inProfit: boolean;
};

export function allowedActions(s: MarketState): Action[] {
  const A: Action[] = ["观望"];
  const { bias, structure, risk, hasPosition } = s;

  if (bias === "偏空") {
    if (hasPosition) A.push("减仓", "清仓", "对冲(Put)");
    return uniq(A);
  }

  if (bias === "偏多") {
    if (risk === "顶部风险") {
      if (hasPosition) A.push("减仓", "对冲(Put)", "持有");
      return uniq(A);
    }
    if (structure === "未确认") {
      if (hasPosition) A.push("持有");
      return uniq(A);
    }
    if (structure === "已确认") {
      if (!hasPosition) A.push("建仓");
      if (hasPosition) A.push("加仓", "持有");
      if (risk === "风险上升") A.push("减仓");
      return uniq(A);
    }
    if (hasPosition) A.push("减仓", "清仓", "对冲(Put)");
    return uniq(A);
  }

  // Neutral
  if (hasPosition) {
    A.push("持有");
    if (risk !== "正常") A.push("减仓");
  }
  return uniq(A);
}

export function decideAction(s: MarketState): { action: Action; reason: string } {
  const allowed = allowedActions(s);
  const { bias, structure, risk, confidence, hasPosition } = s;

  // invalidation risk first
  if (structure === "失效风险") {
    if (allowed.includes("清仓")) return { action: "清仓", reason: "结构失效风险：优先清仓或对冲" };
    if (allowed.includes("减仓")) return { action: "减仓", reason: "结构失效风险：优先减仓" };
  }

  if (bias === "偏空") {
    if (hasPosition && allowed.includes("对冲(Put)") && (risk !== "正常" || s.evidence.gexEnv === "负Gamma")) {
      return { action: "对冲(Put)", reason: "偏空且风险/扩波环境：用Put对冲，不做空正股" };
    }
    if (hasPosition && allowed.includes("减仓")) return { action: "减仓", reason: "偏空：降低仓位" };
    return { action: "观望", reason: "偏空：无仓位则观望" };
  }

  if (bias === "偏多") {
    if (risk === "顶部风险") {
      if (hasPosition && allowed.includes("对冲(Put)")) return { action: "对冲(Put)", reason: "偏多但顶部风险：对冲保护利润" };
      if (hasPosition && allowed.includes("减仓")) return { action: "减仓", reason: "偏多但顶部风险：减仓控制回撤" };
      return { action: "观望", reason: "偏多但顶部风险：不新增" };
    }

    if (structure === "已确认") {
      if (!hasPosition && allowed.includes("建仓")) return { action: "建仓", reason: "偏多且结构确认：允许建仓" };
      if (hasPosition && allowed.includes("加仓") && confidence >= 80) return { action: "加仓", reason: "偏多且结构确认：高置信度允许加仓" };
      if (hasPosition && allowed.includes("持有")) return { action: "持有", reason: "偏多：条件未到加仓阈值，先持有" };
      return { action: "观望", reason: "偏多：等待更明确确认" };
    }

    if (structure === "未确认") {
      if (hasPosition && allowed.includes("持有")) return { action: "持有", reason: "结构未确认：不追价，先持有等待确认" };
      return { action: "观望", reason: "结构未确认：不追价，等待确认" };
    }
  }

  if (hasPosition && allowed.includes("持有")) return { action: "持有", reason: "中性：持有并观察" };
  return { action: allowed[0], reason: "默认：观望" };
}

function uniq<T>(arr: T[]): T[] { return Array.from(new Set(arr)); }
