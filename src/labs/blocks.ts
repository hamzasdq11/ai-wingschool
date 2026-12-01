// Block definitions for every lab. Registered once, on first import, in the
// browser only (the lab pages are lazy-loaded and never server-rendered).
import * as Blockly from "blockly/core";

export const BLOCK_COLOURS = {
  move: "#1335b8",
  loop: "#4b63d6",
  logic: "#0d1f6e",
  pen: "#2f7d6d",
  rule: "#7a3fb8",
} as const;

let registered = false;

export function registerBlocks() {
  if (registered) return;
  registered = true;

  Blockly.common.defineBlocksWithJsonArray([
    // ---- Flight Path ----
    {
      type: "fp_forward",
      message0: "fly forward",
      previousStatement: null,
      nextStatement: null,
      colour: BLOCK_COLOURS.move,
    },
    {
      type: "fp_turn",
      message0: "turn %1",
      args0: [
        { type: "field_dropdown", name: "DIR", options: [["left ↺", "left"], ["right ↻", "right"]] },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: BLOCK_COLOURS.move,
    },
    {
      type: "fp_repeat",
      message0: "repeat %1 times",
      args0: [{ type: "field_number", name: "TIMES", value: 3, min: 1, max: 20, precision: 1 }],
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      previousStatement: null,
      nextStatement: null,
      colour: BLOCK_COLOURS.loop,
    },
    {
      type: "fp_repeat_until",
      message0: "repeat until at the airport",
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      previousStatement: null,
      colour: BLOCK_COLOURS.loop,
    },
    {
      type: "fp_if_else",
      message0: "if clear sky %1",
      args0: [
        {
          type: "field_dropdown",
          name: "DIR",
          options: [["ahead", "ahead"], ["to the left", "left"], ["to the right", "right"]],
        },
      ],
      message1: "do %1",
      args1: [{ type: "input_statement", name: "DO" }],
      message2: "else %1",
      args2: [{ type: "input_statement", name: "ELSE" }],
      previousStatement: null,
      nextStatement: null,
      colour: BLOCK_COLOURS.logic,
    },

    // ---- Sky Sketch ----
    {
      type: "sk_move",
      message0: "move forward %1 px",
      args0: [{ type: "field_number", name: "DIST", value: 100, min: -400, max: 400 }],
      previousStatement: null,
      nextStatement: null,
      colour: BLOCK_COLOURS.move,
    },
    {
      type: "sk_turn",
      message0: "turn %1 by %2 °",
      args0: [
        { type: "field_dropdown", name: "DIR", options: [["right ↻", "right"], ["left ↺", "left"]] },
        { type: "field_number", name: "DEG", value: 90, min: -360, max: 360 },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: BLOCK_COLOURS.move,
    },
    {
      type: "sk_repeat",
      message0: "repeat %1 times",
      args0: [{ type: "field_number", name: "TIMES", value: 4, min: 1, max: 100, precision: 1 }],
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      previousStatement: null,
      nextStatement: null,
      colour: BLOCK_COLOURS.loop,
    },
    {
      type: "sk_colour",
      message0: "set colour %1",
      args0: [
        {
          type: "field_dropdown",
          name: "COLOUR",
          options: [
            ["wing blue", "#1335b8"],
            ["sky", "#5a7df0"],
            ["sunset", "#e0713a"],
            ["forest", "#2f7d6d"],
            ["berry", "#b8326e"],
            ["ink", "#0a0a0a"],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: BLOCK_COLOURS.pen,
    },
    {
      type: "sk_width",
      message0: "set line width %1",
      args0: [{ type: "field_number", name: "WIDTH", value: 4, min: 1, max: 30 }],
      previousStatement: null,
      nextStatement: null,
      colour: BLOCK_COLOURS.pen,
    },
    {
      type: "sk_pen",
      message0: "pen %1",
      args0: [{ type: "field_dropdown", name: "PEN", options: [["up (stop drawing)", "up"], ["down (draw)", "down"]] }],
      previousStatement: null,
      nextStatement: null,
      colour: BLOCK_COLOURS.pen,
    },

    // ---- Spam Filter ----
    {
      type: "sf_rule",
      message0: "if the message %1 %2",
      args0: [
        { type: "field_dropdown", name: "HAS", options: [["has", "has"], ["does not have", "not"]] },
        {
          type: "field_dropdown",
          name: "FEATURE",
          options: [
            ["a link", "link"],
            ["a prize or money offer", "prize"],
            ["a request for a password", "password"],
            ["lots of CAPITALS!!", "caps"],
            ["a sender from my contacts", "contact"],
            ["an urgent deadline", "urgent"],
          ],
        },
      ],
      message1: "label it %1",
      args1: [{ type: "field_dropdown", name: "LABEL", options: [["spam", "spam"], ["safe", "safe"]] }],
      previousStatement: null,
      nextStatement: null,
      colour: BLOCK_COLOURS.rule,
    },
    {
      type: "sf_otherwise",
      message0: "otherwise label it %1",
      args0: [{ type: "field_dropdown", name: "LABEL", options: [["safe", "safe"], ["spam", "spam"]] }],
      previousStatement: null,
      colour: BLOCK_COLOURS.rule,
    },
  ]);
}

export function brandTheme() {
  return Blockly.Theme.defineTheme("aiwingschool", {
    name: "aiwingschool",
    base: Blockly.Themes.Classic,
    componentStyles: {
      workspaceBackgroundColour: "#fbfaf6",
      toolboxBackgroundColour: "#f4f3ee",
      flyoutBackgroundColour: "#eeece4",
      flyoutOpacity: 1,
      scrollbarColour: "#c9c5b8",
      insertionMarkerColour: "#1335b8",
    },
    fontStyle: { family: "Hanken Grotesk, sans-serif", weight: "500", size: 13 },
    startHats: false,
  });
}
