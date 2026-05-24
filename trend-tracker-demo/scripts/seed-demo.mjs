// Idempotent demo seed — showcases every feature.
// Run from the app dir: `pnpm seed` (or `node scripts/seed-demo.mjs`).
//
// Login-able demo account: mara@example.com / longenough  (pseudonym "QuietFox").
// Other slimmers are display-only (no password) and exist to populate the directory.
//
// Notes:
// - Timestamps are stored in SECONDS to match Drizzle's integer({mode:'timestamp'}).
// - Weigh-in "day" is the YYYY-MM-DD string the chart/trend actually use.
import Database from "better-sqlite3";

const dbPath = process.env.DATABASE_PATH ?? "./data/app.db";
const db = new Database(dbPath);
db.pragma("foreign_keys = ON");

const nowSec = () => Math.floor(Date.now() / 1000);
const uuid = () => crypto.randomUUID();
const dayISO = (daysAgo) =>
  new Date(Date.now() - daysAgo * 86_400_000).toISOString().slice(0, 10);
const secAgo = (daysAgo) => nowSec() - Math.round(daysAgo * 86_400);

// ---- 1. Wipe existing app data (keeps Better Auth users/sessions). ----
db.exec(
  "DELETE FROM messages; DELETE FROM conversations; DELETE FROM comments; DELETE FROM activities; DELETE FROM weigh_ins; DELETE FROM slimmers;",
);
db.prepare("DELETE FROM user WHERE email LIKE '%@demo.local'").run();

// ---- helpers ----
function ensureUser(email, name) {
  const existing = db.prepare("SELECT id FROM user WHERE email = ?").get(email);
  if (existing) return existing.id;
  const id = uuid();
  db.prepare(
    "INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES (?,?,?,?,?,?)",
  ).run(id, name, email, 0, nowSec(), nowSec());
  return id;
}

const insSlimmer = db.prepare(
  "INSERT INTO slimmers (id, user_id, pseudonym, emoji, target_weight, unit, is_new, is_lost, created_at) VALUES (?,?,?,?,?,?,?,?,?)",
);
function createSlimmer(o) {
  const userId = ensureUser(o.email, "demo");
  const id = uuid();
  insSlimmer.run(
    id,
    userId,
    o.pseudonym,
    o.emoji,
    o.target ?? null,
    o.unit ?? "kg",
    o.isNew ? 1 : 0,
    o.isLost ? 1 : 0,
    secAgo(o.createdDaysAgo ?? 200),
  );
  return id;
}

const insWeighIn = db.prepare(
  "INSERT INTO weigh_ins (id, slimmer_id, day, value, created_at) VALUES (?,?,?,?,?)",
);
function addWeighIns(slimmerId, series) {
  for (const { daysAgo, value } of series) {
    insWeighIn.run(
      uuid(),
      slimmerId,
      dayISO(daysAgo),
      Math.round(value * 10) / 10,
      secAgo(daysAgo),
    );
  }
}

// Deterministic noisy series. `startDaysAgo` = oldest entry; walks toward `endDaysAgo`.
function genSeries({ startDaysAgo, endDaysAgo = 0, every = 2, start, driftPerDay, noise = 0.6, seed = 1 }) {
  let s = seed;
  const rand = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  const out = [];
  for (let d = startDaysAgo; d >= endDaysAgo; d -= every) {
    const idx = startDaysAgo - d;
    out.push({ daysAgo: d, value: start + driftPerDay * idx + (rand() - 0.5) * 2 * noise });
  }
  return out;
}

const insActivity = db.prepare(
  "INSERT INTO activities (id, slimmer_id, type, created_at) VALUES (?,?,?,?)",
);
function addActivity(slimmerId, type, daysAgo) {
  const id = uuid();
  insActivity.run(id, slimmerId, type, secAgo(daysAgo));
  return id;
}

const insComment = db.prepare(
  "INSERT INTO comments (id, activity_id, slimmer_id, body, created_at) VALUES (?,?,?,?,?)",
);
function addComment(activityId, authorId, body, daysAgo) {
  insComment.run(uuid(), activityId, authorId, body, secAgo(daysAgo));
}

const insConversation = db.prepare(
  "INSERT INTO conversations (id, participant_a_id, participant_b_id, created_at) VALUES (?,?,?,?)",
);
const insMessage = db.prepare(
  "INSERT INTO messages (id, conversation_id, sender_id, body, created_at) VALUES (?,?,?,?,?)",
);
function addConversation(x, y, messages) {
  const [a, b] = x < y ? [x, y] : [y, x];
  const convId = uuid();
  insConversation.run(convId, a, b, secAgo(messages[0].daysAgo + 0.01));
  for (const m of messages) {
    insMessage.run(uuid(), convId, m.from, m.body, secAgo(m.daysAgo));
  }
}

// ---- 2. Slimmers ----
const mara = createSlimmer({ email: "mara@example.com", pseudonym: "QuietFox", emoji: "🦊", target: 78, createdDaysAgo: 430 });
const bear = createSlimmer({ email: "bear@demo.local", pseudonym: "BraveBear", emoji: "🐻", target: 90, createdDaysAgo: 130 });
const cat = createSlimmer({ email: "cat@demo.local", pseudonym: "CalmCat", emoji: "🐱", createdDaysAgo: 100 });
const stork = createSlimmer({ email: "stork@demo.local", pseudonym: "SwiftStork", emoji: "🦢", target: 65, createdDaysAgo: 160 });
const narwhal = createSlimmer({ email: "narwhal@demo.local", pseudonym: "NewNarwhal", emoji: "🦄", isNew: true, createdDaysAgo: 1 });
const lynx = createSlimmer({ email: "lynx@demo.local", pseudonym: "LoneLynx", emoji: "🐈", isLost: true, createdDaysAgo: 120 });
const goat = createSlimmer({ email: "goat@demo.local", pseudonym: "GentleGoat", emoji: "🐐", target: 70, createdDaysAgo: 90 });
const owl = createSlimmer({ email: "owl@demo.local", pseudonym: "WiseOwl", emoji: "🦉", createdDaysAgo: 210 });

// ---- 3. Weigh-in histories (drive the EWMA chart) ----
addWeighIns(mara, genSeries({ startDaysAgo: 420, every: 2, start: 90, driftPerDay: -0.03, noise: 0.7, seed: 11 })); // long history → reaches target (gold)
addWeighIns(bear, genSeries({ startDaysAgo: 120, every: 2, start: 100, driftPerDay: -0.04, noise: 0.7, seed: 22 })); // above target still
addWeighIns(cat, genSeries({ startDaysAgo: 90, endDaysAgo: 1, every: 1, start: 72, driftPerDay: -0.006, noise: 0.5, seed: 33 })); // steady, no target
addWeighIns(stork, genSeries({ startDaysAgo: 150, endDaysAgo: 2, every: 2, start: 75, driftPerDay: -0.07, noise: 0.6, seed: 44 })); // reaches target (gold)
addWeighIns(narwhal, [{ daysAgo: 0, value: 84.2 }]); // single entry → empty-chart state
addWeighIns(lynx, genSeries({ startDaysAgo: 100, endDaysAgo: 40, every: 2, start: 88, driftPerDay: -0.02, noise: 0.6, seed: 55 })); // lapsed (lost)
addWeighIns(goat, genSeries({ startDaysAgo: 80, endDaysAgo: 3, every: 2, start: 72, driftPerDay: 0.05, noise: 0.6, seed: 66 })); // trending up (red)
addWeighIns(owl, genSeries({ startDaysAgo: 200, every: 3, start: 85, driftPerDay: -0.02, noise: 0.5, seed: 77 }));

// ---- 4. Activities ----
const maraJoined = addActivity(mara, "joined", 430);
addActivity(mara, "first_weigh_in", 420);
const maraTarget = addActivity(mara, "reached_target", 8);
addActivity(bear, "joined", 130);
const bearFirst = addActivity(bear, "first_weigh_in", 120);
addActivity(cat, "joined", 100);
addActivity(cat, "first_weigh_in", 90);
addActivity(stork, "joined", 160);
addActivity(stork, "first_weigh_in", 150);
const storkTarget = addActivity(stork, "reached_target", 6);
addActivity(narwhal, "joined", 1);
addActivity(narwhal, "first_weigh_in", 0);
addActivity(goat, "joined", 90);
addActivity(goat, "first_weigh_in", 80);
addActivity(owl, "joined", 210);
addActivity(owl, "first_weigh_in", 200);

// ---- 5. Comments (cross-member encouragement) ----
addComment(maraTarget, bear, "Amazing milestone — so well earned! 🎉", 7);
addComment(maraTarget, cat, "You're an inspiration. Keep going!", 6);
addComment(storkTarget, mara, "So happy for you 🙌", 5);
addComment(bearFirst, cat, "Welcome aboard! The trend line tells the truth.", 119);
addComment(maraJoined, owl, "Glad you're here.", 425);

// ---- 6. Private conversations ----
addConversation(mara, bear, [
  { from: bear, body: "Hey, how do you stay so consistent?", daysAgo: 4 },
  { from: mara, body: "Honestly just logging daily, even on bad days.", daysAgo: 4 },
  { from: bear, body: "That really helps. Thank you 🙏", daysAgo: 3 },
]);
addConversation(mara, cat, [
  { from: mara, body: "Loved seeing your steady trend!", daysAgo: 2 },
  { from: cat, body: "Aw, thank you 😊 yours is incredible.", daysAgo: 2 },
]);
// Not involving mara — demonstrates participant scoping (mara won't see this thread).
addConversation(cat, stork, [
  { from: cat, body: "Congrats on hitting target!", daysAgo: 5 },
  { from: stork, body: "Thanks! Couldn't have done it without this place.", daysAgo: 5 },
]);

// ---- Summary ----
const count = (t) => db.prepare(`SELECT COUNT(*) c FROM ${t}`).get().c;
console.log("Demo data seeded:");
for (const t of ["slimmers", "weigh_ins", "activities", "comments", "conversations", "messages"]) {
  console.log(`  ${t}: ${count(t)}`);
}
console.log("\nLogin: mara@example.com / longenough  (QuietFox 🦊)");
