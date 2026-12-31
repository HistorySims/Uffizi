/* A valley of your own: the game for Church's Heart of the Andes.
   The secret (the valley isn't a real place) > pick a sky > cut pieces out of his real sketches > birds and flowers >
   one light over everything > yours next to his. It runs on its own screen (#valley) and tells the app when it's over.

   The words come first, so they're easy to change. The pictures are in images/valley/: whole sketch pages (pages/, with
   little ones in pages/s/), skies (skies/), and the pieces, already cut out neatly (pieces/). images/valley/cuts.js says
   where each piece sits on its page. All of the sketches are by Church, from the Cooper Hewitt museum. */
(function(){
  "use strict";
  var DIR = "images/valley/", VER = "?v=" + (window.APP_VERSION || "");

  /* ---------- the words ---------- */
  var SECRET = [
    { show:"whole", say:"Here's a secret. You can't go to this valley. Nobody can! It isn't a real place.", go:"What?!" },
    { show:"same", say:"The snowy mountain is real. This is Church's little sketch of it, and there it is again in the big painting.", go:"And the rest?" },
    { show:"many", say:"He came home with hundreds of sketches. He picked the parts he liked best, and put them together into one valley.", go:"Can I do that?" }
  ];
  var SKY_SAY = "Yes! First, pick one of his skies.";
  var SKIES = {
    blue:{ name:"Blue sky", more:"Ecuador, 1857" },
    smoke:{ name:"Smoky sky", more:"He left the volcano blank! You could put one there." },
    pink:{ name:"Pink evening", more:"Colombia, 1853" },
    gold:{ name:"Golden sunset", more:"He made this one up at home." },
    moon:{ name:"Moonlight", more:"South America, 1850s" },
    storm:{ name:"Dark clouds", more:"Ecuador, 1857" }
  };
  var HOW = "Tap a part to cut it out. Or draw a line around anything you like.";
  var ON = "Add birds", HOW2 = "Now add some birds and flowers!", AGAIN = "Tap a sticker in your valley to change it.";
  var TIPS = { // said once each
    first:"Drag it where you want it. Pinch to change its size.", firstMouse:"Drag it where you want it. Scroll to change its size.",
    far:"Slide it up, and it looks far away.", copies:"Cut out as many as you like. They're only copies!",
    miss:"Try inside a dotted line. Or draw all the way around something.", open:"Go all the way around it.", tiny:"Make your line go around a bit more.", none:"There's no paper there!",
    empty:"Your valley is empty! Cut something out first.", back:"Your valley is just how you left it.", full:"Wow, your valley is full! Take something out first.", lost:"That one didn't load. Try it again."
  };
  var SOON = "Now, one light over everything...";
  var LIGHT = "No more white edges, and one light shines on everything. That's how Church made so many places look like one!";
  var BOTH = "His is a mix, too! You both picked your favorite parts and made a place nobody had ever seen. Which one would you like to walk into?";
  var SAME = [.075,.577,.1375,.436,.25,.377,.3125,.333,.35,.256,.4,.2,.45,.185,.5125,.218,.5625,.269,.6125,.333,.675,.41,.75,.474,.7125,.551,.6125,.564,.55,.628,.45,.685,.35,.654,.275,.59,.175,.577];   // the snowy mountain in mountain.webp, a corner of the painting
  // his sketches: what it is, then where and when
  var SKETCHES = [
    ["snow","The snowy mountain","Chimborazo, Ecuador, 1857"], ["llama","Llama","San Juan, Ecuador, 1853"], ["falls","Waterfall with a rainbow","Tequendama Falls, Colombia, 1853"],
    ["house","House with a straw roof","Barranquilla, Colombia, 1853"], ["volcano","Volcano!","Sangay, Ecuador, 1857"], ["palm","Coconut palm","South America, 1850s"],
    ["church","Church","Barranquilla, Colombia, 1853"], ["burro","Burro","Barranquilla, Colombia, 1853"], ["peak","The snowy mountain again","Chimborazo, Ecuador, 1850s"],
    ["fruit","Dragon fruit","Colombia, 1853"], ["range","Bumpy mountains","South America, 1850s"], ["roofs","Palm tree and roofs","Ecuador, 1857"],
    ["tower","Church on a cliff","Cayambe, Ecuador, 1857"], ["moon","Mountains by moonlight","South America, 1850s"], ["smoke","Smoking volcano","Cotopaxi, Ecuador, 1857"],
    ["dome","Golden domes","South America, 1850s"], ["town","Dark hills, yellow field","Guaranda, Ecuador, 1857"], ["clouds","One long cloud","Riobamba, Ecuador, 1857"],
    ["sunset","Sunset","He mixed this one, too, back home."]
  ];
  var LIVING = [
    ["macaw","Macaw","Bogotá, Colombia, 1853"], ["quetzal","Quetzal and butterflies","Now you know how it got here!"], ["flowers","Blue flowers and a red bird","From the big painting"],
    ["leaves","Giant leaves","From the big painting"], ["trunk","Flowers by his name","From the big painting"], ["fern","Fern and a hanging nest","From the big painting"]
  ];
  // names for the finished picture, from what's in it
  var NAMES = { llama:"Llamas", burro:"Burros", macaw:"Macaws", quetzal:"Quetzals", falls:"Falling Water", fruit:"Dragon Fruit", slice:"Dragon Fruit", volcano:"Volcanoes", cone:"Volcanoes", rainbow:"Rainbow", moon:"Moon",
    butterfly1:"Butterflies", butterfly2:"Butterflies", redbird:"Red Bird", palm1:"Palm Trees", palm2:"Palm Trees", palm3:"Palm Trees", house:"Straw Roofs", church:"Church Bells", tower:"High Tower", dome:"Golden Domes", gate:"Old Gate",
    peak1:"Snow", peak2:"Snow", leaves1:"Giant Leaves", leaves2:"Giant Leaves", nest:"Hanging Nest", bluebush:"Blue Flowers", whitebush:"White Flowers", redplant:"Red Berries", fern:"Ferns", cloud:"Clouds", forest:"Forest", meadow:"Little Stream", rider:"Yellow Flowers", tree:"Lonely Tree" };
  var NAME_WAYS = ["Heart of the {n}", "Valley of the {n}", "The Land of {n}", "Home of the {n}"];

  /* ---------- the pieces: layer, width, middle, bottom (the valley is 1 wide and 2/3 tall), what it is ---------- */
  var PUT = {
    cloud:["sky",.62,.46,.13,"cloud"], moon:["sky",.2,.8,.2,"moon"], rainbow:["sky",.5,.6,.36,"rainbow"],
    peak1:["far",.56,.34,.405,"snowy mountain"], peak2:["far",.64,.42,.405,"snowy mountain"], range1:["far",1.02,.5,.45,"brown mountains"], range2:["far",1.06,.5,.46,"bumpy mountains"],
    volcano:["far",.78,.58,.425,"volcano"], cone:["far",.66,.38,.42,"smoking volcano"], peaks:["far",.72,.64,.4,"orange mountains"],
    hills1:["hill",.98,.47,.76,"green hills"], hills2:["hill",1.06,.5,.55,"brown hills"], hills3:["hill",1.04,.53,.61,"dark hills"],
    meadow:["land",1.06,.5,.62,"meadow with cows"], forest:["land",1.06,.5,.66,"forest"], hedge:["land",.8,.42,.585,"green bushes"],
    falls:["thing",.38,.18,.6,"waterfall"], tree:["thing",.24,.82,.53,"tree on a hill"], palm1:["thing",.27,.3,.61,"palm tree"], palm2:["thing",.33,.84,.62,"palm tree"], palm3:["thing",.13,.7,.58,"palm tree"],
    church:["thing",.36,.64,.53,"church"], house:["thing",.32,.38,.56,"house"], tower:["thing",.2,.095,.53,"church on a cliff"], gate:["thing",.12,.52,.55,"old gate"], dome:["thing",.29,.68,.52,"golden domes"],
    llama:["thing",.17,.46,.625,"llama"], burro:["thing",.22,.64,.63,"burro"], rider:["thing",.12,.3,.6,"woman on a burro"], person:["thing",.05,.55,.6,"person in a red poncho"], fruit:["thing",.17,.62,.65,"dragon fruit"], slice:["thing",.15,.76,.655,"slice of dragon fruit"],
    barn:["front",.38,.83,.667,"barn roof"], rocks:["front",.84,.6,.76,"red rocks"], bushes:["front",.4,.8,.66,"dark bushes"],
    bluebush:["front",.4,.8,.667,"blue flowers"], whitebush:["front",.19,.92,.62,"white flowers"], leaves1:["front",.34,.8,.667,"giant leaves"], leaves2:["front",.21,.1,.667,"giant leaf"], redplant:["front",.13,.06,.63,"red berries"],
    redflower:["front",.13,.36,.665,"red flower"], whiteflower:["front",.12,.24,.66,"white flower"], oddflower:["front",.06,.48,.665,"pink and blue flower"], fern:["front",.4,.16,.69,"giant fern"],
    quetzal:["fly",.11,.3,.38,"quetzal"], macaw:["fly",.25,.68,.33,"macaw"], redbird:["fly",.13,.46,.2,"red bird"], butterfly1:["fly",.055,.42,.5,"butterfly"], butterfly2:["fly",.055,.52,.53,"butterfly"], nest:["fly",.15,.9,.236,"hanging nest"]
  };
  var SIDES = { falls:1, tower:1 };   // cut straight on their left side, where the page ends, so they go against the edge
  var THERE = { smoke:{ volcano:[.6,.394,.388], cone:[.55,.404,.456] } };   // right on top of the volcano he left blank
  var LAYERS = { sky:0, far:10, hill:20, land:30, thing:40, front:41.2, fly:60 }, TALL = 2 / 3, MOST = 45;
  // the light in each sky: the color of far-away air, the color the light gives things, the ground under it all, where the glow is, how low the sky comes
  var LIGHTS = {
    blue:{ air:[172,196,216], on:[255,252,244], ground:[[186,178,128],[104,106,58]], glow:[.3,.3,255,246,220,.2], low:.39 },
    smoke:{ air:[230,202,166], on:[255,243,220], ground:[[212,182,122],[124,98,54]], glow:[.45,.27,255,228,176,.28], low:.47 },
    pink:{ air:[208,176,166], on:[255,232,222], ground:[[194,158,128],[98,78,60]], glow:[.5,.36,255,196,168,.34], low:.4 },
    gold:{ air:[250,220,168], on:[255,228,184], ground:[[204,158,92],[92,62,34]], glow:[.5,.3,255,238,188,.45], low:.42 },
    moon:{ air:[104,112,128], on:[134,146,172], ground:[[92,94,98],[36,40,46]], glow:[.555,.08,206,220,240,.24], low:.42 },
    storm:{ air:[156,164,154], on:[216,222,214], ground:[[138,136,104],[64,64,44]], glow:[.76,.1,238,242,228,.22], low:.42 }
  };

  /* ---------- small helpers ---------- */
  var root, el = {}, S = null, cuts = null, pics = {}, dpr = 1, calm = false;
  function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
  function canvas(w, h){ var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function rgb(a, o){ return "rgba(" + a[0] + "," + a[1] + "," + a[2] + "," + (o === undefined ? 1 : o) + ")"; }
  function make(tag, cls, html){ var e = document.createElement(tag); if(cls){ e.className = cls; } if(html){ e.innerHTML = html; } return e; }
  function button(cls, label, fn){ var b = make("button", cls); b.type = "button"; b.innerHTML = label; b.addEventListener("click", fn); return b; }
  function load(url){ // one promise for each picture, tried again if it failed
    if(!pics[url]){ pics[url] = new Promise(function(ok, no){ var im = new Image(); im.onload = function(){ ok(im); }; im.onerror = function(){ delete pics[url]; no(new Error(url)); }; im.src = url; }); }
    return pics[url];
  }
  function quiet(){}
  function inside(line, x, y){ var c = false, n = line.length, i, j; for(i = 0, j = n - 2; i < n; j = i, i += 2){ if((line[i + 1] > y) !== (line[j + 1] > y) && x < (line[j] - line[i]) * (y - line[i + 1]) / (line[j + 1] - line[i + 1]) + line[i]){ c = !c; } } return c; }
  function toLine(line, x, y, sx, sy){ // how far a spot is from a line, in screen pixels
    var best = 1e9, n = line.length, i, j, ax, ay, bx, by, t, d;
    for(i = 0, j = n - 2; i < n; j = i, i += 2){ ax = (line[j] - x) * sx; ay = (line[j + 1] - y) * sy; bx = (line[i] - x) * sx - ax; by = (line[i + 1] - y) * sy - ay; t = clamp(-(ax * bx + ay * by) / (bx * bx + by * by || 1), 0, 1); d = Math.hypot(ax + t * bx, ay + t * by); if(d < best){ best = d; } }
    return best;
  }
  function getCuts(){ // where the pieces are: only fetched when somebody plays
    if(window.VALLEY_CUTS){ cuts = window.VALLEY_CUTS; return Promise.resolve(cuts); }
    return new Promise(function(ok, no){ var s = document.createElement("script"); s.src = DIR + "cuts.js" + VER; s.onload = function(){ cuts = window.VALLEY_CUTS; ok(cuts); }; s.onerror = no; document.head.appendChild(s); });
  }

  /* ---------- a sticker: where its picture comes from, how it's drawn, and what counts as touching it ---------- */
  function layerOf(it){ return it.p ? PUT[it.p][0] : "thing"; }
  function nameOf(it){ return it.p ? PUT[it.p][4] : "piece you cut out"; }
  function source(it){ return it.p ? load(DIR + "pieces/" + it.p + ".webp").then(function(im){ return { im:im, w:im.naturalWidth, h:im.naturalHeight }; }) : load(DIR + "pages/" + it.page + ".webp").then(function(im){ return snip(im, it.loop); }); }
  function snip(im, loop){ // exactly what was drawn around, cut from the page
    var W = im.naturalWidth, H = im.naturalHeight, x0 = 1, y0 = 1, x1 = 0, y1 = 0, i, n = loop.length, c, g;
    for(i = 0; i < n; i += 2){ x0 = Math.min(x0, loop[i]); x1 = Math.max(x1, loop[i]); y0 = Math.min(y0, loop[i + 1]); y1 = Math.max(y1, loop[i + 1]); }
    c = canvas((x1 - x0) * W, (y1 - y0) * H); g = c.getContext("2d"); g.beginPath();
    for(i = 0; i < n; i += 2){ var ax = (loop[i] - x0) * W, ay = (loop[i + 1] - y0) * H, bx = (loop[(i + 2) % n] - x0) * W, by = (loop[(i + 3) % n] - y0) * H; if(!i){ g.moveTo((ax + bx) / 2, (ay + by) / 2); } else { g.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2); } }
    g.quadraticCurveTo((loop[0] - x0) * W, (loop[1] - y0) * H, ((loop[0] + loop[2]) / 2 - x0) * W, ((loop[1] + loop[3]) / 2 - y0) * H); g.closePath(); g.clip(); g.drawImage(im, -x0 * W, -y0 * H);
    return { im:c, w:c.width, h:c.height };
  }
  function shrink(im, iw, ih, w, h){ // halve it a few times first, so thin leaves stay smooth
    var c = im, cw = iw, ch = ih, t, g; w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    while(cw > w * 2 && ch > 4){ t = canvas(Math.ceil(cw / 2), Math.ceil(ch / 2)); g = t.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, t.width, t.height); if(c !== im){ c.width = 0; } c = t; cw = t.width; ch = t.height; }
    t = canvas(w, h); g = t.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, w, h); if(c !== im){ c.width = 0; } return t;
  }
  function shape(src){ // a tiny map of where the picture is solid, for touching
    if(!src.map){ var w = Math.min(110, src.w), h = Math.max(1, Math.round(w * src.h / src.w)), d; if(h > 130){ w = Math.max(1, Math.round(w * 130 / h)); h = 130; } d = shrink(src.im, src.w, src.h, w, h).getContext("2d").getImageData(0, 0, w, h).data; src.map = { w:w, h:h, a:new Uint8Array(w * h) }; for(var i = 0; i < w * h; i++){ src.map.a[i] = d[i * 4 + 3]; } }
    return src.map;
  }
  function sticker(src, w, layer, gold){ // the picture with a white paper edge (gold when it's chosen) and a soft shadow
    var h = Math.max(1, Math.round(w * src.h / src.w)), e = layer === "sky" ? 0 : clamp(w / 70, 1.5 * dpr, 3 * dpr), pad = Math.ceil(e + 8 * dpr), base, c, g, m, q, d, i, n;
    w = Math.max(1, Math.round(w)); base = shrink(src.im, src.w, src.h, w, h); c = canvas(w + pad * 2, h + pad * 2); g = c.getContext("2d");
    if(e){
      m = canvas(w, h); q = m.getContext("2d"); d = base.getContext("2d").getImageData(0, 0, w, h); n = d.data;
      for(i = 0; i < n.length; i += 4){ n[i] = gold ? 236 : 251; n[i + 1] = gold ? 196 : 247; n[i + 2] = gold ? 96 : 236; n[i + 3] = clamp((n[i + 3] - 70) * 3, 0, 255); }
      q.putImageData(d, 0, 0); var ring = canvas(c.width, c.height), r = ring.getContext("2d"), far = gold ? e * 1.35 : e;
      for(i = 0; i < 20; i++){ r.drawImage(m, pad + Math.cos(i * Math.PI / 10) * far, pad + Math.sin(i * Math.PI / 10) * far); }
      for(i = 0; i < 8; i++){ r.drawImage(m, pad + Math.cos(i * Math.PI / 4) * far * .5, pad + Math.sin(i * Math.PI / 4) * far * .5); }
      g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 5 * dpr; g.shadowOffsetY = 1.5 * dpr; g.drawImage(ring, 0, 0); g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0; ring.width = m.width = 0;
    } else if(gold){ g.shadowColor = "#f0c860"; g.shadowBlur = 9 * dpr; g.drawImage(base, pad, pad); g.drawImage(base, pad, pad); g.shadowColor = "transparent"; g.shadowBlur = 0; }
    g.drawImage(base, pad, pad); base.width = 0; return { c:c, w:w, h:h, pad:pad };
  }
  function high(it){ return it.w * it.src.h / it.src.w; }
  function nearness(y){ return clamp(.34 + (y - .37) / .27 * .72, .34, 1.16); }   // a thing standing farther up is farther away, so smaller
  function order(){ return S.items.slice().sort(function(a, b){ return depth(a) - depth(b) || a.n - b.n; }); }
  function depth(it){ var L = layerOf(it); return LAYERS[L] + (L === "sky" || L === "fly" ? 0 : clamp(it.y / TALL, 0, 1.25) * 7) + (it.b || 0); }   // whatever stands lower down is nearer

  /* ---------- the valley ---------- */
  function redraw(){ if(S && !S.raf){ S.raf = requestAnimationFrame(paint); } }
  function paint(){
    if(!S) return; S.raf = 0; var c = el.can, g = c.getContext("2d"), k = c.width, busy = S.hold, again = false; if(!k) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#cdbd92"; g.fillRect(0, 0, k, c.height); if(S.skyPic){ g.drawImage(S.skyPic, 0, 0, k, c.height); }
    order().forEach(function(it){
      if(!it.src) return; var w = it.w * k, gold = it === S.sel, s = it.pic, f, big = 1;
      if(!s || it.gold !== gold || (!busy && Math.abs(s.w / Math.min(w, it.src.w * 1.6) - 1) > .06) || s.w / w < .4){ if(s){ s.c.width = 0; } s = it.pic = sticker(it.src, clamp(w, 4, Math.min(it.src.w * 1.6, k * 1.3)), layerOf(it), gold); it.gold = gold; }
      if(it.pop){ f = (performance.now() - it.pop) / 320; if(f < 1){ big = 1 + Math.sin(f * Math.PI) * .09; again = true; } else { it.pop = 0; } }
      f = w / s.w * big; g.setTransform(it.f ? -f : f, 0, 0, f, it.x * k, it.y * k); g.drawImage(s.c, -s.w / 2 - s.pad, -s.h - s.pad);
    });
    g.setTransform(1, 0, 0, 1, 0, 0); if(again){ redraw(); }
  }
  function solid(it, x, y){ // is there picture at this spot?
    if(!it.src) return false; var m = shape(it.src), h = high(it), u = (x - it.x) / it.w + .5, v = (y - it.y + h) / h; if(it.f){ u = 1 - u; }
    return u >= 0 && u < 1 && v >= 0 && v < 1 && m.a[Math.floor(v * m.h) * m.w + Math.floor(u * m.w)] > 60;
  }
  function touching(it, x, y, r){ if(solid(it, x, y)) return true; for(var i = 0; i < 16; i++){ var a = i * Math.PI / 8, q = i % 2 ? r : r * .55; if(solid(it, x + Math.cos(a) * q, y + Math.sin(a) * q)) return true; } return false; }
  function under(x, y){ // small things win when a finger is near them, then whatever is on top
    var L = order().reverse(), r = 20 * dpr / el.can.width, i;
    for(i = 0; i < L.length; i++){ if(L[i].src && L[i].w * high(L[i]) < .02 && touching(L[i], x, y, r)) return L[i]; }
    for(i = 0; i < L.length; i++){ if(solid(L[i], x, y)) return L[i]; }
    for(i = 0; i < L.length; i++){ if(touching(L[i], x, y, r * 1.2)) return L[i]; }
    return null;
  }
  function choose(it){ S.sel = it || null; if(it){ clearTimeout(S.gone && S.gone.t); S.gone = null; } tools(); redraw(); }
  function keepIn(it){ var h = high(it); it.w = clamp(it.w, .022, 1.7); it.x = clamp(it.x, -it.w * .12, 1 + it.w * .12); it.y = clamp(it.y, Math.min(h * .45, .12), TALL + h * .45); }
  function spot(e){ var r = el.can.getBoundingClientRect(); return { x:(e.clientX - r.left) / r.width, y:(e.clientY - r.top) / r.width }; }
  function moveTo(it, x, y, grab){ // keep the grabbed spot under the finger, even while the thing gets smaller on its way into the distance
    var walk = layerOf(it) === "thing", ratio = it.src.h / it.src.w, i, w = it.w, by = it.y;
    for(i = 0; i < (walk ? 5 : 1); i++){ by = y + (1 - grab.v) * w * ratio; if(walk){ w = clamp(grab.w * nearness(by) / nearness(grab.y), .022, 1.7); } }
    it.w = w; it.y = by; it.x = x - (grab.u - .5) * w; keepIn(it);
  }
  function hold(it, p){ var h = high(it); return { u:(p.x - it.x) / it.w + .5, v:(p.y - it.y + h) / h, w:it.w, y:it.y }; }
  function landDown(e){
    if(!S || (S.stage !== "cut" && S.stage !== "living") || e.button > 0) return; e.preventDefault(); try{ el.can.setPointerCapture(e.pointerId); }catch(_){}
    var p = spot(e), f = S.fingers, ids, it; f[e.pointerId] = p; ids = Object.keys(f);
    if(ids.length === 1){ it = under(p.x, p.y); choose(it); S.grab = it ? hold(it, p) : null; S.moved = false; S.from = p; if(it){ S.hold = true; it.pop = performance.now(); redraw(); } }
    else if(ids.length === 2){ var a = f[ids[0]], b = f[ids[1]], m = { x:(a.x + b.x) / 2, y:(a.y + b.y) / 2 }; it = S.sel || under(m.x, m.y); if(it){ choose(it); S.hold = true; S.moved = true; S.pinch = { d:Math.hypot(a.x - b.x, a.y - b.y) || .01, w:it.w, m:m, x:it.x, y:it.y, h:high(it) }; } S.grab = null; }
  }
  function landMove(e){
    if(!S || !S.fingers[e.pointerId]) return; var p = S.fingers[e.pointerId] = spot(e), it = S.sel, f = S.fingers, ids = Object.keys(f); if(!it) return;
    if(S.pinch && ids.length > 1){ var a = f[ids[0]], b = f[ids[1]], z = S.pinch, m = { x:(a.x + b.x) / 2, y:(a.y + b.y) / 2 }, w = clamp(z.w * Math.hypot(a.x - b.x, a.y - b.y) / z.d, .022, 1.7), s = w / z.w; it.w = w; it.x = m.x + (z.x - z.m.x) * s; it.y = m.y + (z.y - z.m.y) * s; keepIn(it); redraw(); }
    else if(S.grab){ if(!S.moved && Math.hypot(p.x - S.from.x, p.y - S.from.y) * el.can.clientWidth < 5) return; S.moved = true; moveTo(it, p.x, p.y, S.grab); redraw(); }
  }
  function landUp(e){
    if(!S || !S.fingers[e.pointerId]) return; delete S.fingers[e.pointerId]; var left = Object.keys(S.fingers), it = S.sel;
    if(left.length === 1 && it){ S.pinch = null; S.grab = hold(it, S.fingers[left[0]]); S.from = S.fingers[left[0]]; return; }
    if(!left.length){ S.pinch = S.grab = null; S.hold = false; if(S.moved && it){ keep(); if(layerOf(it) === "thing"){ tip("far"); } else { tip("copies"); } } redraw(); }
  }
  function resize(by){ var it = S.sel, h; if(!it) return; h = high(it); var mid = it.y - h / 2, L = layerOf(it); it.w = clamp(it.w * by, .022, 1.7); if(L === "sky" || L === "fly"){ it.y = mid + high(it) / 2; } keepIn(it); it.pic = null; redraw(); keep(); }
  function overlap(a, b){ return Math.abs(a.x - b.x) < (a.w + b.w) * .46 && a.y > b.y - high(b) && b.y > a.y - high(a); }
  function shuffle(dir){ // one step nearer or farther: past the next sticker it touches
    var L = order(), it = S.sel, i = L.indexOf(it), j = i + dir; if(i < 0) return; while(L[j] && !(L[j].src && overlap(it, L[j]))){ j += dir; }
    if(!L[j]){ say(dir > 0 ? "It's already in front." : "It's already at the back."); return; }
    var past = depth(L[j]), next = L[j + dir] ? depth(L[j + dir]) : past + dir; it.b = (it.b || 0) + (Math.abs(next - past) < 1e-6 ? past + dir * .0005 : (past + next) / 2) - depth(it); it.pop = performance.now(); redraw(); keep();
  }
  function flip(){ if(S.sel){ S.sel.f = !S.sel.f; S.sel.pop = performance.now(); redraw(); keep(); } }
  function remove(){ var it = S.sel; if(!it) return; S.items.splice(S.items.indexOf(it), 1); choose(null); S.gone = { it:it, t:setTimeout(function(){ if(S){ S.gone = null; tools(); } }, 6000) }; tools(); keep(); }
  function putBack(){ var g = S.gone; if(!g) return; clearTimeout(g.t); S.gone = null; S.items.push(g.it); g.it.pop = performance.now(); choose(g.it); keep(); }
  function landKey(e){
    var it = S && S.sel, k = e.key, d = e.shiftKey ? .05 : .012; if(!it || (S.stage !== "cut" && S.stage !== "living")) return;
    if(/^Arrow/.test(k)){ e.preventDefault(); it.x += k === "ArrowLeft" ? -d : k === "ArrowRight" ? d : 0; it.y += k === "ArrowUp" ? -d : k === "ArrowDown" ? d : 0; keepIn(it); redraw(); keep(); }
    else if(k === "+" || k === "="){ resize(1.12); } else if(k === "-"){ resize(1 / 1.12); } else if(k === "Delete" || k === "Backspace"){ e.preventDefault(); remove(); } else if(k === "Escape"){ choose(null); }
  }

  /* ---------- remembering it ---------- */
  function keep(){ clearTimeout(S.saving); S.saving = setTimeout(save, 250); }
  function save(){
    if(!S) return; var n = function(v){ return Math.round(v * 1e4) / 1e4; };
    var o = { sky:S.sky, items:order().map(function(it){ var r = { x:n(it.x), y:n(it.y), w:n(it.w) }; if(it.p){ r.p = it.p; } else { r.page = it.page; r.loop = it.loop.map(n); } if(it.f){ r.f = 1; } if(it.b){ r.b = Math.round(it.b * 1e6) / 1e6; } return r; }), name:S.name || "" };
    try{ localStorage.setItem(S.key, JSON.stringify(o)); }catch(_){}
  }
  function recall(){
    var o = null; try{ o = JSON.parse(localStorage.getItem(S.key) || "null"); }catch(_){}
    if(!o) return; if(SKIES[o.sky]){ S.sky = o.sky; } S.name = o.name || "";
    (o.items || []).slice(0, MOST).forEach(function(r){ if((r.p ? PUT[r.p] && cuts.pieces[r.p] : r.loop && cuts.pages[r.page]) && isFinite(r.x + r.y + r.w)){ put({ p:r.p, page:r.page, loop:r.loop, x:r.x, y:r.y, w:r.w, f:!!r.f, b:r.b || 0 }); } });
  }
  function put(it){ it.n = ++S.count; S.items.push(it); it.wait = source(it).then(function(s){ it.src = s; redraw(); return it; }, function(){ var i = S ? S.items.indexOf(it) : -1; if(i >= 0){ S.items.splice(i, 1); } }); return it; }

  /* ---------- the sketch pages: tap a part, or draw around it; two fingers zoom; the arrows (or a quick swipe) turn the page ---------- */
  function book(){ return S.stage === "living" ? LIVING : SKETCHES; }
  function leaf(){ return book()[S.at[S.stage]]; }
  function piecesOn(page){ return Object.keys(cuts.pieces).filter(function(k){ return cuts.pieces[k].page === page && PUT[k]; }); }
  function turn(d){ var b = book(); goPage((S.at[S.stage] + d + b.length) % b.length, d); }
  function goPage(i, d){
    var was = S.at[S.stage]; if(S.rush){ S.rush(); } S.at[S.stage] = i; closeAll();
    if(d && !calm && was !== i && el.page.animate){ var off = -d * 46; el.page.animate([{ transform:el.page.style.transform, opacity:1 }, { transform:"translate(" + (S.view.x + off) + "px," + S.view.y + "px)", opacity:0 }], { duration:130, easing:"ease-in" }).onfinish = function(){ if(!S) return; showPage(); el.page.animate([{ transform:"translate(" + (S.view.x - off) + "px," + S.view.y + "px)", opacity:0 }, { transform:el.page.style.transform, opacity:1 }], { duration:170, easing:"ease-out" }); }; }
    else { showPage(); }
  }
  function showPage(){
    if(!S || (S.stage !== "cut" && S.stage !== "living")) return;
    var L = leaf(), k = L[0], b = book(), i = S.at[S.stage], im = el.img, turnNo = ++S.turn, small = DIR + "pages/s/" + k + ".webp"; S.page = k; S.stroke = null; S.cutting = 0;
    el.name.textContent = L[1]; el.where.textContent = L[2]; el.count.textContent = (i + 1) + " of " + b.length; el.all.setAttribute("aria-label", "Page " + (i + 1) + " of " + b.length + ". See all the pages.");
    el.sheet.classList.toggle("card", S.stage === "living" && k !== "macaw"); im.alt = L[1] + ". " + L[2]; im.src = small; el.lines.classList.remove("on"); fitPage();
    load(DIR + "pages/" + k + ".webp").then(function(full){ if(S && S.turn === turnNo){ im.src = full.src; } }, quiet);
    clearTimeout(S.linesOn); S.linesOn = setTimeout(function(){ if(S){ el.lines.classList.add("on"); } }, S.seen ? 450 : 1100); S.seen = true;
    piecesOn(k).forEach(function(p){ load(DIR + "pieces/" + p + ".webp").catch(quiet); });
    [1, 2].forEach(function(d){ load(DIR + "pages/" + b[(i + d) % b.length][0] + ".webp").catch(quiet); });   // the next ones, ready to turn to
  }
  function fitPage(){
    if(!S || !S.page) return; var W = el.sheet.clientWidth, H = el.sheet.clientHeight, q = cuts.pages[S.page], m = el.sheet.classList.contains("card") ? 8 : 2, f = Math.min((W - m * 2) / q[0], (H - m * 2) / q[1]); if(f <= 0) return;
    S.view = { w:q[0] * f, h:q[1] * f, s:1, x:(W - q[0] * f) / 2, y:(H - q[1] * f) / 2, W:W, H:H }; el.page.style.width = S.view.w + "px"; el.page.style.height = S.view.h + "px"; placePage(); drawLines();
  }
  function placePage(){ var v = S.view; el.page.style.transform = "translate(" + v.x + "px," + v.y + "px) scale(" + v.s + ")"; thick(); }
  function thick(){ // the lines stay just as thick however far in you zoom
    var u = 1000 / (S.view.w * S.view.s), set = function(q, w, d){ Array.prototype.forEach.call(el.lines.querySelectorAll(q), function(e){ e.setAttribute("stroke-width", w * u); if(d){ e.setAttribute("stroke-dasharray", d * u + " " + (d + 1) * u); } }); };
    set(".v-under", 4.2); set(".v-dash", 2.2, 5); set(".v-snipline", 4); set(".v-mine", 3); var m = document.getElementById("vMine"); if(m){ m.setAttribute("stroke-dasharray", u + " " + 7 * u); }
  }
  function drawLines(){ // the dotted lines, with a ring around anything too small for a finger
    var v = S.view, big = 1000, tall = big * v.h / v.w, px = big / (v.w * v.s), t = ""; el.lines.setAttribute("viewBox", "0 0 " + big + " " + tall.toFixed(1));
    piecesOn(S.page).forEach(function(k){
      var c = cuts.pieces[k], d = "", i, b = c.box, bw = (b[2] - b[0]) * v.w * v.s, bh = (b[3] - b[1]) * v.h * v.s, done = S.used[k] ? " done" : "";
      if(k === "moon"){ bw *= .3; bh *= .3; }
      if(Math.max(bw, bh) < 46){ d = '<circle cx="' + (b[0] + b[2]) / 2 * big + '" cy="' + (b[1] + b[3]) / 2 * tall + '" r="' + 25 * px + '"/>'; }
      else { for(i = 0; i < c.line.length; i += 2){ d += (i ? "L" : "M") + (c.line[i] * big).toFixed(1) + " " + (c.line[i + 1] * tall).toFixed(1); } d = '<path d="' + d + 'Z"/>'; }
      t += '<g class="v-cut' + done + '" data-piece="' + k + '" tabindex="0" role="button" aria-label="Cut out the ' + PUT[k][4] + '"><g class="v-under">' + d + '</g><g class="v-dash">' + d + "</g></g>";
    });
    el.lines.innerHTML = t + '<path class="v-snipline" id="vSnip"/><polyline class="v-mine" id="vMine"/>'; thick();
  }
  function onPage(p){ var r = el.page.getBoundingClientRect(); return { u:(p.x - r.left) / r.width, v:(p.y - r.top) / r.height, sx:r.width, sy:r.height }; }
  function sheetDown(e){
    if(!S || !S.view || e.button > 0 || e.target.closest && e.target.closest("button")) return; e.preventDefault(); try{ el.sheet.setPointerCapture(e.pointerId); }catch(_){}
    var f = S.touch, ids; f[e.pointerId] = { x:e.clientX, y:e.clientY }; ids = Object.keys(f); choose(null);
    if(ids.length === 1){ S.stroke = { pts:[{ x:e.clientX, y:e.clientY }], t:performance.now(), long:0 }; }
    else if(ids.length === 2){ S.stroke = null; mine(); var a = f[ids[0]], b = f[ids[1]], r = el.sheet.getBoundingClientRect(); S.zoom = { d:Math.hypot(a.x - b.x, a.y - b.y) || 1, s:S.view.s, x:S.view.x, y:S.view.y, mx:(a.x + b.x) / 2 - r.left, my:(a.y + b.y) / 2 - r.top }; }
  }
  function sheetMove(e){
    if(!S || !S.touch[e.pointerId]) return; var f = S.touch, ids = Object.keys(f), k = S.stroke, l; f[e.pointerId] = { x:e.clientX, y:e.clientY };
    if(S.zoom && ids.length > 1){ var a = f[ids[0]], b = f[ids[1]], z = S.zoom, r = el.sheet.getBoundingClientRect(), s = clamp(z.s * Math.hypot(a.x - b.x, a.y - b.y) / z.d, 1, 5), mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top; zoomTo(s, mx - (z.mx - z.x) * s / z.s, my - (z.my - z.y) * s / z.s); }
    else if(k){ (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function(q){ l = k.pts[k.pts.length - 1]; var d = Math.hypot(q.clientX - l.x, q.clientY - l.y); if(d > 2){ k.long += d; k.pts.push({ x:q.clientX, y:q.clientY }); } }); if(k.long > 9){ mine(k.pts); } }
  }
  function sheetUp(e){
    if(!S || !S.touch[e.pointerId]) return; delete S.touch[e.pointerId]; var k = S.stroke; if(Object.keys(S.touch).length){ return; }
    if(S.zoom){ S.zoom = null; drawLines(); return; } S.stroke = null; if(!k || e.type === "pointercancel"){ mine(); return; }
    var a = k.pts[0], b = k.pts[k.pts.length - 1], dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy);
    if(k.long < 12){ mine(); tapPage(b); return; }
    if(S.view.s < 1.15 && far > 45 && far > k.long * .86 && Math.abs(dx) > Math.abs(dy) * 1.8 && performance.now() - k.t < 520){ mine(); turn(dx < 0 ? 1 : -1); return; }   // a quick straight swipe turns the page
    var land = spot({ clientX:b.x, clientY:b.y }), part; if(land.x > 0 && land.x < 1 && land.y > 0 && land.y < TALL && (part = partAt(a))){ mine(); cut({ p:part, to:land }); return; }   // dragged a part straight into the valley: that's where it goes
    ringed(k.pts, far, k.long);
  }
  function zoomTo(s, x, y){ var v = S.view, w = v.w * s, h = v.h * s; v.s = s; v.x = w < v.W ? (v.W - w) / 2 : clamp(x, v.W - w - 30, 30); v.y = h < v.H ? (v.H - h) / 2 : clamp(y, v.H - h - 30, 30); placePage(); }
  function sheetWheel(e){ if(!S || !S.view) return; e.preventDefault(); var r = el.sheet.getBoundingClientRect(), v = S.view, mx = e.clientX - r.left, my = e.clientY - r.top, s = clamp(v.s * Math.exp(-e.deltaY * .0016), 1, 5); zoomTo(s, mx - (mx - v.x) * s / v.s, my - (my - v.y) * s / v.s); clearTimeout(S.relines); S.relines = setTimeout(function(){ if(S){ drawLines(); } }, 160); }
  function mine(pts){ var m = document.getElementById("vMine"), v = S.view; if(!m) return; if(!pts){ m.setAttribute("points", ""); return; } var tall = 1000 * v.h / v.w; m.setAttribute("points", pts.map(function(p){ var q = onPage(p); return (q.u * 1000).toFixed(1) + "," + (q.v * tall).toFixed(1); }).join(" ")); }
  function partAt(p){ // a tiny part wins when the finger is anywhere near its ring; then the smallest part the finger is inside (or almost inside); then the nearest one
    var q = onPage(p), best = null, L = piecesOn(S.page).map(function(k){
      var c = cuts.pieces[k], b = c.box, w = (b[2] - b[0]) * q.sx, h = (b[3] - b[1]) * q.sy, inn = inside(c.line, q.u, q.v); if(k === "moon"){ w *= .3; h *= .3; }
      return { k:k, d:inn ? 0 : toLine(c.line, q.u, q.v, q.sx, q.sy), size:w * h, tiny:Math.max(w, h) < 46, off:Math.hypot((q.u - (b[0] + b[2]) / 2) * q.sx, (q.v - (b[1] + b[3]) / 2) * q.sy) };
    });
    L.forEach(function(o){ if(o.tiny && (o.d < 14 || o.off < 30) && (!best || o.off < best.off)){ best = o; } });
    if(!best){ L.forEach(function(o){ if(o.d < 7 && (!best || (o.d ? o.size * 4 < best.size : !best.d ? o.size < best.size : o.size < best.size * 4))){ best = o; } }); }
    if(!best){ L.forEach(function(o){ if(o.d < 32 && (!best || o.d < best.d)){ best = o; } }); }
    return best && best.k;
  }
  function hover(e){ if(!S || !S.view || S.stroke || e.pointerType !== "mouse") return; var k = e.type === "pointerleave" || S.cutting ? null : partAt({ x:e.clientX, y:e.clientY }); if(k !== S.hot){ S.hot = k; Array.prototype.forEach.call(el.lines.querySelectorAll(".v-cut"), function(g){ g.classList.toggle("hot", g.dataset.piece === k); }); } }
  function tapPage(p){
    var k = partAt(p); if(k){ cut({ p:k }); } else { say(TIPS.miss); el.lines.classList.add("on", "blink"); void el.lines.getBoundingClientRect(); el.lines.classList.remove("blink"); }
  }
  function ringed(pts, gap, long){ // somebody drew a line: all the way around something?
    var P = pts.map(onPage), q = P[0], x0 = 9, y0 = 9, x1 = -9, y1 = -9, area = 0, i, n = P.length, line = [], step, found = [], best;
    P.forEach(function(p, i){ x0 = Math.min(x0, p.u); x1 = Math.max(x1, p.u); y0 = Math.min(y0, p.v); y1 = Math.max(y1, p.v); var r = P[(i + 1) % n]; area += p.u * r.v - r.u * p.v; });
    area = Math.abs(area / 2) * q.sx * q.sy; var across = Math.max((x1 - x0) * q.sx, (y1 - y0) * q.sy);
    if(gap > across * .55 && gap > 40){ mine(); say(TIPS.open); return; } if(area < 420 || across < 26){ mine(); if(long < 60){ tapPage(pts[pts.length >> 1]); } else { say(TIPS.tiny); } return; }
    step = Math.max(1, Math.floor(n / 70)); for(i = 0; i < n; i += step){ line.push(clamp(P[i].u, 0, 1), clamp(P[i].v, 0, 1)); }
    piecesOn(S.page).forEach(function(k){ // around a part that has a dotted line? Then use that one, it's neater
      var c = cuts.pieces[k], b = c.box, a = Math.min(x0, b[0]), t = Math.min(y0, b[1]), w = Math.max(x1, b[2]) - a, h = Math.max(y1, b[3]) - t, N = 44, i, j, both = 0, mineN = 0, its = 0, m, o;
      for(i = 0; i < N; i++){ for(j = 0; j < N; j++){ m = inside(line, a + w * (i + .5) / N, t + h * (j + .5) / N); o = inside(c.line, a + w * (i + .5) / N, t + h * (j + .5) / N); mineN += m; its += o; both += m && o; } }
      if(both > its * .68){ found.push({ k:k, tight:both / (mineN || 1), fit:both * both / (its * mineN || 1), tiny:(b[2] - b[0]) * q.sx < 60 && (b[3] - b[1]) * q.sy < 60 }); }
    });
    found.sort(function(a, b){ return b.fit - a.fit; }); best = found[0]; if(best && best.tight < .45 && (found.length > 1 || best.tight < .2) && !(best.tiny && best.tight > .06)){ best = null; }   // around several parts, or a lot of extra paper: that's a shape of their own
    if(best){ mine(); cut({ p:best.k }); } else { cut({ page:S.page, loop:line, box:[clamp(x0, 0, 1), clamp(y0, 0, 1), clamp(x1, 0, 1), clamp(y1, 0, 1)] }); }
  }

  /* ---------- snip: the scissors go around, the piece lifts off and hops into the valley ---------- */
  function cut(job){
    if(S.cutting) return; if(S.items.length >= MOST){ mine(); say(TIPS.full); return; }
    var line = job.p ? cuts.pieces[job.p].line : job.loop, box = job.p ? cuts.pieces[job.p].box : job.box, id = S.cutting = ++S.count, it = { p:job.p, page:job.page, loop:job.loop }, v = S.view, tall = 1000 * v.h / v.w, d = "", i, pts = [], L = 0, ready = source(it), path, t0, time, game = S;
    ready.catch(function(){ if(S === game && S.cutting === id){ S.cutting = 0; S.rush = null; over(); say(TIPS.lost); } });
    for(i = 0; i < line.length; i += 2){ pts.push([line[i] * 1000, line[i + 1] * tall]); d += (i ? "L" : "M") + pts[i / 2][0].toFixed(1) + " " + pts[i / 2][1].toFixed(1); } pts.push(pts[0]);
    for(i = 1; i < pts.length; i++){ L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); pts[i][2] = L; } pts[0] = [pts[0][0], pts[0][1], 0];
    path = document.getElementById("vSnip"); path.setAttribute("d", d + "Z"); path.style.strokeDasharray = "0 " + L * 1.1; mine();
    var over = function(){ el.snip.classList.remove("on"); path.setAttribute("d", ""); }, q = v.s * v.w / 1000; el.snip.style.transform = "translate(" + (v.x + pts[0][0] * q) + "px," + (v.y + pts[0][1] * q) + "px)"; if(!calm){ el.snip.classList.add("on"); }   // the scissors come out right away, even if the piece is still loading
    S.rush = function(){ // on to the next page before the piece was even here? It goes into the valley by itself, as soon as it comes
      S.rush = null; S.cutting = 0; over(); if(it.p){ S.used[it.p] = 1; } it.n = ++S.count; usual(it, box); S.items.push(it); keep();
      it.wait = ready.then(function(src){ it.src = src; if(S === game){ usual(it, box); find(it, job.to); it.pop = performance.now(); redraw(); keep(); } return it; }, function(){ var i = game.items.indexOf(it); if(i >= 0){ game.items.splice(i, 1); } });
    };
    ready.then(function(src){
      if(!S || S.cutting !== id) return; var m = shape(src), paper = 0, j; for(j = 0; j < m.a.length; j += 3){ paper += m.a[j] > 60; } if(!job.p && paper * 3 < m.a.length * .04){ S.cutting = 0; S.rush = null; over(); say(TIPS.none); return; }
      time = calm ? 1 : clamp(420 + L * .22, 480, 950); t0 = performance.now(); el.snip.classList.add("on"); var done = function(){ over(); lift(it, src, box, job.to); }; S.rush = done;
      (function run(){
        if(!S || S.cutting !== id){ el.snip.classList.remove("on"); return; }
        var t = clamp((performance.now() - t0) / time, 0, 1), at = t * L, a, b, f, k = v.s * v.w / 1000, j = 1; while(j < pts.length - 1 && pts[j][2] < at){ j++; } a = pts[j - 1]; b = pts[j]; f = (at - a[2]) / (b[2] - a[2] || 1);
        path.style.strokeDasharray = at + " " + L * 1.1; el.snip.style.transform = "translate(" + (v.x + (a[0] + (b[0] - a[0]) * f) * k) + "px," + (v.y + (a[1] + (b[1] - a[1]) * f) * k) + "px) rotate(" + Math.atan2(b[1] - a[1], b[0] - a[0]) + "rad)";
        if(t < 1){ requestAnimationFrame(run); } else { done(); }
      })();
    }).catch(quiet);
  }
  function twins(it){ return S.items.filter(function(o){ return it.p && o !== it && o.p === it.p; }).length; }   // how many of these are there already?
  function usual(it, box){ // the size and place that suit it
    var p = it.p && PUT[it.p], same = twins(it), at = p && (THERE[S.sky] && THERE[S.sky][it.p] || p.slice(1));
    if(p){ it.w = at[0]; it.x = at[1]; it.y = at[2]; } else { it.w = clamp((box[2] - box[0]) * .6, .07, .8); it.x = .5; it.y = .6; }
    if(same){ it.y -= .025 * (same % 3); if(p[0] === "thing"){ it.w *= nearness(it.y) / nearness(p[3]); } }
  }
  function find(it, drop){ if(drop){ moveTo(it, drop.x, drop.y, { u:.5, v:.5, w:it.w, y:it.y }); } else { room(it, twins(it)); } }   // where it was dropped, or where there's room
  function lift(it, src, box, drop){
    var pr = el.page.getBoundingClientRect(), cr = el.can.getBoundingClientRect(), from, to, w, cv, st, an, k0 = it.p;
    it.src = src; usual(it, box); find(it, drop);
    from = { x:pr.left + box[0] * pr.width, y:pr.top + box[1] * pr.height, w:(box[2] - box[0]) * pr.width }; to = { x:cr.left + (it.x - it.w / 2) * cr.width, y:cr.top + (it.y - high(it)) * cr.width, w:it.w * cr.width };
    if(k0){ S.used[k0] = 1; } S.cutting = 0; S.rush = null; drawLines();
    var land = function(){ var i = S ? S.air.indexOf(land) : -1; if(i < 0) return; S.air.splice(i, 1); it.n = ++S.count; it.pop = performance.now(); S.items.push(it); choose(it); keep(); tip(S.items.length === 1 ? (S.finger ? "first" : "firstMouse") : "copies"); }; S.air.push(land);
    if(calm || !document.body.animate){ land(); return; }
    w = clamp(Math.max(from.w, to.w) * dpr, 8, Math.min(src.w * 1.6, 1500)); st = sticker(src, w, it.p ? PUT[it.p][0] : "thing", true); cv = st.c; cv.className = "v-fly"; var rr = root.getBoundingClientRect(), css = function(r, big){ var k = r.w / st.w * big; return "translate(" + (r.x - rr.left - st.pad * k - (big - 1) * r.w / 2) + "px," + (r.y - rr.top - st.pad * k - (big - 1) * r.w * src.h / src.w / 2) + "px) scale(" + k + ")"; };
    root.appendChild(cv); S.fly.push(cv); an = cv.animate([{ transform:css(from, 1) }, { transform:css(from, 1.07), offset:.24, easing:"cubic-bezier(.45,0,.25,1)" }, { transform:css(to, 1) }], { duration:700, fill:"forwards" });
    an.onfinish = function(){ land(); requestAnimationFrame(function(){ requestAnimationFrame(function(){ cv.remove(); cv.width = 0; }); }); };
  }

  function room(it, same){ // land where it covers the others the least, not far from its usual place
    var L = layerOf(it), h = high(it), best = null, near = { thing:1, front:1 }, x0 = it.x, go = L === "hill" || L === "land" ? (same ? [-.22, .24] : [0]) : [0, -.08, .08, -.16, .16, -.25, .25, -.35, .35, -.46, .46, -.58, .58];
    var others = S.items.filter(function(o){ var K = layerOf(o); return o.src && o !== it && (K === L || (near[K] && near[L])); });
    if(SIDES[it.p]){ go = [0, 1 - x0 * 2]; } else if(THERE[S.sky] && THERE[S.sky][it.p] && !same){ return; }
    go.forEach(function(d){
      var x = x0 + d, cost = SIDES[it.p] ? (d ? .1 : 0) : Math.abs(d) * .5; if(d && !SIDES[it.p] && (x < .05 || x > .95 || (!same && Math.abs(d) > (1 - it.w) * .75 + .05))) return;   // wide things stay put
      others.forEach(function(o){ var oh = high(o), a = Math.min(x + it.w * .42, o.x + o.w * .42) - Math.max(x - it.w * .42, o.x - o.w * .42), b = Math.min(it.y, o.y) - Math.max(it.y - h * .85, o.y - oh * .85); if(a > 0 && b > 0){ cost += a * b / Math.min(it.w * h * .71, o.w * oh * .71); } });
      if(!best || cost < best.c - 1e-6){ best = { c:cost, x:x }; }
    });
    it.x = best ? best.x : x0; if(SIDES[it.p] && it.x > .5){ it.f = true; }
  }
  function landAll(){ if(S.rush){ S.rush(); } S.air.slice().forEach(function(f){ f(); }); S.fly.forEach(function(c){ c.remove(); }); S.fly.length = 0; }   // whatever is still being cut or in the air, right now

  /* ---------- what's said, and the buttons ---------- */
  function say(t, time){ var p = el.tip; clearTimeout(S.tipOff); p.textContent = t; p.classList.toggle("on", !!t); if(t){ S.tipOff = setTimeout(function(){ p.classList.remove("on"); }, time || 3400); } }
  function tip(k){ if(S.told[k] || (k === "copies" && S.items.length < 3)) return; if(k === "far" && !S.told.first && !S.told.firstMouse) return; S.told[k] = 1; say(TIPS[k], 4200); }
  function tools(){
    var on = !!S.sel, open = S.stage === "cut" || S.stage === "living"; el.keys.classList.toggle("hidden", !on || !open); el.hint.classList.toggle("hidden", on || !open || !!S.gone); el.undo.classList.toggle("hidden", !S.gone || on || !open);
    el.hint.textContent = S.stage === "living" ? (S.livingDone ? AGAIN : HOW2) : S.items.length > 1 ? AGAIN : HOW; if(on){ el.keys.setAttribute("aria-label", "Change the " + nameOf(S.sel)); }
  }
  function openAll(){ // every page at once, to jump to one
    var L = el.pages; L.innerHTML = ""; el.which.textContent = S.stage === "living" ? "Birds and flowers" : "All the sketches"; book().forEach(function(b, i){ var c = button("v-thumb" + (i === S.at[S.stage] ? " here" : ""), '<img alt="" src="' + DIR + "pages/s/" + b[0] + '.webp"><span></span>', function(){ goPage(i); }); c.lastChild.textContent = b[1]; L.appendChild(c); });
    el.every.classList.remove("hidden"); var h = L.querySelector(".here"); if(h){ h.focus({ preventScroll:true }); L.scrollTop = Math.max(0, h.offsetTop - 80); }
  }
  function closeAll(){ el.every.classList.add("hidden"); }

  /* ---------- the parts of the game, one after the other ---------- */
  function stage(k){
    if(!S) return; landAll(); if(k !== "light"){ el.tell.classList.remove("soon"); } S.stage = k; root.dataset.stage = k; closeAll(); choose(null); if(S.gone){ clearTimeout(S.gone.t); S.gone = null; } say(""); el.back.classList.toggle("hidden", k === "secret" || k === "light" || k === "both");
    if(k === "sky"){ skies(); } else if(k === "cut" || k === "living"){ S.page = null; el.go.textContent = k === "cut" ? ON : "Done"; }
    layout(); tools(); if(k === "cut" || k === "living"){ showPage(); }
  }
  function next(){
    var k = S.stage; if(k === "sky"){ stage("cut"); if(S.items.length && !S.told.back){ S.told.back = 1; say(TIPS.back); } }
    else if(k === "cut"){ if(!S.items.length && !S.nudged){ S.nudged = true; say(TIPS.empty); return; } stage("living"); }
    else if(k === "living"){ finish(); }
  }
  function back(){ var k = S.stage; if(k === "living"){ S.livingDone = true; stage("cut"); } else if(k === "cut"){ stage("sky"); } else if(k === "sky"){ secret(SECRET.length - 1); } }
  function secret(i){
    S.step = i; var c = SECRET[i], P = el.pics; P.className = "v-pics " + c.show; P.innerHTML = ""; el.words.textContent = c.say; el.title.classList.add("hidden");
    if(c.show === "whole"){ P.appendChild(picture(S.his, "The whole painting")); }
    else if(c.show === "same"){
      var q = cuts.pages.peak; half(P, DIR + "pages/peak.webp", "His sketch of Chimborazo", "His sketch", q[0] / q[1], cuts.pieces.peak1.line); half(P, DIR + "mountain.webp", "The same mountain in the painting", "The painting", 1300 / 691, SAME);
    } else { ["volcano", "palm", "church", "falls", "llama", "house", "macaw", "moon", "fruit"].forEach(function(k, n){ var im = picture(DIR + "pages/s/" + k + ".webp", ""); im.className = "v-bit"; im.dataset.r = cuts.pages[k][0] / cuts.pages[k][1]; im.style.animationDelay = n * 90 + "ms"; P.appendChild(im); }); }
    buttons([[c.go, function(){ if(i + 1 < SECRET.length){ secret(i + 1); } else { stage("sky"); } }, 1]]); if(i === 1){ SKETCHES.slice(0, 2).forEach(function(s){ load(DIR + "pages/" + s[0] + ".webp").catch(quiet); }); }
    stage("secret");
  }
  function half(P, src, alt, words, ratio, line, gilt){ // one of two pictures to compare, with its name underneath, and maybe a ring drawn around something
    var f = make("figure", "v-half"), b = make("div", "v-pic" + (gilt ? " v-gilt" : "")), t = 1000 / ratio, d = "", j, im = picture(src, alt); b.dataset.r = ratio; b.appendChild(im); if(line){ for(j = 0; j < line.length; j += 2){ d += (j ? "L" : "M") + (line[j] * 1000).toFixed(0) + " " + (line[j + 1] * t).toFixed(0); } b.appendChild(make("div", "v-ring", '<svg viewBox="0 0 1000 ' + t.toFixed(0) + '" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="' + d + 'Z"/><path class="b" d="' + d + 'Z" pathLength="100"/></svg>')); }
    f.appendChild(b); f.appendChild(make("figcaption")); f.lastChild.textContent = words; P.appendChild(f); return im;
  }
  function fitPics(){ // size the pictures on the telling pages to the room there is
    var P = el.pics, W = P.clientWidth, H = P.clientHeight, fit = function(e, w, h){ var r = +e.dataset.r, k = Math.min(w, h * r); e.style.width = Math.floor(k) + "px"; e.style.height = Math.floor(k / r) + "px"; }; if(!W || !H) return;
    Array.prototype.forEach.call(P.querySelectorAll(".v-half"), function(f){ var b = f.firstChild; var g = b.classList.contains("v-gilt") ? 26 : 14; fit(b, f.clientWidth - g, f.clientHeight - f.lastChild.offsetHeight - g); });
    var F = P.querySelector(".v-frame"); if(F){ F.dataset.r = 1968 / 1368; fit(F, W - 20, H - 12); }
    var L = P.querySelectorAll(".v-bit"), up = H > W * 1.05, cols = up ? 2 : 3, rows = up ? 5 : 3, m = 8; W -= m * 2; H -= m * 2; // a heap of sketches: spread out, a little crooked
    Array.prototype.forEach.call(L, function(im, i){ var c = up && i === 8 ? .5 : i % cols, y = Math.floor(i / cols), cw = W / cols, ch = H / rows, z = +im.dataset.r, w = Math.min(cw * 1.1, ch * 1.34 * z), h = w / z; im.style.width = w + "px"; im.style.height = h + "px"; im.style.left = m + clamp((c + .5) * cw - w / 2 + [6, -8, 4, -6, 9, -4, 5, -7, 0][i], 0, W - w) + "px"; im.style.top = m + clamp((y + .5) * ch - h / 2 + [-4, 8, 2, 6, -7, 9, 3, -5, 0][i], 0, H - h) + "px"; im.style.transform = "rotate(" + [-4, 4, 2, -3, 3, -2.5, -3, 3.5, -5][i] + "deg)"; });
  }
  function picture(src, alt){ var im = new Image(); im.src = src; im.alt = alt; im.draggable = false; return im; }
  function buttons(L){ el.btns.innerHTML = ""; L.forEach(function(b){ el.btns.appendChild(button("btn " + (b[2] ? "btn-primary" : "btn-ghost"), b[0], b[1])); }); }
  function skies(){
    var L = el.skies; L.innerHTML = ""; el.go.textContent = "Next"; Object.keys(SKIES).forEach(function(k){ var b = button("v-sky", '<img alt="" src="' + DIR + "skies/" + k + '-s.webp"><span></span>', function(){ setSky(k, true); }); b.dataset.sky = k; b.lastChild.textContent = SKIES[k].name; L.appendChild(b); });
    el.over.classList.toggle("hidden", !S.items.length); setSky(S.sky);
  }
  function setSky(k, picked){
    S.sky = k; Array.prototype.forEach.call(el.skies.children, function(b){ b.setAttribute("aria-pressed", String(b.dataset.sky === k)); });
    if(S.stage === "sky"){ el.name.textContent = picked ? SKIES[k].name : SKY_SAY; el.where.textContent = picked ? SKIES[k].more : ""; } if(picked){ keep(); }
    load(DIR + "skies/" + k + ".webp").then(function(im){ if(S && S.sky === k){ S.skyPic = im; redraw(); } }, quiet);
  }
  function startOver(){ if(!S.sure){ S.sure = true; el.over.textContent = "Tap again to clear it"; setTimeout(function(){ if(S){ S.sure = false; el.over.textContent = "Start over"; } }, 3500); return; } S.sure = false; el.over.textContent = "Start over"; S.items.length = 0; S.used = {}; S.name = ""; S.gone = null; el.over.classList.add("hidden"); redraw(); keep(); }

  /* ---------- one light over everything ---------- */
  function finished(then){ // the finished picture: no white edges, far things a little hazy, everything in the light of that sky. One sticker at a time, so a slow phone keeps up
    var W = 1800, H = 1200, c = canvas(W, H), g = c.getContext("2d"), L = LIGHTS[S.sky], a, misty = false, game = S, list = order().filter(function(it){ return it.src; });
    if(S.skyPic){ g.drawImage(S.skyPic, 0, 0, W, H); }
    a = g.createLinearGradient(0, L.low * W, 0, H); a.addColorStop(0, rgb(L.ground[0], 0)); a.addColorStop(.1, rgb(L.ground[0], .7)); a.addColorStop(1, rgb(L.ground[1], .92)); g.globalCompositeOperation = "multiply"; g.fillStyle = a; g.fillRect(0, L.low * W, W, H); g.globalCompositeOperation = "source-over";
    var mist = function(){ if(misty) return; misty = true; var m = g.createLinearGradient(0, (L.low - .05) * W, 0, (L.low + .12) * W); m.addColorStop(0, rgb(L.air, 0)); m.addColorStop(.45, rgb(L.air, .42)); m.addColorStop(1, rgb(L.air, 0)); g.fillStyle = m; g.fillRect(0, (L.low - .05) * W, W, .17 * W); };
    var one = function(it){
      var K = layerOf(it), w = it.w * W, h = high(it) * W, x = it.x * W, y = it.y * W, t, q, near = K === "thing" || K === "front" || K === "fly", far = K === "far" ? .34 : K === "hill" ? .2 : K === "land" ? .1 : K === "thing" ? clamp((.64 - it.y) / .27, 0, 1) * .36 : 0; if(w < 2) return;
      if(depth(it) >= LAYERS.hill - .5){ mist(); }
      t = shrink(it.src.im, it.src.w, it.src.h, Math.min(w, 2400), Math.min(w, 2400) * it.src.h / it.src.w); q = t.getContext("2d");
      if(K !== "sky"){ // soft edges made solid first, so the light doesn't leave pale rims; the shape is put back after
        var own = canvas(t.width, t.height); own.getContext("2d").drawImage(t, 0, 0); for(var i = 0; i < 5; i++){ q.drawImage(t, 0, 0); } q.globalCompositeOperation = "multiply"; q.fillStyle = rgb(L.on); q.fillRect(0, 0, t.width, t.height); q.globalCompositeOperation = "source-over"; if(far){ var z = q.createLinearGradient(0, 0, 0, t.height); z.addColorStop(0, rgb(L.air, far * .8)); z.addColorStop(1, rgb(L.air, Math.min(.8, far * 1.35))); q.fillStyle = z; q.fillRect(0, 0, t.width, t.height); } 
        if(near){ q.globalCompositeOperation = "soft-light"; q.globalAlpha = .6; q.drawImage(own, 0, 0); q.globalCompositeOperation = "multiply"; q.globalAlpha = .22; q.drawImage(own, 0, 0); q.globalAlpha = 1; }   // near things get richer colors, so a light brown llama doesn't melt into a brown forest
        q.globalCompositeOperation = "destination-in"; q.drawImage(own, 0, 0); own.width = 0; }
      if(K === "thing" && it.y > L.low - .02 && it.p !== "falls"){ // a soft shadow where it stands
        g.save(); g.translate(x, y - h * .012); g.scale(1, .13); var s = g.createRadialGradient(0, 0, 0, 0, 0, w * .56); s.addColorStop(0, "rgba(24,16,8,.5)"); s.addColorStop(.6, "rgba(24,16,8,.26)"); s.addColorStop(1, "rgba(24,16,8,0)"); g.fillStyle = s; g.beginPath(); g.arc(0, 0, w * .56, 0, 7); g.fill(); g.restore(); }
      g.save(); g.translate(x, y); if(it.f){ g.scale(-1, 1); } g.imageSmoothingQuality = "high"; if(near && K !== "fly"){ g.shadowColor = "rgba(26,18,8,.5)"; g.shadowBlur = 16; g.shadowOffsetY = 3; } g.drawImage(t, -w / 2, -h, w, h); g.restore(); t.width = 0;
    };
    (function on(){ if(S !== game || S.stage !== "light") return; var t0 = performance.now(); while(list.length && performance.now() - t0 < 14){ one(list.shift()); } if(list.length){ setTimeout(on, 0); return; } last(); then(c); })();
    function last(){
    mist(); a = L.glow; var o = g.createRadialGradient(a[0] * W, a[1] * W, 0, a[0] * W, a[1] * W, W * .62); o.addColorStop(0, "rgba(" + a[2] + "," + a[3] + "," + a[4] + "," + a[5] + ")"); o.addColorStop(1, "rgba(" + a[2] + "," + a[3] + "," + a[4] + ",0)"); g.globalCompositeOperation = "soft-light"; g.fillStyle = o; g.fillRect(0, 0, W, H); g.fillRect(0, 0, W, H);
    o = g.createRadialGradient(W / 2, H * .46, H * .55, W / 2, H * .5, W * .72); o.addColorStop(0, "rgba(30,20,10,0)"); o.addColorStop(1, "rgba(30,20,10,.34)"); g.globalCompositeOperation = "multiply"; g.fillStyle = o; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over";
    }
  }
  function framed(pic, name){ // in a gold frame, with its name on a little plate
    var k = pic.width / 1800, B = 84 * k, W = pic.width + B * 2, H = pic.height + B * 2, c = canvas(W, H), g = c.getContext("2d"), sides = [[0, 0, W, 0, W - B, B, B, B, 0, 1, .14], [W, 0, W, H, W - B, H - B, W - B, B, -1, 0, -.2], [W, H, 0, H, B, H - B, W - B, H - B, 0, -1, -.26], [0, H, 0, 0, B, B, B, H - B, 1, 0, .04]];
    sides.forEach(function(s){ g.save(); g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); g.lineTo(s[4], s[5]); g.lineTo(s[6], s[7]); g.closePath(); g.clip(); var x = s[8] < 0 ? W : 0, y = s[9] < 0 ? H : 0, q = g.createLinearGradient(x, y, x + s[8] * B, y + s[9] * B); [[0, "#5b3f17"], [.08, "#b98c3e"], [.2, "#e6c67c"], [.34, "#8a6428"], [.46, "#c79a48"], [.7, "#f1dca2"], [.86, "#a87d35"], [.95, "#5a3e16"], [1, "#2c1d08"]].forEach(function(v){ q.addColorStop(v[0], v[1]); }); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = s[10] > 0 ? "rgba(255,250,230," + s[10] + ")" : "rgba(30,16,0," + -s[10] + ")"; g.fillRect(0, 0, W, H); g.restore(); });
    g.drawImage(pic, B, B); g.strokeStyle = "rgba(20,12,4,.75)"; g.lineWidth = 5 * k; g.strokeRect(B, B, pic.width, pic.height);
    if(name){ g.font = "600 40px 'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif"; var tw = g.measureText(name).width + 64, px = (W - tw) / 2, py = H - B + 11; g.fillStyle = "#3a270c"; g.fillRect(px - 3, py - 3, tw + 6, 64); var p = g.createLinearGradient(0, py, 0, py + 58); p.addColorStop(0, "#f0dba0"); p.addColorStop(1, "#c39b4d"); g.fillStyle = p; g.fillRect(px, py, tw, 58); g.fillStyle = "#2b1c08"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, W / 2, py + 31); }
    return c;
  }
  function names(){ // every name that fits what's in the picture
    var seen = {}, L = [], list = order().reverse(), add = function(n){ if(n && !seen[n]){ seen[n] = 1; L.push(n); } }, nouns = []; list.forEach(function(it){ var n = it.p && NAMES[it.p]; if(n && nouns.indexOf(n) < 0){ nouns.push(n); } });
    var fav = ["Llamas", "Dragon Fruit", "Macaws", "Volcanoes", "Quetzals", "Burros", "Butterflies", "Rainbow"]; nouns.sort(function(a, b){ var i = fav.indexOf(a), j = fav.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
    NAME_WAYS.forEach(function(w, i){ nouns.slice(0, 5).forEach(function(n, j){ if((i + j) % 2 === 0 || nouns.length < 3){ add(w.replace("{n}", n)); } }); }); ({ gold:["Golden Valley"], moon:["Moonlight Valley"], storm:["The Storm Is Coming"], pink:["Pink Evening"], smoke:["Smoke in the Sky"], blue:["Blue Sky Valley"] })[S.sky].forEach(add); add("My Valley"); return L;
  }
  function finish(){
    var game = S; if(S.busy) return; S.busy = true; landAll();
    Promise.all(S.items.map(function(it){ return it.wait; }).concat([load(DIR + "skies/" + S.sky + ".webp").then(function(im){ if(S === game){ S.skyPic = im; } }).catch(quiet)])).then(function(){
      if(S !== game) return; S.busy = false; S.sel = null; S.names = names(); if(S.names.indexOf(S.name) < 0){ S.name = S.names[0]; } S.items.forEach(function(it){ if(it.gold){ it.pic = null; } }); paint();
      var c = canvas(900, 600), P = el.pics, f = make("div", "v-frame"), im = S.shown = picture("", ""), before; c.getContext("2d").drawImage(el.can, 0, 0, 900, 600); before = framed(c, ""); before.className = "v-before"; f.appendChild(im); f.appendChild(before); if(!calm){ f.appendChild(make("div", "v-sweep")); }
      P.className = "v-pics light"; P.innerHTML = ""; P.appendChild(f); el.words.textContent = LIGHT; el.title.textContent = S.name; el.title.classList.remove("hidden"); el.tell.dataset.soon = SOON; el.tell.classList.add("soon");
      buttons([["Another name", function(){ var L = S.names; S.name = L[(L.indexOf(S.name) + 1) % L.length]; hang(); keep(); }], ["Save it", savePicture], ["Next", both, 1]]); stage("light"); keep();
      var shown = performance.now(); im.onload = function(){ im.onload = null; setTimeout(function(){ if(S !== game) return; before.classList.add("off"); f.classList.add("lit"); el.tell.classList.remove("soon"); }, calm ? 0 : Math.max(60, 1100 - (performance.now() - shown))); };
      setTimeout(function(){ if(S === game && S.stage === "light"){ finished(function(d){ S.done = d; hang(); }); } }, calm ? 0 : 60);
    });
  }
  function hang(){ // put it on the wall: a real picture, so a long press can save it too
    var n = S.name, c = framed(S.done, n); el.title.textContent = n; S.shown.alt = "Your valley: " + n;
    c.toBlob(function(b){ if(!S || !b || S.name !== n) return; if(S.url){ URL.revokeObjectURL(S.url); } S.blob = b; S.url = URL.createObjectURL(b); S.shown.src = S.url; if(S.also){ S.also.src = S.url; } c.width = 0; }, "image/jpeg", .9);
  }
  function savePicture(){
    if(!S.blob) return; var file = S.name.toLowerCase().replace(/[^a-z]+/g, "-") + ".jpg", f = null; try{ f = new File([S.blob], file, { type:"image/jpeg" }); }catch(_){}
    if(f && S.finger && navigator.canShare && navigator.canShare({ files:[f] })){ navigator.share({ files:[f], title:S.name }).catch(quiet); return; }
    var a = document.createElement("a"); a.href = S.url; a.download = file; document.body.appendChild(a); a.click(); a.remove();
  }
  function both(){
    var P = el.pics; P.className = "v-pics both"; P.innerHTML = ""; S.also = half(P, S.url || "", "Your valley: " + S.name, S.name + ", by you", 1968 / 1368); half(P, S.his, "Heart of the Andes", "Heart of the Andes, by Church", 2048 / 1116, null, true); el.words.textContent = BOTH; el.title.classList.add("hidden");
    buttons([["Change mine", function(){ S.livingDone = true; stage("cut"); }], ["Finish", function(){ var f = S.finish; save(); close(); f(); }, 1]]); stage("both");
  }

  /* ---------- where everything goes, for any size of screen ---------- */
  function layout(){
    if(!S) return; var W = root.clientWidth, H = root.clientHeight, wide = W > H * 1.12 && W > 560, k = S.stage, w; if(!W || !H) return; root.classList.toggle("wide", wide); root.classList.toggle("low", H < 460); root.classList.toggle("narrow", !wide && W < 480);
    var two = k === "both" || (k === "secret" && S.step === 1); root.classList.toggle("two", two); if(k !== "sky" && k !== "cut" && k !== "living"){ fitPics(); return; }
    if(wide){ var side = clamp(W * .37, 252, 620), room = H - (H < 460 ? 62 : 92); w = Math.min(W - side - 30, room * 1.5); } else { w = Math.min(W, (H * (H < 700 ? .4 : .41)) * 1.5); if(W < 480){ w = Math.min(W, H * .42 * 1.5); } }
    w = Math.floor(w); dpr = Math.min(window.devicePixelRatio || 1, w > 700 ? 2 : 2.5); el.land.style.width = w + "px"; el.land.style.height = Math.round(w / 1.5) + "px"; if(wide){ root.style.setProperty("--left", w + 20 + "px"); }
    var cw = Math.min(1800, Math.round(w * dpr)); if(el.can.width !== cw){ el.can.width = cw; el.can.height = Math.round(cw / 1.5); S.items.forEach(function(it){ it.pic = null; }); dpr = cw / w; }
    if(S.page && (k === "cut" || k === "living")){ fitPage(); } redraw();
  }
  var ICONS = { bigger:'<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>', smaller:'<circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/>', flip:'<path d="M12 3v18"/><path d="M9 7L3 17h6zM15 7l6 10h-6z"/>', front:'<rect x="4" y="4" width="10" height="10" rx="1.5" opacity=".45"/><rect x="9" y="9" width="11" height="11" rx="1.5" fill="currentColor"/>', behind:'<rect x="4" y="4" width="10" height="10" rx="1.5" fill="currentColor"/><rect x="9" y="9" width="11" height="11" rx="1.5" opacity=".45"/>', remove:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>' };
  function icon(k){ return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[k] + "</svg>"; }
  function build(r){
    root = r; if(r.firstChild) return; var st = make("style"); st.textContent = CSS; document.head.appendChild(st);
    var top = make("div", "topbar v-top"), left = make("div", "v-left"), right = make("div", "v-right"), show = make("div", "v-show"), foot = make("div", "v-foot"), cap = make("div", "v-cap"), t;
    el.progress = make("div", "find-progress"); top.appendChild(el.progress); el.quit = button("quit", "✕ Quit", function(){ var q = S && S.quit; if(S){ landAll(); save(); } close(); if(q){ q(); } }); top.appendChild(el.quit);
    el.land = make("div", "v-land"); el.can = canvas(3, 2); el.can.className = "v-can"; el.can.tabIndex = 0; el.can.setAttribute("role", "img"); el.can.setAttribute("aria-label", "Your valley. Choose a sticker, then move it with the arrow keys."); el.tip = make("div", "v-tip"); el.tip.setAttribute("aria-live", "polite"); el.land.appendChild(el.can); el.land.appendChild(el.tip);
    t = make("div", "v-tools"); el.hint = make("p", "v-hint"); el.keys = make("div", "v-keys"); el.keys.setAttribute("role", "toolbar"); [["bigger", "Bigger", function(){ resize(1.18); }], ["smaller", "Smaller", function(){ resize(1 / 1.18); }], ["flip", "Flip", flip], ["front", "In front", function(){ shuffle(1); }], ["behind", "Behind", function(){ shuffle(-1); }], ["remove", "Take out", remove]].forEach(function(k){ var b = button("v-key", icon(k[0]) + "<span>" + k[1] + "</span>", k[2]); b.dataset.key = k[0]; el.keys.appendChild(b); });
    el.undo = button("btn btn-ghost v-undo", "Put it back", putBack); t.appendChild(el.hint); t.appendChild(el.keys); t.appendChild(el.undo); left.appendChild(el.land); left.appendChild(t);
    el.skies = make("div", "v-skies"); el.sheet = make("div", "v-sheet"); el.page = make("div", "v-page"); el.img = new Image(); el.img.draggable = false; el.img.alt = ""; el.lines = document.createElementNS("http://www.w3.org/2000/svg", "svg"); el.lines.setAttribute("class", "v-lines"); el.page.appendChild(el.img); el.page.appendChild(el.lines);
    el.snip = make("div", "v-snip", '<svg viewBox="-16 -12 32 24" aria-hidden="true"><g class="x1"><path d="M-4 1L12 -3.4"/><circle cx="-8" cy="3.6" r="4"/></g><g class="x2"><path d="M-4 -1L12 3.4"/><circle cx="-8" cy="-3.6" r="4"/></g></svg>'); el.sheet.appendChild(el.page); el.sheet.appendChild(el.snip);
    el.prev = button("v-turn", "‹", function(){ turn(-1); }); el.prev.setAttribute("aria-label", "The sketch before"); el.nextPage = button("v-turn", "›", function(){ turn(1); }); el.nextPage.setAttribute("aria-label", "The next sketch");
    el.name = make("b"); el.where = make("small"); el.count = make("span"); el.all = button("v-all", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg>', openAll); el.all.appendChild(el.count); cap.appendChild(el.name); cap.appendChild(el.where); el.over = button("link v-over hidden", "Start over", startOver);
    el.go = button("btn btn-primary v-go", "Next", next); el.back = button("btn btn-ghost v-back", "Back", back); var turnRow = make("div", "v-turns"), goRow = make("div", "v-gos"); turnRow.appendChild(el.prev); turnRow.appendChild(cap); turnRow.appendChild(el.nextPage); goRow.appendChild(el.back); goRow.appendChild(el.all); goRow.appendChild(el.over); goRow.appendChild(el.go); foot.appendChild(turnRow); foot.appendChild(goRow);
    el.every = make("div", "v-every hidden"); t = make("div", "v-every-top"); el.which = make("b"); t.appendChild(el.which); t.appendChild(button("btn btn-ghost", "Close", closeAll)); el.pages = make("div", "v-pages"); el.every.appendChild(t); el.every.appendChild(el.pages);
    right.appendChild(el.skies); right.appendChild(el.sheet); right.appendChild(foot);
    el.pics = make("div", "v-pics"); el.title = make("h2", "v-title hidden"); el.words = make("p", "v-words"); el.words.setAttribute("aria-live", "polite"); el.btns = make("div", "v-btns"); var w = el.tell = make("div", "v-tell"); w.appendChild(el.title); w.appendChild(el.words); w.appendChild(el.btns); show.appendChild(el.pics); show.appendChild(w);
    [top, left, right, show, el.every].forEach(function(n){ r.appendChild(n); });
    el.can.addEventListener("pointerdown", landDown); el.can.addEventListener("pointermove", landMove); el.can.addEventListener("pointerup", landUp); el.can.addEventListener("pointercancel", landUp); el.can.addEventListener("keydown", landKey); el.can.addEventListener("contextmenu", function(e){ e.preventDefault(); });
    el.can.addEventListener("wheel", function(e){ if(!S || (S.stage !== "cut" && S.stage !== "living")) return; var p = spot(e); if(!S.sel){ choose(under(p.x, p.y)); } if(S.sel){ e.preventDefault(); var it = S.sel, w = clamp(it.w * Math.exp(-e.deltaY * .0014), .022, 1.7), s = w / it.w; it.x = p.x + (it.x - p.x) * s; it.y = p.y + (it.y - p.y) * s; it.w = w; keepIn(it); S.hold = true; redraw(); clearTimeout(S.wheel); S.wheel = setTimeout(function(){ if(S){ S.hold = false; redraw(); keep(); } }, 200); } }, { passive:false });
    el.sheet.addEventListener("pointerdown", sheetDown); el.sheet.addEventListener("pointermove", sheetMove); el.sheet.addEventListener("pointermove", hover); el.sheet.addEventListener("pointerleave", hover); el.sheet.addEventListener("pointerup", sheetUp); el.sheet.addEventListener("pointercancel", sheetUp); el.sheet.addEventListener("wheel", sheetWheel, { passive:false }); el.sheet.addEventListener("contextmenu", function(e){ e.preventDefault(); });
    [el.can, el.sheet].forEach(function(e){ ["touchstart", "touchmove"].forEach(function(t){ e.addEventListener(t, function(q){ if(S && q.cancelable){ q.preventDefault(); } }, { passive:false }); }); });   // iPhones slide the whole page along with a finger that draws, unless its touches are kept here
    [el.can, el.sheet].forEach(function(e){ e.addEventListener("click", quiet); });   // phones give a tap to the nearest thing that listens for clicks: without this, a tap by the edge goes to the button next to it
    el.lines.addEventListener("keydown", function(e){ var g = e.target.closest && e.target.closest("[data-piece]"); if(g && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); cut({ p:g.dataset.piece }); } });
    window.addEventListener("resize", layout); document.addEventListener("keydown", function(e){ if(e.key === "Escape" && S){ closeAll(); } });
  }

  /* o = { root, his (the whole painting), save (name to remember it by), label, finish(), quit() } */
  function open(o){
    build(o.root); calm = !!o.calm; S = { items:[], used:{}, at:{ cut:0, living:0 }, told:{}, fingers:{}, touch:{}, fly:[], air:[], sky:"blue", count:0, turn:0, stage:"", name:"", key:o.save || "valley", his:o.his, finish:o.finish || quiet, quit:o.quit || quiet, finger:window.matchMedia("(pointer:coarse)").matches };
    var mineNow = S; el.progress.textContent = o.label || ""; el.pics.innerHTML = ""; el.words.textContent = ""; el.btns.innerHTML = ""; el.over.textContent = "Start over"; root.dataset.stage = "secret"; layout();
    getCuts().then(function(){ if(S === mineNow){ recall(); secret(0); load(DIR + "skies/" + S.sky + ".webp").then(function(im){ if(S === mineNow){ S.skyPic = im; } }, quiet); } }, function(){ if(S === mineNow){ el.words.textContent = "The sketches didn't load. Check the internet and try again."; buttons([["Try again", function(){ open(o); }, 1]]); } });
  }
  function close(){ if(!S) return; clearTimeout(S.saving); clearTimeout(S.tipOff); clearTimeout(S.linesOn); cancelAnimationFrame(S.raf); S.fly.forEach(function(c){ c.remove(); }); S.items.forEach(function(it){ if(it.pic){ it.pic.c.width = 0; } }); if(S.url){ URL.revokeObjectURL(S.url); } el.pics.innerHTML = ""; el.can.width = 3; S = null; }
  window.Valley = { open:open, close:close, peek:function(){ return S; } };

  var CSS = [
    "#valley.active{display:flex;flex-direction:column;overflow:hidden;user-select:none;-webkit-user-select:none;} #valley,#valley button{touch-action:manipulation;-webkit-tap-highlight-color:transparent;}",
    "#valley .v-top{justify-content:space-between;min-height:56px;padding:12px 16px 6px;width:100%;} #valley .quit{top:9px;right:12px;}",
    ".v-left,.v-right,.v-show{display:none;} .v-left{flex:0 0 auto;flex-direction:column;align-items:center;} .v-right{flex:1 1 0;min-height:0;flex-direction:column;} .v-show{flex:1 1 0;min-height:0;flex-direction:column;}",
    "#valley[data-stage=sky] .v-left,#valley[data-stage=sky] .v-right,#valley[data-stage=cut] .v-left,#valley[data-stage=cut] .v-right,#valley[data-stage=living] .v-left,#valley[data-stage=living] .v-right{display:flex;} #valley[data-stage=secret] .v-show,#valley[data-stage=light] .v-show,#valley[data-stage=both] .v-show{display:flex;}",
    ".v-land{position:relative;background:#cdbd92;box-shadow:0 10px 34px -14px #000;overflow:hidden;} .v-can{display:block;width:100%;height:100%;touch-action:none;outline:none;} .v-can:focus-visible{box-shadow:inset 0 0 0 3px var(--gold-bright);} #valley[data-stage=cut] .v-can,#valley[data-stage=living] .v-can{cursor:grab;}",
    ".v-tip{position:absolute;left:50%;top:8px;transform:translate(-50%,-8px);max-width:94%;width:max-content;padding:8px 16px;border-radius:18px;background:rgba(10,14,16,.86);color:var(--foam);font-family:var(--serif);font-size:1.02rem;line-height:1.3;text-align:center;text-wrap:balance;opacity:0;pointer-events:none;transition:opacity .25s ease,transform .25s ease;} .v-tip.on{opacity:1;transform:translate(-50%,0);}",
    ".v-tools{width:100%;min-height:50px;display:flex;align-items:center;justify-content:center;padding:3px 6px;} .v-hint{margin:0;font-family:var(--serif);font-size:1.02rem;line-height:1.25;text-align:center;color:var(--gold-bright);text-wrap:balance;padding:0 8px;} .v-keys{display:flex;gap:2px;width:100%;max-width:460px;justify-content:space-between;}",
    ".v-key{flex:1 1 0;min-width:0;min-height:46px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:2px 0;border-radius:10px;color:var(--foam);} .v-key svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round;} .v-key span{font-size:.68rem;font-weight:600;white-space:nowrap;} .v-key:active{background:rgba(224,189,106,.22);} @media (hover:hover){.v-key:hover{color:var(--gold-bright);}} #valley .v-undo{min-height:42px;padding:0 22px;font-size:.95rem;}",
    ".v-sheet{flex:1 1 0;min-height:0;position:relative;overflow:hidden;touch-action:none;cursor:crosshair;} .v-page{position:absolute;left:0;top:0;transform-origin:0 0;} .v-page img{display:block;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 5px 9px rgba(0,0,0,.55));-webkit-touch-callout:none;} .v-sheet.card .v-page img{border:5px solid #f4ecd9;border-radius:2px;box-sizing:content-box;margin:-5px;}",
    ".v-lines{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;} .v-cut{opacity:0;transition:opacity .5s ease;} .v-lines.on .v-cut{opacity:1;} .v-lines.blink .v-cut{transition:none;opacity:0;} .v-lines *{fill:none;} .v-under *{stroke:rgba(20,12,4,.55);} .v-dash *{stroke:#fff;stroke-linecap:round;} .v-cut.done .v-dash *{stroke:var(--gold-bright);} .v-cut:focus{outline:none;} .v-cut.hot .v-dash *,.v-cut:focus-visible .v-dash *{stroke:var(--gold-bright);stroke-dasharray:none;}",
    ".v-snipline{stroke:#fff;stroke-linecap:round;} .v-mine{stroke:#fff;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 2px rgba(0,0,0,.8));}",
    ".v-snip{position:absolute;left:0;top:0;width:0;height:0;opacity:0;pointer-events:none;} .v-snip.on{opacity:1;} .v-snip svg{position:absolute;left:-30px;top:-21px;width:56px;height:42px;overflow:visible;filter:drop-shadow(0 2px 3px rgba(0,0,0,.7));} .v-snip path{stroke:#eef2f4;stroke-width:3px;stroke-linecap:round;} .v-snip circle{fill:none;stroke:var(--gold-bright);stroke-width:2.6px;} .has-motion .v-snip.on .x1{animation:vx1 .22s linear infinite alternate;} .has-motion .v-snip.on .x2{animation:vx2 .22s linear infinite alternate;} @keyframes vx1{to{transform:rotate(-20deg);}} @keyframes vx2{to{transform:rotate(20deg);}}",
    ".v-fly{position:absolute;left:0;top:0;transform-origin:0 0;z-index:30;pointer-events:none;}",
    ".v-foot{flex:0 0 auto;padding:4px 8px calc(10px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px;} .v-turns{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:4px;} .v-cap{flex:1 1 0;min-width:0;text-align:center;font-family:var(--serif);line-height:1.2;} .v-cap b{display:block;font-size:1.02rem;font-weight:600;color:var(--foam);text-wrap:balance;} .v-cap small{display:block;font-size:.84rem;color:var(--foam-dim);text-wrap:balance;}",
    ".v-turn{flex:0 0 auto;width:46px;height:50px;border-radius:14px;border:1.5px solid var(--foam-faint);font-size:1.7rem;line-height:1;color:var(--gold-bright);padding:0 0 4px;} .v-turn:active{background:rgba(224,189,106,.22);} @media (hover:hover){.v-turn:hover{border-color:var(--gold);}} .v-gos{flex:0 0 auto;display:flex;align-items:center;gap:6px;} #valley .v-go{min-height:50px;padding:0 20px;} #valley .v-back{min-height:50px;padding:0 14px;font-size:.92rem;}",
    ".v-all{min-height:46px;min-width:46px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:var(--foam-dim);border-radius:10px;font-size:.68rem;font-weight:600;white-space:nowrap;padding:0 4px;} .v-all svg{width:19px;height:19px;fill:currentColor;} @media (hover:hover){.v-all:hover{color:var(--gold-bright);}}",
    "#valley[data-stage=sky] .v-sheet,#valley[data-stage=sky] .v-turn,#valley[data-stage=sky] .v-all,#valley[data-stage=sky] .v-tools,#valley:not([data-stage=sky]) .v-skies,#valley:not([data-stage=sky]) .v-over{display:none;} #valley[data-stage=sky] .v-foot{flex-direction:column;gap:6px;} #valley[data-stage=sky] .v-turns{flex:0 0 auto;width:100%;min-height:46px;} #valley[data-stage=sky] .v-cap b{font-size:1.24rem;color:var(--gold-bright);} #valley[data-stage=sky] .v-cap small{font-size:1rem;color:var(--foam);}",
    ".v-skies{flex:1 1 0;min-height:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:8px;padding:12px 10px 4px;} .v-sky{position:relative;min-height:0;padding:0;border-radius:10px;overflow:hidden;box-shadow:0 0 0 1.5px var(--foam-faint);} .v-sky img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 20%;} .v-sky span{position:absolute;left:0;right:0;bottom:0;padding:14px 3px 5px;font-size:.78rem;font-weight:600;line-height:1.1;background:linear-gradient(0deg,rgba(6,10,12,.85),rgba(6,10,12,0));} .v-sky[aria-pressed=true]{box-shadow:0 0 0 3px var(--gold-bright);} .v-over{font-size:.86rem;}",
    ".v-pics{flex:1 1 0;min-height:0;min-width:0;position:relative;display:flex;align-items:center;justify-content:center;padding:4px 12px;gap:12px;} .v-pics img{display:block;max-width:100%;max-height:100%;-webkit-touch-callout:default;} .v-pics.whole img{box-shadow:0 0 0 6px #8a6428,0 0 0 9px #e6c67c,0 0 0 12px #5b3f17,0 16px 44px -10px #000;max-width:calc(100% - 24px);max-height:calc(100% - 24px);}",
    ".v-pics.same,.v-pics.both{flex-direction:column;gap:4px;} .v-pics.both .v-half:first-child{flex-grow:1.22;} .v-half{flex:1 1 0;min-height:0;min-width:0;margin:0;align-self:stretch;display:flex;flex-direction:column;align-items:center;justify-content:center;} .v-pic{position:relative;flex:0 0 auto;} .v-pic img{width:100%;height:100%;} .v-half figcaption{flex:0 0 auto;padding-top:6px;font-size:.9rem;font-weight:600;color:var(--gold-bright);text-align:center;} .v-ring{position:absolute;inset:0;pointer-events:none;} .v-ring svg{display:block;width:100%;height:100%;overflow:visible;} .v-ring path{fill:none;vector-effect:non-scaling-stroke;stroke-linejoin:round;} .v-ring .a{stroke:rgba(20,12,4,.45);stroke-width:6px;} .v-ring .b{stroke:var(--gold-bright);stroke-width:3px;}",
    ".has-motion .v-ring .b{animation:vring 1.3s .5s ease-in-out backwards;} .has-motion .v-ring .a{animation:vfade .5s 1.6s backwards;} .has-motion .v-half+.v-half .v-ring .b{animation-delay:1.9s;} .has-motion .v-half+.v-half .v-ring .a{animation-delay:3s;} @keyframes vring{from{stroke-dasharray:100;stroke-dashoffset:100;}to{stroke-dasharray:100;stroke-dashoffset:0;}} @keyframes vfade{from{opacity:0;}}",
    ".v-gilt{box-shadow:0 0 0 2px #1d1306,0 0 0 8px #c79a48,0 0 0 10px #f1dca2,0 0 0 12px #6b4a1c;} .v-gilt+figcaption{margin-top:12px;} .v-pics.many{overflow:hidden;} .v-pics .v-bit{position:absolute;max-width:none;max-height:none;filter:drop-shadow(0 7px 10px rgba(0,0,0,.6));} .has-motion .v-bit{animation:vdrop .5s ease-out backwards;} @keyframes vdrop{from{opacity:0;transform:translateY(-26px) scale(1.15);}}",
    ".v-frame{position:relative;flex:0 0 auto;} .v-frame img{width:100%;height:100%;box-shadow:0 18px 50px -14px #000;} .v-before{position:absolute;inset:0;width:100%;height:100%;opacity:1;} .has-motion .v-before{transition:opacity 1.6s ease;} .v-before.off{opacity:0;} .v-sweep{position:absolute;inset:6.2% 4.3%;overflow:hidden;pointer-events:none;} .v-sweep::after{content:'';position:absolute;inset:-20% -60%;background:linear-gradient(100deg,rgba(255,240,200,0) 40%,rgba(255,240,200,.55) 50%,rgba(255,240,200,0) 60%);transform:translateX(-70%);} .v-frame.lit .v-sweep::after{transition:transform 1.7s ease-in-out;transform:translateX(70%);}",
    ".v-tell{position:relative;flex:0 0 auto;padding:12px 20px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:12px;} .v-title{margin:0;font-family:var(--serif);font-weight:600;font-size:1.5rem;color:var(--gold-bright);text-align:center;text-wrap:balance;} .v-tell.soon>*{visibility:hidden;} .v-tell.soon::after{content:attr(data-soon);position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:0 24px;font-family:var(--serif);font-size:1.3rem;font-style:italic;text-align:center;color:var(--gold-bright);} .v-words{margin:0;max-width:540px;font-family:var(--serif);font-size:1.24rem;line-height:1.4;text-align:center;text-wrap:balance;} .v-btns{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;} .v-btns .btn{white-space:nowrap;min-width:0;} .v-btns .btn-ghost{padding:0 18px;font-size:.96rem;} #valley.narrow .v-btns{flex-wrap:nowrap;} #valley.narrow .v-btns .btn-ghost{padding:0 min(18px,3.9vw);font-size:min(.96rem,3.9vw);} #valley.narrow .v-btns .btn-primary{padding:0 min(30px,6.4vw);} #valley[data-stage=secret] .v-btns .btn{min-width:150px;}",
    ".v-every{position:absolute;inset:0;z-index:20;background:rgba(4,8,10,.97);display:flex;flex-direction:column;} .v-every-top{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;padding:12px 16px 8px;font-family:var(--serif);font-size:1.2rem;color:var(--gold-bright);} .v-every-top .btn{min-height:44px;padding:0 18px;font-size:.92rem;} .v-pages{flex:1 1 0;min-height:0;overflow-y:auto;position:relative;display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px 10px;padding:6px 14px 24px;align-content:start;} .v-thumb{display:flex;flex-direction:column;align-items:center;gap:5px;padding:6px;border-radius:10px;} .v-thumb img{height:78px;max-width:100%;object-fit:contain;filter:drop-shadow(0 3px 5px #000);} .v-thumb span{font-size:.76rem;line-height:1.2;text-align:center;} .v-thumb.here{background:rgba(224,189,106,.18);}",
    // phones held upright: the page gets the whole width, so the words and buttons share two short rows
    "#valley.narrow .v-foot{flex-direction:column;align-items:stretch;gap:5px;padding-top:3px;} #valley.narrow .v-turns{flex:0 0 auto;} #valley.narrow .v-gos{justify-content:space-between;} #valley.narrow .v-go{min-height:46px;min-width:112px;} #valley.narrow .v-back{min-height:46px;} #valley.narrow .v-turn{height:44px;} #valley.narrow[data-stage=sky] .v-gos{width:100%;}",
    // wide screens: the valley on the left, the sketches on the right
    "#valley.wide.active{display:grid;grid-template-columns:var(--left,60%) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);} #valley.wide .v-top{grid-column:2;grid-row:1;} #valley.wide .v-left{grid-column:1;grid-row:1 / 3;justify-content:center;padding-left:10px;} #valley.wide .v-right{grid-column:2;grid-row:2;} #valley.wide .v-foot{flex-direction:column;align-items:stretch;gap:8px;} #valley.wide .v-turns{flex:0 0 auto;} #valley.wide .v-gos{justify-content:space-between;width:100%;} #valley.wide .v-go{min-width:110px;}",
    "#valley.wide .v-show{grid-column:1 / 3;grid-row:1 / 3;display:none;} #valley.wide[data-stage=secret] .v-show,#valley.wide[data-stage=light] .v-show,#valley.wide[data-stage=both] .v-show{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(260px,1fr);align-items:stretch;} #valley.wide .v-pics{padding:16px;} #valley.wide .v-tell{justify-content:center;padding:62px 22px 20px 8px;gap:18px;} #valley.wide .quit{z-index:3;} #valley.wide .v-top{z-index:3;pointer-events:none;} #valley.wide .v-top>*{pointer-events:auto;}",
    // two pictures to compare: side by side across the whole screen, with the words underneath
    "#valley.wide.two.active{grid-template-columns:minmax(0,1fr);} #valley.wide.two .v-top{grid-column:1;grid-row:1;} #valley.wide.two .v-show{grid-column:1;grid-row:2;display:flex!important;} #valley.wide.two .v-pics{flex-direction:row;padding:0 14px;gap:10px;} #valley.wide.two .v-half:first-child{flex-grow:1;} #valley.wide.two .v-tell{flex-direction:row;padding:6px 22px calc(14px + env(safe-area-inset-bottom));gap:18px;justify-content:center;} #valley.wide.two .v-words{max-width:640px;text-align:left;text-wrap:balance;} #valley.wide.two .v-btns{flex:0 0 auto;flex-wrap:nowrap;}",
    "#valley.low .v-top{min-height:46px;padding:8px 14px 2px;} #valley.low .quit{top:5px;min-height:40px;} #valley.low .v-tools{min-height:46px;} #valley.low .v-hint{font-size:.94rem;} #valley.low .v-key{min-height:42px;} #valley.low .v-turn{height:42px;width:42px;} #valley.low .v-cap b{font-size:.96rem;} #valley.low .v-cap small{font-size:.78rem;} #valley.low .v-foot{gap:4px;padding-bottom:calc(6px + env(safe-area-inset-bottom));} #valley.low .v-go,#valley.low .v-back{min-height:42px;} #valley.low .v-go{min-width:84px;padding:0 16px;} #valley.low .v-all{min-height:42px;} #valley.low .v-skies{padding:4px 8px;gap:6px;} #valley.low .v-tell{padding-top:50px;gap:12px;padding-bottom:10px;} #valley.low.two .v-tell{padding:2px 16px calc(8px + env(safe-area-inset-bottom));gap:14px;} #valley.low.two .v-half figcaption{padding-top:3px;font-size:.82rem;} #valley.low .v-btns .btn-ghost{padding:0 13px;font-size:.9rem;} #valley.low .v-btns .btn-primary{padding:0 22px;font-size:.98rem;} #valley.low .v-words{font-size:1.08rem;line-height:1.34;} #valley.low .v-title{font-size:1.25rem;} #valley.low .v-btns .btn{min-height:46px;} #valley.low .v-tip{font-size:.92rem;padding:6px 13px;} #valley.low[data-stage=sky] .v-cap b{font-size:1.05rem;} #valley.low[data-stage=sky] .v-cap small{font-size:.9rem;}"
  ].join("\n");
})();
