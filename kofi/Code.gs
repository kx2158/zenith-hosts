// ZENITH: Ko-fi memberships -> VIP list.
// Ko-fi calls doPost for every payment. The sheet keeps who paid until when (private). doGet only hands out VRChat names and tiers.
// Setup: README.md in the same folder.

const DAYS_LATE = 4;      // how long somebody stays VIP when the next payment is late
const HEAD = ['VRChat name', 'Tier', 'Paid until', 'Ko-fi name', 'Email', 'Last message', 'Last payment id'];
const NAME = 0, TIER = 1, UNTIL = 2, WHO = 3, MAIL = 4, MESSAGE = 5, ID = 6;

function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const p = JSON.parse(e.parameter.data), token = PropertiesService.getScriptProperties().getProperty('KOFI_TOKEN');
    if (!token || p.verification_token !== token) return say('no');
    if (!p.is_subscription_payment) return say('ok');
    const tier = tierOf(p.tier_name); if (!tier) return say('ok');      // a monthly tip without a tier

    const s = sheet(), rows = read(s), mail = String(p.email || '').trim().toLowerCase(), id = String(p.message_id || '');
    if (id && rows.some(r => String(r[ID]) === id)) return say('ok');      // Ko-fi repeats itself when an answer gets lost
    let i = rows.findIndex(r => String(r[MAIL]).toLowerCase() === mail && mail !== '');
    const row = i < 0 ? HEAD.map(() => '') : rows[i], found = nameFrom(p.message);
    if (found) row[NAME] = found;
    row[TIER] = tier; row[UNTIL] = monthLater(new Date(p.timestamp)); row[WHO] = plain(p.from_name); row[MAIL] = mail; row[MESSAGE] = plain(p.message); row[ID] = id;
    if (i < 0) i = rows.length;
    s.getRange(i + 2, 1, 1, HEAD.length).setNumberFormats([['@', '0', 'yyyy-mm-dd', '@', '@', '@', '@']]).setValues([row]);
    if (!row[NAME]) tell(row);
    return say('ok');
  } finally { lock.releaseLock(); }
}

function doGet() {
  const now = Date.now(), best = {};
  read(sheet()).forEach(r => {
    const n = clean(r[NAME]), t = Number(r[TIER]), until = new Date(r[UNTIL]).getTime();
    if (!n || !(t >= 1 && t <= 3) || !(until + DAYS_LATE * 864e5 > now)) return;
    const k = n.toLowerCase(); if (!best[k] || best[k].tier < t) best[k] = { name: n, tier: t };
  });
  return ContentService.createTextOutput(JSON.stringify({ zenith: 1, vips: Object.keys(best).sort().map(k => best[k]) })).setMimeType(ContentService.MimeType.JSON);
}

function tierOf(s) { const m = /^\s*zenith\s+vip\s*([23])?\s*$/i.exec(String(s || '')); return m ? Number(m[1] || 1) : 0; }

// "my vrchat name is Foo", "VRC: Foo", or just "Foo". Anything longer is a letter, not a name: then you get an email.
function nameFrom(message) {
  for (const l of String(message || '').split(/[\r\n]+/)) {
    const m = /\b(?:vr\s?chat|vrc)(?:\s*(?:user\s*)?name)?\s*(?:is\b|:|=|-)\s*(.+)$/i.exec(l) || /\b(?:user\s*)?name\s*(?:is\b|:|=)\s*(.+)$/i.exec(l);
    if (m) { const n = clean(m[1].trim().replace(/^["'“”]+|["'“”.!]+$/g, '')); if (n && n.length <= 20) return n; }
  }
  const all = clean(String(message || '').replace(/^\s*["'“”]+|["'“”]+\s*$/g, '')); return all && all.length <= 15 && String(message).trim().indexOf('\n') < 0 ? all : '';
}
function clean(v) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim().slice(0, 32); }
function plain(v) { const s = String(v == null ? '' : v).slice(0, 500); return /^[=+\-@]/.test(s) ? "'" + s : s; }      // never let a message become a formula
function monthLater(d) { if (isNaN(d)) d = new Date(); const r = new Date(d); r.setMonth(r.getMonth() + 1); if (r.getDate() !== d.getDate()) r.setDate(0); return r; }
function read(s) { const n = s.getLastRow() - 1; return n > 0 ? s.getRange(2, 1, n, HEAD.length).getValues() : []; }
function sheet() {
  const b = SpreadsheetApp.getActive(); let s = b.getSheetByName('VIPs');
  if (!s) { s = b.insertSheet('VIPs'); s.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold'); s.setFrozenRows(1); }
  return s;
}
function tell(r) {
  try { MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'ZENITH: a new VIP without a VRChat name', r[WHO] + ' joined tier ' + r[TIER] + ' and wrote:\n\n' + (r[MESSAGE] || '(nothing)') + '\n\nPut their VRChat name into the first column: ' + SpreadsheetApp.getActive().getUrl()); } catch (x) { console.error(x); }
}
function say(t) { return ContentService.createTextOutput(t); }

// Run this once by hand: makes the sheet and asks for the permissions.
function setup() { sheet(); console.log(PropertiesService.getScriptProperties().getProperty('KOFI_TOKEN') ? 'Token is there. Now Deploy > New deployment > Web app.' : 'Add KOFI_TOKEN under Project Settings > Script properties.'); }
