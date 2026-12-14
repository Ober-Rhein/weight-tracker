/* 德国和中国的特色节日：日期计算 + 底纹图标 + 小猫装扮 + 祝福语 */
(function(root){
const pad = n => String(n).padStart(2, '0');
const key = (y, m, d) => y + '-' + pad(m) + '-' + pad(d);
const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
const kOf = dt => key(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
const add = (dt, n) => new Date(dt.getTime() + n * 864e5);

// 复活节（格里高利历，匿名算法）
function easter(y){
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return utc(y, mo, da);
}

// 农历：用浏览器内置的中国历（Intl），并修正已知的一处偏差（2027 年春节为 2 月 6 日）
let lf = null;
function lunar(dt){
  try{ lf ||= new Intl.DateTimeFormat('en-u-ca-chinese', {timeZone: 'UTC', month: 'numeric', day: 'numeric'}); }catch(e){ return null; }
  let x = dt; const k = kOf(dt);
  if(k >= '2027-02-06' && k <= '2027-03-06') x = add(dt, 1);
  const p = lf.formatToParts(new Date(x.getTime() + 12 * 36e5));
  const m = p.find(q => q.type === 'month')?.value || '', d = +(p.find(q => q.type === 'day')?.value || 0);
  return {m: parseInt(m, 10), leap: /bis/.test(m), d};
}

// 每个节日：name, c(国家 de/cn/both), icon(底纹), cos(小猫装扮), msg(祝福 + 鼓励)
const H = {
  newyear:  {name: '元旦 / Neujahr', c: 'both', icon: 'fireworks', cos: 'party', msg: '新年快乐！新的一年，新的自己。昨晚的跨年大餐已经过去，今天照常记录，就是给新一年最好的开场。'},
  rose:     {name: 'Rosenmontag 狂欢节', c: 'de', icon: 'mask', cos: 'party', msg: 'Helau! 狂欢节快乐！游行的糖果抓到手软也没关系，挑几颗尝尝就好，开心最重要，计划也别丢。'},
  goodfri:  {name: 'Karfreitag 耶稣受难日', c: 'de', icon: 'egg', cos: 'bunny', msg: '复活节假期开始啦。长周末适合散步晒太阳，多走几步，比多吃几块巧克力更快乐。'},
  easter:   {name: 'Ostern 复活节', c: 'de', icon: 'egg', cos: 'bunny', msg: 'Frohe Ostern！找彩蛋的乐趣比吃彩蛋多。巧克力兔子可以尝一口，剩下的留给明天的自己。'},
  eastermon:{name: 'Ostermontag 复活节星期一', c: 'de', icon: 'egg', cos: 'bunny', msg: '复活节最后一天，假期也在坚持记录，你真的很棒！明天回到日常，节奏不会乱。'},
  labour:   {name: '劳动节 / Tag der Arbeit', c: 'both', icon: 'flower', cos: 'sunhat', msg: '劳动节快乐！辛苦的你值得好好休息。出门玩的时候也记得多喝水、多走路，假期也是好状态。'},
  ascension:{name: 'Christi Himmelfahrt 耶稣升天节', c: 'de', icon: 'beer', cos: 'sunhat', msg: '升天节也是德国的父亲节！郊游路上啤酒少来一点，风景和好心情多来一点。'},
  pentecost:{name: 'Pfingsten 圣灵降临节', c: 'de', icon: 'flower', cos: 'flower', msg: 'Frohe Pfingsten！春末的长周末，去公园跑一圈吧，你的坚持像花一样慢慢开。'},
  pentmon:  {name: 'Pfingstmontag 圣灵降临节星期一', c: 'de', icon: 'flower', cos: 'flower', msg: '长周末的最后一天也打卡了，自律的人最自由！'},
  okto:     {name: 'Oktoberfest 啤酒节', c: 'de', icon: 'pretzel', cos: 'tyrol', msg: "O'zapft is! 啤酒节快乐！一大杯啤酒约 400 多 kcal，尝一杯就好，跳舞的热量记得算进去。"},
  unity:    {name: 'Tag der Deutschen Einheit 德国统一日', c: 'de', icon: 'deheart', cos: 'scarfde', msg: '德国统一日快乐！统一的不只是国家，还有你的计划和行动，今天也一致执行。'},
  martin:   {name: 'Sankt Martin 圣马丁节', c: 'de', icon: 'lantern', cos: 'lantern', msg: '提灯笼的圣马丁节到啦！烤鹅很香，吃一小块就好，你的坚持就像小灯笼一样一直亮着。'},
  nikolaus: {name: 'Nikolaus 圣尼古拉斯节', c: 'de', icon: 'boot', cos: 'santa', msg: '靴子里有惊喜吗？今天的惊喜就是你自己：又坚持了一天！糖果留几颗慢慢吃。'},
  xmaseve:  {name: 'Heiligabend 平安夜', c: 'de', icon: 'tree', cos: 'santa', msg: '平安夜快乐！和家人朋友好好团聚，节日大餐先吃蔬菜和蛋白质，甜点浅尝几口就很满足。'},
  xmas:     {name: 'Weihnachten 圣诞节', c: 'de', icon: 'tree', cos: 'santa', msg: 'Frohe Weihnachten！圣诞快乐！节日放松心情，不放纵肚子。饭后散个步，就是送给自己的礼物。'},
  silvester:{name: 'Silvester 跨年夜', c: 'de', icon: 'fireworks', cos: 'party', msg: 'Guten Rutsch！这一年你已经很棒了。今晚开心庆祝，明天的记录照常进行，新年继续加油！'},
  chuxi:    {name: '除夕', c: 'cn', icon: 'firecracker', cos: 'cny', msg: '除夕快乐！年夜饭吃得开心，七分饱刚刚好。辞旧迎新，新的一年身体棒棒！'},
  spring:   {name: '春节', c: 'cn', icon: 'firecracker', cos: 'cny', msg: '新春快乐，万事如意！拜年时零食瓜子很多，抓一小把就好。过年也打卡，这份坚持最了不起。'},
  lantern:  {name: '元宵节', c: 'cn', icon: 'lantern', cos: 'lantern', msg: '元宵节快乐！一颗汤圆大约 60–90 kcal，吃几颗尝个团圆味就好，赏灯多走走路。'},
  qingming: {name: '清明节', c: 'cn', icon: 'willow', cos: 'wreath', msg: '清明时节，踏青正好。出去走走，感受春天，也照顾好自己的身体。'},
  dragon:   {name: '端午节', c: 'cn', icon: 'zongzi', cos: 'dragon', msg: '端午安康！一个粽子热量不低，和家人分着吃更香。像龙舟一样，稳稳地向前划！'},
  qixi:     {name: '七夕', c: 'cn', icon: 'heart', cos: 'heart', msg: '七夕快乐！爱别人之前先爱自己，好好吃饭、好好运动，就是最好的浪漫。'},
  midautumn:{name: '中秋节', c: 'cn', icon: 'moon', cos: 'moon', msg: '中秋快乐，花好月圆！月饼切成小块分享，吃一小块就满足。月亮圆了，你的目标也在慢慢变圆满。'},
  national: {name: '国庆节', c: 'cn', icon: 'cnheart', cos: 'scarfcn', msg: '国庆快乐！长假出游别忘了多走路、多喝水，美食尝鲜适量，回来状态还在线。'},
  chongyang:{name: '重阳节', c: 'cn', icon: 'chrys', cos: 'flower', msg: '重阳节快乐！登高望远，也是不错的运动。记得问候家里的长辈哦。'},
  laba:     {name: '腊八节', c: 'cn', icon: 'bowl', cos: 'scarfcn', msg: '腊八快乐！一碗腊八粥暖暖的，粗粮豆子正好补充碳水。过了腊八就是年，继续加油！'},
};

const cache = {};
function forYear(y){
  if(cache[y]) return cache[y];
  const out = {};
  const put = (dt, id) => { const k = kOf(dt); (out[k] ||= []).push(id); };
  put(utc(y, 1, 1), 'newyear');
  const e = easter(y);
  put(add(e, -48), 'rose'); put(add(e, -2), 'goodfri'); put(e, 'easter'); put(add(e, 1), 'eastermon');
  put(utc(y, 5, 1), 'labour'); put(add(e, 39), 'ascension'); put(add(e, 49), 'pentecost'); put(add(e, 50), 'pentmon');
  // 啤酒节：一般在十月第一个周日结束（若早于 10/3 则延到 10/3），开幕在结束前 15 天左右的周六
  let oe = utc(y, 10, 1); while(oe.getUTCDay() !== 0) oe = add(oe, 1);
  const os = add(oe, -15); if(oe < utc(y, 10, 3)) oe = utc(y, 10, 3);
  for(let d = os; d <= oe; d = add(d, 1)) put(d, 'okto');
  put(utc(y, 10, 3), 'unity'); put(utc(y, 11, 11), 'martin'); put(utc(y, 12, 6), 'nikolaus');
  put(utc(y, 12, 24), 'xmaseve'); put(utc(y, 12, 25), 'xmas'); put(utc(y, 12, 26), 'xmas'); put(utc(y, 12, 31), 'silvester');
  const yy = y % 100, qm = Math.floor(yy * 0.2422 + 4.81) - Math.floor(yy / 4);
  put(utc(y, 4, qm), 'qingming');
  for(let d = 1; d <= 7; d++) put(utc(y, 10, d), 'national');
  // 农历节日：遍历全年
  if(lunar(utc(y, 6, 1))){
    for(let d = utc(y, 1, 1); d <= utc(y, 12, 31); d = add(d, 1)){
      const l = lunar(d); if(!l || l.leap) continue;
      if(l.m === 1 && l.d === 1){ put(add(d, -1), 'chuxi'); for(let i = 0; i < 7; i++) put(add(d, i), 'spring'); }
      if(l.m === 1 && l.d === 15) put(d, 'lantern');
      if(l.m === 5 && l.d === 5) put(d, 'dragon');
      if(l.m === 7 && l.d === 7) put(d, 'qixi');
      if(l.m === 8 && l.d === 15) put(d, 'midautumn');
      if(l.m === 9 && l.d === 9) put(d, 'chongyang');
      if(l.m === 12 && l.d === 8) put(d, 'laba');
    }
  }
  return cache[y] = out;
}
// 某天的节日（最多两个），单日节日优先于多日节日
const MULTI = new Set(['okto', 'national', 'spring']);
function on(k){
  const y = +k.slice(0, 4);
  const ids = [...new Set(forYear(y)[k] || [])];
  ids.sort((a, b) => (MULTI.has(a) ? 1 : 0) - (MULTI.has(b) ? 1 : 0));
  return ids.map(id => ({id, ...H[id]}));
}
root.HD = {on, forYear, easter, lunar, H};
})(typeof window !== 'undefined' ? window : globalThis);
