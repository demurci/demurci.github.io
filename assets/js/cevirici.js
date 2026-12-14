/* cevirici.js — Tarih çevirici arayüzü (takvim.js gerektirir) */
{
  const T = window.Takvim;
  const $ = id => document.getElementById(id);
  const selT = $('cv-takvim'), inGun = $('cv-gun'), selAy = $('cv-ay'), inYil = $('cv-yil');
  const SIRA = ['hicriTR', 'hicri', 'gregoryen', 'julyen', 'rumiMart', 'rumiOcak', 'iskender', 'iran', 'celali'];
  const ANAHTAR = 'tarih-cevirici-v1';

  selT.innerHTML = SIRA.map(k => `<option value="${k}">${T.TAKVIMLER[k].ad}</option>`).join('');

  function aylariDoldur(korunan) {
    const t = T.TAKVIMLER[selT.value];
    const sira = t.sira || t.aylar.map((_, i) => i + 1);
    selAy.innerHTML = sira.map(m => `<option value="${m}">${t.aylar[m - 1]}</option>`).join('');
    if (korunan && sira.includes(korunan)) selAy.value = String(korunan);
  }

  function yaz(k, o) {
    if (!o) return null;
    return `${o.d} ${T.TAKVIMLER[k].aylar[o.m - 1]} ${o.y}`;
  }

  function satir(ad, tarih, not, giris) {
    const li = document.createElement('li');
    if (giris) li.className = 'giris';
    const a = document.createElement('span'); a.className = 'ad'; a.textContent = ad;
    const t = document.createElement('span'); t.className = 'tarih'; t.textContent = tarih;
    if (not) { const n = document.createElement('span'); n.className = 'not'; n.textContent = not; t.appendChild(n); }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cv-copy'; b.textContent = 'Kopyala';
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(tarih); b.textContent = 'Kopyalandı'; }
      catch (e) { b.textContent = 'Kopyalanamadı'; }
      setTimeout(() => { b.textContent = 'Kopyala'; }, 1500);
    });
    li.append(a, t, b);
    return li;
  }

  function hesapla() {
    const k = selT.value, d = parseInt(inGun.value, 10), m = parseInt(selAy.value, 10), y = parseInt(inYil.value, 10);
    const ul = $('cv-sonuc'), err = $('cv-err');
    try { localStorage.setItem(ANAHTAR, JSON.stringify({ k, d, m, y })); } catch (e) {}
    if (!Number.isFinite(d) || !Number.isFinite(y)) { err.textContent = 'Gün ve yıl girin.'; return; }
    const j = T.cevir(k, y, m, d);
    if (j === null) {
      err.textContent = 'Bu tarih seçilen takvimde yok ya da hesap aralığının dışında.';
      ul.innerHTML = ''; $('cv-gunadi').textContent = ''; $('cv-ozet').textContent = '';
      return;
    }
    err.textContent = '';
    $('cv-gunadi').textContent = T.gunAdi(j);
    const eski = j < T.gregToJdn(1582, 10, 15), g = eski ? T.jdnToJul(j) : T.jdnToGreg(j);
    $('cv-ozet').textContent = `${g.d} ${T.AYLAR.miladi[g.m - 1]} ${g.y} (${eski ? 'Jülyen' : 'Gregoryen'})`;

    ul.innerHTML = '';
    const once1582 = j < T.gregToJdn(1582, 10, 15);
    for (const s of SIRA) {
      const o = T.TAKVIMLER[s].fromJdn(j);
      let not = '';
      if (s === 'gregoryen' && once1582) not = 'Gregoryen takvim 1582\'den önce kullanılmıyordu; Jülyen karşılığa bakın.';
      if (s === 'julyen' && !once1582) not = 'Rumî gün ve ayların dayandığı takvim.';
      if (s === 'hicriTR') not = once1582 || j < T.gregToJdn(1900, 1, 1)
        ? 'Diyanet\'in astronomik ölçütü geriye uygulandı; dönemin belgeleri için tablo hesabına bakın.'
        : 'Diyanet takvimiyle aynı astronomik ölçüt.';
      if (s === 'hicri') not = 'Tarih çalışmalarında kullanılan aritmetik hesap; ru\'yete göre 1–2 gün fark olabilir.';
      if (s === 'rumiMart' && o) {
        if (j >= T.RUMI_REFORM) not = 'Eski Malî hesap (Jülyen gün-ay); 1917\'den sonra resmî kullanımda değil.';
        else if (j < T.gregToJdn(1840, 3, 13)) not = 'Malî takvimin resmî başlangıcından (1840) önce; formülün geriye uygulanması.';
        else not = 'Gün-ay Jülyen; yıl 1 Mart\'ta başlar.';
      }
      if (s === 'rumiOcak' && o) {
        if (j >= T.gregToJdn(1926, 1, 1)) not = 'Rumî takvim 1926\'da kaldırıldı; 1917 sonrası hesabın ileriye uygulanması.';
        else if (o.reform) not = '1917 düzenlemesinden sonra: gün ve ay Gregoryen\'e eşit.';
        else if (j < T.gregToJdn(1840, 3, 13)) not = 'Malî takvimin resmî başlangıcından (1840) önce; formülün geriye uygulanması.';
        else not = 'Gün-ay Jülyen; yıl 1 Kânunusani\'de başlar.';
      }
      if (s === 'iskender') not = 'Gün-ay Jülyen; yıl 1 Teşrinievvel\'de başlar.';
      if (s === 'celali' && o) not = o.m === 13 ? 'Yıl sonu ek günleri (penceh).' : 'Yeniden kurgu; bir gün fark çıkabilir.';
      const metin = yaz(s, o) || (s === 'celali' ? 'Celâlî takvimin başlangıcından önce' : 'Hesap aralığı dışında');
      ul.appendChild(satir(T.TAKVIMLER[s].ad, metin, not, s === k));
    }

    const h = T.jdnToHayvan(j);
    ul.appendChild(satir('On iki hayvanlı Türk takvimi', `${h.ad} yılı`, 'Yıl Nevruz\'da değişir.', false));

    const hk = T.halkTakvimi(j);
    const parca = [`${hk.mevsim.ad}, ${hk.mevsim.gun}. gün`];
    if (hk.donem) parca.push(`${hk.donem.ad}, ${hk.donem.gun}/${hk.donem.toplam}. gün`);
    ul.appendChild(satir('Anadolu halk takvimi', parca.join(' · '), hk.isaretler.join(' · '), false));
  }

  function bugun() {
    const n = new Date(), j = T.gregToJdn(n.getFullYear(), n.getMonth() + 1, n.getDate());
    const o = T.TAKVIMLER[selT.value].fromJdn(j) || T.jdnToGreg(j);
    if (!T.TAKVIMLER[selT.value].fromJdn(j)) { selT.value = 'gregoryen'; oncekiTakvim = 'gregoryen'; }
    aylariDoldur(o.m);
    inGun.value = o.d; selAy.value = String(o.m); inYil.value = o.y;
    hesapla();
  }

  // Takvim değişince girilen günü koruyup yeni takvime çevir
  let oncekiTakvim = selT.value;
  selT.addEventListener('change', () => {
    const j = T.cevir(oncekiTakvim, parseInt(inYil.value, 10), parseInt(selAy.value, 10), parseInt(inGun.value, 10));
    oncekiTakvim = selT.value;
    const o = j !== null ? T.TAKVIMLER[selT.value].fromJdn(j) : null;
    aylariDoldur(o ? o.m : null);
    if (o) { inGun.value = o.d; selAy.value = String(o.m); inYil.value = o.y; }
    hesapla();
  });
  [inGun, selAy, inYil].forEach(el => el.addEventListener('input', hesapla));
  $('cv-form').addEventListener('submit', e => { e.preventDefault(); hesapla(); });
  $('cv-bugun').addEventListener('click', bugun);

  let kayit = null;
  try { kayit = JSON.parse(localStorage.getItem(ANAHTAR)); } catch (e) {}
  if (kayit && T.TAKVIMLER[kayit.k]) {
    selT.value = kayit.k; oncekiTakvim = kayit.k; aylariDoldur(kayit.m);
    inGun.value = kayit.d; selAy.value = String(kayit.m); inYil.value = kayit.y;
    hesapla();
  } else { aylariDoldur(); bugun(); }
}
