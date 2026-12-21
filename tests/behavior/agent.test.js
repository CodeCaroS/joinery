// Agent bridge (#149): an agent reads the controls a person could use and works them through the same
// DOM, so the component reports the same events as after a person's click, in every integration.
import { afterEach, describe, expect, test } from "vitest";
import "@codecaros/joinery-core/joinery.css";
import { createAgentBridge } from "@codecaros/joinery-core/behaviors/agent.js";
import { mountComponent } from "./mount.js";

let mounted = [];
afterEach(() => { mounted.forEach(m => m.destroy()); mounted = []; });
// The registry examples, so the Jinja integration has them rendered too.
const components = Object.values(import.meta.glob("../../registry/components/*.json", { import: "default", eager: true }));
const example = (name, exampleName) => components.find(c => c.name === name).examples.find(e => e.name === exampleName);
const mountExample = async (framework, name, exampleName) => { const m = await mountComponent(framework, name, example(name, exampleName)); mounted.push(m); return m; };
const mount = async (framework, name, props, text) => { const m = await mountComponent(framework, name, { props, text }); mounted.push(m); return m; };
const find = (snap, name) => snap.find(c => c.name === name);

for (const framework of ["react", "vue", "svelte", "jinja"]) {
  describe(framework, () => {
    test("a button is listed with its name and clicked like a person would", async () => {
      const m = await mountExample(framework, "Button", "Primary");
      const agent = createAgentBridge({ root: m.target });
      const save = find(agent.snapshot(), "Save changes");
      expect(save).toMatchObject({ role: "button", component: "jn-button", actions: ["click"] });
      await agent.act(save.ref, "click");
      expect(m.events.filter(e => e.type === "click")).toHaveLength(1);
    });

    test("a disabled button offers no action and refuses one", async () => {
      const m = await mountExample(framework, "Button", "Disabled with a reason");
      const agent = createAgentBridge({ root: m.target });
      const publish = find(agent.snapshot(), "Publish");
      expect(publish.state.disabled).toBe(true);
      expect(publish.actions).toEqual([]);
      await expect(agent.act(publish.ref, "click")).rejects.toThrow(/disabled/);
      expect(m.events.filter(e => e.type === "click")).toHaveLength(0);
    });

    test("filling a field reports the change, as typing does", async () => {
      // Controlled, as an app holds it (Jinja has no app state: enhance reports the value).
      const city = example("TextField", "Medium field for a city");
      const m = framework === "jinja" ? await mountExample(framework, "TextField", city.name) : await mount(framework, "TextField", { ...city.props, value: "" });
      const agent = createAgentBridge({ root: m.target });
      await agent.act(find(agent.snapshot(), "City").ref, "fill", "Leipzig");
      expect(m.get("value")).toBe("Leipzig");
      expect(find(agent.snapshot(), "City").state.value).toBe("Leipzig");
    });

    test("what is typed into a password field is never reported", async () => {
      const m = await mountExample(framework, "PasswordField", "Sign in");
      const agent = createAgentBridge({ root: m.target });
      const field = find(agent.snapshot(), "Password");
      await agent.act(field.ref, "fill", "correct horse");
      expect(JSON.stringify(agent.snapshot())).not.toContain("correct horse");
      expect(find(agent.snapshot(), "Password").state.value).toBe("(hidden)");
    });

    test("a switch is turned on and off by state, not by blind clicks", async () => {
      const m = await mountExample(framework, "ToggleSwitch", "On");
      const agent = createAgentBridge({ root: m.target });
      const sw = find(agent.snapshot(), "Autoplay videos");
      expect(sw.actions).toEqual(["check", "uncheck"]);
      await agent.act(sw.ref, "uncheck");
      await agent.act(sw.ref, "uncheck");
      expect(m.events.filter(e => e.type === "change").map(e => e.value)).toEqual([false]);
    });
  });
}

describe("limits", () => {
  test("only controls inside allow are listed and reachable", async () => {
    const inside = await mount("react", "Button", {}, "Inside");
    const outside = await mount("react", "Button", {}, "Outside");
    inside.target.id = "agent-zone";
    const agent = createAgentBridge({ allow: "#agent-zone" });
    const names = agent.snapshot().map(c => c.name);
    expect(names).toContain("Inside");
    expect(names).not.toContain("Outside");
    expect(outside.events).toHaveLength(0);
  });

  test("a control marked data-agent-confirm waits for a person's yes", async () => {
    const m = await mount("react", "Button", { variant: "danger" }, "Delete account");
    m.target.dataset.agentConfirm = "Delete the account for good?";
    const asked = [];
    let answer = false;
    const agent = createAgentBridge({ root: m.target, confirm: ask => { asked.push(ask.text); return answer; } });
    const del = find(agent.snapshot(), "Delete account");
    await expect(agent.act(del.ref, "click")).rejects.toThrow(/confirmation/);
    expect(m.events.filter(e => e.type === "click")).toHaveLength(0);
    answer = true;
    await agent.act(del.ref, "click");
    expect(asked).toEqual(["Delete the account for good?", "Delete the account for good?"]);
    expect(m.events.filter(e => e.type === "click")).toHaveLength(1);
  });

  test("an action the control does not have is refused with what it can do", async () => {
    const m = await mount("react", "Button", {}, "Save");
    const agent = createAgentBridge({ root: m.target });
    await expect(agent.act(find(agent.snapshot(), "Save").ref, "fill", "x")).rejects.toThrow(/can click/);
  });

  test("behind an open modal dialog nothing outside it is listed or reachable", async () => {
    const m = await mount("react", "Button", {}, "Outside");
    const agent = createAgentBridge({ root: document.body });
    const outside = find(agent.snapshot(), "Outside");
    const dialog = document.createElement("dialog");
    dialog.innerHTML = '<button type="button">Inside</button>';
    document.body.append(dialog);
    dialog.showModal();
    try {
      expect(find(agent.snapshot(), "Outside")).toBeUndefined();
      expect(find(agent.snapshot(), "Inside")).toBeDefined();
      await expect(agent.act(outside.ref, "click")).rejects.toThrow(/not available/);
      expect(m.events.filter(e => e.type === "click")).toHaveLength(0);
    } finally { dialog.close(); dialog.remove(); }
  });

  test("a select in a private region reports neither its value nor its options", async () => {
    const box = document.createElement("div");
    box.dataset.agentPrivate = "";
    box.innerHTML = '<label>Diagnosis <select><option value="a">Flu</option><option value="b" selected>Cold</option></select></label>';
    document.body.append(box);
    try {
      const agent = createAgentBridge({ root: box });
      const field = find(agent.snapshot(), "Diagnosis");
      expect(field.state).toMatchObject({ value: "(hidden)" });
      expect(JSON.stringify(agent.snapshot())).not.toMatch(/Flu|Cold/);
    } finally { box.remove(); }
  });
});

for (const framework of ["react", "vue", "svelte", "jinja"]) {
  test(`${framework}: a Combobox is typed into, then its option clicked`, async () => {
    const m = await mountExample(framework, "Combobox", "One choice");
    const agent = createAgentBridge({ root: m.target });
    const field = find(agent.snapshot(), "Country");
    expect(field.actions).toEqual(["fill"]);
    await agent.act(field.ref, "fill", "Ger");
    expect(find(agent.snapshot(), "Country").state.value).toBe("Ger");
    const germany = find(agent.snapshot(), "Germany");
    expect(germany).toMatchObject({ role: "option" });
    await agent.act(germany.ref, "click");
    expect(m.events.filter(e => e.type === "change").at(-1)?.value).toBe("de");
  });
}
