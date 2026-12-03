import { budgetLabel, findOffer, formatPrice, isBudgetBand, type BudgetBand, type Offer } from "../../src/data/offers.js";
import { site } from "../../src/site.js";

const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? "https://adtc.github.io,http://localhost:4321").split(",");

const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 200;
const MAX_NOTE_LENGTH = 2_000;
const MAX_BODY_LENGTH = 8_000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Submission = {
  offer: Offer;
  name: string;
  email: string;
  note: string;
  budget?: BudgetBand;
};

const errorResponse = (status: number, code: string, headers: Record<string, string> = {}) =>
  Response.json({ error: code }, { status, headers: { ...headers, "Cache-Control": "no-store" } });

// A filled honeypot is reported as success so the response doesn't reveal which field tripped.
const parseSubmission = (body: string): Submission | "honeypot" | undefined => {
  if (body.length > MAX_BODY_LENGTH) return;
  let value: unknown;
  try {
    value = JSON.parse(body);
  } catch {
    return;
  }
  if (!value || typeof value !== "object") return;
  const record = value as Record<string, unknown>;
  if (typeof record.company === "string" && record.company.trim() !== "") return "honeypot";
  if (record.company !== undefined && typeof record.company !== "string") return;

  const { slug, name, email } = record;
  const note = record.note === undefined ? "" : record.note;
  if (typeof slug !== "string" || typeof name !== "string" || typeof email !== "string" || typeof note !== "string")
    return;

  const offer = findOffer(slug);
  if (!offer) return;

  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedNote = note.trim();
  if (trimmedName === "" || trimmedName.length > MAX_NAME_LENGTH || /[\r\n]/.test(trimmedName)) return;
  if (trimmedEmail.length > MAX_EMAIL_LENGTH || !EMAIL.test(trimmedEmail)) return;
  if (trimmedNote.length > MAX_NOTE_LENGTH) return;
  if (!offer.price && trimmedNote === "") return;

  let budget: BudgetBand | undefined;
  if (record.budget !== undefined) {
    if (!offer.price || !isBudgetBand(record.budget)) return;
    budget = record.budget;
  }

  return { offer, name: trimmedName, email: trimmedEmail, note: trimmedNote, budget };
};

// Keeps a display name from breaking the mailbox syntax.
const mailbox = (name: string, address: string) => {
  const clean = name.replace(/[\r\n<>]/g, "").replace(/\s+/g, " ").trim();
  if (!clean) return address;
  const display = /[",\\]/.test(clean) ? `"${clean.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"` : clean;
  return `${display} <${address}>`;
};

const senderAddress = (from: string) => {
  const wrapped = from.match(/<([^<>]+)>\s*$/);
  return (wrapped ? wrapped[1] : from).trim();
};

const message = (submission: Submission) => {
  const { offer, name, email, note, budget } = submission;
  return [
    `Name: ${name}`,
    `Email: ${email}`,
    `Offer: ${offer.title}`,
    `Price: ${offer.price ? formatPrice(offer.price) : "none"}`,
    `Budget: ${budget ? budgetLabel(budget) : "not specified"}`,
    `Page: ${new URL(`/work/${offer.slug}`, site.url).href}`,
    "",
    "Note:",
    note || "(none)",
  ].join("\n");
};

const errorName = async (response: Response) => {
  try {
    const body: unknown = await response.json();
    if (body && typeof body === "object" && "name" in body && typeof body.name === "string") return body.name;
  } catch {
    // The status code is enough when the body isn't JSON.
  }
  return "";
};

export default {
  async fetch(request: Request) {
    const origin = request.headers.get("origin") ?? "";
    if (!allowedOrigins.includes(origin)) return errorResponse(403, "forbidden");
    const cors = { "Access-Control-Allow-Origin": origin, Vary: "Origin" };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          ...cors,
          "Access-Control-Allow-Methods": "POST",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
        },
      });
    }
    if (request.method !== "POST") return errorResponse(405, "method_not_allowed", cors);

    const submission = parseSubmission(await request.text());
    if (submission === "honeypot") {
      return Response.json({ ok: true }, { headers: { ...cors, "Cache-Control": "no-store" } });
    }
    if (!submission) return errorResponse(400, "invalid_request", cors);

    const apiKey = process.env.RESEND_API_KEY?.trim();
    const inbox = process.env.REQUEST_INBOX?.trim();
    const from = process.env.REQUEST_FROM?.trim() || "onboarding@resend.dev";
    if (!apiKey || !inbox) {
      console.error("Request email is not configured");
      return errorResponse(503, "unavailable", cors);
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: mailbox(submission.name, senderAddress(from)),
          to: inbox,
          reply_to: mailbox(submission.name, submission.email),
          subject: submission.offer.title,
          text: message(submission),
        }),
        signal: request.signal,
      });
      if (!response.ok) {
        // The Resend message can echo an address, so the log keeps the status and error name only.
        console.error("Request email error:", response.status, await errorName(response));
        return errorResponse(503, "unavailable", cors);
      }
    } catch (cause) {
      console.error("Request email error:", cause instanceof Error ? cause.message : "request failed");
      return errorResponse(503, "unavailable", cors);
    }

    return Response.json({ ok: true }, { headers: { ...cors, "Cache-Control": "no-store" } });
  },
};
