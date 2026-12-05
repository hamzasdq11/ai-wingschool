export const CONTACT_EMAIL = "connect@aiwingschool.com";
export const CONTACT_PHONE_DISPLAY = "+91 7355080850";
export const CONTACT_PHONE_TEL = "+917355080850";

const WHATSAPP_NUMBER = "917355080850";

export function whatsappUrl(text?: string) {
  return text
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${WHATSAPP_NUMBER}`;
}

export const WHATSAPP_URL = whatsappUrl();

export type ProgramApplication = {
  student: string;
  grade: string;
  city: string;
  email: string;
  phone: string;
};

function applicationLines(app: ProgramApplication) {
  return [
    `Student: ${app.student}`,
    `Class: ${app.grade}`,
    `City: ${app.city}`,
    `Email: ${app.email}`,
    `Phone: ${app.phone}`,
  ];
}

export function applicationMailto(app: ProgramApplication) {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    "AI Builder Program enrolment",
  )}&body=${encodeURIComponent(applicationLines(app).join("\n"))}`;
}
