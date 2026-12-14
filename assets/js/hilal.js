/*
 * hilal.js — Türkiye (Diyanet) hicrî takvimi: astronomik ay başı hesabı
 * Ölçüt (Uluslararası Hicri Takvim Birliği Kongresi, İstanbul 2016):
 *  Dünyanın herhangi bir yerinde, 24:00 UTC'den önce, güneş battığında hilalin yüksekliği ≥ 5°
 *  ve Ay–Güneş açısı (elongasyon) ≥ 8° ise ertesi gün yeni ayın ilk günüdür. Bu şartlar 24:00 UTC'den sonra
 *  yalnızca Amerika kıtasında sağlanıyorsa, kavuşum Yeni Zelanda'da fecirden önce olmuşsa yine ertesi gün ay başlar.
 * Ay ve Güneş konumları J. Meeus, Astronomical Algorithms (bölüm 25 ve 47, kısaltılmış seriler).
 * takvim.js'ten sonra yüklenir; Takvim nesnesine 'hicriTR' takvimini ekler.
 */
(function (root) {
  'use strict';
  var T = (typeof module !== 'undefined' && module.exports) ? require('./takvim.js') : root.Takvim;
  var R = Math.PI / 180, sin = function (x) { return Math.sin(x * R); }, cos = function (x) { return Math.cos(x * R); };
  function n360(x) { x %= 360; return x < 0 ? x + 360 : x; }
  function n180(x) { x = n360(x); return x > 180 ? x - 360 : x; }

  function deltaT(jd) { // saniye, yaklaşık
    var y = 2000 + (jd - 2451545) / 365.25, t;
    if (y >= 2005 && y < 2050) { t = y - 2000; return 62.92 + 0.32217 * t + 0.005589 * t * t; }
    if (y >= 1900 && y < 2005) { t = (y - 2000) / 100; return 63.86 + 33.45 * t - 603.74 * t * t + 1727.5 * t * t * t + 3534.0 * t * t * t * t; }
    t = (y - 1820) / 100; return -20 + 32 * t * t;
  }

  // Meeus 47: [D, M, M', F, katsayı]
  var LR = [[0,0,1,0,6288774,-20905355],[2,0,-1,0,1274027,-3699111],[2,0,0,0,658314,-2955968],[0,0,2,0,213618,-569925],
    [0,1,0,0,-185116,48888],[0,0,0,2,-114332,-3149],[2,0,-2,0,58793,246158],[2,-1,-1,0,57066,-152138],[2,0,1,0,53322,-170733],
    [2,-1,0,0,45758,-204586],[0,1,-1,0,-40923,-129620],[1,0,0,0,-34720,108743],[0,1,1,0,-30383,104755],[2,0,0,-2,15327,10321],
    [0,0,1,2,-12528,0],[0,0,1,-2,10980,79661],[4,0,-1,0,10675,-34782],[0,0,3,0,10034,-23210],[4,0,-2,0,8548,-21636],
    [2,1,-1,0,-7888,24208],[2,1,0,0,-6766,30824],[1,0,-1,0,-5163,-8379],[1,1,0,0,4987,-16675],[2,-1,1,0,4036,-12831],
    [2,0,2,0,3994,-10445],[4,0,0,0,3861,-11650],[2,0,-3,0,3665,14403],[0,1,-2,0,-2689,-7003],[2,0,-1,2,-2602,0],
    [2,-1,-2,0,2390,10056],[1,0,1,0,-2348,6322],[2,-2,0,0,2236,-9884],[0,1,2,0,-2120,5751],[0,2,0,0,-2069,0]];
  var BT = [[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],
    [2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200],
    [2,1,0,-1,-3359],[2,-1,-1,1,2463],[2,-1,0,1,2211],[2,-1,-1,-1,2065],[0,1,-1,-1,-1870],[4,0,-1,-1,1828],[0,1,0,1,-1794]];

  // jd: UT. Dönen: güneş ve ay ekliptik/ekvatoral koordinatları
  function konumlar(jd) {
    var jde = jd + deltaT(jd) / 86400, t = (jde - 2451545) / 36525;
    var Lp = 218.3164477 + 481267.88123421 * t, D = 297.8501921 + 445267.1114034 * t, M = 357.5291092 + 35999.0502909 * t;
    var Mp = 134.9633964 + 477198.8675055 * t, F = 93.2720950 + 483202.0175233 * t, E = 1 - 0.002516 * t;
    var A1 = 119.75 + 131.849 * t, A2 = 53.09 + 479264.290 * t, A3 = 313.45 + 481266.484 * t;
    var sl = 0, sr = 0, sb = 0, i, a, e, arg;
    for (i = 0; i < LR.length; i++) {
      a = LR[i]; e = Math.pow(E, Math.abs(a[1])); arg = a[0] * D + a[1] * M + a[2] * Mp + a[3] * F;
      sl += a[4] * e * sin(arg); sr += a[5] * e * cos(arg);
    }
    for (i = 0; i < BT.length; i++) {
      a = BT[i]; e = Math.pow(E, Math.abs(a[1])); sb += a[4] * e * sin(a[0] * D + a[1] * M + a[2] * Mp + a[3] * F);
    }
    sl += 3958 * sin(A1) + 1962 * sin(Lp - F) + 318 * sin(A2);
    sb += -2235 * sin(Lp) + 382 * sin(A3) + 175 * sin(A1 - F) + 175 * sin(A1 + F) + 127 * sin(Lp - Mp) - 115 * sin(Lp + Mp);
    var om = 125.04452 - 1934.136261 * t, dpsi = -0.004778 * sin(om);
    var ml = n360(Lp + sl / 1e6 + dpsi), mb = sb / 1e6, md = 385000.56 + sr / 1000;
    // Güneş (Meeus 25)
    var L0 = 280.46646 + 36000.76983 * t, Ms = 357.52911 + 35999.05029 * t;
    var C = (1.914602 - 0.004817 * t) * sin(Ms) + (0.019993 - 0.000101 * t) * sin(2 * Ms) + 0.000289 * sin(3 * Ms);
    var sLon = n360(L0 + C - 0.00569 - 0.00478 * sin(om));
    var eps = 23.439291 - 0.0130042 * t + 0.00256 * cos(om);
    var tu = (jd - 2451545) / 36525;
    var gmst = n360(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * tu * tu);
    return { mLon: ml, mLat: mb, mDist: md, sLon: sLon, eps: eps, gmst: gmst };
  }
  function ekv(lon, lat, eps) {
    var ra = Math.atan2(sin(lon) * cos(eps) - Math.tan(lat * R) * sin(eps), cos(lon)) / R;
    var dec = Math.asin(sin(lat) * cos(eps) + cos(lat) * sin(eps) * sin(lon)) / R;
    return { ra: n360(ra), dec: dec };
  }
  function yukseklik(ra, dec, gmst, phi, lam) {
    var H = gmst + lam - ra;
    return Math.asin(sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(H)) / R;
  }

  // Güneşin h0 yüksekliğine indiği/çıktığı an (UT), yaklaşık t0 çevresinde
  function gunesOlayi(phi, lam, t0, h0, dogus) {
    var t = t0;
    for (var k = 0; k < 4; k++) {
      var p = konumlar(t), s = ekv(p.sLon, 0, p.eps);
      var c = (sin(h0) - sin(phi) * sin(s.dec)) / (cos(phi) * cos(s.dec));
      if (c < -1 || c > 1) return null;
      var H0 = Math.acos(c) / R * (dogus ? -1 : 1);
      var H = n180(p.gmst + lam - s.ra);
      t += n180(H0 - H) / 360.9856;
    }
    return t;
  }

  var ESIK_YUK = 5, ESIK_ELO = 8;
  // jd anındaki (gün batımı) ay yüksekliği (topo-merkezli, kırılmasız) ve elongasyon
  function hilalDurumu(jd, phi, lam) {
    var p = konumlar(jd), m = ekv(p.mLon, p.mLat, p.eps);
    var alt = yukseklik(m.ra, m.dec, p.gmst, phi, lam);
    var par = Math.asin(6378.14 / p.mDist) / R;
    alt -= par * cos(alt);
    var elo = Math.acos(cos(p.mLat) * cos(p.mLon - p.sLon)) / R;
    var dogudami = n360(p.mLon - p.sLon) < 180;
    return { alt: alt, elo: elo, dogu: dogudami };
  }

  // Amerika kıtası karası: enlem kuşaklarına göre yaklaşık batı ve doğu kıyıları
  var AMERIKA = [[55, 72, -168, -60], [48, 55, -133, -53], [40, 48, -124.5, -60], [32, 40, -121, -75],
    [23, 32, -115, -80], [15, 23, -106, -87], [8, 15, -92, -61], [-6, 8, -80.5, -35], [-18, -6, -79, -35],
    [-30, -18, -71, -40], [-42, -30, -73.5, -57], [-56, -42, -75.5, -63]];
  function amerikaKarasi(phi, lam) {
    for (var i = 0; i < AMERIKA.length; i++) {
      var k = AMERIKA[i];
      if (phi >= k[0] && phi < k[1]) return lam >= k[2] && lam <= k[3];
    }
    return false;
  }

  // D: gün (JDN, öğlen başlangıçlı gün numarası). O günün akşamı ölçüt sağlanıyor mu?
  function aksamUygunMu(D, tc) {
    var gece = D + 0.5;                 // D günü 24:00 UTC (JD)
    var nzFecir = gunesOlayi(-41.3, 174.8, D - 0.5 + 17 / 24, -18, true); // YZ'de ertesi günün fecri (UT)
    for (var phi = -60; phi <= 64; phi += 4) {
      for (var lam = -180; lam < 180; lam += 2) {
        var yaklas = D - 0.5 + (18 - lam / 15) / 24;
        var tb = gunesOlayi(phi, lam, yaklas, -0.833, false);
        if (tb === null || tb <= tc) continue;
        var once = tb < gece;
        if (!once) {
          if (!amerikaKarasi(phi, lam) || tb > gece + 0.4) continue;
          if (nzFecir === null || tc >= nzFecir) continue;
        }
        if (tb < D - 0.5) continue;
        var h = hilalDurumu(tb, phi, lam);
        if (h.dogu && h.alt >= ESIK_YUK && h.elo >= ESIK_ELO) return true;
      }
    }
    return false;
  }

  function kavusum(jdTahmin) {
    var t = jdTahmin;
    for (var i = 0; i < 6; i++) {
      var p = konumlar(t);
      t -= n180(p.mLon - p.sLon) / 12.1907;
    }
    return t;
  }

  var onbellek = {};
  // Hicrî y yılının m. ayının ilk günü (JDN)
  function ayBasi(y, m) {
    var key = y * 12 + m;
    if (onbellek[key] !== undefined) return onbellek[key];
    var tablo = T.hijriToJdn(y, m, 1);
    var k = Math.round((tablo - 1.5 - 2451550.1) / 29.530588853);
    var tc = kavusum(2451550.09766 + 29.530588861 * k);
    if (tc > tablo + 0.5) tc = kavusum(tc - 29.530588853);
    if (tc < tablo - 4) tc = kavusum(tc + 29.530588853);
    var D = Math.floor(tc + 0.5), sonuc = null;
    for (var i = 0; i < 4; i++) if (aksamUygunMu(D + i, tc)) { sonuc = D + i + 1; break; }
    if (sonuc === null) sonuc = D + 4;
    onbellek[key] = sonuc;
    return sonuc;
  }

  function hicriTRToJdn(y, m, d) {
    if (y < 1 || m < 1 || m > 12 || d < 1) return null;
    var s = ayBasi(y, m), n = m === 12 ? ayBasi(y + 1, 1) : ayBasi(y, m + 1);
    return d > n - s ? null : s + d - 1;
  }
  function jdnToHicriTR(j) {
    var h = T.jdnToHijri(j), y = h.y, m = h.m;
    for (var i = 0; i < 3; i++) {
      var s = ayBasi(y, m);
      if (j < s) { m--; if (m < 1) { m = 12; y--; } continue; }
      var ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
      if (j >= ayBasi(ny, nm)) { y = ny; m = nm; continue; }
      return { y: y, m: m, d: j - s + 1 };
    }
    return null;
  }

  var api = { gunesOlayi: gunesOlayi, aksamUygunMu: aksamUygunMu, ayBasi: ayBasi, hicriTRToJdn: hicriTRToJdn, jdnToHicriTR: jdnToHicriTR, kavusum: kavusum, hilalDurumu: hilalDurumu };
  T.hicriTR = api;
  T.TAKVIMLER.hicriTR = { ad: 'Hicrî (Türkiye takvimi)', aylar: T.AYLAR.hicri, toJdn: hicriTRToJdn, fromJdn: jdnToHicriTR };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(this);
