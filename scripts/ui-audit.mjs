import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const phase = process.argv[2] === "after" || process.argv[2] === "demo" ? process.argv[2] : "before";
const base = process.env.AUDIT_URL || "http://127.0.0.1:3000";
const root = path.resolve(process.platform === "win32" ? "C:/tmp/ui-audit" : "/tmp/ui-audit");
const out = path.join(root, phase);

const brief = {
  intent: "job_internship",
  receiverType: "company",
  goal: "Ask a Dhaka fintech about a summer internship.",
  ask: "Ask if they have a summer role on the web team.",
  senderStrengths: ["React", "Supabase"],
  tone: "neutral",
  channel: "email",
  missing: [],
  hooks: [],
};

const clarify = {
  needsClarification: true,
  questions: ["What kind of summer role are you targeting?"],
  brief,
};

const generated = {
  variants: [
    {
      variant: "single",
      subject: "Summer internship",
      body: "Hello [Receiver name],\n\nI am looking for a summer internship and I build with React and Supabase. Could I spend June to August with your team?\n\n[Your name]",
    },
  ],
  subjectOptions: [],
  fillList: ["Receiver name", "Your name"],
  followups: [],
  whyThisWorks: "",
};

const usage = {
  plan: "free",
  remaining: 4,
  limit: 5,
  resetsAt: new Date(Date.now() + 86_400_000).toISOString(),
};

const routes = ["/", "/outreach", "/impact", "/library", "/pricing", "/checkout", "/settings", "/privacy", "/result/audit-result"];
const widths = [
  [360, 800],
  [768, 1024],
  [1280, 800],
];
const themes = ["light", "dark"];

function seed(theme) {
  const sender = { name: "Ada", role: "student", organisation: "", links: [], about: "", skills: [] };
  const storedBrief = {
    intent: "job_internship",
    receiverType: "company",
    goal: "Ask a Dhaka fintech about a summer internship.",
    ask: "Ask if they have a summer role on the web team.",
    senderStrengths: ["React", "Supabase"],
    tone: "neutral",
    channel: "email",
    missing: [],
    hooks: [],
  };
  const storedResult = {
    id: "audit-result",
    createdAt: new Date().toISOString(),
    mode: "free",
    path: "ask",
    rawPrompt: "I want to ask a Dhaka fintech for a summer internship, I know React and Supabase",
    brief: storedBrief,
    channel: "email",
    variants: [
      {
        variant: "single",
        subject: "Summer internship",
        body: "Hello [Receiver name],\n\nI build with React and Supabase. Could I spend June to August with your team?\n\n[Your name]",
      },
    ],
    subjectOptions: [],
    followups: [],
    whyThisWorks: "",
    fillList: ["Receiver name", "Your name"],
  };
  const storedItem = {
    id: "audit-item",
    resultId: "audit-result",
    title: storedBrief.goal,
    intent: storedBrief.intent,
    channel: "email",
    status: "sent",
    sentAt: new Date().toISOString(),
    followUpAt: "2020-01-01",
    notes: "",
    events: [{ kind: "sent", at: new Date().toISOString() }],
  };
  localStorage.setItem("barta:v1:theme", theme);
  localStorage.setItem("barta:v1:sender", JSON.stringify(sender));
  localStorage.setItem("barta:v1:results", JSON.stringify([storedResult]));
  localStorage.setItem("barta:v1:outreach", JSON.stringify([storedItem]));
  document.documentElement.setAttribute("data-theme", theme);
}

mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const notes = [];

if (phase !== "demo") for (const theme of themes) {
  for (const [width, height] of widths) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.route("**/api/clarify", (route) => route.fulfill({ json: clarify }));
    await page.route("**/api/generate", (route) => route.fulfill({ json: generated }));
    await page.route("**/api/usage", (route) => route.fulfill({ json: usage }));
    await page.route("**/api/key", (route) => route.fulfill({ json: { ok: false, reason: "That key is not valid." } }));
    await page.route("**/api/checkout", (route) => route.fulfill({ json: { configured: false } }));
    await page.addInitScript(seed, theme);
    for (const routePath of routes) {
      const slug = routePath.replaceAll("/", "_").replace(/^_/, "") || "home";
      await page.goto(base + routePath, { waitUntil: "networkidle" });
      await page.waitForTimeout(250);
      const metrics = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        continueTop: document.querySelector("button.btn-primary")?.getBoundingClientRect().top ?? null,
        dialogText: document.querySelector("dialog")?.innerText?.slice(0, 80) ?? "",
        title: document.title,
      }));
      if (metrics.overflow > 1) notes.push(`${theme} ${width} ${routePath} overflow ${metrics.overflow}`);
      if (routePath === "/" && metrics.continueTop !== null && metrics.continueTop > height) {
        notes.push(`${theme} ${width} Continue below the fold at ${Math.round(metrics.continueTop)}`);
      }
      const file = path.join(out, `${theme}-${width}-${slug}.jpg`);
      await page.screenshot({ path: file, fullPage: true, type: "jpeg", quality: 60 });
    }
    await page.close();
  }
}

if (phase === "after" || phase === "demo") {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.route("**/api/clarify", (route) => route.fulfill({ json: clarify }));
  await page.route("**/api/generate", (route) => route.fulfill({ json: generated }));
  await page.route("**/api/usage", (route) => route.fulfill({ json: usage }));
  await page.route("**/api/key", (route) => route.fulfill({ json: { ok: false, reason: "That key is not valid." } }));
  await page.route("**/api/checkout", (route) => route.fulfill({ json: { configured: false } }));
  await page.addInitScript(seed, "light");
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.screenshot({ path: "docs/demo-home.jpg", type: "jpeg", quality: 72 });
  const focus = [];
  for (let i = 0; i < 8; i += 1) {
    await page.keyboard.press("Tab");
    focus.push(
      (await page.evaluate(
        () => document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent?.trim().slice(0, 40) || "",
      )) || "",
    );
  }
  await page.keyboard.press("Escape");
  await page.evaluate(() => {
    const node = document.activeElement;
    if (node && node.blur) node.blur();
  });
  await page.getByRole("tab", { name: /One question at a time/ }).click();
  await page.getByRole("heading", { name: "Four quiet steps" }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: "docs/demo-flow.jpg", type: "jpeg", quality: 72 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("textarea").first().fill("I want to email someone about a summer role");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("heading", { name: /summer role/ }).waitFor();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "docs/demo-question.jpg", type: "jpeg", quality: 72 });
  await page.getByLabel("Your answer").fill("A product internship on the web team");
  await page.getByRole("button", { name: "Review the brief" }).click();
  await page.getByText("Details you added").waitFor();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "docs/demo-brief.jpg", type: "jpeg", quality: 72 });
  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Unlock Pro" }).click();
  const dialog = await page.getByRole("dialog").count();
  await page.keyboard.press("Escape");
  const dialogAfter = await page.getByRole("dialog").count();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = await page.getByRole("navigation", { name: "Primary" }).last().innerText();
  await page.keyboard.press("Escape");
  writeFileSync(
    path.join(root, "keyboard.txt"),
    [`focus: ${focus.join(" | ")}`, `dialog ${dialog} then ${dialogAfter}`, `menu: ${menu.replaceAll("\n", ", ")}`].join("\n"),
    "utf8",
  );
  await page.close();
}

await browser.close();
writeFileSync(path.join(root, `${phase}-notes.txt`), notes.join("\n") || "no overflow notes", "utf8");
console.log(`wrote ${out}`);
console.log(notes.join("\n") || "no overflow notes");
