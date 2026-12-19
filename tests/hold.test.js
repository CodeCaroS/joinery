import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createHold } from "@codecaros/joinery-core/behaviors/hold.js";

describe("createHold", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  test("a short press does nothing", () => {
    const onConfirm = vi.fn();
    const hold = createHold({ duration: 1000, onConfirm });
    hold.start(); vi.advanceTimersByTime(400); hold.cancel(); vi.advanceTimersByTime(5000);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(hold.state).toBe("idle");
  });

  test("a full hold confirms once and resets", () => {
    const onConfirm = vi.fn(), states = [];
    const hold = createHold({ duration: 1000, resetAfter: 500, onConfirm, onChange: s => states.push(s) });
    hold.start(); hold.start(); vi.advanceTimersByTime(1000);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(hold.state).toBe("done");
    hold.cancel(); // releasing after the hold changes nothing
    vi.advanceTimersByTime(500);
    expect(states).toEqual(["holding", "done", "idle"]);
  });

  test("destroy stops a running hold", () => {
    const onConfirm = vi.fn();
    const hold = createHold({ duration: 1000, onConfirm });
    hold.start(); hold.destroy(); vi.advanceTimersByTime(2000);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
