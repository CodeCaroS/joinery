export type AgentAction = "click" | "check" | "uncheck" | "fill" | "choose";
export interface AgentControl {
  /** Names the control for act(). */
  ref: string;
  role: string;
  name: string;
  /** The joinery component it belongs to, such as "jn-field". */
  component: string | null;
  state: {
    disabled?: true; busy?: true; required?: true; checked?: boolean | "(hidden)"; value?: string; options?: { value: string; text: string }[];
    pressed?: string | true; expanded?: string | true; selected?: string | true; current?: string | true; invalid?: string | true;
  };
  actions: AgentAction[];
}
export interface AgentBridge {
  /** The controls a person could use now. */
  snapshot(): AgentControl[];
  /** Does an action on a control, as a person would. Resolves with its new state, or null when it is gone. */
  act(ref: string, action: AgentAction, value?: string | number): Promise<AgentControl | null>;
}
/** The accessible name, as far as a page script can tell. */
export function nameOf(el: Element): string;
/** What kind of control it is, in ARIA words. */
export function roleOf(el: Element): string;
/** allow: a selector, only controls inside it are listed. confirm: asked before controls marked data-agent-confirm. */
export function createAgentBridge(options?: {
  root?: Document | Element; allow?: string | null;
  confirm?: ((ask: { ref: string; name: string; action: AgentAction; text: string }) => boolean | Promise<boolean>) | null;
}): AgentBridge;
