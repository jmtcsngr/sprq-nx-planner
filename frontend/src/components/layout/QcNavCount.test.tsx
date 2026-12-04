import { focusManager } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { qcApi } from "@/api/qc";
import { renderWithProviders } from "@/test/render";

import { QcNavCount, QcNavCountBadge } from "./QcNavCount";

vi.mock("@/api/qc", () => ({ qcApi: { summary: vi.fn() } }));
const summary = vi.mocked(qcApi.summary);

describe("QcNavCountBadge", () => {
  it("shows nothing when no case needs action", () => {
    const { container } = render(<QcNavCountBadge summary={{ needs_report: 0, awaiting_credit: 5, overdue: 0, total_action: 0 }} />);
    expect(container.textContent).toBe("");
  });

  it("shows the action count, with the breakdown as its accessible name", () => {
    render(<QcNavCountBadge summary={{ needs_report: 2, awaiting_credit: 4, overdue: 2, total_action: 3 }} />);
    const badge = screen.getByRole("img", { name: "3 credit cases need action: 2 need a report, 2 overdue" });
    expect(badge.textContent).toBe("3");
  });

  it("reads in the singular for one case", () => {
    render(<QcNavCountBadge summary={{ needs_report: 1, awaiting_credit: 0, overdue: 0, total_action: 1 }} />);
    expect(screen.getByRole("img").getAttribute("title")).toBe("1 credit case needs action: 1 needs a report, 0 overdue");
  });
});

describe("QcNavCount", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    // React Query only polls a visible page, and jsdom's document reports itself hidden.
    focusManager.setFocused(true);
  });
  afterEach(() => {
    focusManager.setFocused(undefined);
    vi.useRealTimers();
  });

  it("reads GET /api/qc/summary and refreshes it every minute", async () => {
    summary
      .mockResolvedValueOnce({ needs_report: 1, awaiting_credit: 0, overdue: 0, total_action: 1 })
      .mockResolvedValueOnce({ needs_report: 2, awaiting_credit: 0, overdue: 1, total_action: 3 });
    renderWithProviders(<QcNavCount />, { fakeTimers: true });

    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByRole("img").textContent).toBe("1");

    await act(() => vi.advanceTimersByTimeAsync(60_000));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByRole("img").textContent).toBe("3");
    expect(summary).toHaveBeenCalledTimes(2);
  });
});
