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

  test("a press that was not held asks, the second confirms, a double click does not", () => {
    const onConfirm = vi.fn();
    const hold = createHold({ duration: 1000, onConfirm });
    hold.start(); hold.cancel(); hold.press();
    expect(hold.state).toBe("asking");
    hold.press();
    expect(onConfirm).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60000); // no time limit on the answer
    expect(hold.state).toBe("asking");
    hold.press();
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  test("the click that ends a full hold does not ask again, a keyup from elsewhere does nothing", () => {
    const hold = createHold({ duration: 1000 });
    hold.start(); vi.advanceTimersByTime(4000); hold.press();
    expect(hold.state).toBe("idle");
    hold.keyUp();
    expect(hold.state).toBe("idle");
  });

  test("a hold that ends off the button does not swallow the next press", () => {
    const hold = createHold({ duration: 1000 });
    hold.start(); vi.advanceTimersByTime(1100); hold.cancel(); vi.advanceTimersByTime(5000);
    hold.press();
    expect(hold.state).toBe("asking");
  });

  test("quick presses in a row never confirm", () => {
    const onConfirm = vi.fn();
    const hold = createHold({ onConfirm });
    for (let i = 0; i < 6; i++) { hold.press(); vi.advanceTimersByTime(300); }
    expect(onConfirm).not.toHaveBeenCalled();
  });

  test("leaving takes the question back", () => {
    const hold = createHold();
    hold.press(); hold.leave();
    expect(hold.state).toBe("idle");
  });

  test("destroy stops a running hold", () => {
    const onConfirm = vi.fn();
    const hold = createHold({ duration: 1000, onConfirm });
    hold.start(); hold.destroy(); vi.advanceTimersByTime(2000);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
