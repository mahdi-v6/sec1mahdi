/* Shared helpers and public-page rendering */
const $ = s => document.querySelector(s);
const PREV = {};
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const safeUrl = u => /^https?:\/\//i.test(String(u || "").trim()) ? String(u).trim() : "";
const list = s => String(s || "").split(",").map(x => x.trim()).filter(Boolean);
const U = s => PREV[s] || s;
const fmt = d => { if (!d) return ""; const t = new Date(d + "T00:00:00"); return isNaN(t) ? esc(d) : t.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}); };
const slugify = t => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
const SEVS = ["Critical","High","Medium","Low","Informational"];
const LINKS = ["LinkedIn","HackerOne","Bugcrowd","GitHub","X / Twitter","Facebook"];
let D;

function normalize(d){
  const o = Object.assign({name:"",handle:"",role:"",location:"",photo:"",bio:"",platforms:"",focus:"",status:"",skills:"",certs:[],links:[],posts:[]}, d || {});
  ["certs","links","posts"].forEach(k => { if (!Array.isArray(o[k])) o[k] = []; });
  LINKS.forEach(l => { if (!o.links.some(x => x.label === l)) o.links.push({label:l, url:""}); });
  o.posts.forEach(p => { p.shots = Array.isArray(p.shots) ? p.shots : []; p.severity = p.severity || "Medium"; p.videos = Array.isArray(p.videos) ? p.videos : []; });
  return o;
}
function ensure(p){
  if (p.slug) return;
  let s = slugify(p.title) || "post-" + Date.now();
  if (["about","blog","admin"].includes(s)) s += "-post";
  while (D.posts.some(q => q !== p && q.slug === s)) s += "-2";
  p.slug = s;
}
function md(t){
  return String(t || "").split(/```/).map((s,i) => i % 2
    ? `<pre><code>${esc(s.replace(/^\n/,"").replace(/\n$/,""))}</code></pre>`
    : s.split(/\n\s*\n/).map(b => { b = b.trim(); if (!b) return "";
        if (b.startsWith("## ")) return `<h3>${esc(b.slice(3))}</h3>`;
        return `<p>${esc(b).replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\n/g,"<br>")}</p>`; }).join("")).join("");
}
function chrome(){
  $("#logo").textContent = D.handle || D.name || "Portfolio";
  $("#fname").textContent = D.name || D.handle || "";
  $("#yr").textContent = new Date().getFullYear();
}
function photoHtml(){
  if (D.photo) return `<img src="${esc(U(D.photo))}" alt="${esc(D.name)}">`;
  const ini = String(D.name || D.handle || "").split(/\s+/).filter(Boolean).map(w => w[0]).join("").slice(0,2).toUpperCase();
  return ini ? esc(ini) : `<svg viewBox="0 0 24 24" width="84" height="84" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.2"/><path d="M3.5 21c0-4.7 3.8-7.5 8.5-7.5s8.5 2.8 8.5 7.5z"/></svg>`;
}
function about(){
  const facts = [["platforms",D.platforms],["focus",D.focus],["location",D.location],["status",D.status]].filter(f => f[1]);
  const resp = facts.length ? `<div class="resp" aria-label="Quick facts">HTTP/1.1 <b>200 OK</b>\n${facts.map(f => (f[0] + ":").padEnd(11) + esc(f[1])).join("\n")}</div>` : "";
  const paras = String(D.bio).split(/\n\s*\n/).filter(p => p.trim());
  const certs = D.certs.filter(c => c.title || c.image);
  const skills = list(D.skills), links = D.links.filter(l => safeUrl(l.url));
  return `<section class="hero"><div><h1>${esc(D.name || D.handle || "Security Researcher")}</h1>${D.role ? `<p class="role">${esc(D.role)}</p>` : ""}${resp}</div><div class="photo">${photoHtml()}</div></section>
${paras.length ? `<h2>About me</h2>${paras.map(p => `<p>${esc(p)}</p>`).join("")}` : ""}
${certs.length ? `<h2>Certificates</h2><div class="certs">${certs.map(c => `<div class="cert">${c.image ? `<img class="cimg" src="${esc(U(c.image))}" alt="${esc(c.title)}">` : ""}<h3>${esc(c.title)}</h3>${c.issuer ? `<p>${esc(c.issuer)}</p>` : ""}${c.year ? `<p>${esc(c.year)}</p>` : ""}${safeUrl(c.url) ? `<p><a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">View certificate</a></p>` : ""}</div>`).join("")}</div>` : ""}
${skills.length ? `<h2>Skills</h2><ul class="skills">${skills.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
${links.length ? `<h2>Find me</h2><div class="links">${links.map(l => `<a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${esc(l.label || safeUrl(l.url))}</a>`).join("")}</div>` : ""}`;
}
const metaRow = p => `<div class="meta"><span class="sev ${esc(p.severity)}">${esc(p.severity)}</span>${p.date ? `<span>${fmt(p.date)}</span>` : ""}${p.type ? `<span>${esc(p.type)}</span>` : ""}</div>`;
function blog(){
  D.posts.forEach(ensure);
  const sevs = SEVS.filter(s => D.posts.some(p => p.severity === s));
  return `<h1 style="margin-top:56px">Write-ups</h1><p class="role">Bugs I found, how they worked, and how they were fixed.</p>
<div class="filters"><input id="q" type="search" placeholder="Search write-ups" aria-label="Search write-ups"><select id="sev" aria-label="Filter by severity"><option value="">All severities</option>${sevs.map(s => `<option>${s}</option>`).join("")}</select></div><div id="plist"></div>`;
}
function fillList(){
  const q = ($("#q").value || "").toLowerCase(), sv = $("#sev").value;
  const ps = D.posts.filter(p => (!sv || p.severity === sv) && (!q || [p.title,p.summary,p.type,p.target].join(" ").toLowerCase().includes(q)))
    .sort((a,b) => String(b.date).localeCompare(String(a.date)));
  $("#plist").innerHTML = ps.length ? ps.map(p => `<a class="post" href="#${esc(p.slug)}">${metaRow(p)}<h3>${esc(p.title || "Untitled")}</h3><p>${esc(p.summary)}</p></a>`).join("")
    : `<p>${D.posts.length ? "No write-ups match your search." : "No write-ups yet."}</p>`;
}
function videoHtml(s){
  s = String(s);
  const yt = s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  if (yt) return `<iframe class="vframe" src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="Video" loading="lazy" allowfullscreen></iframe>`;
  if (/^(uploads\/|pending:|blob:)/.test(s) || (safeUrl(s) && /\.(mp4|webm|mov)(\?|$)/i.test(s))) return `<video class="vid" controls preload="metadata" src="${esc(U(s))}"></video>`;
  return safeUrl(s) ? `<p><a href="${esc(safeUrl(s))}" target="_blank" rel="noopener">${esc(s)}</a></p>` : `<p>${esc(s)}</p>`;
}
function article(p){
  const sec = (t, h) => h ? `<h3>${t}</h3>${h}` : "";
  const refs = String(p.references || "").split("\n").map(x => x.trim()).filter(Boolean)
    .map(x => safeUrl(x) ? `<li><a href="${esc(safeUrl(x))}" target="_blank" rel="noopener">${esc(x)}</a></li>` : `<li>${esc(x)}</li>`).join("");
  const facts = [["Vulnerability type",p.type],["CVSS",p.cvss],["Target",p.target]].filter(f => f[1]);
  return `<p style="margin-top:40px"><a class="back" href="#blog">Back to write-ups</a></p><article class="article">${metaRow(p)}<h1>${esc(p.title || "Untitled")}</h1>
${facts.length ? `<div class="facts">${facts.map(f => `<span>${f[0]}: <b>${esc(f[1])}</b></span>`).join("")}</div>` : ""}
${sec("Summary", md(p.summary))}${sec("Steps to reproduce", md(p.steps))}${sec("Proof of concept", md(p.poc))}
${p.shots.length ? `<h3>Screenshots</h3><div class="shots">${p.shots.map(s => `<img class="shot" src="${esc(U(s))}" alt="Screenshot" loading="lazy">`).join("")}</div>` : ""}
${p.videos.length || String(p.videoLinks || "").trim() ? `<h3>Videos</h3>${p.videos.map(videoHtml).join("")}${String(p.videoLinks || "").split("\n").map(x => x.trim()).filter(Boolean).map(videoHtml).join("")}` : ""}
${sec("Impact", md(p.impact))}${sec("Remediation", md(p.remediation))}${sec("Details", md(p.body))}${refs ? `<h3>References</h3><ul>${refs}</ul>` : ""}</article>`;
}
function route(){
  chrome();
  const app = $("#app"), h = location.hash.slice(1) || "about";
  D.posts.forEach(ensure);
  const post = D.posts.find(p => p.slug === h);
  const page = post || h === "blog" ? "blog" : "about";
  document.querySelectorAll("[data-nav]").forEach(a => a.dataset.nav === page ? a.setAttribute("aria-current","page") : a.removeAttribute("aria-current"));
  app.innerHTML = post ? article(post) : h === "blog" ? blog() : about();
  if (!post && h === "blog") { fillList(); $("#q").oninput = fillList; $("#sev").onchange = fillList; }
  const me = D.name || D.handle || "Portfolio";
  document.title = (post ? post.title || "Write-up" : page === "blog" ? "Write-ups" : me) + " — " + me;
  scrollTo(0,0);
}
document.addEventListener("click", e => {
  const t = e.target;
  if (t.classList && (t.classList.contains("cimg") || t.classList.contains("shot"))) {
    const d = document.createElement("div"); d.className = "lb";
    const i = document.createElement("img"); i.src = t.src; i.alt = t.alt;
    d.appendChild(i); d.onclick = () => d.remove(); document.body.appendChild(d);
  }
});
