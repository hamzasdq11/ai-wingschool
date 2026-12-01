// Converts a Blockly workspace into a plain tree the labs can run without
// eval or generated code. Only the first top-level stack is used, so stray
// blocks left lying around the workspace are ignored.
import type * as Blockly from "blockly/core";

export type Node = {
  id: string;
  type: string;
  fields: Record<string, string | number>;
  inputs: Record<string, Node[]>;
};

function chain(block: Blockly.Block | null): Node[] {
  const out: Node[] = [];
  for (let b = block; b; b = b.getNextBlock()) {
    if (!b.isEnabled()) continue;
    const fields: Record<string, string | number> = {};
    const inputs: Record<string, Node[]> = {};
    for (const input of b.inputList) {
      for (const field of input.fieldRow) {
        if (field.name) fields[field.name] = field.getValue() as string | number;
      }
      if (input.connection && input.type === 3 /* STATEMENT */) {
        inputs[input.name] = chain(b.getInputTargetBlock(input.name));
      }
    }
    out.push({ id: b.id, type: b.type, fields, inputs });
  }
  return out;
}

export function readProgram(ws: Blockly.Workspace): Node[] {
  const tops = ws.getTopBlocks(true).filter((b) => !b.isShadow());
  // The stack containing the most blocks is "the program".
  let best: Blockly.Block | null = null;
  let bestSize = -1;
  for (const t of tops) {
    const size = t.getDescendants(false).length;
    if (size > bestSize) {
      best = t;
      bestSize = size;
    }
  }
  return chain(best);
}

export function countBlocks(ws: Blockly.Workspace) {
  return ws.getAllBlocks(false).length;
}
