import { describe, expect, it } from "vitest";
import {
  aboutBatch,
  aboutFigures,
  aboutLifecycle,
  aboutMoney,
  aboutPurchase,
  aboutSeedStock,
  aboutSupplier,
  answerBlocks,
  assistant,
  clearAssistant,
  clearTemporaryAskState,
} from "./assistant.svelte";

describe("answerBlocks", () => {
  it("turns an answer into paragraphs and lists, never markup", () => {
    expect(
      answerBlocks(
        "## Check these\n\n- **C000012** looks dry\n- <img src=x onerror=alert(1)>\n\nWater in the morning.",
      ),
    ).toEqual([
      { kind: "p", text: "Check these" },
      {
        kind: "list",
        items: ["C000012 looks dry", "<img src=x onerror=alert(1)>"],
      },
      { kind: "p", text: "Water in the morning." },
    ]);
  });
});

describe("AskAbout constructors and assistant state", () => {
  it("builds typed contextual descriptors for manage and money screens", () => {
    expect(aboutSeedStock("ss-1", "Lavender 'Hidcote'")).toEqual({
      kind: "seed-stock",
      title: "Lavender 'Hidcote'",
      seedStockId: "ss-1",
    });
    expect(aboutLifecycle("seed-stock", "lc-1", "Salvia")).toEqual({
      kind: "lifecycle",
      title: "Salvia",
      lifecycleKind: "seed-stock",
      lifecycleId: "lc-1",
    });
    expect(aboutBatch("b-1", "H26-0042")).toEqual({
      kind: "batch",
      title: "batch H26-0042",
      batchId: "b-1",
    });
    expect(aboutMoney()).toEqual({
      kind: "money",
      title: "Money ledger",
      topic: "money",
    });
    expect(aboutFigures()).toEqual({
      kind: "figures",
      title: "Figures",
      topic: "figures",
    });
    expect(aboutPurchase("p-1", "Moles Seeds (1 Apr 2026)")).toEqual({
      kind: "purchase",
      title: "Moles Seeds (1 Apr 2026)",
      purchaseId: "p-1",
    });
    expect(aboutSupplier("sup-1", "Moles Seeds")).toEqual({
      kind: "supplier",
      title: "Moles Seeds",
      supplierId: "sup-1",
    });
  });

  it("resets canAskBusinessData and assistant flags in clearAssistant", () => {
    assistant.canAsk = true;
    assistant.readsImages = true;
    assistant.savesConversations = true;
    assistant.canAskBusinessData = true;
    assistant.spentThisMonth = 0.25;
    assistant.spentInAll = 1.5;

    clearAssistant();

    expect(assistant.canAsk).toBe(false);
    expect(assistant.readsImages).toBe(false);
    expect(assistant.savesConversations).toBe(false);
    expect(assistant.canAskBusinessData).toBe(false);
    expect(assistant.spentThisMonth).toBeNull();
    expect(assistant.spentInAll).toBeNull();
  });
});

describe("clearTemporaryAskState", () => {
  it("removes temporary Ask keys without touching unrelated session storage", () => {
    const map = new Map<string, string>([
      ["hortiplanner.ask.user1", "[]"],
      ["hortiplanner.ask.open.user1", "conv-1"],
      ["hortiplanner.other", "keep"],
    ]);
    const store = {
      get length() {
        return map.size;
      },
      key: (index: number) => [...map.keys()][index] ?? null,
      removeItem: (key: string) => void map.delete(key),
    };

    clearTemporaryAskState(store);

    expect([...map.keys()]).toEqual(["hortiplanner.other"]);
  });
});
