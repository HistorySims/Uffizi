/* A sculpture to walk around. It opens with the museum's photo, shows in ten seconds how that photo became
   a 3D model, and then hands the model over to a finger.
   A work asks for it with  model3d:{ dir, other, says:[...], note }  in works.js. The files in dir:
     shape.bin     the points (28 bytes each: place, direction, how each is colored), then the triangles
     model.json    sizes, and where the photo's camera stood
     photo.jpg     the museum's photo, trimmed;  cords.jpg: the same for the thin reins and rope
     far-side.jpg  pieces of the photos that color the side the museum's photo can't see
     light.png     how bright the bronze is facing each way;  marks.jpg: its small tool marks
     soft.bin      a second sculpture for the game that rubs the bronze smooth (only fetched when that starts): the same
                   horse and rider in the same pose, but sculpted by a computer, as smooth as it could make them. It says
                   where each point of the real one lands on the smooth one, and which real point each smooth one follows
   Sculpture3D.make(host, cfg) gives back an object, or null where 3D can't be shown (the app then uses the flat photo). */
(function(){
"use strict";
var RAD = Math.PI / 180, PW = 1275, PH = 1560;   // the photo's own units
var LENGTH = 10;                                 // seconds from the photo to a finger on the model
var SAY_AT = [0, 2, 3.9, 5.5, 8];                // when each line of the story appears
function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
function ease(t, a, b){ var k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }
function mix(a, b, k){ return a + (b - a) * k; }

var SHAPE_V = `layout(location=0) in vec3 p; layout(location=1) in vec4 n; layout(location=2) in vec4 a; layout(location=3) in vec4 c; layout(location=4) in vec4 f;
layout(location=5) in vec3 p2; layout(location=6) in vec3 n2; layout(location=7) in float open; layout(location=8) in vec2 s; layout(location=9) in vec4 w;
uniform mat4 V; uniform vec3 mn, mn2; uniform float sc, sc2, extra; out vec4 X; out vec3 N; out vec4 A; out vec4 C; out vec4 E; out float J; out vec4 N2; out vec2 G; out float cord;
void main(){ E = f; J = n.w; X = vec4(p * sc + mn, 1.); N = n.xyz; A = a; C = c; N2 = vec4(n2, open); G = s * 2.; cord = w.w;
  vec3 at = mix(X.xyz, p2 * sc2 + mn2, extra > .5 ? smoothstep(.5, .68, G.x) : clamp(G.x * 1.75, 0., 1.));
  if (G.x < 0.) { float wave = sin(X.x * .061 + 1.7) * sin(X.y * .053) * sin(X.z * .07 + .6); at -= G.x * (1. - step(.5, w.w)) * smoothstep(-566., -500., X.y) * (w.xyz * 46. + n.xyz * (6. + 40. * max(wave, -.1))); }
  gl_Position = V * vec4(at, 1.); }`;
// Two sculptures share the stage. As a spot of the real one gets smoother (G.x) it slides onto the smooth one, and just past
// halfway it hands over to it (extra: the smooth one is being drawn). Below 0 the bumps swing out farther than they really do (w).
// Smooth bronze in a quiet room: a dark floor, pale walls and one big soft window. v: which way the spot faces, seen from here.
var POLISH = `const vec3 KEY = vec3(-.52, .58, .63);
vec3 room(vec3 v, float blur){ vec3 r = vec3(2. * v.z * v.xy, 2. * v.z * v.z - 1.), W = normalize(cross(vec3(0., 1., 0.), KEY)), T = cross(KEY, W); float a = abs(dot(r, W)), b = abs(dot(r, T));
  vec3 e = mix(vec3(.1, .1, .1), vec3(.46, .47, .5), smoothstep(-.75, .9, r.y)); e += step(0., dot(r, KEY)) * (1. - smoothstep(.3 - blur, .3 + blur, a)) * (1. - smoothstep(.4 - blur, .4 + blur, b)) * vec3(1.25, 1.22, 1.15);
  return e + (1. - smoothstep(0., .34, abs(r.x - .92))) * vec3(.26, .29, .34); }
vec3 polish(vec3 v, float open){ v.z = abs(v.z); float rim = pow(1. - v.z, 3.), w = .5 + .5 * dot(v, KEY), up = .5 + .5 * v.y;
  vec3 c = vec3(.5, .378, .26) * (.05 + .20 * up + .95 * w * w * w) + room(v, .3) * mix(vec3(.46, .37, .275), vec3(.8), rim * .6) * .5 + vec3(.6, .55, .47) * pow(max(dot(v, normalize(KEY + vec3(0., 0., 1.))), 0.), 60.) * .6;
  return c * mix(.34, 1., open); }
`;
// Where the photo can see, use the photo, gently relit as you turn. The far side uses the other cast's photos.
// Everywhere else: bronze with small tool marks, lit the way the photo is lit.
// While the model is being built it rises from the base: plain clay up to edge.x, colored up to edge.y.
var SHAPE_F = POLISH + `precision highp sampler3D; in vec4 X; in vec3 N; in vec4 A; in vec4 C; in vec4 E; in float J; in vec4 N2; in vec2 G; in float cord; uniform float extra;
uniform sampler2D S, K, T, D, O; uniform sampler3D Q; uniform vec4 R[3]; uniform mat3 now, then; uniform float same; uniform vec3 mean; uniform vec2 edge, span; out vec4 o; float per, kl;
vec3 look(vec3 n){ return textureLod(K, vec2(n.x, -n.y) * .485 + .5, kl).rgb; }
vec3 q3(float s, float k, float l){ vec3 d = vec3(.53, .84, .1), p = X.xyz; p -= d * dot(d, p) * (1. - 1. / l); return textureLod(Q, p / (32. * s) + k, max(0., log2(per / s) - .3)).rgb - .5; }
float marks(vec3 p, vec3 w, float s){ float l = max(0., log2(per / s * float(textureSize(D, 0).x)) - .3); return dot(w, vec3(textureLod(D, p.zy / s, l).r, textureLod(D, p.xz / s, l).r, textureLod(D, p.xy / s, l).r)) - .5; }
void main(){ if (extra > .5 ? G.x < .5 : G.x > .6 && cord < .5) discard;
  if (extra > .5) { o = vec4(polish(now * normalize(N2.xyz), N2.w), 1.); return; }
  vec3 n = normalize(N), nx = dFdx(n), ny = dFdy(n), px = dFdx(X.xyz), py = dFdy(X.xyz); per = sqrt(max(dot(px, px), dot(py, py))); kl = clamp(log2(sqrt(max(dot(nx, nx), dot(ny, ny))) * .485 * float(textureSize(K, 0).x) + 1e-4), 0., 4.);
  vec2 q = vec2(dot(R[0], X), dot(R[1], X)) / dot(R[2], X); vec3 pic = A.w > .5 ? texture(T, q).rgb : texture(S, q).rgb, chi = texture(O, E.xy).rgb, chb = texture(O, E.zw).rgb, c = vec3(0.), v0 = now * n, l0 = look(v0);
  float high = (X.y - span.x) / (span.y - span.x); if (high > edge.x) discard;
  // how much of each layer shows: made-up bronze, mirrored photo, the other cast's photos, and the museum's photo on top
  float r = 1. - smoothstep(.06, .62, A.x), wp = 1. - r, k = smoothstep(.05, .6, C.a), w5 = r * k; r *= 1. - k; k = smoothstep(.05, .6, J); float we = r * k; r *= 1. - k; wp += r * A.z; float wg = r * (1. - A.z);
  if (wp > .002) { vec3 t = then * n; t.z = abs(t.z); vec3 turn = clamp((l0 + .05) / (look(t) + .05), .6, 1.7); c += wp * pic * mix(dot(turn, vec3(.333)), 1., same); }
  if (w5 + we + wg > .002) {
    float ao = A.y * 1.2; vec3 bw = pow(abs(n), vec3(5.)); bw /= dot(bw, vec3(1.)); float m1 = marks(X.xyz, bw, 132.), m2 = marks(X.yzx * vec3(1., -1., 1.), bw.yzx, 310.);
    vec3 b = q3(13., 0., 2.6) * .16 + q3(5.5, .37, 2.) * .16 + q3(2.6, .71, 2.) * .1; b -= n * dot(n, b); vec3 v = now * normalize(n + b); float g = pow(max(dot(v, normalize(vec3(.21, .17, .96))), 0.), 26.);
    if (w5 + we > .002) { vec3 lit = min(pow((l0 + .03) / (mean + .03), vec3(.8)), vec3(1.25)) * mix(1., .55 + .45 * min(ao, 1.), .8) * exp2(clamp(m1 * .7 + m2 * .5, -.5, .5)), spark = vec3(.17, .167, .155) * g;
      chi *= lit; chb *= lit; c += w5 * (chi + spark * smoothstep(.2, .5, dot(chi, vec3(.333)))) + we * (chb + spark * smoothstep(.2, .5, dot(chb, vec3(.333)))); }
    if (wg > .002) { float big = q3(75., .19, 1.).r, h = pow(max(dot(v, normalize(vec3(-.5, .62, .6))), 0.), 20.); vec3 L = mean * .84 * pow(look(v) / mean, vec3(1.5));
      vec3 guess = (L * (1. + .22 * big) * mix(vec3(1.09, .99, .9), vec3(.97, 1.01, 1.), smoothstep(-.2, .2, big)) * ao + (vec3(.17, .167, .155) * g + vec3(.09, .093, .09) * h) * ao * ao) * C.rgb * 2.;
      c += wg * guess * exp2(clamp(m1 * 1.7 + m2 * 2.1, -1.5, 1.25)); } }
  // rubbed smooth (G.x) or just splashed (G.y, still wet and shiny)
  float even = smoothstep(.05, .5, G.x); if (even > .002) c = mix(c, polish(now * normalize(N2.xyz), N2.w), even);
  float wet = max(G.y, max(0., -G.x) * .5); if (wet > .002) c += wet * room(v0, .1) * vec3(.42, .33, .25);
  float clay = smoothstep(edge.y - .02, edge.y + .02, high);
  if (clay > 0.) { float d = .3 + .5 * max(0., dot(v0, normalize(vec3(-.4, .6, .7)))) + .12 * v0.z; c = mix(c, vec3(.82, .76, .66) * d * (.45 + .55 * min(A.y * 1.2, 1.)), clay); }
  if (edge.x < 1.) c += vec3(.88, .7, .36) * smoothstep(edge.x - .025, edge.x, high);
  o = vec4(c, 1.); }`;
// The dots: the points the museum's photo can see, each in the photo's color there.
var DOTS_V = `layout(location=0) in vec3 p; layout(location=2) in vec4 a; uniform mat4 V; uniform vec3 mn; uniform float sc, show, big; uniform vec4 R[3]; uniform sampler2D S, T; uniform vec2 edge, span; out vec3 c;
void main(){ vec4 X = vec4(p * sc + mn, 1.); vec2 q = vec2(dot(R[0], X), dot(R[1], X)) / dot(R[2], X); float r = fract(sin(float(gl_VertexID) * 12.9898) * 43758.547), high = (X.y - span.x) / (span.y - span.x);
  c = (a.w > .5 ? textureLod(T, q, 1.).rgb : textureLod(S, q, 1.).rgb) * 1.75 + vec3(.13, .115, .085); gl_Position = V * X; gl_PointSize = big;
  if (a.x < .3 || r > show || high < edge.x) gl_Position = vec4(2., 2., 2., 1.); }`;
var DOTS_F = `in vec3 c; out vec4 o; void main(){ vec2 d = gl_PointCoord - .5; if (dot(d, d) > .25) discard; o = vec4(c, 1.); }`;
// Drops of bronze that fly off a splash: each one a little ball.
var DROP_V = `layout(location=0) in vec4 p; uniform mat4 V; uniform float big; void main(){ gl_Position = V * vec4(p.xyz, 1.); gl_PointSize = p.w * big; }`;
var DROP_F = POLISH + `out vec4 o; void main(){ vec2 d = gl_PointCoord * 2. - 1.; float r = dot(d, d); if (r > 1.) discard; o = vec4(polish(vec3(d.x, -d.y, sqrt(1. - r)), 1.) * vec3(.62, .66, .7), 1.); }`;
var SHADE_V = `uniform mat4 V; uniform float y; uniform vec4 B; uniform vec2 t; out vec2 g;
void main(){ vec2 h = (vec2(gl_VertexID & 1, gl_VertexID >> 1) - .5) * 2. * (B.zw + 330.); vec2 w = B.xy + vec2(t.x * h.x + t.y * h.y, -t.y * h.x + t.x * h.y); g = h; gl_Position = V * vec4(w.x, y, w.y, 1.); }`;
var SHADE_F = `in vec2 g; uniform sampler2D O; uniform vec4 B; uniform float k; out vec4 o; void main(){ float a = texture(O, (g / (B.zw + 330.)) * .5 + .5).r * .66 * k; o = vec4(vec3(.06, .06, .075) * a, a); }`;

function make(host, cfg){
  var el = function(tag, cls){ var e = document.createElement(tag); e.className = cls; host.appendChild(e); return e; };
  host.textContent = "";
  var light = el("div", "m3-light"), photo = el("img", "m3-photo"), cv = el("canvas", "m3-canvas"), card = el("img", "m3-card"), front = el("button", "m3-front");
  photo.alt = ""; card.alt = ""; front.type = "button"; front.textContent = "Back to the front";
  cv.setAttribute("role", "img"); cv.setAttribute("aria-label", cfg.alt || "A sculpture you can turn with a finger");
  var gl = null; try{ gl = cv.getContext("webgl2", { antialias:true, alpha:true, premultipliedAlpha:true }); }catch(_){}
  if(!gl){ host.textContent = ""; return null; }

  var M = null, shape, dots, shade, ready = false, dead = false, raf = 0, last = 0, dirty = true;
  var W = 1, H = 1, unit = 1, mid = 0, sharp = Math.min(window.devicePixelRatio || 1, 2), slow = 0;
  var az = 0, tilt = 0, zoom = 1, px = 0, py = 0, vel = 0, going = false, aim = 0, fingers = new Map();
  var raw = null, drops = null, wax = null, waxing = null, hand = "", rub = null;   // for softening the bronze: hand is what a finger does ("" turns it, "rub" smooths it, "splash" splashes it)
  var story = null;   // while the opening plays: { at, t, line, say, done }
  var free = { photo:0, dots:0, edge:1, color:1, cam:1, rect:1, light:1, card:0 }, now = free;

  function program(v, f, names){
    var p = gl.createProgram(), u = {};
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function(s){
      var h = gl.createShader(s[0]); gl.shaderSource(h, "#version 300 es\nprecision highp float;\n" + s[1]); gl.compileShader(h); gl.attachShader(p, h);
    });
    gl.linkProgram(p); if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("3D program: " + gl.getProgramInfoLog(p));
    names.split(" ").forEach(function(n){ u[n] = gl.getUniformLocation(p, n); });
    return { p:p, u:u };
  }
  function file(name){ return cfg.dir + name + (cfg.v ? "?v=" + cfg.v : ""); }
  function get(name, as){ return fetch(file(name)).then(function(r){ if(!r.ok) throw new Error(name + " " + r.status); return r[as](); }); }
  function picture(name){ return new Promise(function(ok, no){ var i = new Image(); i.onload = function(){ ok(i); }; i.onerror = function(){ no(new Error(name)); }; i.src = file(name); }); }
  function texture(k, i, wrap){
    gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  }
  function grain(){ // a small block of 3D noise for the made-up bronze
    var r = 7, z = new Uint8Array(32 * 32 * 32 * 4).map(function(){ r = Math.imul(r ^ r >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return (r ^ r >>> 13) >>> 11 & 255; });
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_3D, gl.createTexture());
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA, 32, 32, 32, 0, gl.RGBA, gl.UNSIGNED_BYTE, z); gl.generateMipmap(gl.TEXTURE_3D);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }
  function shadow(){ // the soft shadow around the base: darkness by distance from its outline, drawn once
    var n = 192, B = M.base, f = B.foot, E = f.length / 2, c = Math.cos(B.turn), s = Math.sin(B.turn), z = new Uint8Array(n * n);
    for(var j = 0; j < n; j++) for(var i = 0; i < n; i++){
      var u = ((i + .5) / n - .5) * 2 * (B.box[2] + 330), v = ((j + .5) / n - .5) * 2 * (B.box[3] + 330), x = B.box[0] + c * u + s * v, y = B.box[1] - s * u + c * v, d = 1e9, out = 1;
      for(var a = 0, b = E - 1; a < E; b = a++){
        var ax = f[a * 2], ay = f[a * 2 + 1], kx = f[b * 2] - ax, ky = f[b * 2 + 1] - ay, vx = x - ax, vy = y - ay, h = clamp((vx * kx + vy * ky) / (kx * kx + ky * ky), 0, 1), ex = vx - kx * h, ey = vy - ky * h;
        d = Math.min(d, ex * ex + ey * ey);
        var p = y >= ay, q = y < f[b * 2 + 1], r = kx * vy > ky * vx; if((p && q && r) || (!p && !q && !r)) out = -out;
      }
      var e = Math.max(0, out * Math.sqrt(d)), k = clamp((300 - e) / 120, 0, 1);
      z[j * n + i] = Math.round(255 * (.42 * Math.exp(-e / 13) + .24 * Math.exp(-e / 70)) / .66 * k * k * (3 - 2 * k));
    }
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n, n, 0, gl.RED, gl.UNSIGNED_BYTE, z); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  photo.src = cfg.photo; if(cfg.other) card.src = file(cfg.other);
  var loaded = Promise.all([get("model.json", "json"), get("shape.bin", "arrayBuffer"), picture("photo.jpg"), picture("light.png"), picture("cords.jpg"), picture("marks.jpg"), picture("far-side.jpg")]).then(function(d){
    if(dead) throw new Error("closed");
    M = d[0]; raw = d[1];
    shape = program(SHAPE_V, SHAPE_F, "V mn sc mn2 sc2 extra R now then same mean S K Q T D O edge span");
    dots = program(DOTS_V, DOTS_F, "V mn sc show big R S T edge span");
    shade = program(SHADE_V, SHADE_F, "V y B t O k");
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(d[1], 0, M.n * 28), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(d[1], M.n * 28, M.t * 6), gl.STATIC_DRAW);
    [[0, 3, gl.UNSIGNED_SHORT, false, 0], [1, 4, gl.BYTE, true, 8], [2, 4, gl.UNSIGNED_BYTE, true, 12], [3, 4, gl.UNSIGNED_BYTE, true, 16], [4, 4, gl.UNSIGNED_SHORT, true, 20]].forEach(function(a){
      gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], a[2], a[3], 28, a[4]);
    });
    texture(0, d[2], gl.CLAMP_TO_EDGE); texture(1, d[3], gl.CLAMP_TO_EDGE); texture(3, d[4], gl.CLAMP_TO_EDGE); texture(4, d[5], gl.REPEAT); texture(5, d[6], gl.CLAMP_TO_EDGE);
    grain(); shadow();
    az = M.home; tilt = M.el; ready = true; size(); draw();
  });

  /* ---------- where the camera stands ---------- */
  function size(){
    W = host.clientWidth || 1; H = host.clientHeight || 1; cv.width = Math.round(W * sharp); cv.height = Math.round(H * sharp); dirty = true;
    card.style.width = Math.round(Math.min(W * .72, H * .66 * .776, 340)) + "px";   // (a photo 776 wide for every 1000 tall)
    if(!M) return;
    var low = 34; unit = Math.min((H - low) / M.tall, W / M.wide); mid = Math.min(H / 2, H - low - M.tall / 2 * unit);
  }
  function axes(){ var a = az * RAD, e = tilt * RAD; return [[Math.cos(a), 0, -Math.sin(a)], [-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)], [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]]; }
  function rowsFree(){ // three rows that turn a point on the sculpture into a spot on the screen
    var x = axes(), c = M.center, f = x[2].map(function(v){ return -v; }), at = f.map(function(v, i){ return c[i] - v * M.far; }), F = M.far * unit * zoom, cx = W / 2 + px, cy = mid + py;
    var q = [x[0], x[1], f].map(function(v){ return v.concat(-(v[0] * at[0] + v[1] * at[1] + v[2] * at[2])); });
    return [q[0].map(function(v, i){ return F * v + cx * q[2][i]; }), q[1].map(function(v, i){ return -F * v + cy * q[2][i]; }), q[2]];
  }
  function photoRect(k){ // where the photo lies: first all of it in view, then (k = 1) lined up with the model
    var s0 = Math.min(W / PW, H / PH), a = [(W - PW * s0) / 2, (H - PH * s0) / 2, s0]; if(!M) return a;
    var c = M.center.concat(1), p = M.photo.map(function(r){ return r.reduce(function(t, v, i){ return t + v * c[i]; }, 0); });
    var s1 = unit * p[2] / Math.hypot(M.photo[0][0] - p[0] / p[2] * M.photo[2][0], M.photo[0][1] - p[0] / p[2] * M.photo[2][1], M.photo[0][2] - p[0] / p[2] * M.photo[2][2]);
    var b = [W / 2 - s1 * p[0] / p[2], mid - s1 * p[1] / p[2], s1];
    return a.map(function(v, i){ return mix(v, b[i], k); });
  }
  function rows(){
    var f = rowsFree(); if(now.cam >= 1) return f;
    var r = photoRect(now.rect), P = M.photo, g = [P[0].map(function(v, i){ return r[2] * v + r[0] * P[2][i]; }), P[1].map(function(v, i){ return r[2] * v + r[1] * P[2][i]; }), P[2]];
    return f.map(function(q, j){ return q.map(function(v, i){ return mix(g[j][i], v, now.cam); }); });
  }
  function clip(m){
    var n = M.far * .6, f = M.far * 1.5, A = (f + n) / (f - n), B = -2 * f * n / (f - n), o = new Float32Array(16);
    var r = [m[0].map(function(v, i){ return 2 * v / W - m[2][i]; }), m[1].map(function(v, i){ return m[2][i] - 2 * v / H; }), m[2].map(function(v, i){ return A * v + (i === 3 ? B : 0); }), m[2]];
    for(var i = 0; i < 4; i++) for(var j = 0; j < 4; j++) o[j * 4 + i] = r[i][j];
    return o;
  }
  function columns(m){ var o = new Float32Array(9); for(var i = 0; i < 3; i++) for(var j = 0; j < 3; j++) o[i * 3 + j] = m[j][i]; return o; }
  function off(){ return Math.abs(((az - M.home) % 360 + 540) % 360 - 180); }

  function draw(){
    light.style.opacity = now.light; photo.style.opacity = now.photo; photo.style.visibility = now.photo > 0 ? "visible" : "hidden";
    if(now.photo > 0){ var r = photoRect(now.rect); photo.style.transform = "translate(" + r[0] + "px," + r[1] + "px)"; photo.style.width = PW * r[2] + "px"; photo.style.height = PH * r[2] + "px"; }
    card.style.opacity = now.card; card.style.visibility = now.card > 0 ? "visible" : "hidden"; card.style.transform = "translate(-50%,-50%) rotate(" + mix(-7, -2, now.card) + "deg) scale(" + mix(.8, 1, now.card) + ")";
    if(!ready) return;
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var V = clip(rows()), u, span = [M.lo[1], M.hi[1]], R = [].concat.apply([], M.row);
    if(now.edge > 0){
      u = shade.u; gl.useProgram(shade.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
      gl.uniformMatrix4fv(u.V, false, V); gl.uniform1f(u.y, M.base.y); gl.uniform4fv(u.B, M.base.box); gl.uniform1i(u.O, 6); gl.uniform1f(u.k, now.light); gl.uniform2f(u.t, Math.cos(M.base.turn), Math.sin(M.base.turn));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    if(now.dots > 0){
      u = dots.u; gl.useProgram(dots.p); gl.uniformMatrix4fv(u.V, false, V); gl.uniform3fv(u.mn, M.min); gl.uniform1f(u.sc, M.scale); gl.uniform4fv(u.R, R);
      gl.uniform1i(u.S, 0); gl.uniform1i(u.T, 3); gl.uniform1f(u.show, now.dots); gl.uniform1f(u.big, Math.max(1.6, unit * 5.2) * sharp); gl.uniform2f(u.edge, now.edge, now.color); gl.uniform2fv(u.span, span);
      gl.drawArrays(gl.POINTS, 0, M.n);
    }
    if(now.edge > 0){
      var far = off() + Math.abs(tilt - M.el);
      u = shape.u; gl.useProgram(shape.p); gl.uniformMatrix4fv(u.V, false, V); gl.uniform3fv(u.mn, M.min); gl.uniform1f(u.sc, M.scale); gl.uniform4fv(u.R, R);
      gl.uniform1f(u.same, 1 - clamp((far - 6) / 30, 0, 1)); gl.uniformMatrix3fv(u.then, false, columns(M.rot)); gl.uniformMatrix3fv(u.now, false, columns(axes()));
      gl.uniform1i(u.S, 0); gl.uniform1i(u.K, 1); gl.uniform1i(u.Q, 2); gl.uniform1i(u.T, 3); gl.uniform1i(u.D, 4); gl.uniform1i(u.O, 5); gl.uniform3fv(u.mean, M.mean);
      gl.uniform2f(u.edge, now.edge >= 1 ? 9 : now.edge, now.color >= 1 ? 9 : now.color); gl.uniform2fv(u.span, span);
      gl.uniform1f(u.extra, 0); if(wax) sendWax(u);
      gl.drawElements(gl.TRIANGLES, M.t * 3, gl.UNSIGNED_SHORT, 0);
      if(wax && wax.any){ // the smooth one, where the real one has handed over to it
        gl.uniform1f(u.extra, 1); gl.uniform3fv(u.mn, M.soft.min); gl.uniform1f(u.sc, M.soft.scale); gl.bindVertexArray(wax.more);
        gl.drawElements(gl.TRIANGLES, M.soft.t * 3, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null);
      }
      if(wax && (wax.drops.length || wax.wild > 0)) drawDrops(V);
    }
    var away = off() > 12 || zoom > 1.15;
    host.classList.toggle("m3-away", !story && away); front.tabIndex = !story && away ? 0 : -1;
  }

  /* ---------- the opening: from the photo to the model ---------- */
  function scene(t){
    if(cfg.still) return { photo:1 - ease(t, 7.4, 8), dots:0, edge:t < 7.4 ? 0 : 1, color:1, cam:t < 7.4 ? 0 : 1, rect:t < 7.4 ? 0 : 1, light:ease(t, 7.4, 8), card:ease(t, 4, 4.3) * (1 - ease(t, 7, 7.4)), az:M.home };   // reduced motion: only fades
    return {
      photo:1 - ease(t, 2.4, 3.3), rect:ease(t, 1.3, 2.3), cam:ease(t, 2.9, 3.7),
      dots:t < 1.8 ? 0 : t > 8.3 ? 0 : ease(t, 1.7, 3.1), card:ease(t, 5.3, 5.7) * (1 - ease(t, 6.9, 7.4)),
      edge:ease(t, 6.7, 8.1) * 1.03, color:ease(t, 7.1, 8.5) * 1.03, light:ease(t, 6.7, 8.3),
      az:M.home + 180 * ease(t, 3.3, 5.6) + 180 * ease(t, 7.5, 9.9)
    };
  }
  function tellStory(){
    var t = story.t, i = 0; now = scene(t); az = now.az; tilt = M.el;
    SAY_AT.forEach(function(s, k){ if(t >= s && !(cfg.still && (k === 1 || k === 2))) i = k; });
    if(cfg.still && t >= 4 && t < 7.4) i = 3;
    if(i !== story.line){ story.line = i; story.say(cfg.says[i]); }
  }
  function release(){ // the model is the kid's now
    var s = story; if(!s) return; story = null; now = free; az = M.home; tilt = M.el; zoom = 1; px = py = vel = 0; going = false; fingers.clear(); host.classList.remove("m3-story"); draw(); s.done();
  }

  function tick(t){
    raf = requestAnimationFrame(tick);
    var gap = (t - last) / 1000 || 0, dt = Math.min(.05, gap); last = t;
    if(host.clientWidth !== W || host.clientHeight !== H) size();
    if(story){
      // while the model is still loading, the photo waits; the time it has already been up counts
      if(ready || story.t < 1.2) story.t = Math.min(ready ? LENGTH : 1.2, story.t + Math.min(gap, 1));
      if(ready){ if(story.t >= LENGTH){ release(); return; } tellStory(); }
      draw(); if(ready) pace(gap); return;
    }
    if(!ready) return;
    for(var left = Math.min(.2, gap); left > .001; left -= .034) flow(Math.min(.034, left));   // in small steps, so a slow device keeps time too
    if(going){
      var d = ((aim - az) % 360 + 540) % 360 - 180, k = 1 - Math.exp(-dt * 7); az += d * k; tilt += (M.el - tilt) * k; zoom += (1 - zoom) * k; px -= px * k; py -= py * k; dirty = true;
      if(Math.abs(d) < .05 && Math.abs(zoom - 1) < .002){ az = aim; tilt = M.el; zoom = 1; px = py = 0; going = false; }
    } else if(!fingers.size && Math.abs(vel) > .5){ az -= vel * dt; vel *= Math.exp(-dt * 4); dirty = true; }
    if(dirty){ dirty = false; draw(); pace(gap); } else slow = 0;
  }

  /* ---------- soft wax: rub the bronze smooth, or splash it back ----------
     Every point knows two places: its real one, and where it lands on the smooth sculpture. s says how smooth it is:
     1 smooth, 0 real, and below 0 for a moment while a splash swings past the real shape and settles. */
  var RUB = 135, SPLASH = 270;   // how far a finger reaches, on the sculpture's own scale (it is 1330 tall)
  function getWax(){
    return waxing || (waxing = loaded.then(function(){ return get("soft.bin", "arrayBuffer"); }).then(function(b){
      if(dead) throw new Error("closed");
      var S = M.soft, n = M.n, m = S.own, e = n * 2, near = new Uint16Array(b, 0, n), place = new Uint16Array(b, e, S.points * 3), link = new Uint16Array(b, e += S.points * 6, m), seat = new Uint16Array(b, e += m * 2, S.cords - m), tris = e += (S.cords - m) * 2, dir = new Uint8Array(b, e += S.t * 6, S.points * 4), swing = new Int8Array(b, e + S.points * 4, n * 3);
      var z = new ArrayBuffer(n * 16), zp = new Uint16Array(z), zb = new Uint8Array(z), old = new Uint16Array(raw, 0, n * 14), fold = new Uint16Array(m * 3), i, k, a;
      var w = { n:n, m:m, from:new Float32Array(n * 3), by:new Float32Array(n * 3), s:new Float32Array(n), v:new Float32Array(n), wet:new Float32Array(n), kick:new Float32Array(n), when:new Float32Array(n), doing:new Uint8Array(n),
        out:new Int16Array(n * 2), outMore:new Int16Array(m * 2), link:link, under:new Uint16Array(n), clock:0, live:false, any:false, fresh:true, drops:[], spray:[], wild:0, last:null, face:new Int8Array(n * 4) };
      for(i = 0; i < n; i++) for(k = 0, a = near[i]; k < 4; k++){
        zb[i * 16 + 8 + k] = dir[a * 4 + k]; w.face[i * 4 + k] = dir[a * 4 + k]; zb[i * 16 + 12 + k] = k < 3 ? swing[i * 3 + k] : a >= S.cords ? 127 : 0; if(k > 2) continue;
        zp[i * 8 + k] = place[a * 3 + k]; w.under[i] = link[a < m ? a : a < S.cords ? seat[a - m] : 0]; w.from[i * 3 + k] = old[i * 14 + k] * M.scale + M.min[k]; w.by[i * 3 + k] = place[a * 3 + k] * S.scale + S.min[k] - w.from[i * 3 + k];
      }
      for(i = 0; i < m; i++){ // what no real point reaches (the tips of the ears, say) grows out of the nearest spot that one does
        a = near[link[i]] * 3; k = i * 3; var gap = clamp((Math.hypot(place[a] - place[k], place[a + 1] - place[k + 1], place[a + 2] - place[k + 2]) * S.scale - 8) / 12, 0, 1);
        for(var c = 0; c < 3; c++) fold[k + c] = place[k + c] + (place[a + c] - place[k + c]) * gap;
      }
      for(var seed = 11, j, r = function(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; w.spray.length < 150;){
        j = Math.floor(r() * n); k = j * 3; var far = Math.hypot(swing[k], swing[k + 1], swing[k + 2]) * .362; if(w.from[k + 1] < M.base.y + 150 || far < 8 + 30 * r()) continue;
        var q = [w.from[k] - M.center[0], (w.from[k + 1] - M.center[1]) * .8 + 90, w.from[k + 2] - M.center[2]], l = Math.hypot(q[0], q[1], q[2]) || 1, go = 70 + 200 * r(), big = 6 + 11 * r();
        q = q.map(function(v, a){ return go * (v / l * .75 + w.face[j * 4 + a] / 127 * .5 + (r() - .5) * .5); });
        for(var t = 0; t < 5; t++) w.spray.push({ at:[w.from[k], w.from[k + 1], w.from[k + 2]], go:q.map(function(v){ return v * (1 - t * .19) + (r() - .5) * 9; }), fall:70 * Math.pow(1 - t * .19, 2), r:big * [1, .5, .62, .36, .28][t] });   // a big drop, and smaller ones trailing back to where it came from
      }
      var buf = function(d, how){ var o = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o); gl.bufferData(gl.ARRAY_BUFFER, d, how || gl.STATIC_DRAW); return o; };
      var at = function(a, size, type, norm, stride, off){ gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, size, type, norm, stride, off); };
      buf(zb); at(5, 3, gl.UNSIGNED_SHORT, false, 16, 0); at(6, 3, gl.BYTE, true, 16, 8); at(7, 1, gl.UNSIGNED_BYTE, true, 16, 11); at(9, 4, gl.BYTE, true, 16, 12);
      w.sent = buf(w.out, gl.DYNAMIC_DRAW); at(8, 2, gl.SHORT, true, 4, 0);
      w.more = gl.createVertexArray(); gl.bindVertexArray(w.more);
      buf(place.subarray(0, m * 3)); at(5, 3, gl.UNSIGNED_SHORT, false, 6, 0); buf(fold); at(0, 3, gl.UNSIGNED_SHORT, false, 6, 0);
      buf(dir.subarray(0, m * 4)); at(6, 3, gl.BYTE, true, 4, 0); at(7, 1, gl.UNSIGNED_BYTE, true, 4, 3);
      w.sentMore = buf(w.outMore, gl.DYNAMIC_DRAW); at(8, 2, gl.SHORT, true, 4, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(b, tris, S.t * 6), gl.STATIC_DRAW);
      w.dropBox = gl.createVertexArray(); gl.bindVertexArray(w.dropBox); w.sentDrops = buf(new Float32Array(4 * 300), gl.DYNAMIC_DRAW); at(0, 4, gl.FLOAT, false, 16, 0); gl.bindVertexArray(null);
      drops = program(DROP_V, DROP_F, "V big"); wax = w; raw = null; dirty = true;
    }).catch(function(e){ waxing = null; throw e; }));
  }
  function sendWax(u){
    gl.uniform3fv(u.mn2, M.soft.min); gl.uniform1f(u.sc2, M.soft.scale); if(!wax.fresh) return; wax.fresh = false;
    var w = wax, o = w.out, q = w.outMore, i, k; w.any = false;
    for(i = 0; i < w.n; i++){ k = w.s[i]; if(k > .58 && w.s[w.under[i]] < .52) k = .58; o[i * 2] = clamp(k, -1.9, 1.9) * 16383; o[i * 2 + 1] = w.wet[i] * 16383; }   // (the real one stays, already smooth, until the smooth one has arrived there)
    for(i = 0; i < w.m; i++){ k = clamp(w.s[w.link[i]], 0, 1); if(k >= .5) w.any = true; q[i * 2] = k * 16383; }
    gl.bindBuffer(gl.ARRAY_BUFFER, w.sent); gl.bufferSubData(gl.ARRAY_BUFFER, 0, o); gl.bindBuffer(gl.ARRAY_BUFFER, w.sentMore); gl.bufferSubData(gl.ARRAY_BUFFER, 0, q);
  }
  function drawDrops(V){
    var d = wax.drops, k = wax.wild, a = new Float32Array((d.length + (k > 0 ? wax.spray.length : 0)) * 4); d.forEach(function(p, i){ a.set([p.x, p.y, p.z, p.r * clamp((p.life - p.t) * 4, 0, 1)], i * 4); });
    if(k > 0) wax.spray.forEach(function(p, i){ a.set([p.at[0] + p.go[0] * k, p.at[1] + p.go[1] * k - p.fall * k * k, p.at[2] + p.go[2] * k, p.r * Math.min(1, k * 2.5)], (d.length + i) * 4); });
    gl.useProgram(drops.p); gl.uniformMatrix4fv(drops.u.V, false, V); gl.uniform1f(drops.u.big, 2 * unit * zoom * sharp);
    gl.bindVertexArray(wax.dropBox); gl.bindBuffer(gl.ARRAY_BUFFER, wax.sentDrops); gl.bufferSubData(gl.ARRAY_BUFFER, 0, a); gl.drawArrays(gl.POINTS, 0, a.length / 4); gl.bindVertexArray(null);
  }
  function there(s){ return s > 0 ? Math.min(1, s * 1.75) : 0; }   // how far a point has slid toward its smooth place (the same rule as in SHAPE_V)
  function placeOf(i){ var w = wax, k = i * 3, s = there(w.s[i]); return [w.from[k] + w.by[k] * s, w.from[k + 1] + w.by[k + 1] * s, w.from[k + 2] + w.by[k + 2] * s]; }
  function under(e){ // the point of the sculpture under a finger, or -1
    var b = cv.getBoundingClientRect(), fx = e.clientX - b.left, fy = e.clientY - b.top, m = rows(), A = m[0], B = m[1], C = m[2], w = wax, f = w.from, g = w.by, s = w.s, reach = Math.pow(Math.max(9, 8 * unit * zoom), 2), far2 = 28 * 28, best = -1, deep = 1e9, near = -1;
    for(var i = 0, k = 0; i < w.n; i++, k += 3){
      var h = there(s[i]), x = f[k] + g[k] * h, y = f[k + 1] + g[k + 1] * h, z = f[k + 2] + g[k + 2] * h, d = C[0] * x + C[1] * y + C[2] * z + C[3], dx = (A[0] * x + A[1] * y + A[2] * z + A[3]) / d - fx, dy = (B[0] * x + B[1] * y + B[2] * z + B[3]) / d - fy, q = dx * dx + dy * dy;
      if(q < reach){ if(d < deep){ deep = d; best = i; } } else if(q < far2){ far2 = q; near = i; }
    }
    return best >= 0 ? best : near;
  }
  function press(dt){ // a finger rubbing: the longer it stays, the smoother it gets
    var w = wax, c = placeOf(rub.i), R = RUB * RUB / Math.max(1, zoom), f = w.from, g = w.by, s = w.s;
    for(var i = 0, k = 0; i < w.n; i++, k += 3){
      var h = there(s[i]), x = f[k] + g[k] * h - c[0], y = f[k + 1] + g[k + 1] * h - c[1], z = f[k + 2] + g[k + 2] * h - c[2], q = 1 - (x * x + y * y + z * z) / R;
      if(q > 0){ s[i] = Math.min(1, Math.max(0, s[i]) + dt * 4.5 * q); w.v[i] = 0; w.wet[i] = 0; w.doing[i] = 0; w.when[i] = 0; }
    }
    w.last = c; w.fresh = true; dirty = true;
  }
  function splash(i, power){ // one hit: the smooth bronze jumps, swings past its real shape and settles, a little later farther out
    var w = wax, c = placeOf(i), f = w.from, R = SPLASH; w.last = c; w.wild = 0;
    for(var j = 0, k = 0; j < w.n; j++, k += 3){
      var d = Math.hypot(f[k] - c[0], f[k + 1] - c[1], f[k + 2] - c[2]); if(d > R) continue;
      w.when[j] = w.clock + d / 1700; w.doing[j] = 2; w.kick[j] = (3 + 13 * (1 - d / R)) * (power || 1) * (.5 + .5 * Math.max(0, Math.min(1, w.s[j])));
    }
    w.live = true; if(!cfg.still) fling(c, i, 26);
  }
  function fling(c, i, count){ // drops fly off, mostly straight out from where it was hit
    var w = wax, o = [c[0] - M.center[0], (c[1] - M.center[1]) * .4 + 60, c[2] - M.center[2]], l = Math.hypot(o[0], o[1], o[2]) || 1, a = axes()[2], r = function(){ return Math.random() * 2 - 1; };
    for(var k = 0; k < count && w.drops.length < 200; k++){
      var v = 260 + 620 * Math.random(); w.drops.push({ x:c[0], y:c[1], z:c[2], r:5 + 15 * Math.pow(Math.random(), 2), t:0, life:.55 + .6 * Math.random(),
        vx:(o[0] / l * .7 + a[0] * .5 + r() * .7) * v, vy:(o[1] / l * .6 + .45 + r() * .6) * v, vz:(o[2] / l * .7 + a[2] * .5 + r() * .7) * v });
    }
  }
  function all(kind, speed, kick){ // the rest of the sculpture follows, spreading out from the last touch
    var w = wax, c = w.last || M.center, f = w.from;
    for(var j = 0, k = 0; j < w.n; j++, k += 3){
      if(kind === 1 ? w.s[j] >= 1 : w.doing[j] === 2 || w.s[j] < .02) continue;
      w.when[j] = w.clock + Math.hypot(f[k] - c[0], f[k + 1] - c[1], f[k + 2] - c[2]) / speed + .001; w.doing[j] = kind; w.kick[j] = kick;
    }
    w.live = true;
  }
  function flow(dt){ // move every point that is on its way
    var w = wax; if(!w) return; if(rub && rub.i >= 0) press(dt);
    if(w.drops.length){
      w.drops = w.drops.filter(function(p){ p.t += dt; p.vy -= 1700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; return p.t < p.life && p.y > M.base.y; }); dirty = true;
    }
    if(!w.live) return;
    w.clock += dt; var s = w.s, v = w.v, busy = false, soft = 1 - Math.exp(-dt * 5), dry = Math.exp(-dt * 2.4), still = !!cfg.still;
    for(var i = 0; i < w.n; i++){
      var d = w.doing[i]; if(!d) continue; busy = true;
      if(w.when[i] > 0){ if(w.clock < w.when[i]) continue; w.when[i] = 0; if(d === 2 && !still){ v[i] = -w.kick[i]; w.wet[i] = Math.min(1, w.kick[i] / 12); } }
      if(d === 1){ s[i] += (1.004 - s[i]) * soft; if(s[i] >= 1){ s[i] = 1; w.doing[i] = 0; } }
      else if(still){ s[i] -= s[i] * soft; if(s[i] < .004){ s[i] = 0; w.doing[i] = 0; } }
      else { v[i] -= (170 * s[i] + 6.5 * v[i]) * dt; s[i] += v[i] * dt; w.wet[i] *= dry; if(Math.abs(s[i]) < .004 && Math.abs(v[i]) < .06 && w.wet[i] < .01){ s[i] = v[i] = w.wet[i] = 0; w.doing[i] = 0; } }
    }
    w.live = busy; w.fresh = true; dirty = true;
  }
  function smoothness(seen){ // 0 to 1: for all of it, or just for the side of the horse and rider that shows
    var t = 0, all = 0, w = wax, a = axes()[2]; if(!w) return 0;
    for(var i = 0; i < w.n; i++){
      if(seen && (w.from[i * 3 + 1] < M.base.y + 45 || w.face[i * 4] * a[0] + w.face[i * 4 + 1] * a[1] + w.face[i * 4 + 2] * a[2] < 32)) continue;
      all++; t += w.doing[i] === 1 ? 1 : w.doing[i] === 2 ? 0 : clamp(w.s[i], 0, 1);
    }
    return all ? t / all : 0;
  }
  function setWax(k){ if(!wax) return; wax.s.fill(k); [wax.v, wax.wet, wax.when, wax.doing].forEach(function(a){ a.fill(0); }); wax.drops = []; wax.wild = Math.max(0, -k); wax.live = false; wax.last = null; wax.fresh = true; dirty = true; }

  function pace(gap){ // on a device that can't keep up, draw a little softer so turning stays smooth
    slow = gap > .045 && gap < 1 ? slow + 1 : Math.max(0, slow - 1);
    if(slow > 12 && sharp > 1){ sharp = Math.max(1, sharp - .5); slow = 0; size(); }
  }

  /* ---------- fingers ---------- */
  function hold(){ var l = Math.min(W, H) * .5 * Math.max(0, zoom - .8); px = clamp(px, -l, l); py = clamp(py, -l * 1.3, l * 1.3); }
  cv.addEventListener("pointerdown", function(e){ if(story || !ready) return; try{ cv.setPointerCapture(e.pointerId); }catch(_){} going = false; vel = 0; rub = null;
    if(hand && wax && !fingers.size){ var i = under(e); if(i >= 0){ if(hand === "rub"){ rub = { id:e.pointerId, i:i }; } else { splash(i); } if(api.onfeel) api.onfeel(hand, e); } }
    fingers.set(e.pointerId, [e.clientX, e.clientY, e.timeStamp]); });
  cv.addEventListener("pointermove", function(e){
    var o = fingers.get(e.pointerId); if(!o) return;
    var n = [e.clientX, e.clientY, e.timeStamp], dx = n[0] - o[0], dy = n[1] - o[1];
    if(rub && rub.id === e.pointerId){ rub.i = rub.over ? -1 : under(e); fingers.set(e.pointerId, n); return; }   // off the sculpture it does nothing
    if(fingers.size === 1){
      var s = 180 / Math.max(300, W * .8) / Math.max(1, zoom * .8); az -= dx * s; tilt = clamp(tilt + dy * s * .5, 0, 20);
      vel = .6 * vel + .4 * dx * s / Math.max(8, n[2] - o[2]) * 1000;
    } else if(fingers.size === 2){
      var other = null; fingers.forEach(function(v, k){ if(k !== e.pointerId) other = v; });
      var a = Math.hypot(o[0] - other[0], o[1] - other[1]), b = Math.hypot(n[0] - other[0], n[1] - other[1]), r = cv.getBoundingClientRect(), z = clamp(zoom * b / Math.max(a, 1), 1, 4), k = z / zoom;
      var mx = (n[0] + other[0]) / 2 - r.left - W / 2, my = (n[1] + other[1]) / 2 - r.top - mid;
      px = mx - (mx - px) * k + dx / 2; py = my - (my - py) * k + dy / 2; zoom = z; hold(); vel = 0;
    }
    fingers.set(e.pointerId, n); dirty = true;
  });
  function up(e){ if(rub && rub.id === e.pointerId) rub = null; var o = fingers.get(e.pointerId); if(o && e.timeStamp - o[2] > 80) vel = 0; fingers.delete(e.pointerId); }
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function(n){ cv.addEventListener(n, up); });
  ["touchstart", "touchmove"].forEach(function(n){ cv.addEventListener(n, function(e){ e.preventDefault(); }, { passive:false }); });   // iPhones would drag the page along
  cv.addEventListener("wheel", function(e){ e.preventDefault(); if(story) return; going = false; zoom = clamp(zoom * Math.exp(-e.deltaY * .0015), 1, 4); hold(); dirty = true; }, { passive:false });
  cv.addEventListener("webglcontextlost", function(){ api.lost = true; if(api.onlost) api.onlost(); });
  front.addEventListener("click", function(){ vel = 0; aim = M.home; going = true; });
  function key(e){ var k = { ArrowLeft:8, ArrowRight:-8 }[e.key]; if(k && !story && ready){ going = false; vel = 0; az += k; dirty = true; } }

  var api = {
    loaded:loaded, lost:false, onlost:null, onfeel:null,
    // soft wax: fetch what it needs; what a finger does ("rub", "splash" or "" to turn); do the rest; set it (1 smooth, 0 real); how smooth it is overall
    soften:getWax, feel:function(h){ hand = h || ""; if(rub){ rub.i = -1; rub.over = true; } host.classList.toggle("m3-hand", !!h); }, smoothRest:function(){ all(1, 900, 0); }, splashRest:function(){ all(2, 1100, 9); if(!cfg.still) for(var k = 0; k < 5; k++){ var i = Math.floor(Math.random() * wax.n); fling(placeOf(i), i, 14); } },
    set:setWax, smoothness:smoothness, moving:function(){ return !!wax && (wax.live || wax.drops.length > 0); }, turnBy:function(d){ vel = 0; aim = az + d; going = true; },
    // play the opening; say(text) shows each line, done() runs when the model is ready to be touched
    begin:function(say, done){ api.stop(); api.feel(""); setWax(0); story = { t:0, line:0, say:say, done:done }; now = { photo:1, dots:0, edge:0, color:0, cam:0, rect:0, light:0, card:0 }; host.classList.add("m3-story"); size(); draw(); say(cfg.says[0]); last = performance.now(); raf = requestAnimationFrame(tick); addEventListener("keydown", key); },
    // no opening: the model is ready to turn, from the front or wherever it was left
    free:function(keep){ api.stop(); api.feel(""); if(!keep) setWax(0); host.classList.remove("m3-story"); now = free; if(M && !keep){ az = M.home; tilt = M.el; zoom = 1; px = py = 0; } going = false; size(); dirty = true; last = performance.now(); raf = requestAnimationFrame(tick); addEventListener("keydown", key); },
    snap:function(){ // a picture of the model just as it stands now, on its pale backdrop, trimmed to an upright shape
      if(!ready) return ""; draw();
      var w = Math.min(cv.width, cv.height * .9), h = Math.min(cv.height, w / .84), y = clamp(mid * sharp - h / 2, 0, cv.height - h), k = Math.min(1, 800 / h), c = document.createElement("canvas"), x = c.getContext("2d"), g;
      c.width = Math.round(w * k); c.height = Math.round(h * k); g = x.createLinearGradient(0, 0, 0, c.height);
      [[0, "#b9b9c3"], [.38, "#c3c3cb"], [.62, "#c9c9d0"], [.78, "#b7b7be"], [.9, "#a3a3aa"], [1, "#9c9ca3"]].forEach(function(s){ g.addColorStop(s[0], s[1]); });
      x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); x.drawImage(cv, (cv.width - w) / 2, y, w, h, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", .85);
    },
    skip:function(){ if(story && ready) release(); },
    playing:function(){ return !!story; },
    stop:function(){ cancelAnimationFrame(raf); raf = 0; story = null; rub = null; fingers.clear(); vel = 0; removeEventListener("keydown", key); },
    close:function(){ api.stop(); dead = true; api.onlost = null; var x = gl.getExtension("WEBGL_lose_context"); if(x) x.loseContext(); host.textContent = ""; },
    // for tests: hold the opening at one moment, look from one side, or move the bronze on by hand
    hold:function(t){ cancelAnimationFrame(raf); story = story || { line:-1, say:function(){}, done:function(){} }; story.t = t; tellStory(); size(); draw(); },
    look:function(a, z){ az = a; zoom = z || 1; vel = 0; going = false; dirty = true; }, step:function(dt){ cancelAnimationFrame(raf); raf = 0; flow(dt); draw(); }, at:function(){ return { az:az, tilt:tilt, zoom:zoom, t:story && story.t, sharp:sharp }; }
  };
  return api;
}
window.Sculpture3D = { make:make };
})();
