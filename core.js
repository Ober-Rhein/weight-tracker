/* 体重热量追踪：计算逻辑（无 DOM，可在 Node 中测试） */
(function(root){
const pad = n => String(n).padStart(2, '0');
const ds = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dn = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const fromDn = n => { const d = new Date(n * 864e5); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); };
const today = () => ds(new Date());
const r5 = x => Math.round(x / 5) * 5;
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const KPK = 7700; // 每公斤体重约 7700 kcal
// 每日备注标签；WATER 里的会让体重因水分/钠短期上涨
const TAGS = ['训练', '外食', '喝酒', '高盐', '睡得差', '生理期', '压力大'];
const WATER = ['外食', '喝酒', '高盐', '生理期'];
const cleanTags = t => Array.isArray(t) ? TAGS.filter(x => t.includes(x)) : [];
const tagText = o => Object.entries(o || {}).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).map(([t, n]) => t + ' ' + n + ' 次').join('、');

const PROFILE = {sex: 'm', age: 30, height: 170};
const PHASE = {phase: 'cut', startWeight: 70, targetWeight: 66, startDate: '2026-01-01', endDate: null, weeks: 12,
  trainDays: 3.5, trainKcal: 400, steps: 8000, protein: 140, fat: 55, carbBase: 236, carbFloor: 130, adj: [], result: null, prompt: null, goalSeen: false};
const PROFILE_KEYS = Object.keys(PROFILE), PHASE_KEYS = Object.keys(PHASE);

const blank = () => ({v: 2, u: 0, profile: {...PROFILE}, phases: [], activeId: null, logs: {}, checks: {}});
const newId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const pick = (o, keys) => Object.fromEntries(keys.filter(k => o[k] != null).map(k => [k, o[k]]));

function cleanPhase(p){
  const o = {id: String(p.id || newId())};
  for(const k of PHASE_KEYS) o[k] = p[k] ?? PHASE[k];
  o.phase = o.phase === 'bulk' ? 'bulk' : 'cut';
  o.result = p.result && typeof p.result === 'object' ? {ok: !!p.result.ok, reason: String(p.result.reason || ''), at: String(p.result.at || '')} : null;
  o.goalSeen = !!p.goalSeen; o.lastReport = Number.isInteger(p.lastReport) ? p.lastReport : -1; o.prompt = typeof p.prompt === 'string' ? p.prompt : null;
  o.adj = Array.isArray(p.adj) ? p.adj.filter(a => a && Number.isInteger(a.wk)).map(a => ({wk: a.wk, prev: +a.prev, carbs: +a.carbs, why: String(a.why || ''), at: String(a.at || '')})) : [];
  return o;
}
// 兼容旧版（单一 settings）数据
function migrate(s){
  if(!s || typeof s !== 'object') return blank();
  const out = blank();
  out.u = s.u || 0;
  out.logs = s.logs && typeof s.logs === 'object' ? s.logs : {};
  out.checks = {};
  if(s.checks && typeof s.checks === 'object') for(const [k, c] of Object.entries(s.checks)) if(/^\d{4}-\d{2}-\d{2}$/.test(k) && c && typeof c === 'object') out.checks[k] = c.del ? {del: true, u: +c.u || 0} : {u: +c.u || 0};
  if(Array.isArray(s.phases)){
    out.profile = {...PROFILE, ...pick(s.profile || {}, PROFILE_KEYS)};
    out.phases = s.phases.map(cleanPhase);
    out.activeId = out.phases.some(p => p.id === s.activeId) ? s.activeId : null;
  } else if(s.settings){
    out.profile = {...PROFILE, ...pick(s.settings, PROFILE_KEYS)};
    const touched = (s.u || 0) > 0 || Object.keys(out.logs).length > 0;
    if(touched){ const p = cleanPhase({...s.settings, adj: s.adj, id: 'p1'}); out.phases = [p]; out.activeId = p.id; }
  }
  return out;
}

const active = st => st.phases.find(p => p.id === st.activeId) || null;
const full = (st, ph) => ph ? {...st.profile, ...ph} : null; // 计算用：阶段 + 个人资料

const rate = s => (s.targetWeight - s.startWeight) / Math.max(1, s.weeks);
const phaseEnd = s => s.endDate || fromDn(dn(s.startDate) + s.weeks * 7 - 1);

function tdeeOf(s){
  const w = s.startWeight;
  const bmr = 10 * w + 6.25 * s.height - 5 * s.age + (s.sex === 'f' ? -161 : s.sex === 'd' ? -78 : 5);
  return {bmr, tdee: bmr * 1.15 + s.steps * w * 0.0005 + s.trainDays * s.trainKcal / 7};
}
function recWeeks(s){
  const cut = s.phase !== 'bulk', w = s.startWeight;
  const recRate = (cut ? -0.005 : 0.0025) * w;
  return {recRate, recWeeks: Math.max(1, Math.ceil(Math.abs(s.targetWeight - w) / Math.abs(recRate)))};
}
function calc(s){
  const w = s.startWeight, cut = s.phase !== 'bulk';
  const {bmr, tdee} = tdeeOf(s);
  const rt = rate(s);
  const kcal = tdee + rt * KPK / 7;
  const p = r5(w * (cut ? 2.0 : 1.8)), f = r5(w * (cut ? 0.8 : 1.0));
  const c = Math.max(0, Math.round((kcal - p * 4 - f * 9) / 4));
  const pct = Math.abs(rt) / w * 100;
  let warn = '';
  if(cut && pct > 1) warn = '计划速度超过每周体重的 1%，肌肉流失风险较高，建议延长时间。';
  else if(!cut && pct > 0.5) warn = '增重速度超过每周体重的 0.5%，脂肪增加会偏多，建议延长时间。';
  if(cut && kcal < bmr) warn = (warn ? warn + ' ' : '') + '推荐摄入低于基础代谢，建议放慢速度。';
  return {bmr: Math.round(bmr), tdee: Math.round(tdee), ...recWeeks(s), rate: rt, kcal: Math.round(p * 4 + f * 9 + c * 4), p, f, c, warn};
}
const carbsFromKcal = (kcal, p, f) => Math.max(0, Math.round((kcal - p * 4 - f * 9) / 4));

// 每天统一目标（不区分训练日/休息日）
function dayTarget(s, carbs){
  const c = carbs ?? s.carbBase;
  return {c, p: s.protein, f: s.fat, kcal: Math.round(c * 4 + s.protein * 4 + s.fat * 9)};
}

const entries = logs => Object.entries(logs).filter(([, l]) => l && !l.del).sort((a, b) => a[0] < b[0] ? -1 : 1);

function rolling(logs){
  const E = entries(logs).filter(([, l]) => l.w != null).map(([k, l]) => [dn(k), l.w, k]);
  return E.map(([t, , k], i) => { const win = []; for(let j = i; j >= 0 && E[j][0] > t - 7; j--) win.push(E[j][1]); return [k, mean(win)]; });
}

function carbsForWeek(s, i){
  let v = null;
  for(const a of s.adj) if(a.wk <= i) v = a.carbs;
  if(v != null) return v;
  const next = s.adj.find(a => a.wk > i);
  return next ? next.prev : s.carbBase;
}

function weeks(s, logs){
  const st = dn(s.startDate), rt = rate(s), now = dn(today());
  const endN = s.endDate ? dn(s.endDate) : Infinity;
  const map = {};
  for(const [k, l] of entries(logs)){
    const t = dn(k); if(t < st || t > endN) continue;
    const i = Math.floor((t - st) / 7);
    const m = map[i] ||= {w: [], k: [], c: [], t: {}};
    for(const tg of l.tags || []) m.t[tg] = (m.t[tg] || 0) + 1;
    if(l.w != null) m.w.push(l.w); if(l.kcal != null) m.k.push(l.kcal); if(l.c != null) m.c.push(l.c);
  }
  const lastDay = Math.min(now, endN);
  const maxI = Math.max(Math.floor((lastDay - st) / 7), ...Object.keys(map).map(Number), 0);
  const out = [];
  let prev = s.startWeight, prevI = -0.5; // 起始体重视为第 1 周前半周的参照
  for(let i = 0; i <= maxI; i++){
    const m = map[i] || {w: [], k: [], c: [], t: {}};
    const avg = mean(m.w), gap = i - prevI, carbs = carbsForWeek(s, i);
    const wEnd = Math.min(st + 7 * i + 6, endN);
    out.push({i, start: fromDn(st + 7 * i), end: fromDn(wEnd), n: m.w.length, avg,
      kcal: mean(m.k), c: mean(m.c), tags: m.t, water: WATER.reduce((a, x) => a + (m.t[x] || 0), 0), done: wEnd < now || (!!s.endDate && wEnd === endN),
      delta: avg != null ? avg - prev : null, expected: rt * gap, gap,
      planCarbs: carbs, planKcal: dayTarget(s, carbs).kcal});
    if(avg != null && m.w.length >= 2){ prev = avg; prevI = i; }
  }
  return out;
}

function status(s, w){
  if(w.avg == null) return {label: w.done ? '无数据' : '进行中', cls: ''};
  if(w.n < 3) return {label: '数据少', cls: 'wn'};
  const rt = rate(s), dir = Math.sign(rt) || -1, r = Math.abs(rt) || 0.1;
  const prog = w.delta * dir / w.gap;
  if(prog < r * 0.6) return {label: '偏慢', cls: 'bad'};
  if(prog > r * 2.2) return {label: '过快', cls: 'wn'};
  if(prog > r * 1.8) return {label: '略快', cls: 'ok'};
  return {label: '达标', cls: 'ok'};
}

// 下周建议。以计划每周变化 r 为基准：
//   进度 < 0.6r → 碳水朝目标方向调 20g；0.6r–2.2r → 保持；> 2.2r → 反向调 15g（> 3r 时 20g）
function advise(s, w){
  const rt = rate(s), dir = Math.sign(rt) || -1, r = Math.abs(rt) || 0.1;
  const cur = carbsForWeek(s, w.i), cut = dir < 0, plan = w.planKcal;
  const prog = w.delta * dir / w.gap;
  const progTxt = `朝目标方向每周 ${prog.toFixed(2)} kg，计划 ${r.toFixed(2)} kg`;
  const res = (step, text, short) => {
    let next = cur + step;
    if(cut && next < s.carbFloor) next = Math.max(s.carbFloor, Math.min(cur, next));
    if(next < 0) next = 0;
    if(cut && step < 0 && next === cur) return {cur, next: cur, step: 0, short: '已到碳水下限',
      text: `${progTxt}，进度偏慢，但碳水已在下限 ${s.carbFloor}g。建议改为把日均步数提高约 2000 步，或脂肪减 5g，下周再看。`};
    return {cur, next, step: next - cur, text, short};
  };
  if(w.n < 3) return res(0, `这周只称了 ${w.n} 次，数据不足以判断，先保持当前碳水，尽量每天早上称重。`, '数据不足');
  if(prog < r * 0.6){
    if(w.water >= 2){
      const wt = tagText(Object.fromEntries(WATER.map(x => [x, w.tags[x] || 0])));
      return res(0, `${progTxt}，看起来偏慢。但这周有 ${wt}，这些都会让身体暂时多存水分和钠，体重短期虚高。先保持碳水，下周看周均有没有回落再决定。`, '水分波动，先保持');
    }
    if(w.kcal != null){
      const gapK = w.kcal - plan;
      if(cut && gapK > 150) return res(0, `${progTxt}，偏慢，但这周日均实际摄入比计划高约 ${Math.round(gapK)} kcal。先把摄入执行到计划 ${plan} kcal，再看一周，暂不降碳水。`, '先执行到位');
      if(!cut && gapK < -150) return res(0, `${progTxt}，偏慢，但这周日均实际摄入比计划少约 ${Math.round(-gapK)} kcal。先吃够计划 ${plan} kcal，再看一周。`, '先吃够计划');
    }
    return res(cut ? -20 : 20, `${progTxt}，低于计划的 60%。下周碳水${cut ? '减少' : '增加'} 20g（约 ${cut ? '−' : '+'}80 kcal/天），蛋白和脂肪不变。`, cut ? '减脂偏慢' : '增重偏慢');
  }
  if(prog > r * 2.2){
    const m = prog > r * 3 ? 20 : 15;
    return res(cut ? m : -m, `${progTxt}，明显快于计划。${cut ? '掉得太快容易掉肌肉、影响训练' : '增得太快脂肪会偏多'}，下周碳水${cut ? '增加' : '减少'} ${m}g。`, cut ? '掉重过快' : '增重过快');
  }
  if(prog > r * 1.8) return res(0, `${progTxt}，略快但在可接受范围（第一周常有水分波动）。保持当前碳水，继续观察。`, '略快，保持');
  return res(0, `${progTxt}，符合计划。保持当前碳水不变。`, '符合计划');
}

// 用最近最多 4 个完整周估算真实维持热量
function estTdee(s, logs){
  const W = weeks(s, logs).filter(w => w.done && w.avg != null && w.n >= 3);
  if(W.length < 2) return null;
  const use = W.slice(-4), first = use[0], last = use[use.length - 1];
  const K = use.slice(1).filter(w => w.kcal != null);
  if(!K.length) return null;
  const days = (last.i - first.i) * 7;
  return Math.round(mean(K.map(w => w.kcal)) - (last.avg - first.avg) * KPK / days);
}

// 阶段小结：最后 7 次称重均值对比起始体重
function summary(s, logs){
  const st = dn(s.startDate), en = Math.min(dn(phaseEnd(s)), dn(today()));
  const E = entries(logs).filter(([k, l]) => l.w != null && dn(k) >= st && dn(k) <= en);
  const last = E.slice(-7).map(e => e[1].w);
  const endAvg = last.length ? mean(last) : null;
  return {days: E.length, endAvg, change: endAvg != null && E.length >= 3 ? endAvg - s.startWeight : null, wks: Math.max(0, (en - st + 1) / 7)};
}

// 阶段复盘：结束页和总结图用
function review(s, logs){
  const st = dn(s.startDate), planEnd = dn(s.startDate) + s.weeks * 7 - 1;
  const en = s.endDate ? dn(s.endDate) : Math.min(dn(today()), planEnd);
  const days = Math.max(1, en - st + 1);
  const inWin = entries(logs).filter(([k]) => dn(k) >= st && dn(k) <= en);
  const E = inWin.filter(([, l]) => l.w != null);
  const tail = E.slice(-7).map(e => e[1].w);
  const endAvg = tail.length ? mean(tail) : null;
  const cut = s.phase !== 'bulk';
  const planned = s.targetWeight - s.startWeight;
  const change = endAvg != null ? endAvg - s.startWeight : null;
  const ok = endAvg != null && (cut ? endAvg <= s.targetWeight + 0.05 : endAvg >= s.targetWeight - 0.05);
  const over = ok && Math.abs(change) > Math.abs(planned) + 0.5;
  const pct = change != null && planned ? Math.round(change / planned * 100) : null;
  const weeksN = days / 7;
  const weeklyRate = change != null ? change / weeksN : null;
  const plannedRate = rate(s);
  const W = weeks({...s, endDate: fromDn(en)}, logs);
  const K = inWin.filter(([, l]) => l.kcal != null);
  const planFor = k => dayTarget(s, carbsForWeek(s, Math.floor((dn(k) - st) / 7))).kcal;
  const avgKcal = K.length ? mean(K.map(([, l]) => l.kcal)) : null;
  const avgPlan = K.length ? mean(K.map(([k]) => planFor(k))) : dayTarget(s, carbsForWeek(s, 0)).kcal;
  const kcalDiff = avgKcal != null ? avgKcal - avgPlan : null;
  const P = inWin.map(([, l]) => l.p).filter(x => x != null);
  const avgP = P.length ? mean(P) : null;
  const tdee = estTdee({...s, endDate: fromDn(en)}, logs);
  const formula = calc(s).tdee;
  let run = 0, best = 0, bs = -1, be = -1, cs = -1;
  for(const w of W){
    if(!w.done || w.avg == null || w.n < 3){ run = 0; continue; }
    const slow = status(s, w).label === '偏慢';
    if(slow){ if(!run) cs = w.i; run++; if(run > best){ best = run; bs = cs; be = w.i; } } else run = 0;
  }
  const ma = rolling(Object.fromEntries(E));
  const L = [];
  const lr = Math.round(E.length / days * 100);
  const TT = {}; for(const [, l] of inWin) for(const tg of l.tags || []) TT[tg] = (TT[tg] || 0) + 1;
  const outN = (TT['外食'] || 0) + (TT['喝酒'] || 0);
  if(outN >= Math.max(4, days / 7 * 1.5)) L.push(`这一阶段外食和喝酒一共 ${outN} 次，大约每周 ${(outN / (days / 7)).toFixed(1)} 次。下次提前想好外食怎么点，会轻松很多。`);
  else if((TT['睡得差'] || 0) >= days / 7 * 2) L.push(`睡得差记了 ${TT['睡得差']} 次。睡眠不足会让人更饿、恢复变慢，下个阶段试着早点睡。`);
  L.push(lr >= 85 ? `称重打卡率 ${lr}%，数据很可靠，这是最难得的习惯。` : lr >= 60 ? `称重打卡率 ${lr}%，再规律一点，周平均会更准。` : `称重打卡率只有 ${lr}%。下次把体重秤放在床边，起床第一件事就称。`);
  if(K.length >= 5){
    const d = Math.round(kcalDiff);
    if(cut && d > 150) L.push(`实际日均摄入比计划高 ${d} kcal，这是进度变慢的主要原因。提前备餐、把零食也记下来会有帮助。`);
    else if(!cut && d < -150) L.push(`实际日均比计划少吃 ${-d} kcal。增肌期吃够也是功课，可以固定加一顿加餐。`);
    else if(cut && d < -200) L.push(`实际比计划少吃 ${-d} kcal，小心过度节食，太饿太累反而难坚持。`);
    else L.push(`热量执行很稳，日均和计划只差 ${Math.abs(d)} kcal 左右，这是最重要的能力。`);
  } else L.push('饮食记录不多，下次多记几天热量，复盘时就能看出问题出在哪。');
  if(weeklyRate != null && plannedRate){
    const ratio = weeklyRate / plannedRate;
    if(ratio > 1.5) L.push(`实际速度是计划的 ${ratio.toFixed(1)} 倍。${cut ? '下次热量缺口可以小一点，更轻松也更保肌肉。' : '增得偏快，下次盈余可以小一点，减少脂肪增加。'}`);
    else if(ratio < 0.6) L.push(`平均每周 ${weeklyRate >= 0 ? '+' : '−'}${Math.abs(weeklyRate).toFixed(2)} kg，只有计划的 ${Math.max(0, Math.round(ratio * 100))}%。下次第一周就要盯紧执行，偏慢时尽早调整。`);
    else L.push(`平均每周 ${weeklyRate >= 0 ? '+' : '−'}${Math.abs(weeklyRate).toFixed(2)} kg，和计划的 ${Math.abs(plannedRate).toFixed(2)} kg 很接近，节奏把握得很好。`);
  }
  if(tdee) L.push(`你的实测维持热量约 ${tdee} kcal（公式估算 ${formula}）。下一个阶段可以直接用这个数做起点。`);
  if(best >= 2) L.push(`第 ${bs + 1}–${be + 1} 周出现过平台期。平台期多半是水分波动，耐心执行通常 1–2 周就会突破。`);
  if(avgP != null) L.push(avgP >= s.protein * 0.9 ? `蛋白质日均 ${Math.round(avgP)}g，基本达标，对保住肌肉很关键。` : `蛋白质日均只有 ${Math.round(avgP)}g（目标 ${s.protein}g），下次每餐先保证一份蛋白。`);
  const next = cut ? `下一步建议：先维持 2–4 周，热量回到约 ${tdee || formula} kcal，让身体适应新体重，再决定下一阶段。`
    : `下一步建议：可以接一个 6–8 周的小减脂期，或先维持 2 周，热量约 ${tdee || formula} kcal。`;
  return {days, st: s.startDate, en: fromDn(en), early: en < planEnd, cut, ok, over, endAvg, change, planned, pct, weeklyRate, plannedRate,
    wDays: E.length, logRate: lr, avgKcal, avgPlan, kcalDiff, avgP, tdee, formula, adj: s.adj.length, carbs: s.carbBase,
    points: E.map(([k, l]) => [k, l.w]), ma, lessons: L.slice(0, 6), next};
}

// 打卡统计：当前连续（今天没打也不断，直到今天结束）、最长连续、总数
function streaks(checks, todayStr){
  const on = new Set(Object.entries(checks || {}).filter(([, c]) => c && !c.del).map(([k]) => dn(k)));
  const t = dn(todayStr || today());
  let cur = 0, d = on.has(t) ? t : t - 1;
  while(on.has(d)){ cur++; d--; }
  const all = [...on].sort((a, b) => a - b);
  let best = 0, run = 0, prev = null;
  for(const x of all){ run = prev === x - 1 ? run + 1 : 1; best = Math.max(best, run); prev = x; }
  return {cur, best, total: on.size, todayDone: on.has(t), first: all.length ? fromDn(all[0]) : null};
}
const CSV_COLS = ['date', 'weight', 'kcal', 'carbs', 'protein', 'fat', 'tags'];
function toCsv(logs){
  return CSV_COLS.join(',') + '\n' + entries(logs).map(([k, l]) => [k, l.w, l.kcal, l.c, l.p, l.f, (l.tags || []).join('|')].map(v => v ?? '').join(',')).join('\n') + '\n';
}

function parseImport(text, state){
  text = (text || '').trim().replace(/^﻿/, '');
  if(!text) return {ok: false, msg: '内容为空'};
  const now = Date.now();
  const okDate = k => /^\d{4}-\d{2}-\d{2}$/.test(k);
  const n = v => v === '' || v == null || isNaN(+v) ? null : +v;
  const keys = [];
  const next = migrate(JSON.parse(JSON.stringify(state)));
  if(text[0] === '{'){
    let d; try{ d = JSON.parse(text); }catch(e){ return {ok: false, msg: 'JSON 格式错误'}; }
    if(!d || typeof d !== 'object' || !d.logs) return {ok: false, msg: '不是本应用导出的 JSON'};
    const m = migrate({...d, u: 1});
    if(m.phases.length){ next.phases = m.phases; next.activeId = m.activeId; next.profile = m.profile; }
    next.u = now;
    for(const [k, l] of Object.entries(m.logs)){
      if(!okDate(k) || !l || typeof l !== 'object') continue;
      next.logs[k] = l.del ? {del: true, u: now} : {w: n(l.w), kcal: n(l.kcal), c: n(l.c), p: n(l.p), f: n(l.f), tags: cleanTags(l.tags), u: now};
      keys.push(k);
    }
    const ckeys = Object.keys(m.checks); for(const k of ckeys) next.checks[k] = {...m.checks[k], u: now};
    return {ok: true, state: next, keys, ckeys, msg: `已导入完整备份（${m.phases.length} 个阶段，${keys.length} 天记录，${ckeys.filter(k => !m.checks[k].del).length} 次打卡）`};
  }
  const lines = text.split(/\r?\n/).filter(x => x.trim());
  const head = lines[0].toLowerCase().split(',').map(x => x.trim());
  const idx = c => head.indexOf(c);
  if(idx('date') < 0) return {ok: false, msg: 'CSV 第一行需要包含 date 列'};
  for(const line of lines.slice(1)){
    const v = line.split(',').map(x => x.trim());
    const k = (v[idx('date')] || '').replace(/\//g, '-').replace(/^(\d{4})-(\d{1,2})-(\d{1,2})$/, (_, y, m, d) => y + '-' + pad(m) + '-' + pad(d));
    if(!okDate(k)) continue;
    const g = c => idx(c) >= 0 ? n(v[idx(c)]) : null;
    next.logs[k] = {w: g('weight'), kcal: g('kcal'), c: g('carbs'), p: g('protein'), f: g('fat'), tags: cleanTags((idx('tags') >= 0 ? v[idx('tags')] || '' : '').split('|')), u: now};
    keys.push(k);
  }
  if(!keys.length) return {ok: false, msg: 'CSV 里没有可识别的日期行'};
  return {ok: true, state: next, keys, msg: `已从 CSV 导入 ${keys.length} 天`};
}

root.WT = {PROFILE, PHASE, PROFILE_KEYS, PHASE_KEYS, blank, newId, cleanPhase, migrate, active, full, ds, pd, dn, fromDn, today, mean,
  rate, phaseEnd, calc, recWeeks, carbsFromKcal, dayTarget, entries, rolling, weeks, status, advise, estTdee, summary, review, streaks, toCsv, TAGS, WATER, cleanTags, tagText, parseImport, carbsForWeek};
})(typeof window !== 'undefined' ? window : globalThis);
