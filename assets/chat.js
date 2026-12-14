/* Ask MaMa — the in-page kitchen helper.
   Runs fully in the browser: no API keys, no tracking, nothing sent anywhere.
   All text is inserted with textContent, never as HTML. */
(function () {
  'use strict';
  var DATA = null, loading = null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function load() {
    if (DATA) return Promise.resolve(DATA);
    if (!loading) loading = fetch('assets/recipes.json', { credentials: 'omit' }).then(function (r) { return r.json(); }).then(function (d) { DATA = d; return d; });
    return loading;
  }

  /* ---------- language understanding (simple, rule based) ---------- */
  var SYN = {
    egg: 'eggs', eggs: 'eggs', chicken: 'chicken', beef: 'beef', 'ground beef': 'beef', steak: 'beef', mince: 'beef',
    fish: 'fish', salmon: 'fish', cod: 'fish', tilapia: 'fish', paneer: 'paneer', tofu: 'tofu', milk: 'milk',
    yogurt: 'yogurt', yoghurt: 'yogurt', curd: 'yogurt', dahi: 'yogurt', cheese: 'cheese', chili: 'chilies', chilli: 'chilies', chilies: 'chilies', chillies: 'chilies',
    onion: 'onion', onions: 'onion', potato: 'potato', potatoes: 'potato', aloo: 'potato', carrot: 'carrot', carrots: 'carrot',
    cabbage: 'cabbage', spinach: 'spinach', palak: 'spinach', banana: 'banana', bananas: 'banana', tomato: 'tomato', tomatoes: 'tomato',
    rice: 'rice', lentil: 'redlentil', lentils: 'redlentil', dal: 'redlentil', daal: 'redlentil', chickpea: 'chickpeas', chickpeas: 'chickpeas', chana: 'chickpeas',
    peas: 'peas', noodle: 'noodles', noodles: 'noodles', 'soy sauce': 'soy', soy: 'soy', apple: 'apple', apples: 'apple', oats: 'oats', oatmeal: 'oats',
    broccoli: 'broccoli', pepper: 'pepper', peppers: 'pepper', 'bell pepper': 'pepper', capsicum: 'pepper', lamb: 'lamb', mutton: 'lamb', goat: 'lamb',
    pork: 'pork', bacon: 'pork', shrimp: 'shrimp', prawn: 'shrimp', prawns: 'shrimp', sausage: 'sausage', sausages: 'sausage',
    bean: 'beans', beans: 'beans', 'coconut milk': 'coconut', coconut: 'coconut', cornmeal: 'cornmeal', corn: 'cornmeal', polenta: 'cornmeal',
    plantain: 'plantain', plantains: 'plantain', eggplant: 'eggplant', aubergine: 'eggplant', brinjal: 'eggplant', cucumber: 'cucumber',
    mushroom: 'mushroom', mushrooms: 'mushroom', garlic: 'garlic', lemon: 'lemon', lemons: 'lemon', lime: 'lemon', okra: 'okra', bhindi: 'okra',
    'sweet potato': 'sweetpotato', 'sweet potatoes': 'sweetpotato', yam: 'sweetpotato', mango: 'mango', mangoes: 'mango', pasta: 'pasta', spaghetti: 'pasta', macaroni: 'pasta',
    flour: 'flour', couscous: 'couscous', peanut: 'peanut', peanuts: 'peanut', 'peanut butter': 'peanut', tortilla: 'tortilla', tortillas: 'tortilla', wrap: 'tortilla',
    butter: 'butter', cream: 'cream', 'bok choy': 'bokchoy', 'green onion': 'greenonion', 'green onions': 'greenonion', scallion: 'greenonion', scallions: 'greenonion',
    cauliflower: 'cauliflower', gobi: 'cauliflower', tuna: 'tuna', maple: 'maple', 'maple syrup': 'maple', bread: 'bread', toast: 'bread'
  };
  var DEMONYM = {
    indian: 'india', nepali: 'nepal', nepalese: 'nepal', bhutanese: 'bhutan', bangladeshi: 'bangladesh', pakistani: 'pakistan', chinese: 'china',
    filipino: 'philippines', japanese: 'japan', korean: 'south korea', vietnamese: 'vietnam', thai: 'thailand', mexican: 'mexico', italian: 'italy',
    french: 'france', greek: 'greece', turkish: 'turkey', ethiopian: 'ethiopia', jamaican: 'jamaica', nigerian: 'nigeria', iranian: 'iran', persian: 'iran',
    lebanese: 'lebanon', syrian: 'syria', brazilian: 'brazil', american: 'united states', british: 'united kingdom', english: 'united kingdom',
    canadian: 'canada', spanish: 'spain', portuguese: 'portugal', german: 'germany', polish: 'poland', ukrainian: 'ukraine', russian: 'russia',
    egyptian: 'egypt', moroccan: 'morocco', somali: 'somalia', afghan: 'afghanistan', iraqi: 'iraq', haitian: 'haiti', colombian: 'colombia',
    peruvian: 'peru', sri: 'sri lanka', 'sri lankan': 'sri lanka', malaysian: 'malaysia', indonesian: 'indonesia', taiwanese: 'taiwan', ghanaian: 'ghana', kenyan: 'kenya',
    eritrean: 'eritrea', algerian: 'algeria', tunisian: 'tunisia', israeli: 'israel', palestinian: 'palestine', romanian: 'romania', hungarian: 'hungary',
    irish: 'ireland', scottish: 'united kingdom', cuban: 'cuba', venezuelan: 'venezuela', salvadoran: 'el salvador', guatemalan: 'guatemala', trinidadian: 'trinidad and tobago'
  };
  var MEAT = ['chicken', 'beef', 'fish', 'lamb', 'pork', 'shrimp', 'sausage', 'tuna'];
  var DAIRY_EGG = ['milk', 'yogurt', 'cheese', 'paneer', 'butter', 'cream', 'eggs'];
  var TIPS = {
    spinach: 'Wrap spinach in a dry paper towel inside a container. It lasts about 5 days. If it starts to wilt, blend it into a curry or soup, or freeze it for smoothies.',
    bread: 'Keep bread in a bread box or paper bag for 2 to 3 days. Freeze sliced bread and toast it straight from frozen. Stale bread makes great French toast.',
    banana: 'Keep bananas away from other fruit, because they make it ripen faster. Spotty bananas are perfect for banana bread or pancakes, or peel and freeze them for smoothies.',
    milk: 'Keep milk at the back of the fridge, not in the door, where it is warmer. If it is close to the date, make a custard, pancakes or a milky tea.',
    rice: 'Cool leftover rice within an hour and refrigerate it for up to a day. Day-old rice makes the best fried rice.',
    tomato: 'Keep fresh tomatoes on the counter until ripe, then in the fridge. Soft ones are perfect for sauce or shakshuka.',
    potato: 'Store potatoes somewhere cool and dark, away from onions. Cut off any green parts before cooking.',
    onion: 'Keep whole onions in a cool, dry, airy spot. Wrap cut onions and refrigerate them for up to a week.',
    eggs: 'Keep eggs in their carton on a fridge shelf. To check one, put it in water: if it sinks it is fresh, if it floats it is time to say goodbye.',
    chicken: 'Raw chicken keeps 1 to 2 days in the fridge, or freeze it on the day you buy it. Thaw it in the fridge, never on the counter.',
    cheese: 'Wrap cheese in wax paper or parchment, not plastic, so it can breathe. Hard cheese also freezes well for cooking.',
    carrot: 'Cut off the green tops and keep carrots in a container with a damp towel. Bendy carrots are still great in soups and stews.',
    yogurt: 'Unopened yogurt often keeps a little past its date, so check that it still smells and looks right. Use it up in marinades, raita or smoothies.',
    lemon: 'Lemons keep about 4 weeks in a sealed bag in the fridge. Zest them before juicing and freeze the zest.'
  };

  function norm(s) { return ' ' + s.toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ').replace(/\s+/g, ' ') + ' '; }
  function findIngredients(q) {
    var out = [], keys = Object.keys(SYN).sort(function (a, b) { return b.length - a.length; }), t = q;
    keys.forEach(function (k) { var re = new RegExp(' ' + k.replace(/ /g, ' ') + ' ', 'g'); if (re.test(t)) { if (out.indexOf(SYN[k]) < 0) out.push(SYN[k]); t = t.replace(re, ' '); } });
    return out;
  }
  function findCuisine(q, d) {
    for (var k in DEMONYM) if (q.indexOf(' ' + k + ' ') >= 0) return DEMONYM[k];
    var names = {}; d.r.forEach(function (r) { names[(r.co || r.c).toLowerCase()] = 1; });
    var best = null; Object.keys(names).forEach(function (n) { if (n.length > 3 && q.indexOf(' ' + n + ' ') >= 0 && (!best || n.length > best.length)) best = n; });
    return best;
  }
  function has(q, words) { return words.some(function (w) { return q.indexOf(' ' + w) >= 0; }); }

  function recipeSearch(q, d) {
    var ing = findIngredients(q), cui = findCuisine(q, d);
    var veg = has(q, ['vegetarian', 'veggie', 'meatless', 'no meat', 'vegan', 'plant based', 'plant-based']);
    var vegan = has(q, ['vegan', 'plant based', 'plant-based']);
    var dairyFree = vegan || has(q, ['dairy free', 'dairy-free', 'no dairy', 'lactose']);
    var noPork = has(q, ['no pork', 'halal', 'without pork']);
    var noBeef = has(q, ['no beef', 'without beef']);
    var gluten = has(q, ['gluten free', 'gluten-free', 'celiac', 'coeliac']);
    var quick = has(q, ['quick', 'fast', 'hurry', 'busy', 'easy', 'lazy', '15 min', '20 min', 'under 20', 'under 15']);
    var mt = q.match(/(under|less than|within|in) (\d{1,3}) ?(min|minute)/), maxT = mt ? +mt[2] : (quick ? 25 : 999);
    var light = has(q, ['light', 'healthy', 'low cal', 'low-cal', 'low calorie', 'diet']);
    var diets = d.diets || {};
    var banned = [];
    if (veg && diets.vegetarian) banned = banned.concat(diets.vegetarian[1]); else if (veg) banned = banned.concat(MEAT);
    if (vegan) banned = banned.concat(DAIRY_EGG);
    if (dairyFree && diets.dairyFree) banned = banned.concat(diets.dairyFree[1]);
    if (noPork) banned = banned.concat(['pork', 'sausage']);
    if (noBeef) banned = banned.concat(['beef']);
    if (gluten && diets.glutenFree) banned = banned.concat(diets.glutenFree[1]);
    ing = ing.filter(function (k) { return banned.indexOf(k) < 0; });
    var pool = d.r.filter(function (r) {
      var keys = r.ing.map(function (x) { return x[0]; });
      if (banned.some(function (b) { return keys.indexOf(b) >= 0; })) return false;
      if (r.t > maxT) return false;
      if (light && r.k && r.k > 480) return false;
      if (cui) { var c = (r.co || r.c).toLowerCase(), cc = r.c.toLowerCase(); if (c !== cui && cc !== cui && cc.indexOf(cui) < 0) return false; }
      return true;
    });
    var scored = pool.map(function (r) {
      var keys = r.ing.map(function (x) { return x[0]; });
      var hit = ing.filter(function (k) { return keys.indexOf(k) >= 0; }).length;
      return { r: r, hit: hit, score: hit * 10 - (keys.length - hit) - r.t / 60 + Math.random() * 1.5 };
    });
    if (ing.length) scored = scored.filter(function (x) { return x.hit > 0; });
    var all = ing.length > 1 ? scored.filter(function (x) { return x.hit === ing.length; }) : [];
    if (all.length) scored = all;
    scored.sort(function (a, b) { return b.score - a.score; });
    var tags = [];
    if (ing.length) tags.push('with ' + ing.map(function (k) { return (d.cat[k] || [k])[0].toLowerCase(); }).join(' + '));
    if (cui) tags.push(cui.replace(/\b\w/g, function (c) { return c.toUpperCase(); }));
    if (cui) tags[tags.length - 1] = 'from ' + tags[tags.length - 1];
    if (vegan) tags.push('vegan-friendly'); else if (veg) tags.push('vegetarian');
    if (dairyFree && !vegan) tags.push('dairy-free'); if (noPork) tags.push('no pork'); if (gluten) tags.push('gluten-free');
    if (maxT < 999) tags.push('under ' + maxT + ' min'); if (light) tags.push('lighter');
    return { list: scored.slice(0, 3).map(function (x) { return x.r; }), total: scored.length, tags: tags, ing: ing, cui: cui, any: ing.length || cui || veg || vegan || dairyFree || noPork || gluten || maxT < 999 || light };
  }

  function byName(q, d) {
    var best = null, bl = 0;
    d.r.forEach(function (r) { var n = r.n.toLowerCase().replace(/\s*\(.*?\)/g, ''); if (n.length > 3 && q.indexOf(' ' + n) >= 0 && n.length > bl) { best = r; bl = n.length; } });
    return best;
  }

  /* ---------- replies ---------- */
  var FAQ = [
    [['price', 'cost', 'pricing', 'plan', 'plans', 'subscription', 'how much', 'pro', 'family', 'free'], 'AskMaMa is free forever for the basics: inventory, expiry alerts and standard recipes. Pro is $5.99/month ($49.99/year) and adds receipt and barcode scan, the weekly budget planner and a monthly food-waste report. Family is $7.99/month to share one kitchen with the household. Organizational is $14.99/month for residences, universities and teams. Prices are in CAD.', 'See plans', '#pricing'],
    [['privacy', 'data', 'sell', 'track', 'tracking', 'delete', 'erase', 'export', 'secure', 'security', 'account'], 'Your pantry, plans and profile stay on your phone, and you don’t need an account. We never sell your data and there are no ads. You can export everything or erase it with one button in Settings → Your data. And this chat? It runs in your browser too, so nothing you type here is sent anywhere.', 'Read the privacy policy', 'privacy.html'],
    [['alert', 'alerts', 'expire', 'expiry', 'expiring', 'notification', 'notifications', 'remind', 'reminder'], 'Add food with its expiry date, and AskMaMa nudges you before it goes off, at the hour you pick. Tap the alert and it opens a recipe that uses that ingredient first.', 'Try it in the demo', '#demo'],
    [['scan', 'barcode', 'receipt', 'camera'], 'Pro members can add groceries by scanning, instead of typing them in one by one. Point the camera, check what it found, and save.', 'Compare plans', '#pricing'],
    [['french', 'language', 'languages', 'francais', 'français'], 'AskMaMa is in English today, with French coming so the whole country is covered.'],
    [['theme', 'themes', 'color', 'colour', 'dark mode', 'customize', 'customise'], 'Pick from five colour themes in light or dark, choose drawn or photo grocery pictures, set your start tab, and pin your favourite cuisines and diets.', 'Open the demo', '#demo'],
    [['contact', 'support', 'email', 'help me', 'human', 'team'], 'You can reach the AskMaMa team at support@askmama.ca.', 'Email us', 'mailto:support@askmama.ca'],
    [['what is askmama', 'what is ask mama', 'about', 'who are you', 'what do you do', 'what can you do'], 'I’m MaMa, AskMaMa’s kitchen helper (with Miso the cat). Tell me what’s in your fridge and I’ll find a recipe from 682 dishes across 198 countries. I can also filter by diet, time or cuisine, share storage tips, or answer questions about the app.'],
    [['waste', 'sustainab', 'environment', 'climate', 'planet'], 'In Canada, a big share of food waste happens at home, and every bite we use up saves money and emissions. AskMaMa’s whole job is to make the food you already bought end up as dinner.']
  ];
  function faq(q) {
    for (var i = 0; i < FAQ.length; i++) if (FAQ[i][0].some(function (w) { return q.indexOf(' ' + w) >= 0; })) return FAQ[i];
    return null;
  }

  function answer(raw) {
    var q = norm(raw);
    return load().then(function (d) {
      if (/^ (hi|hey|hello|yo|hola|namaste|sup|good (morning|evening|afternoon))\b/.test(q)) return { text: 'Hi! 👋 I’m MaMa. What’s in your fridge today? Try something like “eggs, spinach and rice”.' };
      if (/ (thanks|thank you|thx|ty|love you|you rock|awesome|perfect) /.test(q)) return { text: 'Anytime! Miso says 🐾 purr. Want another idea?' };
      var tipK = (/ (store|keep|fresh|last|storage|freeze|spoil|going bad|go bad) /.test(q)) ? findIngredients(q).filter(function (k) { return TIPS[k]; })[0] : null;
      if (tipK) return { text: TIPS[tipK], chips: ['Recipes with ' + d.cat[tipK][0].toLowerCase()] };
      if (/ (surprise|random|anything|what should i (eat|cook|make)|dinner idea|idk|hungry|bored) /.test(q) && !findIngredients(q).length) {
        var pick = d.r.slice().sort(function () { return Math.random() - .5; }).slice(0, 3);
        return { text: 'Feeling adventurous? Here are three picks from around the world:', recipes: pick };
      }
      var named = byName(q, d);
      if (named && / (how|make|recipe|cook|steps|what is|tell me) /.test(q)) return { text: 'Here’s ' + named.n + ' 👇', recipes: [named], open: true };
      var f = faq(q), s = recipeSearch(q, d);
      if (f && !s.ing.length && !s.cui) return { text: f[1], link: f[2] ? [f[2], f[3]] : null };
      if (s.any) {
        if (!s.list.length) return { text: 'Hmm, I couldn’t find a match for ' + (s.tags.join(', ') || 'that') + '. Try fewer filters, or tell me one main ingredient.', chips: ['Something vegetarian under 30 min', 'Surprise me'] };
        var lead = (s.total > 3 ? 'I found ' + s.total + ' recipes ' : 'Here\u2019s what I found ') + s.tags.join(', ') + (s.total > 3 ? '. My top 3 \ud83d\udc47' : ' \ud83d\udc47');
        return { text: lead, recipes: s.list };
      }
      if (f) return { text: f[1], link: f[2] ? [f[2], f[3]] : null };
      return { text: 'I’m best at food! Tell me a few ingredients you have, a cuisine (“Nepali”, “Mexican”) or a diet (“vegetarian”, “under 20 min”). You can also ask about plans, privacy or how alerts work.', chips: ['What can I cook with eggs and spinach?', 'Surprise me', 'How much is Pro?'] };
    });
  }

  /* ---------- UI ---------- */
  var root, log, input, sendBtn, opened = false, busy = false;
  function flagOf(iso) { return iso && iso.length === 2 ? String.fromCodePoint.apply(null, iso.toUpperCase().split('').map(function (c) { return 127397 + c.charCodeAt(0); })) : ''; }
  function recipeCard(r, open) {
    var c = el('div', 'am-rc');
    var head = el('button', 'am-rh'); head.type = 'button'; head.setAttribute('aria-expanded', open ? 'true' : 'false');
    head.appendChild(el('span', 'am-re', r.e));
    var mid = el('span', 'am-rm'); mid.appendChild(el('b', null, r.n));
    mid.appendChild(el('small', null, (flagOf(r.iso) + ' ' + (r.co || r.c)).trim() + ' · ' + r.t + ' min' + (r.k ? ' · ' + r.k + ' kcal' : '')));
    head.appendChild(mid); head.appendChild(el('span', 'am-chev', '›'));
    var body = el('div', 'am-rb'); body.hidden = !open;
    body.appendChild(el('p', 'am-rl', 'You need'));
    var ul = el('ul'); r.ing.forEach(function (x) { var n = DATA.cat[x[0]] ? DATA.cat[x[0]][1] + ' ' + DATA.cat[x[0]][0] : x[0]; ul.appendChild(el('li', null, n + ' — ' + x[1])); }); body.appendChild(ul);
    body.appendChild(el('p', 'am-rl', 'Steps'));
    var ol = el('ol'); r.s.forEach(function (st) { ol.appendChild(el('li', null, st)); }); body.appendChild(ol);
    head.addEventListener('click', function () { body.hidden = !body.hidden; head.setAttribute('aria-expanded', body.hidden ? 'false' : 'true'); head.classList.toggle('on', !body.hidden); scroll(); });
    if (open) head.classList.add('on');
    c.appendChild(head); c.appendChild(body); return c;
  }
  function scroll() { log.scrollTop = log.scrollHeight; }
  function bubble(who) { var row = el('div', 'am-row am-' + who); if (who === 'bot') { var av = el('img', 'am-av'); av.src = 'assets/cats/closeup.svg'; av.alt = ''; row.appendChild(av); } var b = el('div', 'am-b'); row.appendChild(b); log.appendChild(row); return b; }
  function typeInto(node, text, done) {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { node.textContent = text; done(); return; }
    var i = 0, step = Math.max(1, Math.round(text.length / 60));
    (function tick() { i = Math.min(text.length, i + step); node.textContent = text.slice(0, i); scroll(); if (i < text.length) setTimeout(tick, 14); else done(); })();
  }
  function chips(list, into) {
    var w = el('div', 'am-chips'); list.forEach(function (t) { var b = el('button', 'am-chip', t); b.type = 'button'; b.addEventListener('click', function () { ask(t); }); w.appendChild(b); }); (into || log).appendChild(w); scroll();
  }
  function ask(text) {
    text = String(text || '').trim().slice(0, 300); if (!text || busy) return;
    busy = true; sendBtn.disabled = true;
    var oldChips = log.querySelectorAll('.am-chips'); oldChips.forEach(function (c) { c.remove(); });
    bubble('me').textContent = text; input.value = ''; scroll();
    var b = bubble('bot'); var dots = el('span', 'am-dots'); dots.appendChild(el('i')); dots.appendChild(el('i')); dots.appendChild(el('i')); b.appendChild(dots); scroll();
    var t0 = Date.now();
    answer(text).then(function (res) {
      setTimeout(function () {
        b.textContent = ''; var p = el('p'); b.appendChild(p);
        typeInto(p, res.text, function () {
          if (res.recipes) res.recipes.forEach(function (r, i) { b.appendChild(recipeCard(r, res.open && i === 0)); });
          if (res.link) { var a = el('a', 'am-link', res.link[0] + ' →'); a.href = res.link[1]; if (/^https?:|\.html$/.test(res.link[1])) { a.target = '_blank'; a.rel = 'noopener'; } a.addEventListener('click', function () { if (res.link[1].charAt(0) === '#') close(); }); b.appendChild(a); }
          if (res.chips) chips(res.chips);
          else chips(res.recipes ? ['Something vegetarian', 'Under 20 minutes', 'Surprise me'] : ['What can I cook with eggs and spinach?', 'Surprise me']);
          busy = false; sendBtn.disabled = false; scroll(); input.focus();
        });
      }, Math.max(0, 650 - (Date.now() - t0)));
    }).catch(function () { b.textContent = 'Sorry, I couldn’t load my recipe book. Please refresh and try again.'; busy = false; sendBtn.disabled = false; });
  }
  function open() {
    if (opened) return; opened = true; root.classList.add('open'); $('.am-fab', root).setAttribute('aria-expanded', 'true');
    var n = $('.am-nudge', root); if (n) n.remove();
    load();
    if (!log.children.length) {
      var b = bubble('bot'); var p = el('p'); b.appendChild(p);
      typeInto(p, 'Hi! I’m MaMa 👋 Tell me what’s in your fridge and I’ll find you a recipe from 682 dishes across 198 countries.', function () {
        chips(['What can I cook with eggs and spinach?', 'Something vegetarian under 30 min', 'A Nepali dish', 'How do I keep spinach fresh?', 'How much is Pro?', 'Is my data private?']);
      });
    }
    setTimeout(function () { input.focus(); }, 250);
  }
  function close() { opened = false; root.classList.remove('open'); $('.am-fab', root).setAttribute('aria-expanded', 'false'); $('.am-fab', root).focus(); }

  function build() {
    root = el('div', 'am'); root.id = 'askmama-chat';
    var fab = el('button', 'am-fab'); fab.type = 'button'; fab.setAttribute('aria-label', 'Open Ask MaMa chat'); fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-controls', 'am-panel');
    var fimg = el('img'); fimg.src = 'assets/cats/closeup.svg'; fimg.alt = ''; fab.appendChild(fimg); fab.appendChild(el('span', 'am-fabt', 'Ask MaMa'));
    var nudge = el('div', 'am-nudge'); nudge.appendChild(el('span', null, 'Psst… what’s in your fridge? 👀'));
    var nx = el('button', 'am-nx', '×'); nx.type = 'button'; nx.setAttribute('aria-label', 'Dismiss'); nx.addEventListener('click', function (e) { e.stopPropagation(); nudge.remove(); }); nudge.appendChild(nx);
    nudge.addEventListener('click', open);
    var panel = el('div', 'am-panel'); panel.id = 'am-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ask MaMa chat');
    var hd = el('div', 'am-hd'); var hi = el('img'); hi.src = 'assets/cats/closeup.svg'; hi.alt = ''; hd.appendChild(hi);
    var ht = el('div', 'am-ht'); ht.appendChild(el('b', null, 'Ask MaMa')); var st = el('small'); st.appendChild(el('i', 'am-on')); st.appendChild(document.createTextNode('Kitchen helper · replies instantly')); ht.appendChild(st); hd.appendChild(ht);
    var x = el('button', 'am-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close chat'); x.addEventListener('click', close); hd.appendChild(x);
    log = el('div', 'am-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite');
    var form = el('form', 'am-form'); input = el('input'); input.type = 'text'; input.placeholder = 'e.g. eggs, spinach, rice'; input.setAttribute('aria-label', 'Message'); input.maxLength = 300; input.autocomplete = 'off';
    sendBtn = el('button', 'am-send', '↑'); sendBtn.type = 'submit'; sendBtn.setAttribute('aria-label', 'Send');
    form.appendChild(input); form.appendChild(sendBtn); form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
    var ft = el('div', 'am-ft', 'Runs in your browser · nothing you type is sent anywhere');
    panel.appendChild(hd); panel.appendChild(log); panel.appendChild(form); panel.appendChild(ft);
    root.appendChild(panel); root.appendChild(nudge); root.appendChild(fab);
    fab.addEventListener('click', function () { opened ? close() : open(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && opened) close(); });
    document.querySelectorAll('[data-open-chat]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); open(); }); });
    document.body.appendChild(root);
    setTimeout(function () { if (!opened && nudge.isConnected) nudge.classList.add('show'); }, 6000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
