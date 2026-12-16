/* AskMaMa landing: count-up numbers, animated bars, impact calculator, page-carbon badge. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (n, d) { return Number(n).toLocaleString('en-CA', { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }); };

  /* count-up: <b data-count="140" data-dec="0" data-pre="" data-suf=" kg"> */
  function countUp(el, to, opts) {
    opts = opts || {};
    var dec = +(el.getAttribute('data-dec') || opts.dec || 0), pre = el.getAttribute('data-pre') || opts.pre || '', suf = el.getAttribute('data-suf') || opts.suf || '';
    var from = opts.from != null ? opts.from : 0;
    if (reduce) { el.textContent = pre + fmt(to, dec) + suf; return; }
    var t0 = null, dur = opts.dur || 1400;
    if (el._raf) cancelAnimationFrame(el._raf);
    function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + fmt(from + (to - from) * e, dec) + suf; if (k < 1) el._raf = requestAnimationFrame(step); }
    el._raf = requestAnimationFrame(step);
  }
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; seen.unobserve(el);
      if (el.hasAttribute('data-count')) countUp(el, +el.getAttribute('data-count'));
      if (el.classList.contains('bars')) el.classList.add('go');
      if (el.classList.contains('toc')) el.classList.add('go');
      if (el.classList.contains('tl')) el.classList.add('go');
    });
  }, { threshold: 0.35 });
  document.querySelectorAll('[data-count], .bars, .toc, .tl').forEach(function (el) { seen.observe(el); });

  /* ---------- impact calculator ---------- */
  var calc = document.getElementById('calc');
  if (calc) {
    // Sources: Love Food Hate Waste Canada / National Zero Waste Council (140 kg & $1,300 per household per year;
    // 2.3 Mt edible food = 6.9 Mt CO2e), Statistics Canada 2021 Census (2.4 people per household).
    var KG_PP = 140 / 2.4, CAD_PP = 1300 / 2.4, CO2_PER_KG = 6.9 / 2.3, PRO_YEAR = 49.99;
    var st = { people: 2, cut: 30, homes: 1 };
    var out = { kg: document.getElementById('o-kg'), cad: document.getElementById('o-cad'), co2: document.getElementById('o-co2'), pay: document.getElementById('o-pay') };
    var last = { kg: 0, cad: 0, co2: 0 };
    var cutOut = document.getElementById('cut-v'), scaleNote = document.getElementById('scale-note'), payCard = document.getElementById('pay-card');
    function render() {
      var f = st.people * (st.cut / 100) * st.homes;
      var kg = KG_PP * f, cad = CAD_PP * f, co2 = kg * CO2_PER_KG;
      var big = st.homes >= 1000;
      var kgV = big ? kg / 1000 : kg, co2V = big ? co2 / 1000 : co2;
      out.kg.setAttribute('data-suf', big ? ' t' : ' kg'); out.co2.setAttribute('data-suf', big ? ' t' : ' kg');
      countUp(out.kg, kgV, { from: last.kg, dur: 700, dec: big && kgV < 100 ? 1 : 0 });
      countUp(out.co2, co2V, { from: last.co2, dur: 700, dec: big && co2V < 100 ? 1 : 0 });
      var mil = cad >= 1e6, cadV = mil ? cad / 1e6 : cad;
      out.cad.setAttribute('data-pre', '$'); out.cad.setAttribute('data-suf', mil ? 'M' : '');
      countUp(out.cad, cadV, { from: (last.mil === mil ? last.cad : 0), dur: 700, dec: mil ? 1 : 0 });
      last = { kg: kgV, cad: cadV, co2: co2V, mil: mil };
      cutOut.textContent = st.cut + '%';
      if (st.homes === 1) {
        payCard.hidden = false;
        var weeks = cad > 0 ? PRO_YEAR / (cad / 52) : 0;
        out.pay.textContent = weeks < 1 ? 'under a week' : Math.ceil(weeks) + (Math.ceil(weeks) === 1 ? ' week' : ' weeks');
        scaleNote.textContent = 'Per year, for one household of ' + st.people + (st.people === 1 ? ' person' : ' people') + '.';
      } else {
        payCard.hidden = true;
        scaleNote.textContent = 'Per year, across ' + fmt(st.homes) + ' households of ' + st.people + (st.people === 1 ? ' person' : ' people') + '.';
      }
    }
    calc.querySelectorAll('[data-people]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.people = +b.getAttribute('data-people');
        calc.querySelectorAll('[data-people]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        render();
      });
    });
    calc.querySelectorAll('[data-homes]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.homes = +b.getAttribute('data-homes');
        calc.querySelectorAll('[data-homes]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        render();
      });
    });
    var cut = document.getElementById('cut');
    var setFill = function () { cut.style.setProperty('--p', ((cut.value - cut.min) / (cut.max - cut.min) * 100) + '%'); };
    cut.addEventListener('input', function () { st.cut = +cut.value; setFill(); render(); });
    setFill();
    var started = false;
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting && !started) { started = true; o.disconnect(); render(); } }, { threshold: 0.3 }).observe(calc);
  }

  /* ---------- page carbon badge (Sustainable Web Design Model v4, operational energy only) ---------- */
  var badge = document.getElementById('co2-page');
  if (badge) {
    window.addEventListener('load', function () {
      setTimeout(function () {
        try {
          var bytes = 0;
          var nav = performance.getEntriesByType('navigation')[0];
          if (nav) bytes += nav.transferSize || nav.encodedBodySize || 0;
          performance.getEntriesByType('resource').forEach(function (r) { bytes += r.transferSize || r.encodedBodySize || 0; });
          if (!bytes) return;
          var mb = bytes / 1048576, g = (bytes / 1073741824) * 0.194 * 494;
          document.getElementById('co2-mb').textContent = fmt(mb, 1) + ' MB';
          badge.textContent = fmt(g, 2) + ' g';
        } catch (e) { /* keep the static estimate */ }
      }, 2500);
    });
  }
})();
