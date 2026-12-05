let D;
const $ = s => document.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const safeUrl = u => /^https?:\/\//i.test(u || "") ? u : "";
const list = s => String(s || "").split(",").map(x => x.trim()).filter(Boolean);
const fmt = d => { try { return new Date(d + "T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}); } catch(e){ return d; } };
const slugify = t => String(t||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
function ensure(p){
  if (!p.slug) {
    let s = slugify(p.title) || "post-" + Date.now();
    if (["about","blog","admin"].includes(s)) s += "-post";
    while (D.posts.some(q => q !== p && q.slug === s)) s += "-2";
    p.slug = s;
  }
}
function md(t){
  return String(t||"").split(/```/).map((s,i) => i%2
    ? `<pre><code>${esc(s.replace(/^\n/,"").replace(/\n$/,""))}</code></pre>`
    : s.split(/\n\s*\n/).map(b => { b=b.trim(); if(!b) return "";
        if (b.startsWith("## ")) return `<h3>${esc(b.slice(3))}</h3>`;
        return `<p>${esc(b).replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\n/g,"<br>")}</p>`; }).join("")).join("");
}
function chrome(){
  $("#logo").textContent = D.handle; $("#fname").textContent = D.name; $("#yr").textContent = new Date().getFullYear();
}
function about(){
  const initials = String(D.name).split(" ").filter(Boolean).map(w => w[0]).join("").slice(0,2).toUpperCase();
  const photo = D.photo ? `<img src="${esc(D.photo)}" alt="${esc(D.name)}">` : esc(initials);
  const links = D.links.filter(l => safeUrl(l.url));
  return `<section class="hero"><div><h1>${esc(D.name)}</h1><p class="role">${esc(D.role)}</p>
<div class="resp" aria-label="Quick facts">HTTP/1.1 <b>200 OK</b>
platforms: ${esc(D.platforms)}
focus:     ${esc(D.focus)}
location:  ${esc(D.location)}
status:    ${esc(D.status)}</div></div><div class="photo">${photo}</div></section>
<h2>About me</h2>${String(D.bio).split(/\n\s*\n/).filter(p=>p.trim()).map(p=>`<p>${esc(p)}</p>`).join("")}
${D.certs.length ? `<h2>Certificates</h2><div class="certs">${D.certs.map(c=>`<div class="cert"><h3>${esc(c.title)}</h3><p>${esc(c.issuer)}</p><p>${esc(c.year)}</p></div>`).join("")}</div>` : ""}
<h2>Skills</h2><ul class="skills">${list(D.skills).map(s=>`<li>${esc(s)}</li>`).join("")}</ul>
${links.length ? `<h2>Find me</h2><div class="links">${links.map(l=>`<a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</div>` : ""}`;
}
const metaRow = p => `<div class="meta"><span class="sev ${esc(p.severity)}">${esc(p.severity)}</span><span>${fmt(p.date)}</span><span>${list(p.tags).map(esc).join(", ")}</span></div>`;
function blog(){
  D.posts.forEach(ensure);
  const ps = [...D.posts].sort((a,b) => String(b.date).localeCompare(String(a.date)));
  return `<h1 style="margin-top:56px">Write-ups</h1><p class="role">Bugs I found, how they worked, and how they were fixed.</p><div style="margin-top:32px">` +
    (ps.length ? ps.map(p=>`<a class="post" href="#${esc(p.slug)}">${metaRow(p)}<h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></a>`).join("") : `<p>No write-ups yet.</p>`) + `</div>`;
}
const article = p => `<p style="margin-top:40px"><a class="back" href="#blog">Back to write-ups</a></p><article class="article">${metaRow(p)}<h1>${esc(p.title)}</h1>${md(p.body)}</article>`;
