/* =========================================================================
   MAGIC WASH / MG auto Care ― FC統合経営管理システム（doX）
   モックアップ用ダミーデータ
   ※ 商談・実データ（月報フォーマット / 売上一覧 / 仕入れリスト / 口座残高）に準拠
   ========================================================================= */

const MONTHS = ["1月","2月","3月","4月","5月","6月","7月"];

/* ---- 店舗マスタ ---- */
const STORES = [
  { id:"yokohama",  name:"横浜",     area:"神奈川", owner:"田中 健一", open:"2023-04", type:"直営" },
  { id:"yokosuka",  name:"横須賀",   area:"神奈川", owner:"佐藤 真治", open:"2024-02", type:"FC" },
  { id:"sukagawa",  name:"須賀川",   area:"福島",   owner:"鈴木 大輔", open:"2024-06", type:"FC" },
  { id:"aizu",      name:"会津若松", area:"福島",   owner:"高橋 誠",   open:"2024-11", type:"FC" },
  { id:"kumamoto",  name:"熊本",     area:"熊本",   owner:"伊藤 洋平", open:"2025-01", type:"FC" },
  { id:"fussa",     name:"福生",     area:"東京",   owner:"渡辺 拓也", open:"2025-03", type:"FC" },
  { id:"sakai",     name:"堺",       area:"大阪",   owner:"山本 隆",   open:"2025-05", type:"FC" },
];

/* ---- 店舗別 月次実績（洗車売上・コーティング売上・台数・顧客・チャネル） ----
   ベース値から各月を生成（成長トレンド＋季節変動）。単位：円 / 台 / 人  */
function genMonthly(base, growth, seasonal, seed){
  const wash=[], coat=[], washCars=[], aqua=[], mgcoat=[], mgpro=[], maint=[],
        newC=[], repeatC=[], ig=[], hp=[], gmap=[], yt=[], intro=[], other=[];
  for(let i=0;i<MONTHS.length;i++){
    const t = 1 + growth*i + seasonal[i] + (((seed*7+i*13)%9)-4)/100;
    const total = Math.round(base*t/1000)*1000;
    const coatRatio = 0.52 + ((seed+i)%5)/100;         // コーティング比率
    const c = Math.round(total*coatRatio/1000)*1000;
    const w = total - c;
    wash.push(w); coat.push(c);
    const wc = Math.round(w/2600 + ((seed+i)%7));       // 洗車台数（客単価≒2,600円想定）
    washCars.push(wc);
    const cCars = Math.round(c/22000);                  // コーティング施工台数の目安
    const a = Math.round(cCars*0.5), m = Math.round(cCars*0.32), p = cCars - a - Math.round(cCars*0.18);
    aqua.push(Math.max(a,0)); mgcoat.push(Math.max(m,0)); mgpro.push(Math.max(cCars-a-m,0));
    maint.push(Math.round(wc*0.12));
    const nc = Math.round(wc*0.34), rc = wc - nc;
    newC.push(nc); repeatC.push(rc);
    // 来店動機（新規数を各チャネルへ配分）
    ig.push(Math.round(nc*0.38)); hp.push(Math.round(nc*0.12));
    gmap.push(Math.round(nc*0.28)); yt.push(Math.round(nc*0.07));
    intro.push(Math.round(nc*0.11)); other.push(Math.max(nc-Math.round(nc*0.38)-Math.round(nc*0.12)-Math.round(nc*0.28)-Math.round(nc*0.07)-Math.round(nc*0.11),0));
  }
  return {wash,coat,washCars,aqua,mgcoat,mgpro,maint,newC,repeatC,ig,hp,gmap,yt,intro,other};
}

const SEASON = [-0.06,-0.04,0.05,0.08,0.06,0.02,0.10]; // 1〜7月の季節係数（春・夏に強い）

const MONTHLY = {
  yokohama: genMonthly(4900000, 0.020, SEASON, 1),
  yokosuka: genMonthly(3550000, 0.028, SEASON, 2),
  sukagawa: genMonthly(2650000, 0.035, SEASON, 3),
  aizu:     genMonthly(1850000, 0.045, SEASON, 4),
  kumamoto: genMonthly(2250000, 0.050, SEASON, 5),
  fussa:    genMonthly(2950000, 0.038, SEASON, 6),
  sakai:    genMonthly(1650000, 0.060, SEASON, 7),
};

/* ---- 店舗別 収支（PL）: 直近月ベース。原価率/人件費率で生成、合格ライン設定 ---- */
const PL_PARAM = {
  yokohama:{ cogs:0.30, labor:0.28, other:0.16, target:0.20 },
  yokosuka:{ cogs:0.32, labor:0.30, other:0.17, target:0.18 },
  sukagawa:{ cogs:0.33, labor:0.31, other:0.18, target:0.15 },
  aizu:    { cogs:0.36, labor:0.34, other:0.19, target:0.12 }, // 未達気味
  kumamoto:{ cogs:0.34, labor:0.29, other:0.17, target:0.15 },
  fussa:   { cogs:0.31, labor:0.30, other:0.16, target:0.18 },
  sakai:   { cogs:0.38, labor:0.35, other:0.20, target:0.12 }, // 立上げ期・赤字寄り
};

function plOf(id, monthIdx){
  const m = MONTHLY[id]; const p = PL_PARAM[id];
  const sales = m.wash[monthIdx] + m.coat[monthIdx];
  const cogs = Math.round(sales*p.cogs);
  const labor = Math.round(sales*p.labor);
  const other = Math.round(sales*p.other);
  const gross = sales - cogs;                 // 荒利
  const op = sales - cogs - labor - other;    // 営業利益
  const opRate = op/sales;
  return { sales, cogs, labor, other, gross, grossRate:gross/sales, op, opRate,
           target:p.target, pass: opRate>=p.target,
           near: opRate>=p.target-0.03 && opRate<p.target };
}

/* ---- 商品マスタ / 在庫（実「仕入れリスト」から代表品を抜粋・約60品） ----
   fields: 商品名, 容量, 仕入(税別), FC売値, 一般売値, 仕入先, 在庫, 発注点  */
const RAW_PRODUCTS = [
  ["ナノゴールドneo","18L",28000,42000,52000,"タイタン化研",3,4],
  ["ナノゴールドneo","4L",8200,13000,16500,"タイタン化研",12,6],
  ["ナノゴールド","18L",26000,39000,49000,"タイタン化研",5,4],
  ["ナノゴールド","4L",7600,12000,15000,"タイタン化研",9,6],
  ["中性シャンプー（クリプロ）","18L",9800,15000,19000,"クリプロ",2,5],
  ["中性シャンプー（クリプロ）","4L",3200,5200,6800,"クリプロ",8,6],
  ["中性シャンプー（クリプロ）","500ml",680,1200,1600,"クリプロ",22,10],
  ["中性シャンプー つぶくさん","18L",9200,14000,18000,"つぶく製作所",1,4],
  ["酸性シャンプー つぶくさん","18L",10200,15500,19500,"つぶく製作所",4,4],
  ["アルカリシャンプー つぶく","18L",10500,15800,19800,"つぶく製作所",3,4],
  ["脱脂シャンプー","18L",11000,16500,20500,"つぶく製作所",2,4],
  ["脱脂シャンプー","500ml",880,1500,1980,"つぶく製作所",15,10],
  ["鉄粉除去剤","4L",6800,10500,13500,"MAG化学",7,5],
  ["鉄粉除去剤 FC限定","18L",22000,33000,null,"MAG化学",2,3],
  ["アルカリ","4L",5200,8200,10500,"MAG化学",6,5],
  ["アルカリ FC限定","18L",18500,27500,null,"MAG化学",1,3],
  ["ベースクリーナー FC限定","18L",24000,36000,null,"MAG化学",3,3],
  ["ベースクリーナー FC限定","4L",7200,11000,null,"MAG化学",5,5],
  ["ベースクリーナー","500ml",1200,2000,2600,"MAG化学",18,10],
  ["油膜落とし剤","300ml",980,1700,2200,"MAG化学",11,8],
  ["油膜落とし剤","100ml",480,880,1200,"MAG化学",26,12],
  ["ガラスクリーナー FC限定","4L",6400,9800,null,"MAG化学",4,4],
  ["ガラスクリーナー","300g",720,1280,1680,"MAG化学",14,10],
  ["酸化セリウム","350g",2400,3900,4900,"研磨材商会",6,5],
  ["酸化セリウム","100g",980,1600,2100,"研磨材商会",13,8],
  ["樹脂コートレジン FC限定","100ml",1800,2900,null,"タイタン化研",9,6],
  ["タイタン","30ml",3200,5200,6800,"タイタン化研",7,6],
  ["アーマー","30ml",3400,5500,7200,"タイタン化研",5,6],
  ["APEX","30ml",4200,6800,8800,"タイタン化研",2,4],
  ["ハイドロリペル","30ml",3600,5800,7500,"タイタン化研",8,6],
  ["ラクシア7 FC限定","20ml×6",9800,15000,null,"ラクシア",3,3],
  ["ラクシア5 FC限定","5ml×6",6800,10500,null,"ラクシア",4,3],
  ["簡易トップコート","18L",19000,28500,36000,"MAG化学",2,3],
  ["簡易トップコート","4L",5600,8600,11000,"MAG化学",6,5],
  ["簡易トップコート","1L",1900,3100,4000,"MAG化学",12,8],
  ["WET JET","18L",17500,26000,33000,"MAG化学",3,3],
  ["WET JET","4L",5200,8000,10200,"MAG化学",7,5],
  ["WET JET","1L",1700,2800,3600,"MAG化学",16,10],
  ["消臭剤","18L",13000,19500,24500,"サニタリー工業",2,3],
  ["消臭剤","4L",4200,6600,8400,"サニタリー工業",5,5],
  ["サニガード ドライ","2L",6800,10500,13500,"サニタリー工業",4,4],
  ["サニガード ドライ（スプレー）","300ml",1400,2400,3100,"サニタリー工業",19,10],
  ["AC2 消臭剤","240ml",1100,1900,2500,"サニタリー工業",21,12],
  ["インセクト（ナノゴールドNeo）","4L",8600,13200,16800,"タイタン化研",5,5],
  ["インセクト（ナノゴールドNeo）","500ml",1600,2700,3500,"タイタン化研",13,10],
  ["レザーシート コーティング","100ml",2200,3600,4700,"レザーケア社",8,6],
  ["レザーシートクリーナー","300ml",1300,2200,2900,"レザーケア社",11,8],
  ["ファブリック コーティング","200ml",1900,3200,4200,"レザーケア社",9,7],
  ["MAGIC タオル（FCのみ）","50枚",6000,9500,null,"日本タオル",3,4],
  ["MAGIC タオル（一般）","30枚",4200,null,7500,"日本タオル",7,5],
  ["大判タオル","1枚",380,650,850,"日本タオル",42,20],
  ["ヴァリアス黄色バフ","1枚",1200,2000,2600,"バフ工房",14,10],
  ["ヴァリアス黒バフ","1枚",1400,2300,3000,"バフ工房",9,10],
  ["ソフトウールバフ","5インチ",1600,2600,3400,"バフ工房",6,8],
  ["豚毛ブラシ","1個",900,1500,1980,"ブラシ製作所",12,8],
  ["スポットブラシ","1本",1100,1800,2400,"ブラシ製作所",10,8],
  ["施工証明書","100枚",2800,4200,null,"印刷パートナー",5,4],
  ["洗車券","100枚",2200,3400,null,"印刷パートナー",8,5],
  ["名刺","100枚",1800,2800,null,"印刷パートナー",6,5],
  ["のぼり（通常）","1枚",2400,3800,4900,"サイン工房",4,4],
  ["ポロシャツ SS〜LL","1枚",1900,3200,4200,"ユニフォーム社",11,8],
  ["タイヤワックス","18L",12000,18000,23000,"MAG化学",3,3],
];
const PRODUCTS = RAW_PRODUCTS.map((r,i)=>({
  id:"P"+String(i+1).padStart(3,"0"),
  name:r[0], size:r[1], cost:r[2], fcPrice:r[3], retailPrice:r[4], supplier:r[5],
  stock:r[6], reorder:r[7],
  fcProfit: r[3]!=null ? r[3]-r[2] : null,
  retailProfit: r[4]!=null ? r[4]-r[2] : null,
  status: r[6] < r[7] ? "critical" : (r[6] <= r[7]+2 ? "warning" : "good"),
}));

/* ---- 口座残高 / ロイヤリティ（実データ準拠） ---- */
const ROYALTY_RATE = 0.05; // ロイヤリティ率（例：総売上の5%）
const ACCOUNT = (function(){
  const rows=[]; let bal=825000; // テレビ収録代（残）を初期残高に
  const order=["yokohama","yokosuka","sukagawa","aizu","kumamoto","fussa","sakai"];
  for(let mi=3; mi<MONTHLY.yokohama.wash.length; mi++){ // 4月以降を明細化
    order.forEach(id=>{
      const sales = MONTHLY[id].wash[mi]+MONTHLY[id].coat[mi];
      const roy = Math.round(sales*ROYALTY_RATE);
      const paid = (id==="sakai"&&mi<5) ? 0 : roy; // 堺は一部未入金
      bal += paid;
      rows.push({ month:MONTHS[mi], storeId:id, sales, royalty:roy, paid,
                  out: (id==="yokosuka"&&mi===5)?24800:0,
                  note: (id==="yokosuka"&&mi===5)?"予約サイト":"", balance:bal });
    });
  }
  return rows;
})();

/* ---- アラート（本部ダッシュボード） ---- */
function buildAlerts(){
  const a=[]; const last=MONTHS.length-1;
  // 在庫アラート
  PRODUCTS.filter(p=>p.status!=="good").slice(0,6).forEach(p=>{
    a.push({ level:p.status==="critical"?"critical":"warning", type:"在庫",
      store:"全社在庫", msg:`「${p.name} ${p.size}」在庫${p.stock}（発注点${p.reorder}）`,
      action:"発注" });
  });
  // 収支アラート
  STORES.forEach(s=>{
    const pl=plOf(s.id,last);
    if(!pl.pass) a.push({ level: pl.near?"warning":"critical", type:"収支",
      store:s.name, msg:`営業利益率 ${(pl.opRate*100).toFixed(1)}%（基準 ${(pl.target*100).toFixed(0)}% 未達）`,
      action:"確認" });
  });
  // 未入金
  a.push({ level:"warning", type:"入金", store:"堺", msg:"ロイヤリティ未入金（4月・5月分）", action:"督促" });
  const rank={critical:0,warning:1,good:2};
  return a.sort((x,y)=>rank[x.level]-rank[y.level]);
}
const ALERTS = buildAlerts();

/* ---- 集計ヘルパー ---- */
function storeTotal(id, mi){ return MONTHLY[id].wash[mi]+MONTHLY[id].coat[mi]; }
function allStoresTotalSeries(){
  return MONTHS.map((_,mi)=> STORES.reduce((s,st)=>s+storeTotal(st.id,mi),0));
}
function sumField(id, field){ return MONTHLY[id][field].reduce((a,b)=>a+b,0); }
function channelTotals(mi){
  const ch={ig:0,hp:0,gmap:0,yt:0,intro:0,other:0};
  STORES.forEach(s=>{ Object.keys(ch).forEach(k=>{ ch[k]+=MONTHLY[s.id][k][mi]; }); });
  return ch;
}
