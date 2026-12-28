/* Soraya – 3D-Mond (WebGL, ohne Bibliothek)
   Eine Kugel mit echter Mondoberflaeche (NASA LRO, gemeinfrei: brand/mond-karte.webp), beleuchtet nach
   der Mondphase von heute, dreht sich langsam und laesst sich mit Finger oder Maus drehen.
   Laeuft nur, solange er zu sehen ist; bei "weniger Bewegung" steht er still. Ohne WebGL bleibt das
   vorhandene Bild (Fallback) sichtbar.

   SorayaMond3D.zeige(huelle, elong, {textur, schein})
     huelle: Element, in das der Mond kommt (sein bisheriger Inhalt bleibt als Fallback darunter)
     elong:  Winkel Mond-Sonne in Grad (0 Neumond, 90 erstes Viertel, 180 Vollmond, 270 letztes Viertel)
*/
(function () {
  "use strict";
  var ruhig = false;
  try { ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  var VS = "attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}";
  var FS = [
    "precision mediump float;varying vec2 v;uniform sampler2D tex;uniform vec3 L;uniform float dreh,neig,R,schein;",
    "const float PI=3.14159265;",
    "void main(){",
    " vec2 q=v/R; float d2=dot(q,q);",
    " vec3 gold=vec3(1.,.86,.58);",
    " if(d2>1.){ float d=sqrt(d2); float g=exp(-(d-1.)*7.)*schein*(.25+.75*clamp(L.z*.5+.5,0.,1.));",
    "   gl_FragColor=vec4(gold*g,g); return; }",
    " vec3 n=vec3(q.x,q.y,sqrt(1.-d2));",
    " float cn=cos(neig),sn=sin(neig); vec3 m=vec3(n.x,n.y*cn-n.z*sn,n.y*sn+n.z*cn);",
    " float lon=atan(m.x,m.z)+dreh, lat=asin(clamp(m.y,-1.,1.));",
    " vec3 c=texture2D(tex,vec2(fract(lon/(2.*PI)+.5),.5-lat/PI)).rgb;",
    " float hell=dot(n,normalize(L));",
    " float licht=smoothstep(-.06,.22,hell)*(.35+.65*clamp(hell,0.,1.));",
    " vec3 erdschein=c*vec3(.20,.22,.30)*.55;",
    " vec3 farbe=erdschein+c*vec3(1.08,1.,.88)*licht*1.25;",
    " float rand=smoothstep(.82,1.,sqrt(d2));",
    " farbe+=gold*rand*.22*clamp(hell+.3,0.,1.);",
    " float kante=1.-smoothstep(.985,1.,sqrt(d2));",
    " gl_FragColor=vec4(farbe*kante,kante);",
    "}"
  ].join("\n");

  var bild = null, bildLaedt = null;
  function ladeTextur(url) {
    if (bild) return Promise.resolve(bild);
    if (!bildLaedt) bildLaedt = new Promise(function (ok, nein) {
      var i = new Image(); i.decoding = "async";
      i.onload = function () { bild = i; ok(i); }; i.onerror = nein; i.src = url;
    });
    return bildLaedt;
  }

  function Mond(huelle, opts) {
    var cv = document.createElement("canvas");
    cv.className = "mond3d";
    cv.setAttribute("aria-hidden", "true");
    var gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: true }) ||
             cv.getContext("experimental-webgl", { premultipliedAlpha: true, alpha: true });
    if (!gl) return null;
    function shader(typ, src) {
      var s = gl.createShader(typ); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    var pr = gl.createProgram();
    gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var pa = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(pa); gl.vertexAttribPointer(pa, 2, gl.FLOAT, false, 0, 0);
    var u = {}; ["L", "dreh", "neig", "R", "schein"].forEach(function (k) { u[k] = gl.getUniformLocation(pr, k); });
    gl.uniform1f(u.R, opts.radius || 0.72); gl.uniform1f(u.schein, opts.schein == null ? 0.9 : opts.schein);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    var self = { cv: cv, dreh: 0.6, neig: 0.12, elong: 90, bereit: false, sichtbar: true, zieh: null, tempo: 0 };
    function groesse() {
      var d = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth || huelle.clientWidth || 96;
      var s = Math.round(w * d);
      if (cv.width !== s) { cv.width = cv.height = s; gl.viewport(0, 0, s, s); }
    }
    function male() {
      if (!self.bereit) return;
      groesse();
      var e = self.elong * Math.PI / 180;
      gl.uniform3f(u.L, Math.sin(e), 0.12, -Math.cos(e));
      gl.uniform1f(u.dreh, self.dreh); gl.uniform1f(u.neig, self.neig);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    self.male = male;

    ladeTextur(opts.textur || "/brand/mond-karte.webp").then(function (img) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      // 1024x512 ist eine Zweierpotenz -> Mipmaps fuer ruhige Kanten
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      self.bereit = true;
      huelle.classList.add("mond3d-an");
      male();
    }).catch(function () { cv.remove(); });

    // Drehen mit Finger/Maus (waagrecht), sanftes Auslaufen
    var letzt = null;
    cv.addEventListener("pointerdown", function (ev) { letzt = ev.clientX; self.zieh = true; self.tempo = 0; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} });
    cv.addEventListener("pointermove", function (ev) {
      if (letzt == null) return;
      var dx = ev.clientX - letzt; letzt = ev.clientX;
      var f = 3.2 / Math.max(60, cv.clientWidth);
      self.dreh -= dx * f; self.tempo = -dx * f * 60;
      if (ruhig) male();
    });
    function los() { letzt = null; self.zieh = null; }
    cv.addEventListener("pointerup", los); cv.addEventListener("pointercancel", los);
    cv.style.touchAction = "pan-y";

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { self.sichtbar = es[0].isIntersecting; });
      io.observe(huelle);
    }
    var t0 = 0;
    function lauf(t) {
      requestAnimationFrame(lauf);
      if (!self.sichtbar || document.hidden || !self.bereit) { t0 = t; return; }
      var dt = Math.min(0.05, (t - (t0 || t)) / 1000); t0 = t;
      if (!self.zieh) {
        self.tempo *= Math.pow(0.04, dt);              // Schwung laeuft aus
        self.dreh += (ruhig ? 0 : 0.06) * dt + self.tempo * dt;
      }
      male();
    }
    if (!ruhig) requestAnimationFrame(lauf);
    huelle.appendChild(cv);
    return self;
  }

  var MONDE = new WeakMap();
  window.SorayaMond3D = {
    zeige: function (huelle, elong, opts) {
      if (!huelle) return null;
      var m = MONDE.get(huelle);
      if (m && !m.cv.isConnected) {            // Inhalt wurde neu gesetzt: denselben Mond wieder einhaengen
        huelle.appendChild(m.cv);
        if (m.bereit) huelle.classList.add("mond3d-an");
      }
      if (!m) {
        try { m = Mond(huelle, opts || {}); } catch (e) { m = null; }
        if (!m) return null;
        MONDE.set(huelle, m);
      }
      if (Number.isFinite(+elong)) m.elong = ((+elong % 360) + 360) % 360;
      m.male();
      return m;
    }
  };
})();
