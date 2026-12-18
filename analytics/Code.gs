const pages = new Set(["/archive-info.html","/blue-sky-studios/","/bungie/","/contact/","/demo-reel/","/dna-productions-inc/","/epic-games/","/firewalk-studios/","/","/personal-work/","/tom-saville-demo-reel-2025/","/work/"]);

// Run once in the editor. Running again rotates the tray password.
function setup() {
  const token = Utilities.getUuid() + Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperty("READ_TOKEN", token);
  console.log("Read token created. Copy READ_TOKEN from Project Settings > Script properties.");
}

function doPost(e) {
  const reply = value => ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
  if (!e.postData || e.postData.length > 512) return reply({});
  let data;
  try { data = JSON.parse(e.postData.contents); } catch (_) { return reply({}); }
  if (!data || typeof data !== "object") return reply({});
  const props = PropertiesService.getScriptProperties();
  const read = typeof data.token === "string" && data.token === props.getProperty("READ_TOKEN");
  let path = typeof data.path === "string" ? data.path.replace(/\/index\.html$/, "/") : "";
  if (path && !pages.has(path)) path += "/";
  if (!read && (!pages.has(path) || typeof data.id !== "string" ||
      !/^[a-f0-9-]{36}$/.test(data.id) || typeof data.view !== "boolean")) return reply({});

  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const now = Date.now();
    const cache = CacheService.getScriptCache();
    const active = JSON.parse(cache.get("active") || "{}");
    for (const id of Object.keys(active)) if (now-active[id] > 75000) delete active[id];
    const count = !read && data.view && !active[data.id];
    if (!read) active[data.id] = now;
    cache.put("active", JSON.stringify(active), 90);
    if (!read && !count) return reply({});
    const days = JSON.parse(props.getProperty("days") || "{}");
    const date = time => new Date(time).toISOString().slice(0,10);
    const today = date(now);
    let changed = false;
    for (const day of Object.keys(days)) {
      if (day < date(now-6*86400000)) {
        delete days[day];
        changed = true;
      }
    }
    if (count) {
      if (!days[today]) days[today] = {};
      days[today][path] = (days[today][path] || 0) + 1;
    }
    if (changed || count) props.setProperty("days", JSON.stringify(days));
    if (!read) return reply({});
    const totals = {};
    for (const day of Object.values(days)) {
      for (const key of Object.keys(day)) totals[key] = (totals[key] || 0) + day[key];
    }
    const sum = obj => Object.values(obj).reduce((a,b)=>a+b,0);
    return reply({active:Object.keys(active).length, today:sum(days[today] || {}), week:sum(totals),
      pages:Object.keys(totals).map(path=>({path,hits:totals[path]})).sort((a,b)=>b.hits-a.hits)});
  } finally { lock.releaseLock(); }
}
