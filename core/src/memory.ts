/**
 * Conversation memory — start simple, extend later.
 */

import type { AgentMessage } from "./types.js";

export class MessageMemory {
  private messages: AgentMessage[] = [];

  constructor(private maxMessages = 50) {}

  add(msg: AgentMessage): void {
    this.messages.push(msg);
    if (this.messages.length > this.maxMessages) this.messages.shift();
  }

  addMany(msgs: AgentMessage[]): void {
    for (const m of msgs) this.add(m);
  }

  getAll(): AgentMessage[] {
    return [...this.messages];
  }

  clear(): void {
    this.messages = [];
  }
}

export class SummaryMemory {
  private summary = "";
  private recent: AgentMessage[] = [];

  constructor(private keepRecent = 10) {}

  setSummary(text: string): void {
    this.summary = text;
  }

  add(msg: AgentMessage): void {
    this.recent.push(msg);
    if (this.recent.length > this.keepRecent) this.recent.shift();
  }

  asMessages(): AgentMessage[] {
    const out: AgentMessage[] = [];
    if (this.summary) out.push({ role: "system", content: `Conversation summary:\n${this.summary}` });
    out.push(...this.recent);
    return out;
  }
}
