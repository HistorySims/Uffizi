/* A sculpture to walk around. It opens with the museum's photo, shows in ten seconds how that photo became
   a 3D model, and then hands the model over to a finger.
   A work asks for it with  model3d:{ dir, other, says:[...], note }  in works.js. The files in dir:
     shape.bin     the points (28 bytes each: place, direction, how each is colored), then the triangles
     model.json    sizes, and where the photo's camera stood
     photo.jpg     the museum's photo, trimmed;  cords.jpg: the same for the thin reins and rope
     far-side.jpg  pieces of the photos that color the side the museum's photo can't see
     light.png     how bright the bronze is facing each way;  marks.jpg: its small tool marks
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
uniform mat4 V; uniform vec3 mn; uniform float sc; out vec4 X; out vec3 N; out vec4 A; out vec4 C; out vec4 E; out float J;
void main(){ E = f; J = n.w; X = vec4(p * sc + mn, 1.); N = n.xyz; A = a; C = c; gl_Position = V * X; }`;
// Where the photo can see, use the photo, gently relit as you turn. The far side uses the other cast's photos.
// Everywhere else: bronze with small tool marks, lit the way the photo is lit.
// While the model is being built it rises from the base: plain clay up to edge.x, colored up to edge.y.
var SHAPE_F = `precision highp sampler3D; in vec4 X; in vec3 N; in vec4 A; in vec4 C; in vec4 E; in float J;
uniform sampler2D S, K, T, D, O; uniform sampler3D Q; uniform vec4 R[3]; uniform mat3 now, then; uniform float same; uniform vec3 mean; uniform vec2 edge, span; out vec4 o; float per, kl;
vec3 look(vec3 n){ return textureLod(K, vec2(n.x, -n.y) * .485 + .5, kl).rgb; }
vec3 q3(float s, float k, float l){ vec3 d = vec3(.53, .84, .1), p = X.xyz; p -= d * dot(d, p) * (1. - 1. / l); return textureLod(Q, p / (32. * s) + k, max(0., log2(per / s) - .3)).rgb - .5; }
float marks(vec3 p, vec3 w, float s){ float l = max(0., log2(per / s * float(textureSize(D, 0).x)) - .3); return dot(w, vec3(textureLod(D, p.zy / s, l).r, textureLod(D, p.xz / s, l).r, textureLod(D, p.xy / s, l).r)) - .5; }
void main(){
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
  var az = 0, tilt = 0, zoom = 1, px = 0, py = 0, vel = 0, going = false, fingers = new Map();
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
    M = d[0];
    shape = program(SHAPE_V, SHAPE_F, "V mn sc R now then same mean S K Q T D O edge span");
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
      gl.drawElements(gl.TRIANGLES, M.t * 3, gl.UNSIGNED_SHORT, 0);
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
    if(going){
      var d = ((M.home - az) % 360 + 540) % 360 - 180, k = 1 - Math.exp(-dt * 7); az += d * k; tilt += (M.el - tilt) * k; zoom += (1 - zoom) * k; px -= px * k; py -= py * k; dirty = true;
      if(Math.abs(d) < .05 && Math.abs(zoom - 1) < .002){ az = M.home; tilt = M.el; zoom = 1; px = py = 0; going = false; }
    } else if(!fingers.size && Math.abs(vel) > .5){ az -= vel * dt; vel *= Math.exp(-dt * 4); dirty = true; }
    if(dirty){ dirty = false; draw(); pace(gap); } else slow = 0;
  }
  function pace(gap){ // on a device that can't keep up, draw a little softer so turning stays smooth
    slow = gap > .045 && gap < 1 ? slow + 1 : Math.max(0, slow - 1);
    if(slow > 12 && sharp > 1){ sharp = Math.max(1, sharp - .5); slow = 0; size(); }
  }

  /* ---------- fingers ---------- */
  function hold(){ var l = Math.min(W, H) * .5 * Math.max(0, zoom - .8); px = clamp(px, -l, l); py = clamp(py, -l * 1.3, l * 1.3); }
  cv.addEventListener("pointerdown", function(e){ if(story || !ready) return; try{ cv.setPointerCapture(e.pointerId); }catch(_){} fingers.set(e.pointerId, [e.clientX, e.clientY, e.timeStamp]); going = false; vel = 0; });
  cv.addEventListener("pointermove", function(e){
    var o = fingers.get(e.pointerId); if(!o) return;
    var n = [e.clientX, e.clientY, e.timeStamp], dx = n[0] - o[0], dy = n[1] - o[1];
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
  function up(e){ var o = fingers.get(e.pointerId); if(o && e.timeStamp - o[2] > 80) vel = 0; fingers.delete(e.pointerId); }
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function(n){ cv.addEventListener(n, up); });
  ["touchstart", "touchmove"].forEach(function(n){ cv.addEventListener(n, function(e){ e.preventDefault(); }, { passive:false }); });   // iPhones would drag the page along
  cv.addEventListener("wheel", function(e){ e.preventDefault(); if(story) return; going = false; zoom = clamp(zoom * Math.exp(-e.deltaY * .0015), 1, 4); hold(); dirty = true; }, { passive:false });
  cv.addEventListener("webglcontextlost", function(){ api.lost = true; if(api.onlost) api.onlost(); });
  front.addEventListener("click", function(){ vel = 0; going = true; });
  function key(e){ var k = { ArrowLeft:8, ArrowRight:-8 }[e.key]; if(k && !story && ready){ going = false; vel = 0; az += k; dirty = true; } }

  var api = {
    loaded:loaded, lost:false, onlost:null,
    // play the opening; say(text) shows each line, done() runs when the model is ready to be touched
    begin:function(say, done){ api.stop(); story = { t:0, line:0, say:say, done:done }; now = { photo:1, dots:0, edge:0, color:0, cam:0, rect:0, light:0, card:0 }; host.classList.add("m3-story"); size(); draw(); say(cfg.says[0]); last = performance.now(); raf = requestAnimationFrame(tick); addEventListener("keydown", key); },
    // no opening: the model is ready to turn, from the front or wherever it was left
    free:function(keep){ api.stop(); host.classList.remove("m3-story"); now = free; if(M && !keep){ az = M.home; tilt = M.el; zoom = 1; px = py = 0; } going = false; size(); dirty = true; last = performance.now(); raf = requestAnimationFrame(tick); addEventListener("keydown", key); },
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
    stop:function(){ cancelAnimationFrame(raf); raf = 0; story = null; fingers.clear(); vel = 0; removeEventListener("keydown", key); },
    close:function(){ api.stop(); dead = true; api.onlost = null; var x = gl.getExtension("WEBGL_lose_context"); if(x) x.loseContext(); host.textContent = ""; },
    // for tests: hold the opening at one moment, or look from one side
    hold:function(t){ cancelAnimationFrame(raf); story = story || { line:-1, say:function(){}, done:function(){} }; story.t = t; tellStory(); size(); draw(); },
    look:function(a, z){ az = a; zoom = z || 1; vel = 0; going = false; dirty = true; }, at:function(){ return { az:az, tilt:tilt, zoom:zoom, t:story && story.t, sharp:sharp }; }
  };
  return api;
}
window.Sculpture3D = { make:make };
})();
