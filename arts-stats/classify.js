/* 藝文網「申報人員」→ 統計單位 的分類規則
 * 瀏覽器與 Node 共用：在瀏覽器掛到 window.ArtsClassify
 */
(function (root) {
  'use strict';

  // ── 各表的單位清單（順序即報表順序）──────────────────────────
  var CULTURE = ['文化研究科', '文化資源科', '視覺藝術科', '表演藝術科', '秘書室', '大墩文化中心',
    '葫蘆墩文化中心', '港區藝術中心', '屯區藝文中心', '纖維工藝博物館', '文化資產處', '市立美術館'];

  var LIBRARY = ['總館', '中區分館', '東區分館', '大墩分館', '西區分館', '南區分館', '北區分館', '精武圖書館',
    '西屯分館', '溪西分館', '南屯分館', '李科永紀念圖書分館', '興安分館', '北屯分館', '葫蘆墩分館',
    '豐原/南嵩分館', '大里/大里大新/大里德芳', '坪林分館', '太平分館', '清水分館', '沙鹿文昌分館',
    '沙鹿深波分館', '大甲分館', '東勢許良宇圖書館', '梧棲分館', '梧棲親子館', '烏日分館', '神岡分館', '大肚分館',
    '大肚瑞井分館', '大雅分館', '上楓分館', '后里分館', '霧峰以文分館', '潭子分館', '龍井分館',
    '龍井山頂分館', '龍井龍津分館', '外埔分館', '石岡分館', '大安分館', '新社分館', '溪東分館', '四張犁分館', '羅布森圖書館'];

  var DISTRICTS = ['中區', '東區', '西區', '南區', '北區', '西屯區', '南屯區', '北屯區', '豐原區', '大里區',
    '太平區', '清水區', '沙鹿區', '大甲區', '東勢區', '梧棲區', '烏日區', '神岡區', '大肚區', '大雅區',
    '后里區', '霧峰區', '潭子區', '龍井區', '外埔區', '和平區', '石岡區', '大安區', '新社區'];

  function officeName(d) { return d.length === 2 ? d + '區公所' : d + '公所'; }
  var DISTRICT_OFFICE = DISTRICTS.map(officeName);

  var HUHENG = DISTRICTS.filter(function (d) { return ['外埔區', '和平區', '石岡區', '大安區', '新社區', '神岡區', '后里區'].indexOf(d) < 0; })
    .map(function (d) { return d + '戶政事務所'; });
  var LAND = ['中山地政事務所', '中正地政事務所', '中興地政事務所', '東勢地政事務所', '大里地政事務所', '龍井地政事務所'];

  // 一級機關：[編號, 名稱]；同編號為一組（合併儲存格）
  var AGENCY = [[1, '秘書處'], [2, '民政局']]
    .concat(HUHENG.map(function (n) { return [2, n]; }))
    .concat([[2, '孔廟忠烈祠聯合管理所'], [3, '教育局'], [4, '建設局'], [5, '都市發展局'], [6, '水利局'],
      [7, '農業局'], [8, '觀光旅遊局'], [9, '社會局'], [10, '勞工局'], [11, '經濟發展局'], [12, '環境保護局'],
      [13, '地政局']])
    .concat(LAND.map(function (n) { return [13, n]; }))
    .concat([[14, '法制局'], [15, '新聞局'], [15, '影視發展基金會'], [16, '地方稅務局'], [16, '地方稅務局沙鹿分局'],
      [16, '地方稅務局豐原分局'], [17, '運動局'], [18, '人事處'], [19, '原住民族事務委員會'], [20, '客家事務委員會']]);

  var GROUPS = {
    culture: { title: '文化局+文資處+市美館', units: CULTURE },
    library: { title: '市立圖書館', units: LIBRARY },
    agency: { title: '一級機關', units: AGENCY.map(function (a) { return a[1]; }) },
    district: { title: '區公所', units: DISTRICT_OFFICE },
    reporter: { title: '通訊員', units: ['通訊員'] },
    other: { title: '其他', units: ['其他'] }
  };

  // 名稱別名（不同檔案寫法不同時，統一成上面的標準名稱）
  var ALIAS = {
    '東勢分館': '東勢許良宇圖書館', '東勢許良宇分館': '東勢許良宇圖書館', '羅布森分館': '羅布森圖書館',
    '大里/大新/德芳分館': '大里/大里大新/大里德芳', '豐原/南蒿分館': '豐原/南嵩分館',
    '沙鹿戶政事務所': '沙鹿區戶政事務所', '視藝科': '視覺藝術科',
    '文化局+文資處+中美館': '文化局+文資處+市美館', '中美館': '市立美術館'
  };
  function canon(name) {
    if (name == null) return '';
    var n = String(name).replace(/\s+/g, '').replace(/臺/g, '臺');
    return ALIAS[n] || n;
  }

  // 圖書館分館關鍵字（長的先比對）
  var LIB_KEYS = [
    ['大肚瑞井', '大肚瑞井分館'], ['瑞井', '大肚瑞井分館'], ['龍井山頂', '龍井山頂分館'], ['山頂', '龍井山頂分館'],
    ['龍井龍津', '龍井龍津分館'], ['龍津', '龍井龍津分館'], ['沙鹿文昌', '沙鹿文昌分館'], ['文昌', '沙鹿文昌分館'],
    ['沙鹿深波', '沙鹿深波分館'], ['深波', '沙鹿深波分館'], ['梧棲親子', '梧棲親子館'], ['李科永', '李科永紀念圖書分館'],
    ['羅布森', '羅布森圖書館'], ['許良宇', '東勢許良宇圖書館'], ['霧峰', '霧峰以文分館'], ['以文', '霧峰以文分館'], ['四張犁', '四張犁分館'], ['溪東', '溪東分館'],
    ['葫蘆墩', '葫蘆墩分館'], ['坪林', '坪林分館'], ['南嵩', '豐原/南嵩分館'], ['豐原', '豐原/南嵩分館'],
    ['大里', '大里/大里大新/大里德芳'], ['大新', '大里/大里大新/大里德芳'], ['德芳', '大里/大里大新/大里德芳'],
    ['精武', '精武圖書館'], ['西屯', '西屯分館'], ['南屯', '南屯分館'], ['北屯', '北屯分館'], ['溪西', '溪西分館'],
    ['興安', '興安分館'], ['上楓', '上楓分館'], ['總館', '總館'], ['中區', '中區分館'], ['東區', '東區分館'],
    ['西區', '西區分館'], ['南區', '南區分館'], ['北區', '北區分館'], ['大墩', '大墩分館'], ['太平', '太平分館'],
    ['清水', '清水分館'], ['大甲', '大甲分館'], ['東勢', '東勢許良宇圖書館'], ['梧棲', '梧棲分館'], ['烏日', '烏日分館'],
    ['神岡', '神岡分館'], ['大肚', '大肚分館'], ['大雅', '大雅分館'], ['后里', '后里分館'], ['潭子', '潭子分館'],
    ['龍井', '龍井分館'], ['外埔', '外埔分館'], ['石岡', '石岡分館'], ['大安', '大安分館'], ['新社', '新社分館']
  ];

  var CULTURE_KEYS = [
    ['文化研究科', '文化研究科'], ['文化資源科', '文化資源科'], ['視覺藝術科', '視覺藝術科'], ['視藝科', '視覺藝術科'],
    ['表演藝術科', '表演藝術科'], ['大墩文化中心', '大墩文化中心'], ['葫蘆墩文化中心', '葫蘆墩文化中心'],
    ['港區藝術中心', '港區藝術中心'], ['屯區藝文中心', '屯區藝文中心'], ['纖維工藝博物館', '纖維工藝博物館'],
    ['文化資產處', '文化資產處'], ['市立美術館', '市立美術館']
  ];

  var BUREAU_KEYS = [
    ['孔廟忠烈祠', '孔廟忠烈祠聯合管理所'], ['影視發展基金會', '影視發展基金會'], ['原住民族事務委員會', '原住民族事務委員會'],
    ['客家事務委員會', '客家事務委員會'], ['觀光旅遊局', '觀光旅遊局'], ['經濟發展局', '經濟發展局'],
    ['環境保護局', '環境保護局'], ['都市發展局', '都市發展局'], ['政府秘書處', '秘書處'], ['民政局', '民政局'],
    ['教育局', '教育局'], ['建設局', '建設局'], ['水利局', '水利局'], ['農業局', '農業局'], ['社會局', '社會局'],
    ['勞工局', '勞工局'], ['地政局', '地政局'], ['法制局', '法制局'], ['新聞局', '新聞局'], ['運動局', '運動局'],
    ['人事處', '人事處']
  ];

  function findDistrict(s, suffixes) {
    // 長名稱優先（西屯區 先於 西區）
    var list = DISTRICTS.slice().sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < list.length; i++) {
      var d = list[i], short = d.slice(0, -1);
      for (var j = 0; j < suffixes.length; j++) {
        if (s.indexOf(d + suffixes[j]) >= 0 || s.indexOf(short + suffixes[j]) >= 0) return d;
      }
    }
    return null;
  }

  /** 傳回 { unit, group, rule }；rule 說明是依哪條規則判斷，方便檢查 */
  function classify(reporter, custom) {
    var r = classifyBase(reporter, custom);
    if (HIDDEN.indexOf(r.unit) >= 0) return { unit: '其他', group: 'other', rule: '已刪減單位（原：' + r.unit + '）' };
    return r;
  }
  function classifyBase(reporter, custom) {
    var raw = reporter == null ? '' : String(reporter);
    var s = raw.replace(/\s+/g, '').replace(/台中/g, '臺中').replace(/捿/g, '棲');
    if (custom && custom[raw]) {
      var u = canon(custom[raw]);
      return { unit: u, group: groupOf(u), rule: '自訂對照' };
    }
    if (!s) return { unit: '其他', group: 'other', rule: '空白' };
    // 使用者新增的統計單位（關鍵字比對，優先於內建規則）
    for (var e = 0; e < EXTRA.length; e++) {
      var kws = EXTRA[e].keywords || [];
      for (var k = 0; k < kws.length; k++) {
        var kw = String(kws[k]).replace(/\s+/g, '').replace(/台中/g, '臺中');
        if (kw && s.indexOf(kw) >= 0) return { unit: EXTRA[e].name, group: EXTRA[e].group, rule: '新增單位（' + kw + '）' };
      }
    }
    if (s.indexOf('孔怡蓉') >= 0 || s.indexOf('通訊員') >= 0) return { unit: '通訊員', group: 'reporter', rule: '通訊員' };
    // 申報人員開頭是縣市名，非臺中者歸其他
    if (/^(臺北市|台北市|新北市|桃園市|臺南市|台南市|高雄市|新竹縣|新竹市|苗栗縣|彰化縣|南投縣|雲林縣|嘉義縣|嘉義市|屏東縣|宜蘭縣|花蓮縣|臺東縣|台東縣|基隆市|澎湖縣|金門縣|連江縣)/.test(raw.replace(/台/g, '臺').replace(/^臺北/, '臺北')))
      return { unit: '其他', group: 'other', rule: '外縣市' };

    var i;
    if (s.indexOf('和平區立圖書館') >= 0) return hit('和平區公所', '區公所(區立圖書館)');
    if (s.indexOf('文化局') >= 0 || s.indexOf('文化資產處') >= 0 || s.indexOf('市立美術館') >= 0 || s.indexOf('文化中心') >= 0 ||
        s.indexOf('藝術中心') >= 0 || s.indexOf('藝文中心') >= 0 || s.indexOf('纖維工藝') >= 0) {
      for (i = 0; i < CULTURE_KEYS.length; i++) if (s.indexOf(CULTURE_KEYS[i][0]) >= 0) return hit(CULTURE_KEYS[i][1], '文化局');
      if (s.indexOf('秘書室') >= 0) return hit('秘書室', '文化局');
    }
    if (s.indexOf('區立圖書館') < 0 && (s.indexOf('圖書館') >= 0 || s.indexOf('中市圖') >= 0 || s.indexOf('親子館') >= 0 || /分館/.test(s) && s.indexOf('分局') < 0)) {
      var t = s.replace(/^臺中市/, '').replace(/臺中市立圖書館/g, '').replace(/中市圖/g, '');
      for (i = 0; i < LIB_KEYS.length; i++) if (t.indexOf(LIB_KEYS[i][0]) >= 0) return hit(LIB_KEYS[i][1], '圖書館');
    }
    if (s.indexOf('戶政') >= 0) {
      var d1 = findDistrict(s, ['戶政']);
      if (d1) return hit(d1 + '戶政事務所', '戶政');
    }
    if (s.indexOf('地政事務所') >= 0) {
      for (i = 0; i < LAND.length; i++) if (s.indexOf(LAND[i].slice(0, 2) + '地政') >= 0) return hit(LAND[i], '地政');
    }
    if (s.indexOf('稅務局') >= 0) {
      if (s.indexOf('沙鹿分局') >= 0) return hit('地方稅務局沙鹿分局', '稅務');
      if (s.indexOf('豐原分局') >= 0) return hit('地方稅務局豐原分局', '稅務');
      return hit('地方稅務局', '稅務');
    }
    if (s.indexOf('公所') >= 0) {
      var d2 = findDistrict(s, ['區公所', '公所']);
      if (d2) return hit(officeName(d2), '區公所');
    }
    for (i = 0; i < BUREAU_KEYS.length; i++) if (s.indexOf(BUREAU_KEYS[i][0]) >= 0) return hit(BUREAU_KEYS[i][1], '局處');
    if (s.indexOf('臺中市政府秘書處') >= 0) return hit('秘書處', '局處');
    return { unit: '其他', group: 'other', rule: '未比對到（預設其他）' };

    function hit(u, rule) { return { unit: u, group: groupOf(u), rule: rule }; }
  }

  /** 設定使用者新增的統計單位：[{ name, group, keywords:[] }] */
  var EXTRA = [];
  function setExtraUnits(list) {
    EXTRA.forEach(function (u) {
      var arr = GROUPS[u.group] && GROUPS[u.group].units, i = arr ? arr.indexOf(u.name) : -1;
      if (i >= 0 && u._added) arr.splice(i, 1);
    });
    EXTRA = (list || []).filter(function (u) { return u && u.name && GROUPS[u.group]; }).map(function (u) {
      var arr = GROUPS[u.group].units, added = arr.indexOf(u.name) < 0;
      if (added) arr.push(u.name);
      return { name: u.name, group: u.group, keywords: u.keywords || [], _added: added };
    });
  }

  /** 刪減（不列出）的統計單位：這些單位的活動改算到「其他」 */
  var HIDDEN = [], HIDDEN_POS = [];
  function setHiddenUnits(list) {
    // 先放回原本位置
    for (var i = HIDDEN_POS.length - 1; i >= 0; i--) {
      var h = HIDDEN_POS[i], arr = GROUPS[h.group].units;
      if (arr.indexOf(h.name) < 0) arr.splice(Math.min(h.idx, arr.length), 0, h.name);
    }
    HIDDEN = []; HIDDEN_POS = [];
    (list || []).forEach(function (n) {
      for (var g in GROUPS) {
        if (g === 'other') continue;
        var arr = GROUPS[g].units, k = arr.indexOf(n);
        if (k >= 0) { HIDDEN_POS.push({ name: n, group: g, idx: k }); arr.splice(k, 1); HIDDEN.push(n); return; }
      }
    });
  }
  function isHidden(n) { return HIDDEN.indexOf(n) >= 0; }

  function groupOf(unit) {
    for (var g in GROUPS) if (GROUPS[g].units.indexOf(unit) >= 0) return g;
    return 'other';
  }

  var api = { classify: classify, canon: canon, groupOf: groupOf, setExtraUnits: setExtraUnits, setHiddenUnits: setHiddenUnits, isHidden: isHidden, GROUPS: GROUPS, AGENCY: AGENCY,
    CULTURE: CULTURE, LIBRARY: LIBRARY, DISTRICT_OFFICE: DISTRICT_OFFICE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ArtsClassify = api;
})(this);
