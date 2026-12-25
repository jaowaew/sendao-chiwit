{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const my = t => { const d = new Date(t + 7 * 36e5); return MS[d.getUTCMonth()] + ' ' + (d.getUTCFullYear() + 543); };
// คนที่สองอยู่ตำแหน่งไหนในทักษาของคนแรก: [ระดับ 1-3, ประโยคต่อจาก "สำหรับ ก แล้ว ข"]
const DAYFIT = {
  'บริวาร':[3,'เหมือนคนในครอบครัว อยู่ด้วยแล้วเป็นกันเอง'],
  'อายุ':[3,'เป็นคนที่อยู่ด้วยแล้วสบายใจ และช่วยให้ใช้ชีวิตเป็นระเบียบขึ้น'],
  'เดช':[2,'เป็นคนที่ทำให้มั่นใจขึ้น แต่บางครั้งก็แข่งกันเอง'],
  'ศรี':[3,'เป็นคนที่นำเรื่องดี ๆ และเสียงหัวเราะเข้ามา'],
  'มูละ':[3,'เป็นคนที่พึ่งพาได้ และช่วยกันสร้างฐานะได้ดี'],
  'อุตสาหะ':[2,'เป็นคนที่ผลักดันให้ขยัน บางครั้งอาจรู้สึกเหนื่อยไปบ้าง'],
  'มนตรี':[3,'เป็นคนที่คอยช่วยและให้คำแนะนำดี ๆ'],
  'กาลกิณี':[1,'เป็นคนที่คิดต่างกันมาก ต้องใจเย็นและฟังกันให้จบ'],
};
// ระยะราศีของดาวสองคน: s เหมือนกัน e เข้ากันง่าย n ต่างกันเล็กน้อย f ขัดกันบ้าง a ต้องปรับ o ตรงข้าม
const DIST = ['s','n','e','f','e','a','o'], LV = {s:3, e:3, n:2, o:2, f:1, a:1};
const TOPIC = {
  Moon:{nm:'ความรู้สึก', s:'รู้สึกคล้ายกัน แค่มองหน้าก็พอเดาออกว่าอีกคนคิดอะไร', e:'เข้าใจความรู้สึกกันง่าย เวลาทุกข์ใจปลอบกันได้ดี', n:'แสดงความรู้สึกไม่เหมือนกัน แต่ถ้าอธิบายก็เข้าใจกัน', f:'น้อยใจกันง่าย เพราะต้องการการดูแลคนละแบบ', a:'บางครั้งไม่รู้ว่าอีกคนกำลังเสียใจ', o:'นิสัยตรงข้ามกัน จึงช่วยเติมส่วนที่อีกคนขาด', tip:'ถามกันตรง ๆ ว่าตอนเสียใจอยากให้ช่วยแบบไหน'},
  Mercury:{nm:'การพูดคุย', s:'คุยกันถูกคอ คิดเร็วไปในทางเดียวกัน', e:'คุยกันได้นาน และรับฟังความเห็นของกัน', n:'คุยกันคนละจังหวะ คนหนึ่งเร็ว อีกคนช้า', f:'เถียงกันบ่อย เพราะต่างคนต่างมีเหตุผล', a:'พูดเรื่องเดียวกัน แต่มักเข้าใจไม่ตรงกัน', o:'มองคนละมุม คุยกันแล้วได้ความคิดใหม่', tip:'ทวนสิ่งที่อีกคนพูดก่อนตอบ จะช่วยลดการเข้าใจผิด'},
  Sun:{nm:'การใช้ชีวิต', s:'ชอบอะไรคล้ายกัน แต่ระวังอยากเป็นผู้นำทั้งคู่', e:'ใช้ชีวิตไปด้วยกันได้ง่าย และช่วยให้อีกคนเก่งขึ้น', n:'ชอบไม่เหมือนกัน แต่ชวนกันลองของใหม่ได้', f:'อยากทำตามแบบของตัวเองทั้งคู่', a:'เวลาและนิสัยประจำวันไม่ค่อยตรงกัน', o:'ต่างกันมาก แต่แบ่งหน้าที่กันได้ดี', tip:'แบ่งให้ชัดว่าเรื่องไหนใครเป็นคนตัดสินใจ'},
  Venus:{nm:'การแสดงความรัก', love:1, s:'แสดงความรักแบบเดียวกัน จึงรู้สึกได้ง่ายว่าถูกรัก', e:'เอาใจกันถูก และมีความสุขกับเรื่องเล็ก ๆ ด้วยกัน', n:'แสดงความรักคนละแบบ แต่เรียนรู้กันได้', f:'คนหนึ่งอยากได้คำพูด อีกคนอาจถนัดแสดงด้วยการกระทำ', a:'รักกันแต่บางครั้งอีกคนไม่รู้', o:'ดึงดูดกันเพราะต่างกัน', tip:'บอกกันว่าทำแบบไหนแล้วรู้สึกว่าถูกรัก'},
};
const MODE = {
  love:{n:'คนรัก', good:['j5','j7'], hard:['heavy','s7'], g:'เหมาะกับการคุยเรื่องอนาคตหรือเริ่มเรื่องสำคัญด้วยกัน'},
  friend:{n:'เพื่อน', good:['j9','j11'], hard:['heavy'], g:'เหมาะกับการไปเที่ยวหรือเรียนอะไรใหม่ ๆ ด้วยกัน'},
  work:{n:'คนทำงานด้วยกัน', good:['j10','j11','s6'], hard:['heavy','s10'], g:'เหมาะกับการเริ่มงานหรือโครงการด้วยกัน'},
};
const LAB = ['', 'ต้องปรับกันมากหน่อย', 'ปรับกันนิดหน่อย', 'เข้ากันง่าย'];
let mode = 'love', last = null;

const box = (i, w) => `<fieldset id="s${i}"><legend>${w}</legend><div class="sv" id="sv${i}" hidden><label for="p${i}">เลือกคนที่บันทึกไว้</label><select id="p${i}"></select></div><div><label for="n${i}">ชื่อเล่น</label><input id="n${i}" maxlength="20" autocomplete="off"></div>
<div><span class="lb">วันเกิด</span><div class="r3"><input id="d${i}" inputmode="numeric" maxlength="2" placeholder="วัน" aria-label="วันที่เกิดของ${w}"><select id="m${i}" aria-label="เดือนเกิดของ${w}"><option value="">เดือน</option>${MONTHS.map((m, k) => `<option value="${k + 1}">${m}</option>`).join('')}</select><input id="y${i}" inputmode="numeric" maxlength="4" placeholder="พ.ศ." aria-label="ปีเกิดของ${w}"></div></div>
<div><label for="t${i}">เวลาเกิด (ไม่รู้เว้นว่างได้)</label><input id="t${i}" inputmode="numeric" maxlength="5" placeholder="เช่น 09:30"></div></fieldset>`;
$('people').innerHTML = box(1, 'คนที่ 1') + box(2, 'คนที่ 2');
const fill = (i, v) => ['n','d','m','y','t'].forEach((k, j) => { $(k + i).value = v[j]; });
// คนที่บันทึกไว้จากหน้าหลัก และคู่ล่าสุดที่ดู เก็บในเครื่องนี้เท่านั้น
const load = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const home = load('sendao1'), saved = Array.isArray(home.people) ? home.people : [], pair = load('sendao-duo').pair;
const put = (i, p) => { const [y, m, d] = p.date.split('-').map(Number); fill(i, [p.name, d, m, y + 543, p.time || '']); };
if (saved.length) [1, 2].forEach(i => {
  $('sv' + i).hidden = false;
  $('p' + i).innerHTML = '<option value="">พิมพ์เอง</option>' + saved.map((p, k) => `<option value="${k}">${esc(p.name)}</option>`).join('');
  $('p' + i).addEventListener('change', e => { if (e.target.value !== '') put(i, saved[e.target.value]); else fill(i, ['', '', '', '', '']); });
  ['n','d','m','y','t'].forEach(k => $(k + i).addEventListener('input', () => { $('p' + i).value = ''; }));
});

function person(i) {
  const nm = $('n' + i).value.trim(), d = +$('d' + i).value, m = +$('m' + i).value, raw = $('t' + i).value.trim().replace('.', ':');
  let y = +$('y' + i).value; if (y >= 2400) y -= 543;
  const dt = new Date(Date.UTC(y, m - 1, d)), q = /^(\d{1,2}):?(\d{2})$/.exec(raw);
  if (!nm) return ['n' + i, `ใส่ชื่อคนที่ ${i} ก่อน`];
  if (!(y >= 1920 && m && d && dt.getUTCDate() === d && dt.getTime() <= Date.now())) return ['d' + i, `ตรวจวันเกิดคนที่ ${i} อีกครั้ง ปีใส่เป็น พ.ศ. 4 หลัก`];
  if (raw && !(q && +q[1] < 24 && +q[2] < 60)) return ['t' + i, `เวลาเกิดคนที่ ${i} ให้ใส่แบบ 09:30 หรือเว้นว่าง`];
  return {name:nm, date:`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, time:q ? q[1].padStart(2, '0') + ':' + q[2] : null, lat:13.75, lon:100.5};
}
// รวมช่วงที่ทับกันของหลายเหตุการณ์
const union = l => l.sort((a, b) => a.s - b.s).reduce((o, v) => { const z = o.at(-1); if (z && v.s <= z.e) z.e = Math.max(z.e, v.e); else o.push({s:v.s, e:v.e}); return o; }, []);
const meet = (A, B) => A.flatMap(a => B.map(b => ({s:Math.max(a.s, b.s), e:Math.min(a.e, b.e)}))).filter(v => v.e - v.s > 45 * DAY).sort((a, b) => a.s - b.s);

function show(A, B) {
  const minor = A.minor || B.minor; if (minor && mode === 'love') mode = 'friend';
  $('mode').innerHTML = Object.entries(MODE).filter(([k]) => !minor || k === 'friend').map(([k, v]) => `<button class="pill" data-v="${k}" aria-pressed="${k === mode}">${v.n}</button>`).join('');
  const M = MODE[mode], a = 'คุณ' + esc(A.p.name), b = 'คุณ' + esc(B.p.name);
  const T = Object.entries(TOPIC).filter(([, t]) => !t.love || mode === 'love').map(([k, t]) => {
    let g = mod(Math.floor(A.at[k] / 30) - Math.floor(B.at[k] / 30), 12); if (g > 6) g = 12 - g; const c = DIST[g];
    return {n:t.nm, lv:LV[c], x:t[c], tip:t.tip};
  });
  const ra = A.role[B.day], rb = B.role[A.day];
  const best = T.filter(t => t.lv === 3).map(t => t.n), hard = T.filter(t => t.lv === 1).map(t => t.n), join = l => l.length < 3 ? l.join('และ') : l.slice(0, -1).join(' ') + ' และ' + l.at(-1);
  const st = document.documentElement.style; [['a', A], ['b', B]].forEach(([k, r]) => { st.setProperty('--' + k, P[r.day].c); st.setProperty('--' + k + 'o', P[r.day].on); });
  const nm = s => { const t = [...s]; return esc(t.length > 11 ? t.slice(0, 10).join('') + '…' : s); };
  const fs = s => [...s].length > 7 ? 24 : 34;
  const same = A.day === B.day;
  $('pic').innerHTML = `<circle cx="205" cy="190" r="170" fill="var(--a)"/><circle cx="435" cy="190" r="170" fill="var(--b)" ${same ? 'stroke="var(--bo)" stroke-width="3"' : ''}/><path d="M320 64.800A170 170 0 0 1 320 315.200A170 170 0 0 1 320 64.800Z" fill="var(--ink)"/>
<text x="150" y="188" text-anchor="middle" fill="var(--ao)" font-size="${fs(A.p.name)}" font-weight="700">${nm(A.p.name)}</text><text x="150" y="218" text-anchor="middle" fill="var(--ao)" font-size="18">เกิดวัน${P[A.day].n}</text>
<text x="490" y="188" text-anchor="middle" fill="var(--bo)" font-size="${fs(B.p.name)}" font-weight="700">${nm(B.p.name)}</text><text x="490" y="218" text-anchor="middle" fill="var(--bo)" font-size="18">เกิดวัน${P[B.day].n}</text>
<text x="320" y="178" text-anchor="middle" fill="var(--bg)" font-size="17">เข้ากันง่าย</text><text x="320" y="222" text-anchor="middle" fill="var(--bg)" font-size="42" font-weight="700">${best.length}/${T.length}</text><text x="320" y="250" text-anchor="middle" fill="var(--bg)" font-size="17">เรื่อง</text>`;
  $('head').innerHTML = (best.length ? `${a}กับ${b}เข้ากันง่ายเรื่อง${join(best)}` : `${a}กับ${b}ต่างกันหลายเรื่อง แต่ปรับเข้าหากันได้`) + (hard.length ? ` ส่วนเรื่อง${join(hard)}ต้องปรับกันมากหน่อย` : '');
  $('day').innerHTML = [[a, b, ra], [b, a, rb]].map(([x, y, r], i) => `<div style="--p:var(--${i ? 'b' : 'a'});--q:var(--${i ? 'bo' : 'ao'})"><small>สำหรับ${x}</small><b>${y}${DAYFIT[r][1]}</b></div>`).join('');
  $('topics').innerHTML = T.map(t => `<div class="tp"><div><b>${t.n}</b><span class="m" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i <= t.lv ? 'on' : ''}"></i>`).join('')}</span><small>${LAB[t.lv]}</small></div><p>${t.x}${t.lv < 3 ? `<br><b>ลองทำ:</b> ${t.tip}` : ''}</p></div>`).join('');
  // ช่วงเวลา 10 ปี
  const t0 = A.now, t1 = t0 + 10 * YR, W = (r, ks) => union(r.evs.filter(v => ks.includes(v.key) && v.e > t0 && v.s < t1).map(v => ({s:Math.max(v.s, t0), e:Math.min(v.e, t1)})));
  const ga = W(A, M.good), gb = W(B, M.good), ha = W(A, M.hard), hb = W(B, M.hard), both = meet(ga, gb), low = meet(ha, hb);
  const X = t => (t - t0) / (t1 - t0) * 100, bar = (l, c) => l.map(v => `<i class="${c}" style="left:${X(v.s)}%;width:${X(v.e) - X(v.s)}%"></i>`).join('');
  const y0 = new Date(t0).getFullYear(), yrs = [1, 3, 5, 7, 9].map(k => `<span style="left:${X(Date.UTC(y0 + k, 0, 1))}%">${y0 + k + 543}</span>`).join('');
  const row = (n, h) => `<div class="lr"><b>${n}</b><div class="tr">${h}</div></div>`;
  $('time').innerHTML = row('พ.ศ.', yrs) + row(esc(A.p.name), bar(ga, 'g') + bar(ha, 'h')) + row(esc(B.p.name), bar(gb, 'g') + bar(hb, 'h')) + row('ดีพร้อมกัน', bar(both, 'x'));
  const sp = v => (v.s <= t0 ? 'ตอนนี้' : my(v.s)) + ' ถึง ' + my(v.e), li = (h, x) => `<div><h3>${h}</h3><p>${x}</p></div>`;
  $('when').innerHTML = li('ช่วงที่ดีพร้อมกัน', both.length ? both.slice(0, 3).map(v => `<b>${sp(v)}</b>`).join('<br>') + `<br>${M.g}` : 'ใน 10 ปีนี้ช่วงดีของสองคนไม่ตรงกัน ใครอยู่ในช่วงดีก็ช่วยดูแลอีกคนได้')
    + li('ช่วงที่ต้องดูแลกันมากขึ้น', low.length ? low.slice(0, 2).map(v => `<b>${sp(v)}</b>`).join('<br>') + '<br>เหนื่อยพร้อมกันทั้งคู่ เรื่องใหญ่ค่อยคุยตอนที่พักพอแล้ว' : 'ไม่มีช่วงที่เหนื่อยพร้อมกันนาน ๆ จึงผลัดกันช่วยได้');
  $('note').textContent = [A, B].some(r => !r.p.time) ? 'บางคนไม่ได้ใส่เวลาเกิด เรื่องความรู้สึกอาจคลาดเคลื่อนได้เล็กน้อย' : '';
}
function open2(A, B, eg) { const now = Date.now(); last = [read(A, now), read(B, now)]; show(...last); $('eg').hidden = !eg; }
function run(e) {
  e?.preventDefault(); const A = person(1), B = person(2), bad = [A, B].find(Array.isArray);
  $('err').textContent = bad ? bad[1] : ''; if (bad) return $(bad[0]).focus();
  try { localStorage.setItem('sendao-duo', JSON.stringify({pair:[A, B]})); } catch {}
  open2(A, B); if (e) $('res').scrollIntoView();
}
$('f').addEventListener('submit', run);
$('mode').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { mode = b.dataset.v; show(...last); } });
if (pair?.length === 2 && pair.every(p => p?.name && /^\d{4}-\d\d-\d\d$/.test(p.date))) { put(1, pair[0]); put(2, pair[1]); open2(...pair); }
else {
  const me = saved.find(p => p.id === home.cur); if (me) { put(1, me); $('p1').value = saved.indexOf(me); }
  open2({name:'มะลิ', date:'1990-05-15', time:'09:30', lat:13.75, lon:100.5}, {name:'ต้น', date:'1988-10-08', time:null, lat:13.75, lon:100.5}, true);
}
}
