/*
 * takvim.js — Takvim çevirme hesapları
 * Bütün çevirmeler Jülyen Gün Sayısı (JDN) üzerinden yapılır.
 * Tarayıcıda window.Takvim, Node'da module.exports olarak kullanılır.
 */
(function (root) {
  'use strict';

  var floor = Math.floor;
  function mod(a, b) { return a - b * floor(a / b); }
  function div(a, b) { return floor(a / b); }

  /* ---------- Gregoryen ve Jülyen ---------- */

  function gregToJdn(y, m, d) {
    var a = div(14 - m, 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
    return d + div(153 * m2 + 2, 5) + 365 * y2 + div(y2, 4) - div(y2, 100) + div(y2, 400) - 32045;
  }
  function julToJdn(y, m, d) {
    var a = div(14 - m, 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
    return d + div(153 * m2 + 2, 5) + 365 * y2 + div(y2, 4) - 32083;
  }
  function jdnToGreg(j) {
    var a = j + 32044, b = div(4 * a + 3, 146097), c = a - div(146097 * b, 4);
    var d = div(4 * c + 3, 1461), e = c - div(1461 * d, 4), m = div(5 * e + 2, 153);
    return { y: 100 * b + d - 4800 + div(m, 10), m: m + 3 - 12 * div(m, 10), d: e - div(153 * m + 2, 5) + 1 };
  }
  function jdnToJul(j) {
    var c = j + 32082, d = div(4 * c + 3, 1461), e = c - div(1461 * d, 4), m = div(5 * e + 2, 153);
    return { y: d - 4800 + div(m, 10), m: m + 3 - 12 * div(m, 10), d: e - div(153 * m + 2, 5) + 1 };
  }

  /* ---------- Hicrî (aritmetik / tablo hesabı) ----------
   * Başlangıç: 1 Muharrem 1 = 16 Temmuz 622 (Jülyen), Cuma.
   * Artık yıllar 30 yıllık devirde 2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29.
   */
  var HICRI_EPOCH = 1948440;
  function hijriToJdn(y, m, d) {
    return HICRI_EPOCH - 1 + (y - 1) * 354 + div(3 + 11 * y, 30) + 29 * (m - 1) + div(m, 2) + d;
  }
  function jdnToHijri(j) {
    var y = div(30 * (j - HICRI_EPOCH) + 10646, 10631);
    var m = Math.min(12, Math.ceil((j - (29 + hijriToJdn(y, 1, 1))) / 29.5) + 1);
    if (m < 1) m = 1;
    return { y: y, m: m, d: j - hijriToJdn(y, m, 1) + 1 };
  }
  function hijriLeap(y) { return mod(14 + 11 * y, 30) < 11; }

  /* ---------- İran (Hicrî-i Şemsî) ----------
   * K. Borkowski'nin algoritması (jalaali-js ile aynı). 1–3177 yılları için geçerli.
   */
  var BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060,
    2097, 2192, 2262, 2324, 2394, 2456, 3178];
  function jalCal(jy) {
    var bl = BREAKS.length, gy = jy + 621, leapJ = -14, jp = BREAKS[0], jm, jump = 0, n, i, leap, leapG, march;
    if (jy < jp || jy >= BREAKS[bl - 1]) return null;
    for (i = 1; i < bl; i++) {
      jm = BREAKS[i]; jump = jm - jp;
      if (jy < jm) break;
      leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
      jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
    leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    march = 20 + leapJ - leapG;
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    leap = mod(mod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;
    return { leap: leap, gy: gy, march: march };
  }
  function iranNewYear(jy) { var r = jalCal(jy); return r ? gregToJdn(r.gy, 3, r.march) : null; }
  function iranToJdn(jy, jm, jd) {
    var s = iranNewYear(jy);
    if (s === null) return null;
    return s + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  }
  function jdnToIran(j) {
    var gy = jdnToGreg(j).y, jy = gy - 621, s = iranNewYear(jy);
    if (s === null) return null;
    if (j < s) { jy -= 1; s = iranNewYear(jy); if (s === null) return null; }
    var k = j - s;
    if (k <= 185) return { y: jy, m: 1 + div(k, 31), d: mod(k, 31) + 1 };
    k -= 186;
    return { y: jy, m: 7 + div(k, 30), d: mod(k, 30) + 1 };
  }
  function iranYearLength(jy) { var a = iranNewYear(jy), b = iranNewYear(jy + 1); return (a === null || b === null) ? null : b - a; }

  /* ---------- Celâlî (Melikşâhî) ----------
   * Yılbaşı Nevruz; yıl = İran yılı − 457 (1 Celâlî ≈ Mart 1079).
   * 12 ay × 30 gün + yıl sonunda 5 (artık yılda 6) gün (Penceh / Hamse-i müsterika).
   * Nevruz günleri İran takviminin astronomik yılbaşlarından alınır; yaklaşık bir yeniden kurgudur.
   */
  var CELALI_FARK = 457;
  function jdnToCelali(j) {
    var ir = jdnToIran(j);
    if (!ir) return null;
    var s = iranNewYear(ir.y), k = j - s, y = ir.y - CELALI_FARK;
    if (y < 1) return null;
    if (k < 360) return { y: y, m: div(k, 30) + 1, d: mod(k, 30) + 1 };
    return { y: y, m: 13, d: k - 359 };
  }
  function celaliToJdn(y, m, d) {
    var s = iranNewYear(y + CELALI_FARK);
    if (s === null || y < 1) return null;
    return s + (m - 1) * 30 + d - 1;
  }

  /* ---------- Malî / Rumî ----------
   * Gün ve ay Jülyen takvimine göredir. Yıl = Jülyen yılı − 584.
   * 'mart': eski Malî hesap — yıl 1 Mart'ta başlar (Ocak–Şubat için − 585), gün-ay hep Jülyen.
   * 'ocak': yıl 1 Kânunusani'de başlar ve 1917 düzenlemesi uygulanır: 15 Şubat 1332'yi
   * 1 Mart 1333 izledi (= 1 Mart 1917); o tarihten sonra gün ve aylar Gregoryen'e eşittir.
   */
  var RUMI_REFORM = gregToJdn(1917, 3, 1);
  function jdnToRumi(j, kip) {
    var t = jdnToJul(j);
    // Mart başlı (eski Malî hesap): gün-ay her zaman Jülyen, yıl 1 Mart'ta başlar.
    if (kip !== 'ocak') return { y: t.m >= 3 ? t.y - 584 : t.y - 585, m: t.m, d: t.d, reform: false };
    // Ocak başlı: 1917 düzenlemesinden sonra gün-ay Gregoryen.
    if (j >= RUMI_REFORM) {
      var g = jdnToGreg(j);
      return { y: g.y === 1917 ? 1333 : g.y - 584, m: g.m, d: g.d, reform: true };
    }
    return { y: t.y - 584, m: t.m, d: t.d, reform: false };
  }
  function rumiToJdn(y, m, d, kip) {
    if (kip !== 'ocak') return julToJdn(m >= 3 ? y + 584 : y + 585, m, d);
    if (y >= 1334) return gregToJdn(y + 584, m, d);
    if (y === 1333 && m >= 3) return gregToJdn(1917, m, d);
    return julToJdn(y + 584, m, d);
  }

  /* ---------- İskender (Rûmî-İskenderî, Selevkos devri) ----------
   * Gün-ay Jülyen; aylar Süryanî adlarıyla. Yıl 1 Teşrinievvel'de (1 Ekim) başlar.
   * 1. yıl 1 Ekim MÖ 312'de başlar: Ekim–Aralık için yıl = Jülyen yılı + 312, öteki aylar için + 311.
   */
  function jdnToIskender(j) {
    var t = jdnToJul(j);
    return { y: t.m >= 10 ? t.y + 312 : t.y + 311, m: t.m, d: t.d };
  }
  function iskenderToJdn(y, m, d) { return julToJdn(m >= 10 ? y - 312 : y - 311, m, d); }

  /* ---------- On iki hayvanlı Türk takvimi ----------
   * Yıl Nevruz'da değişir (Osmanlı takvimlerindeki uygulama).
   */
  var HAYVANLAR = ['Sıçan', 'Sığır', 'Pars', 'Tavşan', 'Ulu (ejderha)', 'Yılan', 'At', 'Koyun',
    'Bicin (maymun)', 'Tavuk', 'İt', 'Domuz'];
  function jdnToHayvan(j) {
    var ir = jdnToIran(j), gy;
    if (ir) gy = ir.y + 621;
    else { var g = jdnToGreg(j); gy = (g.m > 3 || (g.m === 3 && g.d >= 21)) ? g.y : g.y - 1; }
    var i = mod(gy - 4, 12);
    return { index: i, ad: HAYVANLAR[i], miladiYil: gy };
  }

  /* ---------- Anadolu halk takvimi ----------
   * Rumî (Jülyen) tarihlere bağlıdır: Hızır günleri 23 Nisan, Kasım günleri 26 Teşrinievvel Rumî'de başlar
   * (1900–2099 arasında 6 Mayıs ve 8 Kasım). Hızır 186, Kasım 179/180 gün sürer.
   */
  function halkTakvimi(j) {
    var t = jdnToJul(j), Y = t.y, sonuc = {};
    var hizir = julToJdn(Y, 4, 23), kasim = julToJdn(Y, 10, 26);
    if (j >= hizir && j < kasim) sonuc.mevsim = { ad: 'Rûz-ı Hızır', gun: j - hizir + 1 };
    else {
      var ks = j >= kasim ? kasim : julToJdn(Y - 1, 10, 26);
      sonuc.mevsim = { ad: 'Rûz-ı Kasım', gun: j - ks + 1 };
    }
    // Erbain: 9 Kânunuevvel – 17 Kânunusani (40 gün)
    var erb = julToJdn(t.m === 12 ? Y : Y - 1, 12, 9);
    if (j >= erb && j < erb + 40) sonuc.donem = { ad: 'Erbaîn (zemheri)', gun: j - erb + 1, toplam: 40 };
    // Hamsin: 18 Kânunusani'den 50 gün
    var ham = julToJdn(Y, 1, 18);
    if (j >= ham && j < ham + 50) sonuc.donem = { ad: 'Hamsîn', gun: j - ham + 1, toplam: 50 };
    var isaretler = [];
    if (t.m === 4 && t.d === 23) isaretler.push('Hıdırellez (Hızır günlerinin başı)');
    if (t.m === 10 && t.d === 26) isaretler.push('Kasım günlerinin başı');
    if (t.m === 2 && t.d === 7) isaretler.push('Cemre havaya düşer');
    if (t.m === 2 && t.d === 14) isaretler.push('Cemre suya düşer');
    if (t.m === 2 && t.d === 21) isaretler.push('Cemre toprağa düşer');
    if (t.m === 3 && t.d === 9) isaretler.push('Mart dokuzu');
    sonuc.isaretler = isaretler;
    return sonuc;
  }

  /* ---------- Adlar ---------- */
  var GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  function gunAdi(j) { return GUNLER[mod(j + 1, 7)]; }

  var AYLAR = {
    miladi: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
    hicri: ['Muharrem', 'Safer', 'Rebîülevvel', 'Rebîülâhir', 'Cemâziyelevvel', 'Cemâziyelâhir', 'Receb', 'Şâban',
      'Ramazan', 'Şevvâl', 'Zilkade', 'Zilhicce'],
    rumi: ['Kânunusani', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül',
      'Teşrinievvel', 'Teşrinisani', 'Kânunuevvel'],
    iskender: ['Kânûn-ı sânî', 'Şubat', 'Âzâr', 'Nîsân', 'Eyyâr', 'Hazîrân', 'Temmûz', 'Âb', 'Eylûl',
      'Teşrîn-i evvel', 'Teşrîn-i sânî', 'Kânûn-ı evvel'],
    iran: ['Ferverdîn', 'Ordîbihişt', 'Hurdâd', 'Tîr', 'Murdâd', 'Şehrîver', 'Mihr', 'Âbân', 'Âzer', 'Dey',
      'Behmen', 'İsfend'],
    celali: ['Ferverdîn', 'Ordîbihişt', 'Hurdâd', 'Tîr', 'Murdâd', 'Şehrîver', 'Mihr', 'Âbân', 'Âzer', 'Dey',
      'Behmen', 'İsfendârmez', 'Penceh (hamse)']
  };
  // Malî yılda aylar Mart'tan başlayarak sayılır; giriş listesinde bu sıra kullanılır.
  var RUMI_SIRA_MART = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2];
  var ISKENDER_SIRA = [10, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  var RUMI_SIRA_OCAK = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  /* ---------- Ortak arayüz ---------- */
  // Her takvim: toJdn(y,m,d) ve fromJdn(j). Doğrulama: gidiş-dönüş aynı tarihi vermeli.
  var TAKVIMLER = {
    gregoryen: { ad: 'Milâdî (Gregoryen)', aylar: AYLAR.miladi, toJdn: gregToJdn, fromJdn: jdnToGreg },
    julyen: { ad: 'Milâdî (Jülyen)', aylar: AYLAR.miladi, toJdn: julToJdn, fromJdn: jdnToJul },
    hicri: { ad: 'Hicrî (tablo hesabı)', aylar: AYLAR.hicri, toJdn: hijriToJdn, fromJdn: jdnToHijri },
    rumiMart: { ad: 'Malî / Rumî (Mart başlı, eski hesap)', aylar: AYLAR.rumi, sira: RUMI_SIRA_MART,
      toJdn: function (y, m, d) { return rumiToJdn(y, m, d, 'mart'); },
      fromJdn: function (j) { return jdnToRumi(j, 'mart'); } },
    rumiOcak: { ad: 'Malî / Rumî (Ocak başlı, 1917 sonrası hesap)', aylar: AYLAR.rumi, sira: RUMI_SIRA_OCAK,
      toJdn: function (y, m, d) { return rumiToJdn(y, m, d, 'ocak'); },
      fromJdn: function (j) { return jdnToRumi(j, 'ocak'); } },
    iskender: { ad: 'İskender (Rûmî-İskenderî)', aylar: AYLAR.iskender, sira: ISKENDER_SIRA,
      toJdn: iskenderToJdn, fromJdn: jdnToIskender },
    iran: { ad: 'İran (Hicrî-i Şemsî)', aylar: AYLAR.iran, toJdn: iranToJdn, fromJdn: jdnToIran },
    celali: { ad: 'Celâlî (Melikşâhî)', aylar: AYLAR.celali, toJdn: celaliToJdn, fromJdn: jdnToCelali }
  };

  function cevir(takvim, y, m, d) {
    var T = TAKVIMLER[takvim];
    if (!T) return null;
    var j = T.toJdn(y, m, d);
    if (j === null || j === undefined || isNaN(j)) return null;
    var geri = T.fromJdn(j);
    if (!geri || geri.y !== y || geri.m !== m || geri.d !== d) {
      // 1917 düzenlemesi çevresindeki Rumî tarihler yıl olarak farklı yazılabilir; gün-ay tutuyorsa kabul et.
      if (!(geri && (takvim === 'rumiMart' || takvim === 'rumiOcak') && geri.m === m && geri.d === d)) return null;
    }
    return j;
  }

  var api = {
    gregToJdn: gregToJdn, julToJdn: julToJdn, jdnToGreg: jdnToGreg, jdnToJul: jdnToJul,
    hijriToJdn: hijriToJdn, jdnToHijri: jdnToHijri, hijriLeap: hijriLeap,
    iranToJdn: iranToJdn, jdnToIran: jdnToIran, iranNewYear: iranNewYear, iranYearLength: iranYearLength,
    celaliToJdn: celaliToJdn, jdnToCelali: jdnToCelali,
    rumiToJdn: rumiToJdn, iskenderToJdn: iskenderToJdn, jdnToIskender: jdnToIskender, jdnToRumi: jdnToRumi, RUMI_REFORM: RUMI_REFORM,
    jdnToHayvan: jdnToHayvan, halkTakvimi: halkTakvimi, gunAdi: gunAdi,
    AYLAR: AYLAR, HAYVANLAR: HAYVANLAR, GUNLER: GUNLER, TAKVIMLER: TAKVIMLER, cevir: cevir
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Takvim = api;
})(this);
