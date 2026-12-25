{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TH = t => new Date(t + 7 * 36e5);
const my = t => MS[TH(t).getUTCMonth()] + ' ' + (TH(t).getUTCFullYear() + 543);
const span = v => my(v.s) + ' – ' + my(v.e);
const ages = (r, v) => { const a = Math.max(0, Math.floor(ageAt(r.born, v.s))), b = Math.floor(ageAt(r.born, v.e)); return 'อายุ ' + (a === b ? a : a + '–' + b); };
const css = k => `--p:${P[k].c};--q:${P[k].on}`;
const KEY = 'sendao1';
const store = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
store.people ||= []; store.draft ||= {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
const SAMPLE = {id:'sample', name:'มะลิ', date:'1990-05-15', time:'09:30', lat:13.75, lon:100.5, sample:true, ticks:{}};
let R, spanY = 3, area = 'all';

// ---------- วงแหวน 108 ปี ----------
const pt = (c, r, a) => [c + r * Math.sin(a), c - r * Math.cos(a)].map(v => v.toFixed(1)).join(' ');
const arc = (c, r1, r2, a, b) => { const L = b - a > Math.PI ? 1 : 0; return `M${pt(c, r2, a)}A${r2} ${r2} 0 ${L} 1 ${pt(c, r2, b)}L${pt(c, r1, b)}A${r1} ${r1} 0 ${L} 0 ${pt(c, r1, a)}Z`; };
function ring(day, age) {
  const i0 = ORDER.indexOf(day), U = 2 * Math.PI / 108; let a = 0, o = '';
  for (let i = 0; i < 8; i++) {
    const k = ORDER[(i0 + i) % 8], b = a + P[k].yrs * U;
    o += `<path d="${arc(250, 150, 238, a, b)}" fill="${P[k].c}" stroke="${P[day].on}" stroke-width="2"/>`;
    let s = a; for (let j = 0; j < 8; j++) { const q = ORDER[(i0 + i + j) % 8], e = s + P[k].yrs * P[q].yrs / 108 * U; o += `<path d="${arc(250, 124, 145, s, e)}" fill="${P[q].c}"/>`; s = e; }
    const [x, y] = pt(250, 196, (a + b) / 2).split(' ');
    o += `<text x="${x}" y="${y}" text-anchor="middle" fill="${P[k].on}" font-size="${P[k].yrs < 8 ? 13 : 17}" font-weight="600"><tspan>${k === 'jup' ? 'พฤหัสฯ' : P[k].n}</tspan><tspan x="${x}" dy="19" font-size="14" font-weight="500">${P[k].yrs} ปี</tspan></text>`;
    a = b;
  }
  const on = P[day].on, live = age !== null && age >= 0 && age < 108;
  if (live) { const g = age * U; o += `<path d="M${pt(250, 112, g)}L${pt(250, 246, g)}" stroke="${on}" stroke-width="7" stroke-linecap="round"/><path d="M${pt(250, 112, g)}L${pt(250, 246, g)}" stroke="${on === '#fff' ? '#17161a' : '#fff'}" stroke-width="3" stroke-linecap="round"/>`; }
  o += `<text x="250" y="${live ? 236 : 246}" text-anchor="middle" fill="${on}" font-size="${P[day].day.length > 14 ? 21 : 28}" font-weight="700">${P[day].day}</text><text x="250" y="274" text-anchor="middle" fill="${on}" font-size="18">${live ? 'อายุ ' + Math.floor(age) + ' ปี' : 'วันนี้'}</text>`;
  $('ring').innerHTML = o;
  document.documentElement.style.setProperty('--c', P[day].c); document.documentElement.style.setProperty('--on', on);
}

// ---------- ฟอร์ม ----------
$('mm').innerHTML = '<option value="">เดือน</option>' + MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
$('pv').innerHTML = PROV.map(p => `<option>${p.n}</option>`).join('');
const FIELDS = ['nm','dd','mm','yy','tt','pv'];
function form() {
  let y = +$('yy').value; if (y >= 2400) y -= 543;
  const m = +$('mm').value, d = +$('dd').value, dt = new Date(Date.UTC(y, m - 1, d));
  const ok = $('yy').value.length === 4 && y >= 1920 && m && d && dt.getUTCDate() === d && dt.getTime() - 7 * 36e5 <= Date.now();
  const raw = $('tt').value.trim().replace('.', ':'), q = /^(\d{1,2}):?(\d{2})$/.exec(raw);
  const time = !$('nt').checked && q && +q[1] < 24 && +q[2] < 60 ? q[1].padStart(2, '0') + ':' + q[2] : null;
  return {y, m, d, date: ok ? `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` : null, time};
}
function live() {
  $('err').textContent = '';
  store.draft = Object.fromEntries(FIELDS.map(i => [i, $(i).value])); store.draft.nt = $('nt').checked; save();
  $('tt').disabled = $('pv').disabled = $('nt').checked;
  const f = form(); if (f.date) ring(birthPlanet(f.y, f.m, f.d, f.time), ageAt(Date.UTC(f.y, f.m - 1, f.d), Date.now()));
}
FIELDS.forEach(i => { if (store.draft[i]) $(i).value = store.draft[i]; }); $('nt').checked = !!store.draft.nt;
$('f').addEventListener('input', live);
$('f').addEventListener('submit', e => {
  e.preventDefault(); const f = form(), nm = $('nm').value.trim();
  const bad = !nm ? ['nm', 'ใส่ชื่อเล่นก่อน'] : !f.date ? ['dd', 'ตรวจวันเกิดอีกครั้ง ปีใส่เป็น พ.ศ. 4 หลัก'] : !$('nt').checked && !f.time ? ['tt', 'ใส่เวลาแบบ 09:30 หรือติ๊กว่าไม่ทราบเวลา'] : null;
  $('err').textContent = bad ? bad[1] : ''; if (bad) return $(bad[0]).focus();
  const pv = PROV.find(p => p.n === $('pv').value), id = [nm, f.date, f.time, f.time ? pv.n : ''].join('|');
  let p = store.people.find(x => x.id === id);
  if (!p) { p = {id, name:nm, date:f.date, time:f.time, lat:pv.lat, lon:pv.lon, ticks:{}}; store.people.unshift(p); store.people.length = Math.min(store.people.length, 12); }
  store.draft = {}; store.cur = id; save(); show(p); $('you').scrollIntoView();
});

// ---------- ผลดวง ----------
const nowEv = r => r.evs.filter(v => v.s <= r.now && r.now < v.e);
const next = (r, f, n = 1) => r.evs.filter(v => v.s > r.now && f(v)).slice(0, n);
// ผู้ใช้อายุต่ำกว่า 18 เห็นช่วงหลังอายุ 18 เฉพาะประโยคคู่ดาว ซึ่งใช้ได้ทุกวัย
const subText = (r, v) => {
  const s = stageOf(v.age), pair = PAIR[v.main][v.k];
  if (v.age < 5) return BABY[v.k];
  if (r.minor && s > 1) return pair;
  return [pair, SUB[v.k][s], ROLE[r.role[v.k]][s < 2 ? 0 : s < 4 ? 1 : 2]].join('<br>');
};
const tryText = (r, v) => TRY[v.k][r.minor || v.age < 18 ? 0 : 1];
const list = l => l.length < 3 ? l.join('และ') : l.slice(0, -1).join(' ') + ' และ' + l.at(-1); // ก ข และค
const good = r => r.best.why.length ? '<br>เรื่องที่ดีเป็นพิเศษคือ' + list(r.best.why.slice(0, 3)) : '';
const tip = t => `<br><b class="try">ลองทำ:</b> ${t}`;
const best = r => `พ.ศ. ${r.best.y + 543}`;
function sum(r) {
  const n = nowEv(r), hard = n.find(v => v.good < 0), ok = n.find(v => v.good > 0), nx = next(r, v => v.good > 0)[0];
  const say = nm => r.asc === null ? `จริง ๆ แล้ว${nm}${SIGNS[r.moon][2]}` : `คนอื่นมองว่า${nm}${SIGNS[r.ref][1]} แต่จริง ๆ แล้ว${SIGNS[r.moon][2]}`;
  const F = [];
  if (r.main) F.push(['ช่วงใหญ่ของชีวิตตอนนี้', `ดาว${P[r.main.k].n}เสวยอายุ`, `${MAIN[r.main.k]}<br>ไปจนถึง ${my(r.main.e)}`]);
  if (r.sub) F.push(['ตอนนี้', `ดาว${P[r.sub.k].n}แทรก ถึง ${my(r.sub.e)}`, subText(r, r.sub) + tip(tryText(r, r.sub))]);
  if (ok) F.push(['เรื่องดีตอนนี้', ok.t, `ไปจนถึง ${my(ok.e)}${tip(ok.adv)}`]);
  if (hard) F.push(['เรื่องที่ต้องดูแล', hard.t, `น่าจะดีขึ้นประมาณ ${my(hard.e)}${tip(hard.adv)}`]);
  if (nx) F.push(['เรื่องดีที่กำลังจะมา', nx.t, `เริ่มประมาณ ${my(nx.s)}${tip(nx.adv)}`]);
  if (r.age < 80) F.push(['ปีที่น่าจะดีที่สุด', `${best(r)} ตอนอายุ ${r.best.y - +r.p.date.slice(0, 4)}`, 'มีเรื่องดีเข้ามามากที่สุดใน 10 ปีข้างหน้า' + good(r)]);
  r.head = say('คุณ'); r.facts = F;
  $('sum').innerHTML = `${r.p.sample ? '<p class="sm">ผลตัวอย่าง: มะลิ (ชื่อสมมุติ) เกิด 15 พ.ค. 2533 เวลา 09:30 กรุงเทพฯ ใส่วันเกิดของคุณด้านบนเพื่อดูของตัวเอง</p>' : ''}<p class="big">${say('คุณ' + esc(r.p.name))}</p><div class="facts">${F.map(f => `<div><h3>${f[0]}</h3><b>${f[1]}</b><p>${f[2]}</p></div>`).join('')}</div>`;
}
const STG = ['วัยเด็ก','วัยรุ่น','อายุ 18–29 ปี','อายุ 30–44 ปี','อายุ 45–59 ปี','อายุ 60 ปีขึ้นไป'];
const fit = (id, lab) => `<button class="fit" data-t="${id}" aria-pressed="${!!R.p.ticks[id]}" aria-label="ตรง: ${lab}">${R.p.ticks[id] ? 'ตรงแล้ว' : 'ตรง'}</button>`;
function past(r) {
  let st = -1, o = '';
  r.subs.filter(v => v.s < r.now).forEach((v, i, all) => {
    const s = stageOf(v.age), end = all[i + 1]?.s ?? Infinity, small = v.age < 5;
    if (s !== st) { st = s; o += `<h3 class="st">${STG[s]}</h3>`; }
    const ev = small ? [] : r.evs.filter(e => e.s >= v.s && e.s < end && e.s < r.now);
    o += `<div class="it" style="${css(v.k)}"><div class="d">${span(v)}<span>${ages(r, v)}${v.e > r.now ? ' ตอนนี้' : ''}</span></div><i></i><div class="x"><p>${subText(r, v)}${small ? '<br><small>ตอนนั้นยังเล็กมาก ลองถามคนที่บ้านดู</small>' : ''}</p>${ev.map(e => `<div class="ev"><p><b>${e.t}</b><small>${span(e)}</small></p>${fit(e.key + '@' + my(e.s), e.t)}</div>`).join('')}</div>${small ? '' : fit('sub@' + my(v.s), span(v))}</div>`;
  });
  $('tl').innerHTML = o; score();
}
function score() {
  const all = [...$('tl').querySelectorAll('.fit')], n = all.filter(b => b.getAttribute('aria-pressed') === 'true').length;
  $('score').innerHTML = `ตรง ${n} จาก ${all.length} ข้อ<progress max="${all.length || 1}" value="${n}" aria-label="จำนวนข้อที่ตรง"></progress>`;
}
$('tl').addEventListener('click', e => {
  const b = e.target.closest('.fit'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true';
  if (on) R.p.ticks[b.dataset.t] = 1; else delete R.p.ticks[b.dataset.t];
  b.setAttribute('aria-pressed', on); b.textContent = on ? 'ตรงแล้ว' : 'ตรง'; score(); save();
});

let bars = [];
function life(r) {
  const max = 90, X = t => Math.min(100, (t - r.born) / YR / max * 100); bars = [];
  const btn = (v, sty, tx, info) => { bars.push(info); return `<button data-b="${bars.length - 1}" style="left:${X(v.s)}%;width:${X(v.e) - X(v.s)}%;${sty}" aria-label="${info.replace(/<[^>]+>/g, '')}">${tx}</button>`; };
  const now = r.age < max ? `<i class="now" style="left:${X(r.now)}%"></i>` : '';
  const row = (n, h, c = '') => `<div class="lr"><b>${n}</b><div class="tr ${c}">${h}${now}</div></div>`;
  const y0 = +r.p.date.slice(0, 4);
  let o = row('พ.ศ.', [1, 2, 3, 4, 5, 6, 7, 8].map(i => `<span style="left:${i * 10 / max * 100}%">${y0 + i * 10 + 543}</span>`).join(''));
  o += row('อายุ', [1, 2, 3, 4, 5, 6, 7, 8].map(i => `<span style="left:${i * 10 / max * 100}%">${i * 10}</span>`).join(''));
  o += row('ดาวเสวยอายุ', r.mains.filter(v => ageAt(r.born, v.s) < max).map(v => btn(v, css(v.k), P[v.k].n, `<b>ดาว${P[v.k].n}เสวยอายุ</b><br>${span(v)}<br>${MAIN[v.k]}`)).join(''), 'm');
  const CC = {'ช่วงเหนื่อย':'sat','งานหนัก':'sat','บ้านต้องดูแล':'sat','รักต้องปรับ':'sat','เห็นผลดี':'merc','การงาน':'jup','การเงิน':'jup','ความรัก':'mars','บ้าน':'venus','เดินทาง':'venus'};
  for (const n of ROWS) if (!r.minor || !['การเงิน', 'ความรัก', 'รักต้องปรับ'].includes(n)) o += row(n, r.evs.filter(v => v.row === n && v.age < max).map(v => btn(v, css(CC[n]), '', `<b>${v.t}</b><br>${span(v)} (${ages(r, v)})${tip(v.adv)}`)).join(''));
  $('life').innerHTML = o;
  const i = r.mains.indexOf(r.main); $('pick').innerHTML = i >= 0 && r.age < max ? bars[i] : 'กดที่แถบเพื่ออ่าน';
  $('ls').scrollLeft = Math.max(0, r.age / max * 780 - 180);
}
$('life').addEventListener('click', e => { const b = e.target.closest('button'); if (b) $('pick').innerHTML = bars[b.dataset.b]; });

const pills = (el, list, cur) => { $(el).innerHTML = list.map(([v, n]) => `<button class="pill" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${n}</button>`).join(''); };
function ahead(r) {
  pills('span', [[3, '3 ปี'], [10, '10 ปี'], [90, 'ทั้งหมด']], spanY);
  pills('area', [['all', 'ทุกเรื่อง'], ...Object.entries(AREAS).filter(([k]) => !r.minor || (k !== 'love' && k !== 'money'))], area);
  const end = r.now + spanY * YR;
  const l = [...r.evs.filter(v => v.e > r.now && v.s < end).map(v => ({...v, c:v.good > 0 ? 'merc' : 'sat'})),
    ...r.subs.filter(v => v.s > r.now && v.s < end && v.age < 90).map(v => ({...v, a:'self', c:'', t:`ดาว${P[v.k].n}แทรก`, adv:subText(r, v), tip:tryText(r, v)}))]
    .filter(v => area === 'all' || v.a === area).sort((a, b) => a.s - b.s);
  $('next').innerHTML = l.map(v => `<div class="it" style="${v.c ? css(v.c) : '--p:var(--soft)'}"><div class="d">${v.s <= r.now ? 'ตอนนี้ – ' + my(v.e) : span(v)}<span>${ages(r, v)}</span></div><i></i><div class="x"><b>${v.t}</b>${v.tip ? `<p>${v.adv}</p>` : ''}<p><b class="try">ลองทำ:</b> ${v.tip || v.adv}</p></div><small style="padding:16px 0">${AREAS[v.a]}</small></div>`).join('') || '<p>ช่วงที่เลือกไม่มีเรื่องเด่นในหัวข้อนี้ ลองเลือกช่วงเวลาให้ยาวขึ้น</p>';
}
$('span').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { spanY = +b.dataset.v; ahead(R); } });
$('area').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { area = b.dataset.v; ahead(R); } });

function worklove(r) {
  $('worklove').hidden = r.minor; document.querySelector('nav a[href="#worklove"]').hidden = r.minor;
  $('lv').innerHTML = ['work', 'money', 'love'].map(a => {
    const g = r.evs.filter(v => v.a === a && v.good > 0 && v.age < 85), prev = g.filter(v => v.e <= r.now).at(-1), cur = g.filter(v => v.s <= r.now && v.e > r.now), nx = g.filter(v => v.s > r.now).slice(0, 4);
    const li = (n, v) => `<li><small>${n}</small><br><b>${span(v)}</b> ${ages(r, v)}<br>${v.t}</li>`;
    const h = [prev && li('ครั้งล่าสุด', prev), ...cur.map(v => li('ตอนนี้', v)), ...nx.map((v, i) => li(i ? 'ถัดไป' : 'ครั้งหน้า', v))].filter(Boolean).join('');
    return `<div><h3 class="st" style="margin-top:0">${AREAS[a]}</h3><ul>${h || '<li>ไม่มีช่วงเด่นในเรื่องนี้</li>'}</ul></div>`;
  }).join('');
}

const PL = [['Sun','sun'],['Moon','moon'],['Mars','mars'],['Mercury','merc'],['Jupiter','jup'],['Venus','venus'],['Saturn','sat'],['Rahu','rahu']];
function wheel(r) {
  let o = ''; const A = l => -rad(l); // ราศีเดินทวนเข็มนาฬิกา เมษอยู่บน
  for (let i = 0; i < 12; i++) {
    const a = A(i * 30 + 30), b = A(i * 30), md = A(i * 30 + 15), isA = r.asc !== null && i === r.ref;
    o += `<path d="${arc(240, 70, 236, a, b)}" fill="${isA ? 'var(--c)' : 'var(--fill)'}" stroke="var(--bg)" stroke-width="3"/>`;
    const [x, y] = pt(240, 214, md).split(' ');
    o += `<text x="${x}" y="${+y + 5}" text-anchor="middle" font-size="15" fill="${isA ? 'var(--on)' : 'var(--soft)'}">${SIGNS[i][0]}</text>`;
    const h = PL.filter(([b2]) => Math.floor(r.at[b2] / 30) === i); if (isA) h.unshift(['', 'asc']);
    h.forEach(([, k], j) => {
      const cols = h.length > 2 ? 2 : 1, rr = h.length === 1 ? 145 : 172 - Math.floor(j / cols) * 41, da = cols === 2 ? (j % 2 ? .125 : -.125) * 172 / rr : 0, [u, w] = pt(240, rr, md + da).split(' ');
      o += k === 'asc' ? `<text x="${u}" y="${+w + 8}" text-anchor="middle" font-size="25" font-weight="700" fill="var(--on)">ล</text>` : `<circle cx="${u}" cy="${w}" r="18" fill="${P[k].c}" stroke="var(--bg)" stroke-width="1.5"/><text x="${u}" y="${+w + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="${P[k].on}">${P[k].no}</text>`;
    });
  }
  o += `<text x="240" y="236" text-anchor="middle" font-size="17" font-weight="600" fill="var(--ink)">${r.asc === null ? 'ราศีจักร' : 'ลัคนา'}</text><text x="240" y="260" text-anchor="middle" font-size="17" fill="var(--ink)">${r.asc === null ? 'ไม่ใช้ลัคนา' : 'ราศี' + SIGNS[r.ref][0]}</text>`;
  $('wheel').innerHTML = o;
  const sg = b => Math.floor(r.at[b] / 30), tr = (n, s, x) => `<div class="trait"><small>${n}</small><b>ราศี${SIGNS[s][0]}</b>${x}</div>`;
  $('traits').innerHTML = (r.asc === null ? `<div class="trait"><small>ลัคนา</small><b>ต้องรู้เวลาเกิด</b>ไม่รู้ก็ไม่เป็นไร ส่วนอื่นยังดูได้ตามปกติ</div>` : tr('ลัคนา: คนอื่นมองว่าคุณ', r.ref, SIGNS[r.ref][1])) + tr('ดวงจันทร์: จริง ๆ แล้วคุณ', r.moon, SIGNS[r.moon][2] + (r.moonSure ? '' : '<br><small>วันเกิดคุณดวงจันทร์ย้ายราศีพอดี ถ้ารู้เวลาเกิดจะแม่นขึ้น</small>')) + tr('ดวงอาทิตย์: สิ่งที่ทำให้คุณมีแรง', sg('Sun'), SIGNS[sg('Sun')][3])
    + `<details><summary>ตำแหน่งดาวทั้งหมด</summary><table><tr><th>ดาว</th><th>ราศี</th><th>องศา</th><th>${r.asc === null ? '' : 'ภพ'}</th></tr>${PL.map(([b, k]) => `<tr><td>${P[k].no} ${P[k].n}</td><td>${SIGNS[sg(b)][0]}</td><td>${Math.floor(r.at[b] % 30)}°</td><td>${r.asc === null ? '' : HOUSES[mod(sg(b) - r.ref, 12)]}</td></tr>`).join('')}</table></details>`;
}

function qa(r) {
  const cur = nowEv(r), no = 'ยังไม่มีช่วงที่เด่นเป็นพิเศษ ขึ้นอยู่กับการลงมือทำของคุณ';
  const w = keys => {
    const c = cur.find(v => keys.includes(v.key)), x = next(r, v => keys.includes(v.key))[0], o = [];
    if (c) o.push(`ช่วงนี้ดีอยู่แล้ว ไปจนถึง ${my(c.e)}`, c.t);
    if (x) o.push(`${c ? 'รอบต่อไปคือ' : 'ช่วงที่น่าจะดีคือ'} ${span(x)} (${ages(r, x)})`, x.t);
    return (o.join('<br>') || no) + (c || x ? tip((c || x).adv) : '');
  };
  const hard = cur.filter(v => v.good < 0), hn = next(r, v => v.key === 'heavy')[0];
  const Q = [['ทำไมช่วงนี้เหนื่อยจัง', hard.length ? hard.map(v => `${v.t}<br>น่าจะดีขึ้นประมาณ ${my(v.e)}${tip(v.adv)}`).join('<br>') : `ตามดวงแล้วไม่ใช่ช่วงที่หนัก ถ้าเหนื่อยอยู่ลองพักผ่อนให้มากขึ้น${hn ? `<br>ช่วงที่อาจเหนื่อยกว่าปกติคือ ${span(hn)}` : ''}`]];
  if (r.age >= 18) Q.push(['งานจะดีขึ้นเมื่อไร', w(['j10'])], ['เมื่อไรเงินจะคล่อง', w(['j2', 'j11', 's11'])], ['จะเจอคนที่ใช่เมื่อไร', w(['j5'])], ['ความรักจะจริงจังเมื่อไร', w(['j7'])]);
  Q.push(['ย้ายบ้านหรือซ่อมบ้านช่วงไหนดี', w(['j4'])], ['จะได้เดินทางหรือเรียนเรื่องใหม่เมื่อไร', w(['j9'])]);
  const mt = r.ring[6], sm = r.subs.find(v => v.s > r.now && v.k === mt);
  Q.push(['ใครจะช่วยเราได้', `ผู้ใหญ่ รุ่นพี่ หรือคนที่มีประสบการณ์มากกว่าคุณ${sm ? `<br>ช่วงที่จะมีคนช่วยเป็นพิเศษคือ ${span(sm)}` : ''}`]);
  if (r.age < 80) Q.push(['ปีไหนดีที่สุดใน 10 ปีนี้', `${best(r)} มีเรื่องดีเข้ามามากที่สุด${good(r)}`]);
  $('qa').innerHTML = Q.map(([q, a], i) => `<details${i < 2 ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('');
}
function lucky(r) {
  $('lk').textContent = `คุณเกิด${P[r.day].day} เลขประจำตัวคือ ${P[r.day].no} ด้านล่างคือสีที่เหมาะกับคนเกิดวันนี้`;
  $('sw').innerHTML = [[3, 'ศรี', r.minor ? 'เรื่องดี ๆ และความเอ็นดู' : 'เงินและเสน่ห์'], [2, 'เดช', 'เพิ่มความมั่นใจ'], [6, 'มนตรี', 'ผู้ใหญ่เอ็นดู'], [7, 'กาลกิณี', 'สีที่ควรเลี่ยง']].map(([i, n, u]) => { const k = r.ring[i]; return `<div style="${css(k)}"><b>สี${P[k].col}</b>${u} (${n})<span>${P[k].day} เลข ${P[k].no}</span></div>`; }).join('');
}

function who() {
  const l = [...store.people, ...(R.p.sample || !store.people.length ? [SAMPLE] : [])];
  $('who').innerHTML = l.length < 2 && R.p.sample ? '' : l.map(p => `<button class="pill" data-id="${esc(p.id)}" aria-pressed="${p === R.p}">${esc(p.name)}${p.sample ? ' (ตัวอย่าง)' : ''}</button>`).join('') + (R.p.sample ? '' : '<button class="pill" id="del">ลบคนนี้</button>');
}
$('who').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'del') { if (b.dataset.y) { store.people = store.people.filter(p => p !== R.p); store.cur = store.people[0]?.id; save(); try { localStorage.removeItem('sendao-duo'); } catch {} show(store.people[0] || SAMPLE); } else { b.dataset.y = 1; b.textContent = 'กดอีกครั้งเพื่อลบ'; } return; }
  const p = store.people.find(x => x.id === b.dataset.id) || SAMPLE; store.cur = p.id; save(); show(p);
});
function show(p) {
  R = read(p); if (R.minor && (area === 'love' || area === 'money')) area = 'all'; ring(R.day, R.age); who(); sum(R); past(R); life(R); ahead(R); worklove(R); wheel(R); qa(R); lucky(R); $('msg').textContent = '';
}

// ---------- แชร์ ----------
$('copy').addEventListener('click', async () => {
  const s = [`${R.p.name} เกิด${P[R.day].day}`, R.head, ...R.facts.map(f => `${f[0]}: ${f[1]}`)].join('\n');
  try { await navigator.clipboard.writeText(s); $('msg').textContent = 'คัดลอกแล้ว'; } catch { $('msg').textContent = 'คัดลอกไม่ได้ในเบราว์เซอร์นี้'; }
});
function draw() {
  const c = document.createElement('canvas'), g = c.getContext('2d'), k = P[R.day]; c.width = 1080; c.height = 1350;
  const F = 'Anuphan,"Noto Sans Thai",sans-serif', seg = new Intl.Segmenter('th', {granularity:'word'});
  const txt = (s, y, z, w) => { g.font = `${w} ${z}px ${F}`; let l = ''; for (const {segment:x} of seg.segment(s)) { if (g.measureText(l + x).width > 920) { g.fillText(l, 80, y); y += z * 1.45; l = ''; } l += x; } g.fillText(l, 80, y); return y + z * 1.45; };
  g.fillStyle = k.c; g.fillRect(0, 0, 1080, 1350);
  let x = 0; for (const q of R.ring) { const w = P[q].yrs / 108 * 1080; g.fillStyle = P[q].c; g.fillRect(x, 0, w + 1, 90); x += w; }
  g.fillStyle = k.on; g.fillRect(0, 90, 1080, 6); g.fillRect(Math.min(107, R.age) / 108 * 1080 - 5, 0, 10, 130);
  let y = txt(R.p.name, 240, 84, 700); y = txt(`${k.day} ${R.main ? P[R.main.k].n + 'เสวยอายุ' : ''}`, y - 20, 38, 500); y = txt(R.head, y + 30, 52, 600) + 20;
  for (const f of R.facts.slice(-3)) { y = txt(f[0], y, 30, 400); y = txt(f[1], y, 42, 600) + 16; }
  g.font = `600 32px ${F}`; g.fillText('เส้นดาวชีวิต', 80, 1290); return c;
}
const cardFile = async () => { await document.fonts.ready; return new Promise(r => draw().toBlob(r, 'image/png')); };
const cardBtn = send => { $('card').hidden = false; $('card').addEventListener('click', async () => {
  try { await send(await cardFile()); $('msg').textContent = 'สร้างรูปแล้ว'; } catch { $('msg').textContent = 'ยังไม่ได้บันทึกรูป'; }
}); };
if (window.claude?.use) claude.use('downloads').then(d => { if (d) cardBtn(b => d.save({filename:'sendao.png', data:b})); }).catch(() => {});
else cardBtn(async b => { // เว็บทั่วไป เช่น GitHub Pages: มือถือเปิดหน้าต่างแชร์ คอมดาวน์โหลดไฟล์
  const f = new File([b], 'sendao.png', {type:'image/png'});
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({files:[f]})) return navigator.share({files:[f]});
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'sendao.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
});
globalThis.__draw = draw;

show(store.people.find(p => p.id === store.cur) || SAMPLE);
if (FIELDS.some(i => i !== 'pv' && $(i).value)) live(); else $('tt').disabled = $('pv').disabled = $('nt').checked;
}
