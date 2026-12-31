/* The story behind Washington Crossing the Delaware, told by the painter.
   A map (why did he paint this in Germany?) > his story, a pop-up book > a photograph where he looks at you and owns up >
   fix the painting, one thing at a time > his next to the true one > one more little lie > The End.
   It runs on its own screen (#crossing) and tells the app when it's over.

   The words come first, so they're easy to change. What Leutze says is pretend, and the app says so. The pictures are in
   images/crossing/: his painting cut into paper pieces for the book, his river at night, a long boat like the real ones filled
   with his own men, a map, and a photograph from 1864 (by Mathew Brady, National Portrait Gallery), just as it is. */
(function(){
  "use strict";
  var DIR = "images/crossing/", VER = "?v=" + (window.APP_VERSION || "");

  /* ---------- the words ---------- */
  var MAP = [
    { say:"Washington crossed a river in America. But Leutze painted it an ocean away, in Germany! Why would he do that?", go:"Tell me" },
    { say:"Leutze was born in Germany. When he was nine, his family got on a ship and sailed to America.", go:"Set sail!" },
    { say:"America had no king. People voted for their leaders! That's called a democracy. Not everybody got to vote yet, but it was a start.", go:"Next" },
    { say:"Leutze dreamed that Germany could be a democracy, too. When he grew up, he sailed back to be a painter there.", go:"Sail back" },
    { say:"Then, in 1848, it began! In city after city, people stood up and shouted, “We want to vote! We want to be free!”", more:"Tap the cities to raise their flags.", go:"Next" },
    { say:"But the kings sent their soldiers. By the next summer, it was over. The people had lost.", go:"Oh no" },
    { say:"Everybody felt like giving up. So Leutze did what artists do. He told them a story.", go:"What story?" }
  ];
  var BOOK = {
    once:{ say:"Once upon a time, there was a brand-new country. It was cold. It was hungry. And it was losing.", cries:[["It's too hard!", .25, .74], ["We can't win.", .73, .7], ["Let's go home.", .47, .93]] },
    one:{ say:"But one brave man would not give up. “We'll cross that icy river,” he said, “and fight for our freedom! Who will come with me?”" },
    crew:{ say:"The boat was almost empty. “Who will come with me?”", more:"Say it out loud!", go:"I will!", full:"That was everybody! The whole country was in that one little boat." },
    ice:{ say:"The wind howled. The ice went crack! “Should we turn back?” somebody asked. “No!” said everybody.", more:"Push the ice out of the way!", clear:"They pushed, and they rowed, and they pushed some more." },
    sun:{ say:"Then the sun peeked out. The Stars and Stripes flew proudly. And Washington stood up tall, so everybody could see that he wasn't afraid." },
    free:{ say:"Together they crossed that icy river, and they took their freedom!", go:"The end?" }
  };
  // who gets in the boat: the pieces, what the story says, what they shout, and where (front people first, so nobody has a hole in them)
  var CREW = [
    { put:["scot"], say:"“I will!” said a man from Scotland.", cry:"I will!", x:.277, y:.665 },
    { put:["sailor"], say:"“I will!” said a Black sailor. He knew all about boats.", cry:"I will!", x:.312, y:.65 },
    { put:["bow"], say:"“I will!” said a frontiersman. “I'll kick the ice out of the way!”", cry:"I will!", x:.257, y:.6 },
    { put:["steer"], say:"“I will!” said a trader in moccasins. “I'll steer!”", cry:"I will!", x:.875, y:.625 },
    { put:["red"], say:"“I will!” said somebody in a bright red shirt.", cry:"I will!", x:.635, y:.69 },
    { put:["farmer", "bandage"], say:"“We will!” said two farmers. One was hurt, and he came anyway.", cry:"We will!", x:.735, y:.645 },
    { put:["hand"], say:"“I will!” said a doctor, holding on to his hat.", cry:"I will!", x:.672, y:.64 },
    { put:["fur", "monroe", "flag"], say:"“We will!” said two men with a flag. One of them would be a lawyer one day, and then the president!", cry:"We will!", x:.5, y:.525 }
  ];
  var PHOTO = {
    ask:"This is a real photograph from 1864. Everybody is looking at some art. But one man is looking right at YOU!", tap:"Can you find him? Tap him!",
    miss:"He's looking at the art. Look at their eyes!", hint:"He has round glasses, and he's peeking out from the back.",
    talk:[
      { say:"You found him! That's Emanuel Leutze, the painter. If he could talk, maybe he'd say…", him:"Um… about that story. I made a lot of it up.", go:"You WHAT?!" },
      { say:"What would you say to him?", him:"Washington really did cross that icy river. It just didn't look much like my painting. Want to help me fix it?", go:"Let's fix it!" }
    ]
  };
  var FIX = [
    { ask:"“They didn't cross in the morning. They crossed in the middle of the night!”", tap:"Tap the sky to turn out the light.",
      after:"“It was snowing, too! But in the dark, nobody can see how brave you are. So I painted a sunrise.”" },
    { ask:"“See that flag? It hadn't been invented yet!”", tap:"Tap the flag to take it down.",
      after:"“That flag came the next June. But when people see it, they think of America right away. So I put it in.”" },
    { ask:"“I copied this ice from a river in Germany.”", tap:"Tap the ice to fix it.",
      after:"“The ice on the Delaware is flat, like broken plates. I painted the kind of ice I knew.”" },
    { ask:"“And this boat is much too small.”", tap:"Tap it to get the real kind.",
      after:"“There! Longer than a school bus. It was built for carrying iron. The horses came behind, on a flat boat.”",
      find:"“Now, where's Washington? Can you find him?”", tip:"Zoom in to look closer.", miss:["“That's somebody else!”", "“Not him. Keep looking!”"], hint:"“Look just left of the brightest lantern.”",
      found:"“There he is! In my painting, you can't miss him. I gave him a little boat, and stood him up in the light.”" },
    { ask:"“And nobody stands up in a boat! Somebody tell them to sit down.”", tap:"Tap the boat and shout, “Everybody sit!”",
      wet:"“Brrr! The bottom of the boat is full of ice water!”", up:"Tap again and shout, “Everybody up!”", brr:[["Brrr!", .135, .6], ["C-c-cold!", .3, .6], ["My pants!", .475, .575]],
      after:"“Nobody wrote it down, but people who study that night think most of them really did stand up. Ha! I got one thing right!”" }
  ];
  var NAMES = ["Leutze's painting", "More like that night"];
  var BOTH = [
    { say:"One is Leutze's. The other one is a lot more like that night. What's different?", go:"Next" },
    { say:"Pretend your friends are cold and tired and ready to give up. Which one would you show them?", go:"Next" },
    { say:"Leutze picked the sunrise, the flag, and a captain standing tall, because he wanted people to feel brave. Those choices are his art!", go:"Next" }
  ];
  var LAST = [
    { say:"Uh-oh. He's looking at us again.", him:"There's one more thing. I told you one more little lie.", go:"Another one?!" },
    { say:"Seven years! How old will you be in seven years?", him:"They didn't win their freedom that night. They won one small battle. The war went on for almost seven more years.", go:"Next" },
    { say:"Who tells you stories when you want to give up?", him:"Even Washington knew that one night couldn't win the war. But he needed a good story, so people would keep on fighting.", go:"Next" },
    { say:"So that's why he painted it over there!", him:"And that's what we needed in Germany, too.", go:"Next" },
    { say:"Tell him what you think!", him:"So that's my story. That's my painting. Do you like it?", go:"Turn the page" }
  ];
  var END = { say:"The End", go:"Close the book" }, BACK = "Go back", WAIT = "One moment…", SHOW = "Show me";

  /* ---------- where things are ---------- */
  var WORLD = 2400 / 1339, DE = [.74632, .22419, .13971, .20671];   // the big map, and where the close-up of the German lands sits on it
  var SPOT = { gmund:[.80735, .38016], dussel:[.78515, .33052], philly:[.18265, .54382] };
  var PINS = [["philly", "Washington crossed here", "e", [0]], ["dussel", "Leutze painted it here", "n", [0]], ["gmund", "Born here", "s", [1]], ["philly", "Philadelphia", "w", [2, 3]]];
  var CITIES = [   // (1 = the name goes to the left of the dot, so no other flag covers it)
    ["Berlin", .83382, .30277, 1], ["Dresden", .83632, .33409], ["Vienna", .85566, .3919], ["Karlsruhe", .79706, .37595], ["Frankfurt", .79912, .3536, 1], ["Düsseldorf", .78515, .33052]];
  var ROUTE = [   // by river to the sea, and across the ocean; the ship is out at sea between these two points
    { p:[[.8074, .3802], [.7882, .3351], [.7662, .3118], [.7471, .333], [.7, .3681], [.5882, .3842], [.4044, .4829], [.2647, .5395], [.1926, .5668], [.1826, .5438]], sea:[2, 9] },
    { p:[[.1826, .5438], [.1941, .5617], [.2794, .4902], [.4044, .3762], [.5515, .3097], [.6691, .3518], [.7132, .36], [.7478, .3299], [.7654, .3097], [.7851, .3305]], sea:[0, 8] }
  ];
  var AMERICA = [.02, .3, .42, .5], GERMANY = [.6, .14, .38, .46], CLOSE = [.7757, .28, .091, .125];
  // the paper pieces, as parts of the book's picture; the painting itself sits in the lower three quarters of it
  var RIVER = 2200 / 1727, REAL = [0, .25728, 1, .74272];
  var BOX = { hull:[.19321,.74013,.74136,.1575], bow:[.12324,.52546,.20318,.30805], scot:[.20258,.67493,.16591,.31905], sailor:[.28279,.63856,.14591,.19398], wash:[.34158,.47663,.16455,.33816], greene:[.40145,.6874,.20955,.1685],
    fur:[.47812,.56325,.16409,.27678], red:[.60612,.67674,.14318,.3011], hand:[.62373,.6271,.08273,.10886], farmer:[.67891,.56086,.10955,.27562], bandage:[.74079,.6261,.09636,.20961], steer:[.78112,.61065,.17318,.28894],
    monroe:[.46679,.51654,.10091,.11349], flag:[.48645,.33851,.2,.30863], ice:[.25103,.84057,.30136,.09438] };
  var ORDER = ["hull", "flag", "monroe", "hand", "farmer", "bandage", "fur", "bow", "sailor", "wash", "greene", "red", "steer", "scot"];   // from the back to the front
  var FLOES = [["corner", .015, .79, .4, .245, -118, 26, -14], ["f2", -.03, .655, .3, .2614, -96, -30, 10], ["f1", .2, .885, .24, .1536, -26, 120, 18]];   // loose ice: x, y, w, h, which way it slides (percent), and how it turns
  // the river at night: the same shape as the painting
  var NIGHT = 3000 / 1749, N = { nboat:[.12733,.30074,.81967,.6781], nflag:[.491,.11378,.18833,.39737], nice:[.25133,.78559,.301,.12636], under:[.05833,.66152,.89033,.16981], ferry:[.675,.49171,.189,.06918], r0:[.12333,.54431,.72367,.16238], r1:[.181,.57347,.66,.18125], r2:[.205,.56432,.60033,.17153], side:[.05633,.53459,.94367,.36078] };
  var LAMPS = [[.484, .6049, 1], [.1867, .6129, .72], [.77, .6095, .6], [.7453, .5134, .32]];
  var FACE = [.6411, .3887], BESIDE = [[.5803, .3704], [.7024, .3754]], NEAR = [.47114, .03, .34, .66], PH = 1543 / 2400;   // Leutze in the photograph, and the sharp close-up around him
  var HERE = [.4335, .642];   // Washington in the long boat
  var FLOW = []; MAP.forEach(function(_, i){ FLOW.push(["map", i]); }); ["cover", "once", "one", "crew", "ice", "sun", "free"].forEach(function(k){ FLOW.push(["book", k]); }); FLOW.push(["photo", "find"], ["photo", 0], ["photo", 1]);
  FIX.forEach(function(_, i){ FLOW.push(["fix", i]); }); BOTH.forEach(function(_, i){ FLOW.push(["both", i]); }); LAST.forEach(function(_, i){ FLOW.push(["last", i]); }); FLOW.push(["end", "end"]);

  /* ---------- small helpers ---------- */
  var el = {}, S = null, root = null, calm = false, kept = {};
  function quiet(){}
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function make(tag, cls, html){ var e = document.createElement(tag); if(cls){ e.className = cls; } if(html){ e.innerHTML = html; } return e; }
  function button(cls, label, fn){ var b = make("button", cls); b.type = "button"; b.textContent = label; b.addEventListener("click", fn); return b; }
  function url(n){ return DIR + n + (n.indexOf(".") < 0 ? ".webp" : "") + VER; }
  function pic(src, cls, alt){ var im = new Image(); im.decoding = "sync"; im.src = src; im.alt = alt || ""; im.draggable = false; if(cls){ im.className = cls; } return im; }
  function put(e, b){ e.style.left = b[0] * 100 + "%"; e.style.top = b[1] * 100 + "%"; e.style.width = b[2] * 100 + "%"; e.style.height = b[3] * 100 + "%"; return e; }
  function load(src){ if(!kept[src]){ kept[src] = new Promise(function(yes, no){ var im = new Image(); im.onload = function(){ yes(im); }; im.onerror = function(){ delete kept[src]; no(src); }; im.src = src; }); } return kept[src]; }
  function need(list, fn){ // when these pictures are here (or it has taken too long), go on
    var run = S.run, done = false, go = function(){ if(done || !S || S.run !== run) return; done = true; el.wait.classList.remove("on"); fn(); };
    var slow = setTimeout(function(){ if(!done && S && S.run === run){ el.wait.classList.add("on"); } }, 500); S.timers.push(slow, setTimeout(go, 12000));
    Promise.all(list.map(function(u){ return load(u).catch(quiet); })).then(go);
  }
  function later(fn, ms, wait){ var run = S.run; S.timers.push(setTimeout(function(){ if(S && S.run === run){ fn(); } }, calm && !wait ? Math.min(ms, 40) : ms)); }   // wait = as long as it says, even with moving pictures turned off
  function hush(){ S.run++; S.timers.forEach(clearTimeout); S.timers = []; el.wait.classList.remove("on"); }   // stop whatever was about to happen
  function move(e, frames, o, done){ if(calm || !e.animate){ if(done){ done(); } return null; } var run = S.run, a = e.animate(frames, o); a.onfinish = function(){ if(done && S && S.run === run){ done(); } }; return a; }
  function snug(p, box, big, small){ for(var f = big; f > small; f -= .04){ p.style.fontSize = f + "rem"; if(box.scrollHeight <= box.clientHeight + 1){ return; } } p.style.fontSize = small + "rem"; }   // the biggest letters that fit

  /* ---------- a picture with things on it, and a camera ---------- */
  function Stage(ratio, cls, cover){ var o = { ratio:ratio, cover:!!cover, k:1, x:.5, y:.5, big:1, box:null, fill:false, run:0, view:make("div", "cr-view " + cls), world:make("div", "cr-world") }; o.view.appendChild(o.world); return o; }
  function room(o){ var W = o.view.clientWidth, H = o.view.clientHeight, tall = W / H < o.ratio, w = tall === o.cover ? H * o.ratio : W; return { W:W, H:H, w:w, h:w / o.ratio }; }
  function draw(o){
    var b = room(o), w = b.w * o.k, h = b.h * o.k, x, y, R = Math.max(o.big, o.k); if(!b.W || !b.H) return;
    x = b.W / 2 - o.x * w; y = b.H / 2 - o.y * h; x = w > b.W ? clamp(x, b.W - w, 0) : (b.W - w) / 2; y = h > b.H ? clamp(y, b.H - h, 0) : (b.H - h) / 2; o.x = (b.W / 2 - x) / w; o.y = (b.H / 2 - y) / h;
    o.world.style.width = b.w * R + "px"; o.world.style.height = b.h * R + "px"; o.world.style.transform = "translate(" + x.toFixed(2) + "px," + y.toFixed(2) + "px) scale(" + (o.k / R).toFixed(5) + ")"; o.world.style.setProperty("--ik", (R / o.k).toFixed(5));   // (laid out at its biggest size, so it stays sharp)
  }
  function aim(o, box, ms, fill, done){ // point the camera at a part of the picture: all of it in view, or (fill) nothing around it
    var b = room(o), id = ++o.run, from = { w:1 / o.k, x:o.x, y:o.y }, k, to, t0; o.box = box; o.fill = !!fill; if(!b.W || !b.H){ if(done){ done(); } return; }
    k = box ? Math.max(1, (fill ? Math.max : Math.min)(b.W / (box[2] * b.w), b.H / (box[3] * b.h))) : 1; to = { w:1 / k, x:box ? box[0] + box[2] / 2 : .5, y:box ? box[1] + box[3] / 2 : .5 };
    if(!ms || calm){ o.k = o.big = k; o.x = to.x; o.y = to.y; draw(o); if(done){ done(); } return; }
    var hw = b.W / b.w / k / 2, hh = b.H / b.h / k / 2; to.x = hw < .5 ? clamp(to.x, hw, 1 - hw) : .5; to.y = hh < .5 ? clamp(to.y, hh, 1 - hh) : .5;
    o.big = Math.max(o.k, k); t0 = performance.now();
    (function step(){
      if(!S || o.run !== id) return; var t = clamp((performance.now() - t0) / ms, 0, 1), e = ease(t), w = from.w * Math.pow(to.w / from.w, e), s = Math.abs(from.w - to.w) < .002 ? e : (from.w - w) / (from.w - to.w);
      o.k = 1 / w; o.x = from.x + (to.x - from.x) * s; o.y = from.y + (to.y - from.y) * s; if(t >= 1){ o.big = k; } draw(o); if(t < 1){ requestAnimationFrame(step); } else if(done){ done(); }
    })();
  }
  function where(o, e){ var r = o.world.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
  function bubble(o, text, x, y, wait){ // something somebody shouts: x, y = where the tail points
    var b = make("div", "cr-cry"), i = make("span"), b2 = room(o), w, X, d; i.textContent = text; b.appendChild(i); b.style.left = x * 100 + "%"; b.style.top = y * 100 + "%"; o.world.appendChild(b);
    w = b.offsetWidth * S.big; X = b2.W / 2 + (x - o.x) * b2.w * o.k; d = (clamp(X, w / 2 + 13, b2.W - w / 2 - 13) - X) / S.big; b.style.setProperty("--dx", d + "px"); if(wait && !calm){ i.style.animationDelay = wait + "ms"; } return b;
  }
  function ring(o, x, y, label, fn){ var b = make("button", "cr-ring"); b.type = "button"; b.setAttribute("aria-label", label); b.style.left = x * 100 + "%"; b.style.top = y * 100 + "%"; b.addEventListener("click", function(e){ e.stopPropagation(); fn(); }); o.world.appendChild(b); return b; }
  function stageIn(o){ if(o.view.parentNode !== el.pics){ clear(); el.pics.appendChild(o.view); S.stage = o; draw(o); } }
  function clear(){ if(S.zoom){ S.zoom.destroy(); S.zoom = null; } S.zoomBox = null; if(S.snow){ S.snow = null; } S.stage = null; S.two = null; S.talk = null; el.pics.innerHTML = ""; }

  /* ---------- from one step to the next ---------- */
  function go(n, dir){
    hush(); if(n >= FLOW.length){ var f = S.finish; close(); f(); return; }
    var was = FLOW[S.n] && FLOW[S.n][0], k = FLOW[n][0], i = FLOW[n][1], fresh = was !== k || S.n < 0; S.n = n; S.went = performance.now(); root.dataset.part = k; root.dataset.step = i;
    if(fresh){ clear(); } if(fresh && k !== "book" && k !== "end"){ el.show.classList.remove("in"); void el.show.offsetWidth; el.show.classList.add("in"); }
    layout(); ({ map:mapStep, book:bookStep, photo:photoStep, fix:fixStep, both:bothStep, last:lastStep, end:bookStep })[k](i, dir, fresh);
    ahead(k);
  }
  function next(){ go(S.n + 1, 1); }
  function back(){ go(S.n - 1, -1); }
  function press(fn){ return function(){ if(!S || performance.now() - S.went < 350) return; S.went = performance.now(); fn(); }; }   // a quick double tap counts once, even when the second one lands on something new
  function ahead(k){ // get the next part's pictures while this one is on
    var L = k === "map" ? ["cover", "paper", "river"].concat(ORDER, "ice", "corner", "f1", "f2") : k === "book" ? ["photo", "photo2"] : k === "photo" ? ["night1", "nboat", "nflag", "nice", "night2"] : k === "fix" ? ["ferry", "under", "r0", "r1", "r2", "side", "true.jpg"] : [];
    if(S.got[k]) return; S.got[k] = 1; setTimeout(function(){ L.forEach(function(n){ load(url(n)).catch(quiet); }); }, 900);
  }
  function tell(o){ // the words under (or next to) the picture. o = { say, more, btns, him }
    el.words.textContent = o.say || ""; el.more.textContent = o.more || ""; el.more.classList.toggle("hidden", !o.more); el.face.classList.toggle("hidden", !o.him); if(o.btns){ keys(el.btns, o.btns); } fitTell();
  }
  function keys(box, L){ // the buttons, with a small one to go back
    box.innerHTML = ""; if(S.n > 0){ var b = button("cr-prev", "‹", press(back)); b.setAttribute("aria-label", BACK); box.appendChild(b); } L.forEach(function(q){ box.appendChild(button("btn " + (q[2] ? "btn-ghost" : "btn-primary"), q[0], press(q[1]))); }); box.classList.toggle("quiet", !L.length);
  }
  function fitTell(){ snug(el.words, el.said, root.classList.contains("low") ? 1.16 : root.classList.contains("below") ? 1.7 : S.big > 1 ? 1.9 : root.clientWidth > 700 ? 1.6 : 1.32, .92); }

  /* ---------- 1. the map ---------- */
  function smooth(P){ // a smooth line through the points, as many small steps, with how far along each one is
    var L = [], at = [], i, j, t, a, b, c, d, sum = 0; for(i = 0; i < P.length - 1; i++){ a = P[i - 1] || P[i]; b = P[i]; c = P[i + 1]; d = P[i + 2] || c; at.push(L.length);
      for(j = 0; j < 24; j++){ t = j / 24; L.push([0, 1].map(function(m){ return .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); })); } }
    L.push(P[P.length - 1]); at.push(L.length - 1); L[0][2] = 0; for(i = 1; i < L.length; i++){ sum += Math.hypot((L[i][0] - L[i - 1][0]) * WORLD, L[i][1] - L[i - 1][1]); L[i][2] = sum; }
    return { L:L, all:sum, stop:at.map(function(n){ return L[n][2] / sum; }), at:function(t){ var s = t * sum, i = 1, f; while(i < L.length - 1 && L[i][2] < s){ i++; } f = clamp((s - L[i - 1][2]) / (L[i][2] - L[i - 1][2] || 1), 0, 1); return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * f, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * f, Math.atan2(L[i][1] - L[i - 1][1], (L[i][0] - L[i - 1][0]) * WORLD)]; } };
  }
  var SHIP = '<svg viewBox="0 0 72 66" aria-hidden="true"><g stroke="#fbf3df" stroke-width="7" stroke-linejoin="round" fill="#fbf3df"><path d="M5 44L67 42C65 54 59 60 51 60H21C12 60 7 53 5 44Z"/><path d="M22 6C34 11 37 27 24 39ZM41 3C56 9 60 27 44 39ZM62 14L62 38 50 38Z"/></g><path d="M23 5V44M43 2V43M43 12L66 40" stroke="#5b3a1f" stroke-width="2.4" fill="none"/><path d="M5 44L67 42C65 54 59 60 51 60H21C12 60 7 53 5 44Z" fill="#8a5630"/><path d="M8 49C24 52 48 51 65 48" stroke="#e8c98d" stroke-width="2" fill="none"/><path d="M22 6C34 11 37 27 24 39Z" fill="#fffaf0"/><path d="M41 3C56 9 60 27 44 39Z" fill="#f4e6c6"/><path d="M62 14L62 38 50 38Z" fill="#e9d6ab"/><path d="M43 2L54 -1 43 -4Z" fill="#a83224"/></svg>';
  var CLOTH = '<svg viewBox="0 0 50 56" aria-hidden="true"><path d="M5 3V55" stroke="#fbf3df" stroke-width="7" stroke-linecap="round"/><path d="M6 5C17 1 27 9 46 5V31C27 35 17 27 6 31Z" fill="#fbf3df" stroke="#fbf3df" stroke-width="4" stroke-linejoin="round"/><path d="M5 3V55" stroke="#5b3a1f" stroke-width="3.2" stroke-linecap="round"/><g class="w"><path d="M6 5C17 1 27 9 46 5V14C27 18 17 10 6 14Z" fill="#1d1b1b"/><path d="M6 13.6C17 9.600 27 17.600 46 13.600V22.600C27 26.600 17 18.600 6 22.600Z" fill="#b5281e"/><path d="M6 22.200C17 18.200 27 26.200 46 22.200V31C27 35 17 27 6 31Z" fill="#e3b133"/></g></svg>';
  var DREAM = '<svg viewBox="0 0 220 170" aria-hidden="true"><g fill="#fffaf0"><ellipse cx="112" cy="70" rx="92" ry="54"/><circle cx="58" cy="52" r="36"/><circle cx="104" cy="34" r="34"/><circle cx="156" cy="46" r="36"/><circle cx="180" cy="82" r="30"/><circle cx="44" cy="88" r="28"/><circle cx="34" cy="134" r="12"/><circle cx="14" cy="156" r="7"/></g><path d="M84 28H128V66H84Z" fill="#fff" stroke="#8b7a58" stroke-width="2.500" transform="rotate(-5 106 46)"/><path d="M95 46L103 55 119 36" fill="none" stroke="#a83224" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M64 62H154L160 70H58Z" fill="#6d4726"/><path d="M80 63H138V67H80Z" fill="#22150a"/><path d="M60 70H158V114H60Z" fill="#8a5a32"/><path d="M84 80H134V87H84Z" fill="#1d1b1b"/><path d="M84 87H134V94H84Z" fill="#b5281e"/><path d="M84 94H134V101H84Z" fill="#e3b133"/></svg>';
  function buildMap(){
    var m = Stage(WORLD, "cr-map", true), w = m.world, i; w.appendChild(pic(url("map"), "cr-full", "An old-looking map of the Atlantic Ocean, with America on the left and Europe on the right")); m.de = put(pic(url("mapde"), "cr-de"), DE); w.appendChild(m.de);
    m.dots = ROUTE.map(function(r){ var T = r.t = r.t || smooth(r.p), D = []; for(i = 1; i < 46; i++){ var q = T.at(i / 46), d = make("i", "cr-dot"); d.style.left = q[0] * 100 + "%"; d.style.top = q[1] * 100 + "%"; w.appendChild(d); D.push(d); } return D; });
    m.pins = PINS.map(function(p){ var a = SPOT[p[0]], e = make("div", "cr-pin " + p[2]), s = make("span"); s.textContent = p[1]; e.appendChild(s); e.style.left = a[0] * 100 + "%"; e.style.top = a[1] * 100 + "%"; w.appendChild(e); return e; });
    m.city = CITIES.map(function(c, n){ var b = make("button", "cr-city" + (c[3] ? " left" : ""), CLOTH), s = make("span"); s.textContent = c[0]; b.appendChild(s); b.type = "button"; b.style.left = c[1] * 100 + "%"; b.style.top = c[2] * 100 + "%"; b.setAttribute("aria-label", "Raise the flag in " + c[0]); b.addEventListener("click", function(e){ if(!e.detail){ e.stopPropagation(); raise(n); } }); w.appendChild(b); return b; });   // (with a finger or a mouse, the nearest flag that is still down goes up)
    m.dream = make("div", "cr-dream", DREAM); m.dream.style.left = SPOT.philly[0] * 100 + "%"; m.dream.style.top = SPOT.philly[1] * 100 + "%"; w.appendChild(m.dream);
    m.ship = make("div", "cr-ship", "<div>" + SHIP + "</div>"); w.appendChild(m.ship); w.appendChild(make("div", "cr-dim"));
    m.view.addEventListener("click", function(e){ // a tap anywhere raises the nearest flag; on the ocean, it hurries the ship along
      if(!S || FLOW[S.n][0] !== "map") return; if(S.sail){ S.sail.t0 -= 1800; return; } if(FLOW[S.n][1] !== 4) return; var p = where(m, e), best = -1, d = 9; CITIES.forEach(function(c, n){ if(m.city[n].classList.contains("up")) return; var q = Math.hypot((c[1] - p[0]) * WORLD, c[2] - p[1]); if(q < d){ d = q; best = n; } }); if(best >= 0){ raise(best); } });
    return m;
  }
  function wake(m, r, t){ m.dots[r].forEach(function(d, i){ d.classList.toggle("on", (i + 1) / 46 <= t); }); }   // the dots behind the ship
  function shipAt(m, r, t){ var R = ROUTE[r], T = R.t, p = T.at(t), a = T.stop[R.sea[0]], z = T.stop[R.sea[1]], west = r === 0; m.ship.style.left = p[0] * 100 + "%"; m.ship.style.top = p[1] * 100 + "%"; m.ship.classList.toggle("on", t >= a - .001 && t <= z + .001); m.ship.firstChild.style.transform = (west ? "scaleX(-1) " : "") + "rotate(" + clamp((west ? Math.PI - (p[2] < 0 ? p[2] + 2 * Math.PI : p[2]) : p[2]) * 30, -12, 12).toFixed(1) + "deg)"; return p; }
  function mapStep(i, dir, fresh){
    need([url("map"), url("mapde")], function(){
      var m = S.map || (S.map = buildMap()), c = MAP[i], near = i >= 4; stageIn(m); m.world.dataset.at = i; S.sail = null;
      m.pins.forEach(function(p, n){ p.classList.toggle("on", PINS[n][3].indexOf(i) >= 0); }); wake(m, 0, i === 2 || i === 3 ? 1 : 0); wake(m, 1, 0); m.ship.classList.remove("on"); if(i === 2 || i === 3){ shipAt(m, 0, .975); }
      m.city.forEach(function(b){ b.classList.toggle("up", (i === 4 && dir < 0) || i > 4); b.classList.toggle("down", i === 6 || (i === 5 && calm)); b.disabled = i !== 4; });
      if(i === 0){ if(dir > 0 && fresh){ aim(m, AMERICA, 0); later(function(){ aim(m, GERMANY, 3400); }, 1500); } else { aim(m, GERMANY, 900); } }
      else if(i === 1){ aim(m, GERMANY, fresh || dir < 0 ? 0 : 700); } else if(i < 4){ aim(m, AMERICA, 900); } else { aim(m, CLOSE, i === 4 && dir > 0 ? 1700 : 0); }
      if(i === 5 && !calm){ m.city.forEach(function(b, n){ later(function(){ b.classList.add("down"); }, 900 + n * 420); }); }
      var on = i === 1 || i === 3 ? function(){ sail(i === 1 ? 0 : 1, next); } : next;
      tell({ say:c.say, more:near && i === 4 && dir > 0 ? c.more : "", btns:i === 4 && dir > 0 ? [] : [[c.go, on]] }); if(i === 4 && dir > 0){ later(function(){ keys(el.btns, [[c.go, next]]); fitTell(); }, 14000, true); }
    });
  }
  function raise(n){ // up goes a flag
    var m = S.map, b = m.city[n]; if(FLOW[S.n][1] !== 4 || b.classList.contains("up")) return; b.classList.add("up");
    if(m.city.every(function(q){ return q.classList.contains("up"); })){ el.more.classList.add("hidden"); keys(el.btns, [[MAP[4].go, next]]); fitTell(); }
  }
  function sail(r, done){ // across the ocean, with the camera right behind the ship
    var m = S.map, T = ROUTE[r].t, run = S.run, k0, x0, y0, D = 6400, me = S.sail = { t0:performance.now() }; if(calm){ done(); return; } keys(el.btns, []); m.run++; k0 = m.k; x0 = m.x; y0 = m.y; m.big = Math.max(m.k, 1.5); m.world.dataset.at = "sea"; m.pins.forEach(function(p){ p.classList.remove("on"); });
    (function step(){
      if(!S || S.run !== run || S.sail !== me) return; var t = clamp((performance.now() - me.t0) / D, 0, 1), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, p = shipAt(m, r, e), q = clamp(t * 5, 0, 1), out = clamp((1 - t) * 5, 0, 1), z = 1.12 + .3 * (1 - Math.min(q, out));
      wake(m, r, e); m.k = k0 + (z - k0) * q; m.x = x0 + (p[0] - x0) * q; m.y = y0 + (p[1] - y0) * q; draw(m); if(t < 1){ requestAnimationFrame(step); } else { S.sail = null; done(); }
    })();
  }

  /* ---------- 2. the storybook ---------- */
  var SUN = (function(){ var r = "", i, a, b, R; for(i = 0; i < 16; i++){ a = i * Math.PI / 8; R = i % 2 ? 82 : 96; b = .155; r += "M" + [a - b, a, a + b].map(function(q, j){ var d = j === 1 ? R : 56; return (100 + Math.sin(q) * d).toFixed(1) + " " + (100 - Math.cos(q) * d).toFixed(1); }).join("L") + "Z"; }
    return '<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="crSun" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".6" stop-color="#f6c755"/><stop offset="1" stop-color="#e79f37"/></radialGradient></defs><g fill="#fbf3df" stroke="#fbf3df" stroke-width="9" stroke-linejoin="round"><path d="' + r + '"/><circle cx="100" cy="100" r="50"/></g><path d="' + r + '" fill="#efb043"/><circle cx="100" cy="100" r="50" fill="url(#crSun)"/></svg>'; })();
  function bookStep(k, dir, fresh){
    var list = [url("cover"), url("paper"), url("river"), url("ice")].concat(ORDER.map(url));
    need(list, function(){
      if(k === "cover"){ S.open = S.opening = false; still(); el.spread.classList.remove("on"); el.closed.classList.add("on"); el.closed.classList.toggle("in", dir > 0); el.cover.style.transform = ""; el.cover.disabled = false; keys(el.shutBtns, [["Open the book", openBook]]); fitBook(); return; }
      if(k === "end" && fresh){ // the book again, open where we left it, and the page turns by itself
        S.open = true; el.closed.classList.remove("on"); el.spread.classList.add("on"); page("free", 0); S.keys.innerHTML = ""; if(calm){ page(k, 0); return; } later(function(){ turn(k, 1); }, 900); return; }
      if(!S.open || fresh){ S.open = true; el.closed.classList.remove("on"); el.spread.classList.add("on"); page(k, S.opening ? 1 : 0); S.opening = false; return; }
      turn(k, dir);
    });
  }
  function still(){ [el.cover, el.closed.firstChild].forEach(function(e){ if(e.getAnimations){ e.getAnimations().forEach(function(a){ a.cancel(); }); } }); }
  function openBook(){
    if(!S || S.opening) return; S.opening = true; el.cover.disabled = true; el.shutBtns.innerHTML = ""; el.closed.classList.remove("in");
    move(el.closed.firstChild, [{ transform:"none" }, { transform:S.wide ? "translateX(26%) scale(1.04)" : "translateX(6%) scale(1.05)" }], { duration:1150, easing:"ease-in-out", fill:"forwards" });
    move(el.cover, [{ transform:"rotateY(0deg)" }, { transform:"rotateY(-165deg)" }], { duration:1150, easing:"cubic-bezier(.5,.05,.35,1)", fill:"forwards" }, function(){ el.spread.classList.add("fade"); next(); setTimeout(function(){ el.spread.classList.remove("fade"); }, 600); });
  }
  function closeBook(then){
    hush(); still(); el.shutBtns.innerHTML = ""; el.closed.classList.remove("in"); el.closed.classList.add("on"); el.cover.disabled = true; el.spread.classList.remove("on"); S.open = false; fitBook(); if(calm){ then(); return; }
    move(el.closed.firstChild, [{ transform:S.wide ? "translateX(26%) scale(1.04)" : "translateX(6%) scale(1.05)" }, { transform:"none" }], { duration:1000, easing:"ease-in-out" });
    move(el.cover, [{ transform:"rotateY(-165deg)" }, { transform:"rotateY(0deg)" }], { duration:1000, easing:"cubic-bezier(.5,.05,.4,1)" }, function(){ later(then, 700); });
  }
  function page(k, dir){ // fill the open book: the picture, the words and the button
    var c = BOOK[k] || END, R = el.right, L = el.left, o = S.book = Stage(RIVER, "cr-scene"), w = o.world, boat = make("div", "cr-boat"), all = ORDER.slice(), anim = dir > 0, later2, btn = "Turn the page";
    R.innerHTML = ""; L.innerHTML = ""; R.dataset.page = L.dataset.page = k; R.appendChild(o.view); S.words = make("p", "cr-text"); S.more = make("p", "cr-do"); S.keys = make("div", "cr-keys"); L.appendChild(S.words); L.appendChild(S.more); L.appendChild(S.keys);
    var say = function(t, more){ S.words.textContent = t; S.more.textContent = more || ""; S.more.classList.toggle("hidden", !more); fitPage(); };
    var cut = function(n, wait){ var im = put(pic(url(n), "cr-cut" + (anim && wait >= 0 && !calm ? " pop" : "")), BOX[n]); im.style.zIndex = ORDER.indexOf(n) + 1; if(wait > 0){ im.style.animationDelay = wait + "ms"; } boat.appendChild(im); return im; };
    var river = pic(url("river"), "cr-full cr-river", "An icy river"); w.appendChild(river); w.appendChild(boat); o.floe = put(pic(url("ice"), "cr-cut cr-floe"), BOX.ice);
    if(k !== "sun" && k !== "free" && k !== "end"){ river.classList.add("gloom"); }
    draw(o);
    if(k === "once"){
      say(c.say); keys(S.keys, [[btn, next]]); c.cries.forEach(function(q, i){ bubble(o, q[0], q[1], q[2], dir > 0 ? 1500 + i * 800 : 0); });
    } else if(k === "one"){
      cut("hull", 500); cut("wash", 900); cut("greene", 1050); w.appendChild(o.floe); say(c.say); keys(S.keys, [[btn, next]]); if(anim){ aim(o, null, 0); later(function(){ aim(o, [.2, .42, .5, .5], 1500); }, 1500); } else { aim(o, [.2, .42, .5, .5], 0); }
    } else if(k === "crew"){
      var n = 0, full = dir <= 0, shout = null, add = function(){
        if(n > CREW.length || S.book !== o) return; if(shout){ shout.remove(); shout = null; } var q = CREW[n++]; anim = true;
        if(!q){ say(c.full); keys(S.keys, [[btn, next]]); fitPage(); o.view.classList.remove("tap"); return; }
        q.put.forEach(function(p, j){ cut(p, j * 160); }); shout = bubble(o, q.cry, q.x, q.y, 380); say(q.say);
      };
      ["hull", "wash", "greene"].forEach(function(p){ cut(p, -1); }); w.appendChild(o.floe);
      if(full){ CREW.forEach(function(q){ q.put.forEach(function(p){ cut(p, -1); }); }); say(c.full); keys(S.keys, [[btn, next]]); }
      else { say(c.say, c.more); keys(S.keys, [[c.go, add]]); fitPage(); o.view.classList.add("tap"); o.view.addEventListener("click", press(add)); }
    } else if(k === "ice"){
      all.forEach(function(p){ cut(p, -1); }); w.appendChild(o.floe); if(dir <= 0){ say(c.clear); keys(S.keys, [[btn, next]]); }
      else {
        boat.classList.add("rock"); var left = FLOES.length; say(c.say, c.more); keys(S.keys, []);
        var floes = FLOES.map(function(f){ var b = make("button", "cr-push"); b.type = "button"; b.setAttribute("aria-label", "Push the ice"); b.appendChild(pic(url(f[0]))); put(b, f.slice(1, 5)); var push = function(e){ if(e){ e.preventDefault(); e.stopPropagation(); } if(b.off || (e && e.type === "click" && performance.now() - (S.pushed || 0) < 500)) return; b.off = true; S.pushed = performance.now(); b.style.transform = "translate(" + f[5] + "%," + f[6] + "%) rotate(" + f[7] + "deg)"; b.classList.add("off"); bubble(o, "Crack!", clamp(f[1] + f[3] / 2, .12, .9), f[2] + f[4] * .35, 0).classList.add("crack"); if(--left === 0){ boat.classList.add("on"); later(function(){ say(c.clear); keys(S.keys, [[btn, next]]); fitPage(); boat.classList.remove("rock"); }, 900); } };
          b.addEventListener("pointerdown", push); b.addEventListener("click", push); w.appendChild(b); return { push:push, b:b, f:f }; });
        o.view.classList.add("tap"); o.view.addEventListener("click", function(e){ if(performance.now() - (S.pushed || 0) < 500) return; var p = where(o, e), best = null, d = 9; floes.forEach(function(q){ if(q.b.off) return; var r = Math.hypot(p[0] - q.f[1] - q.f[3] / 2, p[1] - q.f[2] - q.f[4] / 2); if(r < d){ d = r; best = q; } }); if(best){ best.push(); } });
      }
    } else if(k === "sun"){
      var box = put(make("div", "cr-sunbox"), [.12, .1, .6, .505]), sun = make("div", "cr-sun", SUN); box.appendChild(sun); w.insertBefore(box, boat); all.forEach(function(p){ cut(p, -1).classList.toggle("wave", p === "flag"); }); w.appendChild(o.floe); say(c.say); keys(S.keys, [[btn, next]]);
      if(anim && !calm){ river.classList.add("gloom"); later(function(){ river.classList.remove("gloom"); box.classList.add("up"); aim(o, [.13, .17, .66, .66], 3600); }, 1100); } else { box.classList.add("up"); aim(o, [.13, .17, .66, .66], 0); }
    } else if(k === "free"){
      all.forEach(function(p){ cut(p, -1); }); w.appendChild(o.floe); var real = put(pic(S.his, "cr-real", "Washington Crossing the Delaware by Emanuel Leutze"), REAL); w.appendChild(real); say(c.say); keys(S.keys, [[c.go, function(){ closeBook(next); }]]); if(anim && !calm){ later(function(){ real.classList.add("on"); }, 1300); } else { real.classList.add("on"); }
    } else { // The End
      all.forEach(function(p){ cut(p, -1); }); w.appendChild(o.floe); o.box = [.035, .035, .93, .93]; S.words.innerHTML = '<span>The</span> <span>End</span>'; S.more.classList.add("hidden"); L.insertBefore(make("div", "cr-curl", '<svg viewBox="0 0 220 34" aria-hidden="true"><path d="M110 17C92 -3 62 1 60 17C58 29 74 31 77 21M110 17C128 -3 158 1 160 17C162 29 146 31 143 21M56 18C40 26 22 24 6 16M164 18C180 26 198 24 214 16"/><circle cx="110" cy="17" r="4"/></svg>'), S.keys); keys(S.keys, [[c.go, function(){ closeBook(function(){ go(FLOW.length, 1); }); }]]); fitPage();
    }
  }
  function turn(k, dir){ // a page of the book turns over
    if(calm){ page(k, dir); return; } var wide = S.wide, leaf = make("div", "cr-leaf"), front = make("div", "cr-side"), rear = make("div", "cr-side rear"), under = null, on = dir > 0, oldL = el.left.cloneNode(true), oldR = el.right.cloneNode(true), D = wide ? 1050 : 850;
    [oldL, oldR].forEach(function(c){ Array.prototype.forEach.call(c.querySelectorAll("button"), function(b){ b.tabIndex = -1; }); }); page(k, dir); leaf.setAttribute("aria-hidden", "true");
    if(wide){ // forward: the picture side lifts and lands on the left, with the new words on its back
      front.appendChild(on ? oldR : el.right.cloneNode(true)); rear.appendChild(on ? el.left.cloneNode(true) : oldL); under = make("div", "cr-under " + (on ? "l" : "r")); under.appendChild(on ? oldL : oldR); el.spread.appendChild(under);
    } else { front.appendChild(on ? oldR : el.right.cloneNode(true)); front.appendChild(on ? oldL : el.left.cloneNode(true)); }
    leaf.appendChild(front); leaf.appendChild(rear); el.spread.appendChild(leaf); front.appendChild(make("i", "cr-shade"));
    var F = [{ transform:"rotateY(0deg)" }, { transform:"rotateY(-180deg)" }], end = function(){ leaf.remove(); if(under){ under.remove(); } }; if(!on){ F.reverse(); } S.leaf = end;
    var a = leaf.animate(F, { duration:D, easing:"cubic-bezier(.42,.05,.4,1)" }); a.onfinish = end; a.oncancel = end; front.lastChild.animate(on ? [{ opacity:0 }, { opacity:.5 }] : [{ opacity:.5 }, { opacity:0 }], { duration:D / 2, fill:"both", delay:on ? 0 : D / 2 });
  }
  function fitBook(){
    var W = el.book.clientWidth, H = el.book.clientHeight, wide = S.wide, w, h; if(!W || !H) return; if(wide){ w = Math.min((W - 40) / 2, 760); h = Math.min(H - 14, w * 1.16); } else { w = Math.min(W - 22, 760); h = Math.min(H - 16, w * 1.8); }
    el.spread.style.width = Math.floor(wide ? w * 2 : w) + "px"; el.spread.style.height = Math.floor(h) + "px"; el.spread.style.setProperty("--per", Math.round((wide ? w : w * 1.4) * 3.2) + "px"); fitPage();
    var room2 = root.classList.contains("low") && wide ? H - 24 : H - 54 - 44, cw = Math.min((W - 60) * (wide ? .46 : .94), room2 * .8, 620); el.closed.firstChild.style.width = Math.floor(cw) + "px"; el.closed.firstChild.style.height = Math.floor(cw * 1.25) + "px";
  }
  function fitPage(){
    if(!S.book || !el.spread.classList.contains("on")) return; var o = S.book, R = el.right, W = el.spread.clientWidth, H = el.spread.clientHeight, pw = S.wide ? W / 2 : W, last = el.left.dataset.page === "end", m = last ? Math.round(pw * .085) : pw < 420 ? 8 : 18, w = pw - m * 2, h = w / RIVER, most = S.wide ? H - m * 2 : H * .56; if(!W || !H) return;
    if(h > most){ h = most; w = h * RIVER; } o.view.style.width = Math.floor(w) + "px"; o.view.style.height = Math.floor(h) + "px"; R.style.height = S.wide ? "" : Math.floor(h + (last ? m * 2 : m)) + "px"; R.style.paddingTop = S.wide ? "" : m + "px"; el.spread.style.setProperty("--rh", S.wide ? "0px" : "-" + (R.style.height || "0px"));
    aim(o, o.box, 0, o.fill); if(!last){ snug(S.words, el.left, pw < 420 ? 1.42 : S.wide ? (H < 400 ? 1.32 : 1.9) : 2, .95); }
  }

  /* ---------- 3. the photograph ---------- */
  function zoomer(src, o){ // a picture to zoom into. o = { fill, max, taps(x, y, reach), ready(v) }
    var box = S.zoomBox = make("div", "cr-zoom", '<div id="crossingZoom"></div>'), v, c, k = make("div", "zoom-keys"), run; el.pics.appendChild(box); if(typeof OpenSeadragon === "undefined" || !S.config){ box.appendChild(pic(src, "cr-plain")); if(o.ready){ o.ready(null); } return null; }
    c = S.config("crossingZoom"); c.showNavigator = false; c.homeFillsViewer = !!o.fill; c.maxZoomPixelRatio = o.max || 3; c.minZoomImageRatio = 1; c.silenceMultiImageWarnings = true; v = S.zoom = OpenSeadragon(c); run = v;
    [["Zoom in", 2, "M12 5v14M5 12h14"], ["Zoom out", .5, "M5 12h14"], ["See the whole picture", 0, "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"]].forEach(function(z){ var b = make("button", "", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + z[2] + '"/></svg>'); b.type = "button"; b.setAttribute("aria-label", z[0]); b.addEventListener("click", function(){ var p = v.viewport, h = p.getHomeZoom(), t = Math.min(p.getMaxZoom(), p.getZoom() * z[1]); if(t <= h * 1.05){ p.goHome(); return; } p.zoomTo(t); p.applyConstraints(); }); k.appendChild(b); });
    box.appendChild(k); v.zoomKeys = k; v.addHandler("update-viewport", function(){ var p = v.viewport, z = p.getZoom(), w = z <= p.getHomeZoom() * 1.03; k.children[0].disabled = z >= p.getMaxZoom() * .99; k.children[1].disabled = w; k.children[2].style.visibility = w ? "hidden" : ""; });
    v.addHandler("open", function(){ if(!S || S.zoom !== run) return; v.viewport.goHome(true); if(o.ready){ o.ready(v); } }); v.addHandler("resize", function(){ setTimeout(function(){ if(S && S.zoom === run && v.world.getItemAt(0)){ if(v.look){ lookAt(v, v.look, true); } else if(!v.moved){ v.viewport.goHome(true); } } }, 0); });
    ["canvas-drag", "canvas-pinch", "canvas-scroll"].forEach(function(n){ v.addHandler(n, function(){ v.moved = true; }); }); if(o.taps && S.taps){ S.taps(v, o.taps); }
    v.open(/\.dzi$/.test(src) ? src : { type:"image", url:src }); return v;
  }
  function lookAt(v, b, now){ // show this part of it: a box, or something that makes one for a screen of this shape
    var it = v.world.getItemAt(0), z = it.getContentSize(), c = v.viewport.getContainerSize(); v.look = b; if(typeof b === "function"){ b = b(c.x / c.y); }
    v.viewport.fitBounds(it.imageToViewportRectangle(new OpenSeadragon.Rect(b[0] * z.x, b[1] * z.y, b[2] * z.x, b[3] * z.y)), !!now || calm);
  }
  function photo(then){ // the photograph, with a sharper piece laid over the part around him
    return zoomer(url("photo"), { fill:true, max:2.4, taps:function(x, y, reach){ if(S.seek){ S.seek(x, y, reach); } }, ready:function(v){ if(v){ v.addTiledImage({ tileSource:{ type:"image", url:url("photo2") }, x:NEAR[0], y:NEAR[1] * PH, width:NEAR[2] }); } then(v); } });
  }
  function photoStep(k, dir, fresh){
    if(k === "find"){ need([url("photo")], function(){ clear(); S.miss = 0; tell({ say:PHOTO.ask, more:PHOTO.tap, btns:[] }); photo(function(v){ S.seek = function(x, y, reach){
        var far = function(f){ return Math.hypot(x - f[0], (y - f[1]) * PH); }, d = far(FACE); if(d < .038 + reach && d < far(BESIDE[0]) && d < far(BESIDE[1])){ S.seek = null; next(); return; } S.miss++; el.more.textContent = S.miss > 1 ? PHOTO.hint : PHOTO.miss; if(S.miss === 2){ keys(el.btns, [[SHOW, function(){ S.seek = null; next(); }, 1]]); } fitTell(); }; if(!v){ keys(el.btns, [["Next", next]]); } }); later(function(){ if(S.miss < 2){ keys(el.btns, [[SHOW, function(){ S.seek = null; next(); }, 1]]); fitTell(); } }, 25000, true); }); return; }
    him(PHOTO.talk[k], dir, fresh || !S.zoom);
  }
  function himAt(a){ // the part around him: he stays in the middle, with room for what he says, and on a wide screen it comes closer rather than run off the edge
    var h = Math.min(NEAR[3] * PH, 2 * (1 - FACE[0]) / a), w = Math.max(NEAR[2], h * a); return [FACE[0] - w / 2, FACE[1] - .544 * h / PH, w, h / PH];
  }
  function him(c, dir, fresh){ // he talks to you
    need([url("photo"), url("photo2")], function(){
      var say = function(v){ if(v){ lookAt(v, himAt, fresh); v.setMouseNavEnabled(false); v.zoomKeys.classList.add("hidden"); } var wait = fresh || S.talk ? 250 : 1300; if(S.talk){ S.talk.remove(); } var b = S.talk = make("div", "cr-him"), i = make("div"), p = make("p"); p.textContent = c.him; i.appendChild(p); b.appendChild(i); if(!calm){ i.style.animationDelay = wait + "ms"; } el.pics.appendChild(b); fitHim(); };
      S.seek = null; tell({ say:c.say, btns:[[c.go, next]] }); if(fresh){ clear(); photo(say); } else { say(S.zoom); }
    });
  }
  function fitHim(){ if(S.talk){ var i = S.talk.firstChild, p = i.firstChild, H = S.talk.clientHeight; for(var f = root.clientWidth > 700 && !root.classList.contains("low") ? 1.9 : 1.42; f > .9; f -= .04){ p.style.fontSize = f + "rem"; if(i.offsetHeight <= H){ break; } } } }

  /* ---------- 4. fix the painting ---------- */
  function buildFix(){
    var o = Stage(NIGHT, "cr-fix"), w = o.world, add = function(n, cls, box){ var im = pic(url(n), cls); if(box){ put(im, box); } else { im.classList.add("cr-full"); } w.appendChild(im); return im; };
    add("night1", "cr-n1"); add("night2", "cr-n2"); add("nflag", "cr-nflag", N.nflag); var small = o.small = make("div", "cr-small"); w.appendChild(small); [["nboat", N.nboat], ["nice", N.nice]].forEach(function(q){ small.appendChild(put(pic(url(q[0]), "cr-" + q[0]), q[1])); });
    add("ferry", "cr-ferry", N.ferry); var b = o.boat = make("div", "cr-long"), men = make("div", "cr-men"); w.appendChild(b); ["under", "r0", "r1", "r2", "side"].forEach(function(n){ (n.charAt(0) === "r" ? men : b).appendChild(put(pic(url(n), "cr-b-" + n), N[n])); if(n === "under"){ b.appendChild(men); } });
    LAMPS.forEach(function(l, i){ var g = make("i", "cr-lamp"); g.style.left = l[0] * 100 + "%"; g.style.top = l[1] * 100 + "%"; g.style.width = g.style.paddingBottom = 22 * Math.sqrt(l[2]) + "%"; g.style.setProperty("--a", l[2]); g.style.animationDelay = -i * .7 + "s"; (i < 3 ? b : w).appendChild(g); if(i === 3){ g.classList.add("far"); } });
    o.day = pic(S.his, "cr-full cr-day", "Washington Crossing the Delaware by Emanuel Leutze"); w.appendChild(o.day);
    o.view.addEventListener("click", function(e){ if(!S || !S.hit) return; var p = where(o, e), z = S.hit.zone; if(p[0] > z[0] && p[0] < z[2] && p[1] > z[1] && p[1] < z[3]){ S.hit.fn(); } else if(S.hit.ring){ var r = S.hit.ring; r.classList.remove("nudge"); void r.offsetWidth; r.classList.add("nudge"); } }); return o;
  }
  function target(x, y, zone, label, fn){ var o = S.fix; if(S.hit && S.hit.ring){ S.hit.ring.remove(); } S.hit = null; if(!fn) return; var once = function(){ var h = S.hit; if(!h) return; h.ring.remove(); S.hit = null; fn(); }; S.hit = { zone:zone, fn:once, ring:ring(o, x, y, label, once) }; }
  function look(n){ var c = S.fix.world.classList; ["night", "noflag", "flat", "long", "sit"].forEach(function(k, i){ c.toggle(k, i < 4 ? n > i : false); }); if(n > 0){ snow(); } else { S.snow = null; } }   // how much is fixed so far
  function fixStep(i, dir, fresh){
    var list = [S.his, url("night1"), url("nboat"), url("nflag"), url("nice"), url("night2")]; if(i >= 2){ ["ferry", "under", "r0", "r1", "r2", "side"].forEach(function(n){ list.push(url(n)); }); }
    need(list, function(){
      var o = S.fix || (S.fix = buildFix()), c = FIX[i], done = dir < 0; stageIn(o); target(); smaller(); Array.prototype.forEach.call(o.world.querySelectorAll(".cr-cry"), function(b){ b.remove(); }); look(i + (done ? 1 : 0)); aim(o, null, fresh ? 0 : 900);
      if(done){ tell({ him:1, say:i === 3 ? c.found : c.after, btns:[["Next", next]] }); return; }
      tell({ him:1, say:c.ask, more:c.tap, btns:[] });
      var near = [null, [.36, .04, .42, .62], [.02, .5, .62, .5], null][i]; if(near){ aim(o, near, fresh ? 0 : 1100); }
      var after = function(ms){ el.btns.innerHTML = ""; if(near){ later(function(){ aim(o, null, 1300); }, ms - 700); } later(function(){ tell({ him:1, say:c.after, btns:[["Next", i === 3 ? seek : next]] }); }, ms); };
      if(i === 0){ target(.28, .2, [-1, -1, 2, .47], "Turn out the light", function(){ look(1); after(1900); }); }
      else if(i === 1){ target(.59, .3, [.44, -1, .8, .52], "Take the flag down", function(){ look(2); after(2100); }); }
      else if(i === 2){ target(.4, .845, [-1, .52, 2, 2], "Fix the ice", function(){ look(3); after(2500); }); }
      else if(i === 3){ target(.55, .62, [.08, .2, 1, 1], "Get the real boat", function(){ look(4); after(3300); }); }
      else { aim(o, [.06, .44, .52, .42], 1100); target(.4, .665, [-1, .3, 2, 2], "Everybody sit!", function(){
          o.world.classList.add("sit"); el.btns.innerHTML = ""; c.brr.forEach(function(b, n){ bubble(o, b[0], b[1], b[2], 600 + n * 420); }); later(function(){ tell({ him:1, say:c.wet, more:c.up, btns:[] }); target(.4, .7, [-1, .3, 2, 2], "Everybody up!", function(){ Array.prototype.forEach.call(o.world.querySelectorAll(".cr-cry"), function(b){ b.remove(); }); o.world.classList.remove("sit"); after(1100); }); }, 1700); }); }
      function seek(){ // where's Washington?
        hush(); var miss = 0, v, ok = function(){ S.seek = null; if(v){ lookAt(v, [.3, .5, .235, .27]); v.zoomKeys.classList.add("hidden"); v.setMouseNavEnabled(false); spot(v); } tell({ him:1, say:c.found, btns:[["Next", next]] }); };
        tell({ him:1, say:c.find, more:c.tip, btns:[] }); need([url("true.jpg")], function(){ S.snow = null; v = zoomer(url("true.jpg"), { max:3, taps:function(x, y, reach){ if(!S.seek) return; if(Math.hypot(x - HERE[0], (y - HERE[1]) / NIGHT) < .036 + reach){ ok(); return; } miss++; tell({ him:1, say:c.miss[(miss - 1) % 2], more:miss > 1 ? c.hint : c.tip, btns:miss > 1 ? [[SHOW, ok, 1]] : [] }); } }); S.seek = true; if(!v){ ok(); } }); later(function(){ if(S.seek && miss < 2){ keys(el.btns, [[SHOW, ok, 1]]); fitTell(); } }, 25000, true);
      }
    });
  }
  function spot(v){ var z = v.world.getItemAt(0).getContentSize(), e = make("div", "cr-spot"); v.addOverlay({ element:e, location:v.world.getItemAt(0).imageToViewportRectangle(new OpenSeadragon.Rect((HERE[0] - .05) * z.x, HERE[1] * z.y - .056 * z.x, .1 * z.x, .1 * z.x)) }); }
  function snow(){ // a snowstorm, blowing sideways
    if(S.snow) return; var c = make("canvas", "cr-snow"), g = c.getContext("2d"), F = [], me = S.snow = { c:c }, last = 0, i, W = 0, H = 0, d = 1; el.pics.appendChild(c); for(i = 0; i < 190; i++){ F.push([Math.random(), Math.random(), .35 + Math.random() * Math.random() * 1.1]); }
    (function step(now){
      if(!S || S.snow !== me){ c.remove(); return; } if(!calm){ requestAnimationFrame(step); } if(now - last < 30 && last) return; var dt = last ? Math.min(.08, (now - last) / 1000) : 0; last = now || 1; var o = S.fix, b = o && room(o); if(!b || !b.W) return;
      var ww = Math.min(b.W, b.w * o.k), hh = Math.min(b.H, b.h * o.k), x0 = (b.W - ww) / 2, y0 = (b.H - hh) / 2, n = clamp(Math.round(ww * hh / 1300), 70, F.length); d = Math.min(2, window.devicePixelRatio || 1); if(Math.abs(W - ww) > .5 || Math.abs(H - hh) > .5){ W = ww; H = hh; c.width = Math.round(W * d); c.height = Math.round(H * d); c.style.left = x0 + "px"; c.style.top = y0 + "px"; c.style.width = W + "px"; c.style.height = H + "px"; }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = "round"; g.strokeStyle = "#e6eefc"; var u = Math.sqrt(W * H) / 560; for(i = 0; i < n; i++){ var f = F[i], s = f[2], v = 210 * s * u * dt; f[1] += v / H; f[0] -= v * .42 / W; if(f[1] > 1.04){ f[1] = -.04; f[0] = Math.random() * 1.3; } if(f[0] < -.04){ f[0] += 1.1; } g.globalAlpha = .16 + s * .4; g.lineWidth = Math.max(.8, 1.7 * s * u); g.beginPath(); g.moveTo(f[0] * W, f[1] * H); g.lineTo(f[0] * W + 3.6 * s * u, f[1] * H - 8.6 * s * u); g.stroke(); }
    })(0);
  }

  /* ---------- 5. his and the true one ---------- */
  function bothStep(i, dir, fresh){
    var c = BOTH[i]; smaller(); if(fresh || !S.two){ clear(); var T = S.two = make("div", "cr-two"); [S.his, url("true.jpg")].forEach(function(src, n){ var f = make("button", "cr-half"), b = make("span", "cr-frame"), t = make("span", "cr-name"); f.type = "button"; f.setAttribute("aria-label", NAMES[n] + ". See it bigger"); t.textContent = NAMES[n]; b.appendChild(pic(src, "", "")); b.appendChild(make("i", "cr-plus", '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M10.500 7.500v6M7.500 10.500h6"/></svg>')); f.appendChild(b); f.appendChild(t); f.addEventListener("click", function(){ bigger(n); }); T.appendChild(f); });
      T.addEventListener("touchstart", function(e){ if(e.touches.length === 2){ e.preventDefault(); var y = (e.touches[0].clientY + e.touches[1].clientY) / 2, x = (e.touches[0].clientX + e.touches[1].clientX) / 2, r = T.lastChild.getBoundingClientRect(); bigger(S.wide ? (x > r.left ? 1 : 0) : (y > r.top ? 1 : 0)); } }, { passive:false }); el.pics.appendChild(T); }
    tell({ say:c.say, btns:[[c.go, next]] }); fitTwo();
  }
  function smaller(){ if(S.zoom){ S.zoom.destroy(); S.zoom = null; } if(S.zoomBox){ S.zoomBox.remove(); S.zoomBox = null; } if(S.two){ S.two.classList.remove("hidden"); } }
  function bigger(n){ // one of them, big, to zoom into
    if(S.zoom || !S.two) return; S.two.classList.add("hidden"); zoomer(n ? url("true.jpg") : S.tiles || S.his, { max:n ? 3 : 1.5 }); var box = S.zoomBox, t = make("div", "cr-tag"); t.textContent = NAMES[n]; box.appendChild(t);
    box.appendChild(button("btn btn-ghost cr-both", "See both", function(){ smaller(); fitTwo(); }));
  }
  function fitTwo(){ if(!S.two) return; var W = el.pics.clientWidth, H = el.pics.clientHeight, side = S.wide, cap = 34, w = side ? Math.min((W - 40) / 2, (H - cap - 8) * NIGHT) : Math.min(W - 24, (H / 2 - cap - 14) * NIGHT); Array.prototype.forEach.call(S.two.children, function(f){ f.firstChild.style.width = Math.floor(w) + "px"; f.firstChild.style.height = Math.floor(w / NIGHT) + "px"; }); }

  /* ---------- 6. one more little lie ---------- */
  function lastStep(i, dir, fresh){ him(LAST[i], dir, fresh || !S.zoom); }

  /* ---------- where everything goes, for any size of screen ---------- */
  function layout(){
    if(!S) return; var W = root.clientWidth, H = root.clientHeight, wide = W > H * 1.12 && W > 560, low = H < 460, k = FLOW[Math.max(0, S.n)][0], side; if(!W || !H) return;
    side = wide && k !== "both" && (low || Math.min(W * .63 - 20, (H - 20) * NIGHT) > Math.min(W - 20, (H - 250) * NIGHT)); S.wide = wide; S.big = W > 700 && H > 600 ? 1.45 : 1; root.style.setProperty("--big", S.big); root.classList.toggle("large", S.big > 1); root.classList.toggle("wide", wide); root.classList.toggle("low", low); root.classList.toggle("side", side); root.classList.toggle("below", wide && !side); root.classList.toggle("narrow", !wide && W < 480);
    if(k === "book" || k === "end"){ if(S.leaf){ S.leaf(); } fitBook(); return; } if(S.stage && !S.sail){ aim(S.stage, S.stage.box, 0, S.stage.fill); } fitTwo(); fitTell(); fitHim();
  }
  function build(r){
    root = r; if(r.firstChild) return; var st = make("style"); st.textContent = CSS; document.head.appendChild(st);
    var top = make("div", "topbar cr-top"); el.progress = make("div", "find-progress"); top.appendChild(el.progress); top.appendChild(button("quit", "✕ Quit", function(){ var q = S && S.quit; close(); if(q){ q(); } }));
    el.show = make("div", "cr-show"); el.pics = make("div", "cr-pics"); var t = make("div", "cr-tell"); el.said = make("div", "cr-said"); el.face = make("div", "cr-face hidden"); var im = pic(url("photo2"), "", ""); el.face.appendChild(im); var ww = make("div", "cr-lines"); el.words = make("p", "cr-words"); el.words.setAttribute("aria-live", "polite"); el.more = make("p", "cr-more hidden"); el.more.setAttribute("aria-live", "polite"); ww.appendChild(el.words); ww.appendChild(el.more); el.said.appendChild(el.face); el.said.appendChild(ww); el.btns = make("div", "cr-btns"); t.appendChild(el.said); t.appendChild(el.btns); el.show.appendChild(el.pics); el.show.appendChild(t);
    el.book = make("div", "cr-book"); el.closed = make("div", "cr-closed", '<div class="cr-shut"><div class="cr-back"></div><div class="cr-block"></div></div>'); el.cover = make("button", "cr-cover"); el.cover.type = "button"; el.cover.setAttribute("aria-label", "Open the book"); el.cover.appendChild(pic(url("cover"), "", "Across the Icy River, a story by Emanuel Leutze")); el.cover.appendChild(make("i")); el.cover.addEventListener("click", press(openBook)); el.closed.firstChild.appendChild(el.cover); el.shutBtns = make("div", "cr-btns"); el.closed.appendChild(el.shutBtns);
    el.spread = make("div", "cr-spread"); el.right = make("div", "cr-right"); el.left = make("div", "cr-left"); el.left.setAttribute("aria-live", "polite"); el.spread.appendChild(el.right); el.spread.appendChild(el.left); el.book.appendChild(el.closed); el.book.appendChild(el.spread); el.wait = make("div", "cr-wait"); el.wait.textContent = WAIT;
    [top, el.show, el.book, el.wait].forEach(function(n){ r.appendChild(n); }); window.addEventListener("resize", layout); r.addEventListener("click", quiet);
    document.addEventListener("keydown", function(e){ if(S && root.classList.contains("active") && !e.target.closest("input,textarea")){ if(e.key === "ArrowRight"){ var b = root.querySelector(root.dataset.part === "book" || root.dataset.part === "end" ? (S.open ? ".cr-left .btn" : ".cr-closed .btn") : ".cr-tell .btn"); if(b && (!S.zoom || !S.zoom.isMouseNavEnabled())){ b.click(); } } else if(e.key === "ArrowLeft" && S.n > 0 && (!S.zoom || !S.zoom.isMouseNavEnabled()) && !S.sail){ press(back)(); } } });
  }

  /* o = { root, his (the painting), tiles (its deep zoom), config(id) and taps(viewer, fn) (the app's own zooming and tapping), label, calm, finish(), quit() } */
  function open(o){
    build(o.root); calm = !!o.calm; S = { n:-1, run:0, timers:[], got:{}, his:o.his, tiles:o.tiles, config:o.config, taps:o.taps, finish:o.finish || quiet, quit:o.quit || quiet }; el.progress.textContent = o.label || ""; el.pics.innerHTML = ""; el.spread.classList.remove("on"); el.closed.classList.remove("on"); go(o.at || 0, 1);
  }
  function close(){ if(!S) return; hush(); if(S.zoom){ S.zoom.destroy(); } if(S.leaf){ S.leaf(); } el.pics.innerHTML = ""; el.right.innerHTML = ""; el.left.innerHTML = ""; el.btns.innerHTML = ""; el.spread.classList.remove("on"); el.closed.classList.remove("on"); S = null; }
  window.Crossing = { open:open, close:close, peek:function(){ return S; }, go:function(n){ go(n, 1); }, flow:FLOW };

  /* ---------- how it looks ---------- */
  var CSS = [
    "#crossing.active{display:flex;flex-direction:column;overflow:hidden;user-select:none;-webkit-user-select:none;} #crossing,#crossing button{touch-action:manipulation;-webkit-tap-highlight-color:transparent;} #crossing img{-webkit-touch-callout:none;}",
    "#crossing .cr-top{justify-content:space-between;min-height:56px;padding:12px 16px 6px;width:100%;z-index:20;flex:0 0 auto;} #crossing .quit{top:9px;right:12px;}",
    ".cr-show{flex:1 1 0;min-height:0;display:flex;flex-direction:column;} .cr-show.in{animation:crfade .6s ease both;} .cr-pics{flex:1 1 0;min-height:0;min-width:0;position:relative;overflow:hidden;} #crossing[data-part=book] .cr-show,#crossing[data-part=end] .cr-show,#crossing:not([data-part=book]):not([data-part=end]) .cr-book{display:none;} @keyframes crfade{from{opacity:0;}}",
    ".cr-view{position:absolute;inset:0;overflow:hidden;} .cr-world{position:absolute;left:0;top:0;transform-origin:0 0;} .cr-world img{position:absolute;display:block;pointer-events:none;max-width:none;} .cr-full{left:0;top:0;width:100%;height:100%;}",
    // the words and the buttons
    ".cr-tell{flex:0 0 auto;height:clamp(232px,33.500vh,340px);display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px 18px calc(14px + env(safe-area-inset-bottom));} .cr-said{flex:1 1 0;min-height:0;width:100%;max-width:640px;display:flex;align-items:center;justify-content:center;gap:14px;overflow:hidden;} .cr-lines{min-width:0;} .cr-words{margin:0;font-family:var(--serif);line-height:1.36;text-align:center;text-wrap:balance;} .cr-more{margin:.5em 0 0;font-family:var(--serif);font-size:1.12rem;line-height:1.25;color:var(--gold-bright);text-align:center;text-wrap:balance;}",
    ".cr-face{flex:0 0 auto;width:74px;height:74px;margin:4px 2px 4px 5px;border-radius:50%;overflow:hidden;position:relative;box-shadow:0 0 0 3px var(--gold),0 6px 18px -6px #000;} .cr-face img{position:absolute;width:430%;max-width:none;left:-169%;top:-231%;} .cr-face:not(.hidden)+.cr-lines .cr-words,.cr-face:not(.hidden)+.cr-lines .cr-more{text-align:left;}",
    ".cr-btns,.cr-keys{flex:0 0 auto;display:flex;align-items:center;justify-content:center;gap:10px;min-height:54px;} .cr-btns.quiet::after,.cr-keys.quiet::after{content:'';width:150px;} .cr-btns .btn{min-width:150px;white-space:nowrap;} .cr-prev{width:48px;height:48px;border-radius:50%;border:1.5px solid var(--foam-faint);color:var(--foam-dim);font-size:1.7rem;line-height:1;padding:0 3px 5px 0;flex:0 0 auto;} @media (hover:hover){.cr-prev:hover{border-color:var(--gold);color:var(--gold-bright);}}",
    ".cr-wait{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:30;padding:10px 22px;border-radius:999px;background:rgba(10,14,16,.86);font-family:var(--serif);font-style:italic;opacity:0;pointer-events:none;transition:opacity .3s;} .cr-wait.on{opacity:1;}",
    // the map
    ".cr-map{background:#cdbb8e;} .cr-de{opacity:0;transition:opacity .9s ease;-webkit-mask-image:radial-gradient(closest-side,#000 86%,transparent);mask-image:radial-gradient(closest-side,#000 86%,transparent);} .cr-world[data-at='4'] .cr-de,.cr-world[data-at='5'] .cr-de,.cr-world[data-at='6'] .cr-de{opacity:1;}",
    ".cr-dim{position:absolute;inset:0;background:#26303c;opacity:0;mix-blend-mode:multiply;pointer-events:none;transition:opacity 2.6s ease;} .cr-world[data-at='5'] .cr-dim,.cr-world[data-at='6'] .cr-dim{opacity:.72;}",
    ".cr-dot{position:absolute;width:7px;height:7px;margin:-3.500px;border-radius:50%;background:#a83224;opacity:0;transform:scale(calc(var(--ik,1)*var(--big,1)));transition:opacity .3s;} .cr-dot.on{opacity:.9;}",
    ".cr-pin{position:absolute;width:0;height:0;opacity:0;transform:scale(calc(var(--ik,1)*var(--big,1)));transition:opacity .5s ease;pointer-events:none;} .cr-pin.on{opacity:1;} .cr-pin::before{content:'';position:absolute;left:-8px;top:-8px;width:16px;height:16px;border-radius:50%;background:#a83224;border:3px solid #fbf3df;box-shadow:0 2px 5px rgba(40,24,8,.6);} .cr-pin span{position:absolute;white-space:nowrap;padding:3px 11px 4px;border-radius:9px;background:#fbf3df;color:#3a2817;font-family:var(--serif);font-size:1rem;font-weight:600;line-height:1.25;box-shadow:0 2px 7px rgba(40,24,8,.45);} .cr-pin.e span{left:15px;top:0;transform:translateY(-50%);} .cr-pin.w span{right:17px;top:0;transform:translateY(-50%);} .cr-pin.n span{bottom:15px;left:0;transform:translateX(-50%);} .cr-pin.s span{top:15px;left:0;transform:translateX(-50%);}",
    ".cr-ship{position:absolute;width:0;height:0;opacity:0;transition:opacity .4s;pointer-events:none;transform:scale(calc(var(--ik,1)*var(--big,1)));} .cr-ship.on{opacity:1;} .cr-ship>div{position:absolute;left:-31px;top:-50px;width:62px;height:57px;transform-origin:50% 88%;} .cr-ship svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 4px 4px rgba(40,24,8,.45));} .has-motion .cr-ship svg{animation:crsea 1.9s ease-in-out infinite alternate;transform-origin:50% 90%;} @keyframes crsea{from{transform:rotate(-4deg) translateY(1px);}to{transform:rotate(5deg) translateY(-2px);}}",
    ".cr-dream{position:absolute;width:0;height:0;transform:scale(calc(var(--ik,1)*var(--big,1)));pointer-events:none;} .cr-dream svg{position:absolute;left:14px;bottom:26px;width:min(216px,47vw,39vh);height:auto;overflow:visible;filter:drop-shadow(0 6px 12px rgba(40,24,8,.4));opacity:0;transform:scale(.3);transform-origin:4% 98%;} .cr-world[data-at='3'] .cr-dream svg{opacity:1;transform:none;} .has-motion .cr-world[data-at='3'] .cr-dream svg{transition:transform .8s .5s cubic-bezier(.3,1.5,.5,1),opacity .4s .5s;}",
    "#crossing .cr-city{position:absolute;width:0;height:0;padding:0;opacity:0;pointer-events:none;transform:scale(calc(var(--ik,1)*var(--big,1)));} .cr-world[data-at='4'] .cr-city,.cr-world[data-at='5'] .cr-city,.cr-world[data-at='6'] .cr-city{opacity:1!important;} .cr-world[data-at='4'] .cr-city{pointer-events:auto!important;} .cr-city::before{content:'';position:absolute;left:-28px;top:-34px;width:56px;height:60px;} .cr-city::after{content:'';position:absolute;left:-7px;top:-7px;width:14px;height:14px;border-radius:50%;background:#3a2817;border:3px solid #fbf3df;box-shadow:0 1px 4px rgba(40,24,8,.6);} .cr-city span{position:absolute;left:0;top:13px;transform:translateX(-50%);font-family:var(--serif);font-weight:700;font-size:.95rem;line-height:1.1;color:#33210f;white-space:nowrap;text-shadow:0 0 4px #ecd9a8,0 0 4px #ecd9a8,0 0 7px #ecd9a8,0 0 2px #ecd9a8;}",
    ".cr-city.left span{left:auto;right:14px;top:-4px;transform:translateY(-50%);} .cr-city svg{position:absolute;left:-6px;bottom:0;width:52px;height:58px;overflow:visible;transform:scale(0);transform-origin:10% 100%;filter:drop-shadow(0 3px 3px rgba(40,24,8,.4));z-index:2;} .cr-city.up svg{transform:none;} .has-motion .cr-city svg{transition:transform .55s cubic-bezier(.3,1.7,.5,1),filter 1s,opacity 1s;} .cr-city.down svg{transform:rotate(-82deg);filter:grayscale(.9) brightness(.62);opacity:.85;} .cr-city.left.down svg{transform:rotate(82deg);} .has-motion .cr-city.down svg{transition:transform .8s cubic-bezier(.6,0,.9,.6),filter 1s,opacity 1s;} .has-motion .cr-city.up:not(.down) .w{animation:crflag 1.3s ease-in-out infinite alternate;transform-origin:5px 18px;} @keyframes crflag{from{transform:skewY(-3deg);}to{transform:skewY(4deg) scaleX(.96);}} .cr-world[data-at='4'] .cr-city:not(.up)::after{background:var(--gold-bright);} .has-motion .cr-world[data-at='4'] .cr-city:not(.up)::after{animation:crcity 1s ease-in-out infinite alternate;} @keyframes crcity{to{transform:scale(1.45);}}",
    // the storybook: closed
    ".cr-book{flex:1 1 0;min-height:0;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#3a2a1c 0,#1c1410 62%,#0d0a09 100%);} .cr-closed{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:20px;perspective:1900px;} .cr-closed.on{display:flex;} .cr-closed.in .cr-shut{animation:crbook .8s cubic-bezier(.2,1.1,.4,1) both;} @keyframes crbook{from{opacity:0;transform:translateY(60px) scale(.8) rotate(-3deg);}}",
    ".cr-shut{position:relative;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;flex:0 0 auto;} .cr-back{position:absolute;inset:0;border-radius:4px 10px 10px 4px;background:#16233f;box-shadow:0 26px 50px -14px #000;} .cr-block{position:absolute;left:0;right:9px;top:8px;bottom:8px;background:#f3e8cd url(" + DIR + "paper.webp);border-radius:2px 5px 5px 2px;box-shadow:inset 22px 0 26px -18px rgba(60,40,15,.6),1px 0 0 #cdbd97,3px 0 0 #efe3c6,4px 0 0 #c5b48c,6px 0 0 #efe3c6,7px 0 0 #bba97f;}",
    "#crossing .cr-cover{position:absolute;inset:0;padding:0;transform-origin:0 50%;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;border-radius:4px 10px 10px 4px;opacity:1;} .cr-cover img,.cr-cover i{position:absolute;inset:0;width:100%;height:100%;border-radius:4px 10px 10px 4px;backface-visibility:hidden;-webkit-backface-visibility:hidden;} .cr-cover i{transform:rotateY(180deg);background:#e9d9b4 url(" + DIR + "paper.webp);box-shadow:inset 0 0 0 9px #16233f;}",
    // the storybook: open
    ".cr-spread{position:absolute;left:50%;top:50%;display:none;transform:translate(-50%,-50%);color:#35240f;} .cr-spread.on{display:flex;flex-direction:column;} .cr-spread.fade{animation:crfade .55s ease both;} .cr-spread::before{content:'';position:absolute;inset:-6px -7px -7px -5px;border-radius:7px 12px 12px 7px;background:#16233f;box-shadow:0 22px 50px -12px #000;} .cr-spread::after{content:'';position:absolute;inset:0;border-radius:3px 7px 7px 3px;box-shadow:1px 1px 0 #cdbd97,2px 2px 0 #efe3c6,3px 3px 0 #c5b48c;pointer-events:none;}",
    ".cr-right,.cr-left,.cr-side{background:#f6edd9 url(" + DIR + "paper.webp);} .cr-right{position:relative;flex:0 0 auto;display:flex;align-items:center;justify-content:center;border-radius:3px 7px 0 0;} .cr-left{position:relative;flex:1 1 0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:8px 20px 14px;border-radius:0 0 7px 3px;overflow:hidden;background-position:0 var(--rh,0px);} #crossing:not(.wide) .cr-right,#crossing:not(.wide) .cr-left{box-shadow:inset 26px 0 30px -24px rgba(70,45,15,.55);}",
    ".cr-scene{position:relative;inset:auto;flex:0 0 auto;} .cr-scene{-webkit-mask-image:linear-gradient(90deg,transparent,#000 12px,#000 calc(100% - 12px),transparent),linear-gradient(transparent,#000 12px,#000 calc(100% - 12px),transparent);-webkit-mask-composite:source-in;mask-composite:intersect;} .cr-scene.tap{cursor:pointer;} .cr-world .cr-river{z-index:0;} .has-motion .cr-river{transition:filter 2.8s ease;} .cr-river.gloom{filter:saturate(.35) brightness(.74) contrast(1.04) hue-rotate(8deg);}",
    ".cr-boat{position:absolute;inset:0;z-index:2;transform-origin:56% 86%;} .cr-world .cr-floe{z-index:3;} .cr-cut{transform-origin:50% 100%;} .cr-cut.pop{animation:crpop .8s cubic-bezier(.3,1.45,.5,1) both;} @keyframes crpop{0%{transform:perspective(900px) rotateX(-86deg);opacity:0;}18%{opacity:1;}100%{transform:perspective(900px) rotateX(0deg);}} .has-motion .cr-boat.rock{animation:crrock 1.9s ease-in-out infinite alternate;} @keyframes crrock{from{transform:rotate(-1.500deg) translateY(-.5%);}to{transform:rotate(1.500deg) translateY(.6%);}} .has-motion .cr-cut.wave{animation:crwave 1.8s ease-in-out infinite alternate;transform-origin:12% 100%;} @keyframes crwave{from{transform:skewY(-1.500deg) scaleX(1);}to{transform:skewY(2.400deg) scaleX(1.035);}}",
    ".cr-cry{position:absolute;z-index:9;width:max-content;max-width:190px;transform:translate(calc(-50% + var(--dx,0px)),-100%) scale(calc(var(--ik,1)*var(--big,1)));transform-origin:calc(50% - var(--dx,0px)) 100%;pointer-events:none;} .cr-cry span{display:block;position:relative;margin-bottom:12px;padding:5px 14px 6px;border-radius:16px;background:#fffdf6;color:#2c1c0b;font-family:var(--serif);font-weight:700;font-size:1.08rem;line-height:1.2;box-shadow:0 3px 9px rgba(20,12,4,.45);transform-origin:calc(50% - var(--dx,0px)) 120%;} .has-motion .cr-cry span{animation:crshout .45s cubic-bezier(.3,1.7,.5,1) both;} .cr-cry span::after{content:'';position:absolute;left:calc(50% - var(--dx,0px) - 8px);bottom:-11px;border:8px solid transparent;border-top:12px solid #fffdf6;border-bottom:0;} @keyframes crshout{from{opacity:0;transform:scale(.2);}} .cr-cry.crack span{background:none;box-shadow:none;color:#fff;font-size:1.5rem;font-style:italic;text-shadow:0 0 6px #24405e,0 2px 4px #24405e,0 0 14px #24405e;} .cr-cry.crack span::after{display:none;} .has-motion .cr-cry.crack{animation:crgone 1.1s .5s ease-in both;} @keyframes crgone{to{opacity:0;}}",
    "#crossing .cr-push{position:absolute;z-index:6;padding:0;cursor:grab;} .cr-push img{width:100%;height:100%;} .cr-push::before{content:'';position:absolute;inset:-14px;} .has-motion .cr-push{transition:transform 1.1s cubic-bezier(.3,.1,.5,1),opacity .5s .6s;} .has-motion .cr-push:not(.off) img{animation:crfloe 1.6s ease-in-out infinite alternate;} .cr-push:nth-of-type(2) img{animation-delay:-.6s!important;} @keyframes crfloe{from{transform:translateY(-3%) rotate(-1deg);}to{transform:translateY(4%) rotate(1.500deg);}} .cr-push.off{opacity:0;pointer-events:none;}",
    ".cr-sunbox{position:absolute;overflow:hidden;z-index:1;} .cr-sun{position:absolute;left:23%;bottom:-1%;width:54%;transform:translateY(112%);} .cr-sun svg{display:block;width:100%;height:auto;filter:drop-shadow(0 4px 8px rgba(60,30,0,.4));} .has-motion .cr-sun{transition:transform 3.4s cubic-bezier(.25,.6,.35,1);} .has-motion .cr-sun svg{animation:crspin 60s linear infinite;} @keyframes crspin{to{transform:rotate(360deg);}} .cr-sunbox.up .cr-sun{transform:none;} .cr-world .cr-real{z-index:8;opacity:0;-webkit-mask-image:linear-gradient(transparent,#000 9%);mask-image:linear-gradient(transparent,#000 9%);} .has-motion .cr-real{transition:opacity 2.2s ease;} .cr-world .cr-real.on{opacity:1;}",
    ".cr-text{margin:0;font-family:var(--serif);line-height:1.38;text-align:center;text-wrap:balance;max-width:34em;} [data-page=once] .cr-text{text-align:left;text-wrap:wrap;max-width:20em;} [data-page=once] .cr-text::first-letter{float:left;font-size:3.1em;line-height:.78;padding:.08em .1em 0 0;color:#a83224;font-weight:700;} .cr-do{margin:0;font-family:var(--serif);font-style:italic;font-size:1.15rem;line-height:1.25;color:#a83224;text-align:center;font-weight:600;} #crossing .cr-left .btn{background:#22365c;color:#fbf3df;min-width:150px;white-space:nowrap;box-shadow:0 6px 16px -8px rgba(20,20,50,.8);} @media (hover:hover){#crossing .cr-left .btn:hover{background:#2d4678;}} .cr-left .cr-prev{border-color:rgba(60,40,15,.35);color:#6b5230;}",
    ".cr-leaf{position:absolute;left:0;top:0;right:0;bottom:0;transform-origin:0 50%;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;z-index:12;pointer-events:none;} .cr-spread{perspective:var(--per,1800px);perspective-origin:50% 50%;} .cr-side{position:absolute;inset:0;display:flex;flex-direction:column;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:3px 7px 7px 3px;overflow:hidden;box-shadow:0 0 26px rgba(30,18,4,.35);} .cr-side.rear{transform:rotateY(180deg);} .cr-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(40,24,6,.75),rgba(40,24,6,.15) 60%);opacity:0;} .cr-leaf .pop,.cr-leaf .cr-cry span,.cr-under .pop,.cr-under .cr-cry span{animation:none!important;}",
    "#crossing.wide .cr-spread.on{flex-direction:row-reverse;} #crossing.wide .cr-right,#crossing.wide .cr-left{flex:1 1 0;min-width:0;height:100%;} #crossing.wide .cr-right{border-radius:0 7px 7px 0;box-shadow:inset 40px 0 40px -34px rgba(70,45,15,.6);} #crossing.wide .cr-left{border-radius:7px 0 0 7px;padding:20px 34px;gap:18px;box-shadow:inset -40px 0 40px -34px rgba(70,45,15,.6);} #crossing.wide .cr-leaf{left:50%;} #crossing.wide .cr-side>.cr-right,#crossing.wide .cr-side>.cr-left{height:100%;} .cr-under{position:absolute;top:0;bottom:0;width:50%;z-index:11;display:flex;pointer-events:none;} .cr-under.l{left:0;} .cr-under.r{right:0;}",
    ".cr-right[data-page=end]{z-index:1;} [data-page=end] .cr-scene{-webkit-mask-image:none;mask-image:none;border-radius:50%;box-shadow:0 0 0 3px #f6edd9,0 0 0 6px #b98c3e,0 10px 26px -8px rgba(40,24,6,.7);} [data-page=end] .cr-scene::after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:50%;box-shadow:inset 0 0 26px 6px rgba(60,38,10,.55);} [data-page=end] .cr-text{font-size:clamp(3.2rem,15vw,5.6rem);font-style:italic;font-weight:600;line-height:1;color:#a83224;letter-spacing:.01em;} .cr-curl{width:min(240px,60%);} .cr-curl svg{display:block;width:100%;height:auto;} .cr-curl path{fill:none;stroke:#b98c3e;stroke-width:3;stroke-linecap:round;} .cr-curl circle{fill:#a83224;} #crossing.wide [data-page=end] .cr-text{font-size:clamp(3rem,7vw,5.8rem);}",
    // the photograph
    ".cr-zoom,#crossingZoom{position:absolute;left:0;top:0;width:100%;height:100%;background:#04080a;} .cr-zoom{height:100%;} .cr-plain{width:100%;height:100%;object-fit:contain;} .cr-him{position:absolute;left:12px;right:12px;top:10px;height:39%;display:flex;align-items:flex-end;justify-content:center;z-index:6;pointer-events:none;} .cr-him>div{position:relative;max-width:560px;padding:12px 20px 14px;border-radius:24px;background:#fffdf6;color:#23170a;box-shadow:0 8px 26px -6px rgba(0,0,0,.65);transform-origin:50% 130%;} .has-motion .cr-him>div{animation:crshout .5s cubic-bezier(.3,1.5,.5,1) both;} .cr-him>div::after{content:'';position:absolute;left:calc(50% + 6px);bottom:-20px;border:13px solid transparent;border-top:22px solid #fffdf6;border-bottom:0;transform:skewX(-14deg);} .cr-him p{margin:0;font-family:var(--serif);font-weight:600;line-height:1.3;text-align:center;text-wrap:balance;}",
    // fixing the painting
    ".cr-fix .cr-world{overflow:hidden;} .cr-fix .cr-day{z-index:9;} .has-motion .cr-day{transition:opacity 1.8s ease;} .cr-world.night .cr-day{opacity:0;} .cr-n2,.cr-ferry{opacity:0;} .has-motion .cr-n2{transition:opacity 1.5s ease;} .cr-world.flat .cr-n2{opacity:1;} .has-motion .cr-nice{transition:opacity 1.2s ease;} .cr-world.flat .cr-nice{opacity:0;} .has-motion .cr-nflag{transition:transform 1.3s cubic-bezier(.5,.1,.8,.6),opacity .5s .9s;} .cr-world.noflag .cr-nflag{opacity:0;transform:translateY(62%) rotate(7deg);}",
    ".cr-small,.cr-long,.cr-men{position:absolute;inset:0;} .cr-men{-webkit-clip-path:inset(0 0 25.5% 0);clip-path:inset(0 0 25.5% 0);} .has-motion .cr-small{transition:transform 1.9s cubic-bezier(.6,0,.8,.5),opacity .4s 1.6s;} .cr-world.long .cr-small{transform:translateX(-104%);opacity:0;} .cr-long{transform:translateX(106%);visibility:hidden;} .cr-world.long .cr-long{transform:none;visibility:visible;} .has-motion .cr-world.long .cr-long{transition:transform 2.6s .5s cubic-bezier(.2,.7,.3,1);} .has-motion .cr-ferry{transition:opacity 1.6s 1.8s ease;} .cr-world.long .cr-ferry{opacity:1;}",
    ".has-motion .cr-b-r0,.has-motion .cr-b-r1,.has-motion .cr-b-r2{transition:transform .5s cubic-bezier(.4,0,.5,1.5);} .has-motion .cr-b-r1{transition-delay:.09s;} .has-motion .cr-b-r2{transition-delay:.18s;} .cr-world.sit .cr-b-r0{transform:translateY(27%);} .cr-world.sit .cr-b-r1{transform:translateY(25%);} .cr-world.sit .cr-b-r2{transform:translateY(26%);}",
    ".cr-lamp{position:absolute;height:0;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,236,190,.95) 0,rgba(255,206,120,.62) 5%,rgba(255,176,84,.26) 22%,rgba(255,160,70,.09) 45%,rgba(255,160,70,0) 68%);mix-blend-mode:screen;opacity:var(--a,1);pointer-events:none;} .cr-lamp.far{opacity:0;} .cr-world.long .cr-lamp.far{opacity:var(--a,.4);} .has-motion .cr-lamp{animation:crlamp 2.3s ease-in-out infinite alternate;} @keyframes crlamp{0%{filter:brightness(1);}40%{filter:brightness(.86);}70%{filter:brightness(1.1);}100%{filter:brightness(.94);}}",
    "#crossing .cr-ring{position:absolute;z-index:12;width:0;height:0;padding:0;transform:scale(calc(var(--ik,1)*var(--big,1)));} .cr-ring::before{content:'';position:absolute;left:-39px;top:-39px;width:78px;height:78px;border-radius:50%;border:4px solid var(--gold-bright);background:rgba(255,226,150,.16);box-shadow:0 0 0 2px rgba(20,12,4,.5),0 0 22px rgba(255,214,120,.75),inset 0 0 0 2px rgba(20,12,4,.35);} .has-motion .cr-ring::before{animation:crring 1.05s ease-in-out infinite alternate;} @keyframes crring{from{transform:scale(.86);}to{transform:scale(1.08);}} .has-motion .cr-ring.nudge{animation:crnudge .5s ease;} @keyframes crnudge{30%{transform:scale(calc(var(--ik,1)*var(--big,1)*1.35));}60%{transform:scale(calc(var(--ik,1)*var(--big,1)*.9));}} .cr-ring:focus-visible{outline:none;} .cr-ring:focus-visible::before{border-color:#fff;}",
    ".cr-snow{position:absolute;z-index:4;pointer-events:none;} .cr-spot{border-radius:50%;border:4px solid var(--gold-bright);box-shadow:0 0 0 2px rgba(20,12,4,.6),0 0 24px rgba(255,214,120,.8);pointer-events:none;}",
    // his and the true one
    ".cr-two{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;} #crossing .cr-half{display:flex;flex-direction:column;align-items:center;padding:0;cursor:zoom-in;} .cr-frame{position:relative;display:block;box-shadow:0 0 0 2px #1d1306,0 0 0 5px #c79a48,0 0 0 6px #6b4a1c;} .cr-frame img{display:block;width:100%;height:100%;} .cr-name{display:block;padding:9px 0 1px;font-size:.95rem;font-weight:600;line-height:18px;color:var(--gold-bright);} .cr-plus{position:absolute;right:7px;bottom:7px;width:36px;height:36px;border-radius:50%;background:rgba(14,18,22,.72);display:flex;align-items:center;justify-content:center;} .cr-plus svg{width:21px;height:21px;fill:none;stroke:#f2ebdd;stroke-width:2;stroke-linecap:round;} #crossing.wide .cr-two{flex-direction:row;gap:18px;}",
    ".cr-tag{position:absolute;left:50%;top:10px;transform:translateX(-50%);padding:6px 16px;border-radius:999px;background:rgba(14,18,22,.8);font-size:.92rem;font-weight:600;color:var(--gold-bright);pointer-events:none;white-space:nowrap;} #crossing .cr-both{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);min-height:46px;padding:0 24px;background:rgba(14,18,22,.86);z-index:4;}",
    // wide screens: the words next to the picture on a sideways phone, under it on a bigger screen
    "#crossing.side.active{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(258px,1fr);grid-template-rows:auto minmax(0,1fr);} #crossing.side .cr-top{grid-column:2;grid-row:1;pointer-events:none;} #crossing.side .cr-top>*{pointer-events:auto;} #crossing.side .cr-show{grid-column:1 / 3;grid-row:1 / 3;display:grid;grid-template-columns:inherit;} #crossing.side .cr-tell{height:auto;padding:56px 16px 14px 14px;} #crossing.side .cr-book{grid-column:1 / 3;grid-row:2;} #crossing.side[data-part=book] .cr-show,#crossing.side[data-part=end] .cr-show{display:none;}",
    "#crossing.below .cr-tell{height:clamp(176px,24vh,230px);} #crossing.below .cr-said{max-width:900px;} #crossing.side .cr-said{flex-direction:column;gap:9px;} #crossing.side .cr-face{width:62px;height:62px;} #crossing.side .cr-face:not(.hidden)+.cr-lines p{text-align:center;}",
    "#crossing.low .cr-top{min-height:46px;padding:8px 14px 2px;} #crossing.low .quit{top:5px;min-height:38px;} #crossing.low .cr-btns,#crossing.low .cr-keys{min-height:46px;} #crossing.low .btn{min-height:46px;padding:0 20px;min-width:120px;font-size:.98rem;} #crossing.low .quiet::after{width:120px;} #crossing.low .cr-prev{width:44px;height:44px;} #crossing.low .cr-more{font-size:1rem;margin-top:.4em;} #crossing.low .cr-closed{flex-direction:row;gap:34px;} #crossing.low.wide .cr-left{padding:12px 22px;gap:10px;} #crossing.low .cr-him>div{padding:8px 16px 10px;} #crossing.low .cr-do{font-size:1.02rem;} #crossing.low[data-part=both] .cr-tell{height:112px;flex-direction:row;justify-content:center;padding:4px 20px calc(8px + env(safe-area-inset-bottom));gap:18px;} #crossing.low[data-part=both] .cr-said{flex:0 1 auto;width:auto;max-width:560px;height:100%;}",
    "#crossing.below .cr-dream svg{width:min(194px,24vh);} #crossing.large .cr-more{font-size:1.4rem;} #crossing.large .cr-do{font-size:1.5rem;} #crossing.large .cr-face{width:92px;height:92px;} #crossing.large .cr-said{max-width:720px;gap:20px;} #crossing.large.below .cr-said{max-width:980px;} #crossing.large .cr-name{font-size:1.1rem;}",
    "#crossing.narrow .cr-face{width:64px;height:64px;} #crossing.narrow .cr-tell{padding-left:14px;padding-right:14px;}"
  ].join("\n");
})();
