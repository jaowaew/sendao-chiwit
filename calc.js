// การคำนวณดวง: ทักษาเสวยอายุ + ตำแหน่งดาวจริง (นิรายนะ ลาหิรี)
const DAY = 864e5, YR = 365.2425 * DAY;
const mod = (a, n) => ((a % n) + n) % n;
const rad = d => d * Math.PI / 180;

function lonSid(body, date) {
  const t = Astronomy.MakeTime(date), T = t.ut / 36525;
  const ay = 23.853 + 1.39697 * T;
  let l;
  if (body === 'Rahu') l = 125.04452 - 1934.136261 * T;
  else if (body === 'Moon') l = Astronomy.EclipticGeoMoon(t).lon;
  else if (body === 'Sun') l = Astronomy.SunPosition(t).elon;
  else l = Astronomy.Ecliptic(Astronomy.GeoVector(body, t, true)).elon;
  return mod(l - ay, 360);
}
function ascSid(date, lat, lon) {
  const t = Astronomy.MakeTime(date), T = t.ut / 36525;
  const r = rad(mod(Astronomy.SiderealTime(t) * 15 + lon, 360)), e = rad(23.4393 - 0.013 * T);
  const a = Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(rad(lat)) * Math.sin(e))) * 180 / Math.PI;
  return mod(a - 23.853 - 1.39697 * T, 360);
}
// วันเกิดแบบโหรไทย: เปลี่ยนวันตอน 06:00 และคืนวันพุธเป็นราหู
function birthPlanet(y, m, d, time) {
  let w = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const h = time ? +time.slice(0, 2) : 12;
  if (h < 6) w = mod(w - 1, 7);
  if (w === 3 && (h >= 18 || h < 6)) return 'rahu';
  return ['sun','moon','mars','merc','jup','venus','sat'][w];
}
const ageAt = (b, t) => (t - b) / YR;
const stageOf = a => a < 12 ? 0 : a < 18 ? 1 : a < 30 ? 2 : a < 45 ? 3 : a < 60 ? 4 : 5;

function read(p, now = Date.now()) {
  const [y, m, d] = p.date.split('-').map(Number);
  const [h, mi] = (p.time || '12:00').split(':').map(Number);
  const born = Date.UTC(y, m - 1, d, h - 7, mi), date = new Date(born);
  const day = birthPlanet(y, m, d, p.time), i0 = ORDER.indexOf(day);
  const ring = ORDER.map((_, i) => ORDER[(i0 + i) % 8]);
  const role = Object.fromEntries(ring.map((k, i) => [k, ROLES[i]]));

  // เสวยอายุและดาวแทรก
  const mains = [], subs = []; let t = born;
  for (const k of ring) {
    const s = t, mi0 = ORDER.indexOf(k);
    for (let i = 0; i < 8; i++) {
      const q = ORDER[(mi0 + i) % 8], e = t + P[k].yrs * P[q].yrs / 108 * YR;
      subs.push({k:q, main:k, s:t, e, age:ageAt(born, t)}); t = e;
    }
    mains.push({k, s, e:t});
  }

  const at = Object.fromEntries(['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu'].map(b => [b, lonSid(b, date)]));
  const asc = p.time ? ascSid(date, p.lat, p.lon) : null;
  const moon = Math.floor(at.Moon / 30), ref = asc === null ? moon : Math.floor(asc / 30);
  const m0 = Date.UTC(y, m - 1, d, -7), moonSure = !!p.time || Math.floor(lonSid('Moon', new Date(m0)) / 30) === Math.floor(lonSid('Moon', new Date(m0 + DAY)) / 30);

  // ดาวพฤหัสบดี/เสาร์จรรายครึ่งเดือน จนอายุ 90 ปี
  const step = 15 * DAY, n = Math.ceil(90 * YR / step), run = {};
  const hit = (key, time) => {
    const l = run[key] ||= [], z = l.at(-1);
    if (z && time - z.e < 300 * DAY) z.e = time + step; else l.push({s:time, e:time + step});
  };
  for (let i = 0; i < n; i++) {
    const time = born + i * step, dt = new Date(time);
    const j = mod(Math.floor(lonSid('Jupiter', dt) / 30) - ref, 12) + 1;
    const s = mod(Math.floor(lonSid('Saturn', dt) / 30) - moon, 12) + 1;
    if (EV['j' + j]) hit('j' + j, time);
    if (s === 12 || s < 3) hit('heavy', time); else if (EV['s' + s]) hit('s' + s, time);
  }
  const evs = [], minor = ageAt(born, now) < 18;
  for (const [k, l] of Object.entries(run)) l.forEach((r, i) => {
    const E = EV[k], age = ageAt(born, r.s);
    if (minor && (E.a === 'love' || E.a === 'money')) return; // ผู้ใช้อายุต่ำกว่า 18 ไม่แสดงความรักและการเงิน
    if ((E.a === 'love' && age < 18) || (E.a === 'work' && (age < 18 || age >= 70)) || (E.a === 'money' && age < 16)) return;
    evs.push({key:k, ...E, t:E.t[i % E.t.length], s:r.s, e:r.e, age});
  });
  evs.sort((a, b) => a.s - b.s);

  // ปีเด่นใน 10 ปีข้างหน้า: ให้คะแนนรายเดือน
  const RS = {'ศรี':2,'มนตรี':2,'เดช':1,'กาลกิณี':-2};
  const y0 = new Date(now).getFullYear() + 1, years = [];
  for (let q = y0; q < y0 + 10; q++) {
    let sc = 0; const why = new Set();
    for (let mm = 0; mm < 12; mm++) {
      const x = Date.UTC(q, mm, 15);
      for (const v of evs) if (v.s <= x && x < v.e) { sc += v.good; if (v.good > 0 && v.a !== 'self') why.add({far:'การเดินทาง', home:'บ้าน'}[v.a] || AREAS[v.a]); }
      const sb = subs.find(v => v.s <= x && x < v.e); if (sb) sc += RS[role[sb.k]] || 0;
    }
    years.push({y:q, sc, why:[...why]});
  }
  const best = years.reduce((a, b) => b.sc > a.sc ? b : a);
  return {p, born, now, minor, age:ageAt(born, now), day, ring, role, mains, subs, at, asc, moon, moonSure, ref, evs, best, years,
    main:mains.find(v => v.s <= now && now < v.e), sub:subs.find(v => v.s <= now && now < v.e)};
}
