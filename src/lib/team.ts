// Who teaches, said once and used on every page that mentions it.
// Add a name to introduce the founder personally: name: "Asha Rao".
const TEACHER = {
  name: "",
  studies: "studies at IIM Ranchi and is doing a data science diploma at IIT Madras",
};

export const TEACHER_NAME = TEACHER.name;
const who = TEACHER.name || "our founder";

/** "our founder, who studies at ..." for use mid-sentence. */
export const TEACHER_INTRO = `${who}, who ${TEACHER.studies}`;

/** The same, to open a sentence. */
export const TEACHER_INTRO_CAPS = TEACHER_INTRO.charAt(0).toUpperCase() + TEACHER_INTRO.slice(1);

export const TRACK_RECORD = "We've taught more than 100 school students since 2025.";
