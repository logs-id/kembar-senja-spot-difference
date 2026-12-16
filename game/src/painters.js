// Procedural flat-shape painters. Every object in every scene is drawn
// from code — no images. An object is {kind,x,y,s,color,color2,flip,rot}
// where s is roughly its half-size in panel pixels.

function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function rr(c, x, y, w, h, r, fill) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, w, col) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke();
}
const SHADE = 'rgba(4,26,34,0.22)';
const HI = 'rgba(255,255,255,0.35)';

const P = {
  star(c, o) {
    const s = o.s;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.45 : s;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.fillStyle = o.color; c.fill();
    circ(c, -s * 0.18, -s * 0.22, s * 0.16, HI);
  },
  planet(c, o) {
    const s = o.s;
    c.save(); c.rotate(-0.32);
    ell(c, 0, 0, s * 1.55, s * 0.42, o.color2);
    c.restore();
    circ(c, 0, 0, s, o.color);
    ell(c, -s * 0.3, -s * 0.25, s * 0.42, s * 0.2, SHADE, -0.4);
    ell(c, s * 0.35, s * 0.3, s * 0.3, s * 0.15, HI, -0.4);
    c.save(); c.rotate(-0.32);
    c.beginPath(); c.ellipse(0, 0, s * 1.55, s * 0.42, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    c.lineWidth = s * 0.3; c.strokeStyle = o.color2; c.stroke();
    c.restore();
  },
  moon(c, o) {
    const s = o.s;
    circ(c, 0, 0, s, o.color);
    circ(c, s * 0.45, -s * 0.28, s * 0.82, o.bg || 'rgba(0,0,0,0)');
    circ(c, -s * 0.45, s * 0.3, s * 0.16, SHADE);
    circ(c, -s * 0.2, -s * 0.45, s * 0.11, SHADE);
  },
  comet(c, o) {
    const s = o.s;
    const g = c.createLinearGradient(-s * 2.4, s * 1.1, 0, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, o.color2);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -s * 0.5); c.lineTo(-s * 2.6, s * 1.5); c.lineTo(-s * 1.2, s * 1.15);
    c.lineTo(s * 0.35, s * 0.45); c.closePath(); c.fill();
    circ(c, 0, 0, s * 0.62, o.color);
    circ(c, -s * 0.18, -s * 0.18, s * 0.22, '#ffffff');
  },
  cloud(c, o) {
    const s = o.s;
    ell(c, -s * 0.55, s * 0.18, s * 0.62, s * 0.42, o.color);
    ell(c, s * 0.1, -s * 0.12, s * 0.78, s * 0.55, o.color);
    ell(c, s * 0.68, s * 0.2, s * 0.55, s * 0.38, o.color);
    rr(c, -s * 1.05, s * 0.12, s * 2.1, s * 0.5, s * 0.25, o.color);
    ell(c, s * 0.05, s * 0.48, s * 0.85, s * 0.16, SHADE);
  },
  balloon(c, o) {
    const s = o.s;
    ell(c, 0, -s * 0.25, s * 0.78, s * 0.95, o.color);
    ell(c, -s * 0.28, -s * 0.6, s * 0.2, s * 0.34, HI, -0.4);
    tri(c, -s * 0.16, s * 0.68, s * 0.16, s * 0.68, 0, s * 0.92, o.color2);
    c.beginPath(); c.moveTo(0, s * 0.92);
    c.quadraticCurveTo(s * 0.4, s * 1.35, 0, s * 1.8);
    c.lineWidth = 2; c.strokeStyle = 'rgba(240,250,250,0.75)'; c.stroke();
  },
  flag(c, o) {
    const s = o.s;
    line(c, -s * 0.5, -s, -s * 0.5, s, s * 0.13, '#d8e6e4');
    c.beginPath();
    c.moveTo(-s * 0.5, -s);
    c.quadraticCurveTo(s * 0.25, -s * 1.12, s * 0.95, -s * 0.72);
    c.quadraticCurveTo(s * 0.25, -s * 0.42, -s * 0.5, -s * 0.3);
    c.closePath(); c.fillStyle = o.color; c.fill();
    circ(c, s * 0.12, -s * 0.7, s * 0.17, o.color2);
  },
  pine(c, o) {
    const s = o.s;
    rr(c, -s * 0.11, s * 0.55, s * 0.22, s * 0.5, 3, '#6b4630');
    tri(c, 0, -s * 1.15, -s * 0.62, -s * 0.1, s * 0.62, -s * 0.1, o.color);
    tri(c, 0, -s * 0.62, -s * 0.8, s * 0.42, s * 0.8, s * 0.42, o.color);
    tri(c, 0, -s * 0.12, -s * 0.95, s * 0.85, s * 0.95, s * 0.85, o.color);
    tri(c, 0, -s * 1.15, 0, s * 0.85, s * 0.95, s * 0.85, SHADE);
  },
  lantern(c, o) {
    const s = o.s;
    const g = c.createRadialGradient(0, 0, s * 0.2, 0, 0, s * 1.9);
    g.addColorStop(0, 'rgba(255,196,92,0.5)');
    g.addColorStop(1, 'rgba(255,196,92,0)');
    circ(c, 0, 0, s * 1.9, g);
    line(c, 0, -s * 1.5, 0, -s * 0.85, 2.5, 'rgba(240,250,250,0.6)');
    rr(c, -s * 0.34, -s * 0.95, s * 0.68, s * 0.22, 3, o.color2);
    ell(c, 0, 0, s * 0.72, s * 0.85, o.color);
    ell(c, 0, 0, s * 0.4, s * 0.85, HI);
    line(c, -s * 0.72, 0, s * 0.72, 0, 2, SHADE);
    rr(c, -s * 0.3, s * 0.8, s * 0.6, s * 0.2, 3, o.color2);
    line(c, 0, s, 0, s * 1.45, 3, o.color2);
  },
  cat(c, o) {
    const s = o.s;
    ell(c, 0, s * 0.42, s * 0.72, s * 0.52, o.color);           // body
    c.beginPath();                                              // tail
    c.moveTo(s * 0.62, s * 0.55);
    c.quadraticCurveTo(s * 1.25, s * 0.4, s * 1.1, -s * 0.35);
    c.lineWidth = s * 0.24; c.strokeStyle = o.color; c.lineCap = 'round'; c.stroke();
    circ(c, -s * 0.42, -s * 0.28, s * 0.52, o.color);          // head
    tri(c, -s * 0.85, -s * 0.55, -s * 0.78, -s * 1.05, -s * 0.42, -s * 0.72, o.color);
    tri(c, -s * 0.38, -s * 0.72, -s * 0.1, -s * 1.05, s * 0.02, -s * 0.5, o.color);
    circ(c, -s * 0.58, -s * 0.32, s * 0.09, '#12303c');
    circ(c, -s * 0.24, -s * 0.32, s * 0.09, '#12303c');
    tri(c, -s * 0.47, -s * 0.14, -s * 0.35, -s * 0.14, -s * 0.41, -s * 0.04, o.color2);
    ell(c, -s * 0.35, s * 0.88, s * 0.3, s * 0.13, o.color);
    ell(c, s * 0.3, s * 0.88, s * 0.3, s * 0.13, o.color);
  },
  bird(c, o) {
    const s = o.s;
    ell(c, 0, s * 0.15, s * 0.85, s * 0.58, o.color, -0.25);
    circ(c, s * 0.62, -s * 0.38, s * 0.42, o.color);
    tri(c, s * 0.98, -s * 0.42, s * 1.42, -s * 0.28, s * 0.95, -s * 0.16, o.color2);
    circ(c, s * 0.72, -s * 0.46, s * 0.09, '#12303c');
    ell(c, -s * 0.1, s * 0.05, s * 0.55, s * 0.34, o.color2, -0.5);
    tri(c, -s * 0.7, s * 0.3, -s * 1.35, s * 0.62, -s * 0.62, s * 0.68, o.color2);
    line(c, -s * 0.1, s * 0.68, -s * 0.1, s * 1.0, 3, '#8a6a3b');
    line(c, s * 0.25, s * 0.65, s * 0.25, s * 1.0, 3, '#8a6a3b');
  },
  owl(c, o) {
    const s = o.s;
    ell(c, 0, s * 0.1, s * 0.68, s * 0.88, o.color);
    ell(c, 0, s * 0.42, s * 0.42, s * 0.5, o.color2);
    tri(c, -s * 0.6, -s * 0.62, -s * 0.66, -s * 1.05, -s * 0.2, -s * 0.78, o.color);
    tri(c, s * 0.6, -s * 0.62, s * 0.66, -s * 1.05, s * 0.2, -s * 0.78, o.color);
    circ(c, -s * 0.27, -s * 0.32, s * 0.26, '#fff7e6');
    circ(c, s * 0.27, -s * 0.32, s * 0.26, '#fff7e6');
    circ(c, -s * 0.27, -s * 0.32, s * 0.12, '#12303c');
    circ(c, s * 0.27, -s * 0.32, s * 0.12, '#12303c');
    tri(c, -s * 0.13, -s * 0.08, s * 0.13, -s * 0.08, 0, s * 0.12, '#ffb84d');
    ell(c, -s * 0.62, s * 0.25, s * 0.2, s * 0.5, SHADE, 0.25);
    ell(c, s * 0.62, s * 0.25, s * 0.2, s * 0.5, SHADE, -0.25);
  },
  telescope(c, o) {
    const s = o.s;
    line(c, -s * 0.1, s * 0.15, -s * 0.75, s * 1.05, s * 0.13, '#5b7d88');
    line(c, -s * 0.1, s * 0.15, s * 0.45, s * 1.05, s * 0.13, '#5b7d88');
    line(c, -s * 0.1, s * 0.15, -s * 0.12, s * 1.05, s * 0.13, '#47636e');
    c.save(); c.translate(0, -s * 0.25); c.rotate(-0.62);
    rr(c, -s * 1.05, -s * 0.3, s * 2.1, s * 0.6, s * 0.28, o.color);
    rr(c, s * 0.72, -s * 0.38, s * 0.42, s * 0.76, s * 0.16, o.color2);
    rr(c, -s * 1.28, -s * 0.17, s * 0.3, s * 0.34, s * 0.1, o.color2);
    rr(c, -s * 0.2, -s * 0.62, s * 0.85, s * 0.24, s * 0.1, o.color2);
    ell(c, -s * 0.4, -s * 0.12, s * 0.55, s * 0.12, HI);
    c.restore();
    circ(c, -s * 0.1, s * 0.15, s * 0.2, o.color2);
  },
  bread(c, o) {
    const s = o.s;
    rr(c, -s * 0.95, -s * 0.35, s * 1.9, s * 1.05, s * 0.5, o.color);
    ell(c, 0, -s * 0.32, s * 0.95, s * 0.42, o.color);
    for (let i = -1; i <= 1; i++)
      line(c, i * s * 0.5 - s * 0.14, -s * 0.62, i * s * 0.5 + s * 0.14, -s * 0.3, s * 0.13, o.color2);
    ell(c, 0, s * 0.62, s * 0.9, s * 0.14, SHADE);
  },
  croissant(c, o) {
    const s = o.s;
    ell(c, 0, 0, s * 0.62, s * 0.55, o.color, 0.2);
    ell(c, -s * 0.62, s * 0.28, s * 0.45, s * 0.34, o.color, 0.7);
    ell(c, s * 0.62, s * 0.28, s * 0.45, s * 0.34, o.color, -0.7);
    ell(c, -s * 1.0, s * 0.62, s * 0.3, s * 0.2, o.color2, 1.0);
    ell(c, s * 1.0, s * 0.62, s * 0.3, s * 0.2, o.color2, -1.0);
    line(c, -s * 0.3, -s * 0.42, -s * 0.18, s * 0.4, s * 0.1, o.color2);
    line(c, s * 0.3, -s * 0.42, s * 0.18, s * 0.4, s * 0.1, o.color2);
  },
  cake(c, o) {
    const s = o.s;
    rr(c, -s * 1.05, s * 0.72, s * 2.1, s * 0.18, s * 0.09, '#d8e6e4');
    rr(c, -s * 0.85, s * 0.05, s * 1.7, s * 0.72, s * 0.1, o.color);
    rr(c, -s * 0.62, -s * 0.52, s * 1.24, s * 0.62, s * 0.1, o.color2);
    for (let i = 0; i < 5; i++)
      circ(c, -s * 0.68 + i * s * 0.34, s * 0.08, s * 0.13, o.color2);
    for (let i = 0; i < 3; i++) {
      const x = -s * 0.4 + i * s * 0.4;
      circ(c, x, -s * 0.68, s * 0.17, '#ff4d6d');
      circ(c, x - s * 0.05, -s * 0.74, s * 0.06, HI);
    }
  },
  cupcake(c, o) {
    const s = o.s;
    c.beginPath();
    c.moveTo(-s * 0.62, s * 0.05); c.lineTo(s * 0.62, s * 0.05);
    c.lineTo(s * 0.45, s * 0.95); c.lineTo(-s * 0.45, s * 0.95);
    c.closePath(); c.fillStyle = o.color2; c.fill();
    for (let i = -2; i <= 2; i++)
      line(c, i * s * 0.24, s * 0.12, i * s * 0.18, s * 0.9, 2.5, SHADE);
    circ(c, -s * 0.42, -s * 0.12, s * 0.4, o.color);
    circ(c, s * 0.42, -s * 0.12, s * 0.4, o.color);
    circ(c, 0, -s * 0.45, s * 0.48, o.color);
    circ(c, 0, -s * 0.92, s * 0.2, '#ff4d6d');
    circ(c, -s * 0.07, -s * 0.99, s * 0.07, HI);
  },
  jar(c, o) {
    const s = o.s;
    rr(c, -s * 0.55, -s * 0.55, s * 1.1, s * 1.5, s * 0.22, 'rgba(205,238,240,0.55)');
    for (let i = 0; i < 7; i++) {
      const x = ((i * 37) % 10) / 10 - 0.5, y = ((i * 53) % 10) / 10;
      circ(c, x * s * 0.8, -s * 0.25 + y * s * 1.0, s * 0.19,
        i % 2 ? o.color : o.color2);
    }
    rr(c, -s * 0.62, -s * 0.92, s * 1.24, s * 0.42, s * 0.12, o.color2);
    rr(c, -s * 0.42, -s * 0.4, s * 0.2, s * 1.15, s * 0.1, 'rgba(255,255,255,0.4)');
  },
  teapot(c, o) {
    const s = o.s;
    ell(c, 0, s * 0.18, s * 0.85, s * 0.68, o.color);
    c.beginPath();                                   // spout
    c.moveTo(s * 0.68, -s * 0.05);
    c.quadraticCurveTo(s * 1.35, -s * 0.55, s * 1.3, -s * 0.05);
    c.quadraticCurveTo(s * 1.0, s * 0.25, s * 0.72, s * 0.4);
    c.closePath(); c.fillStyle = o.color; c.fill();
    c.beginPath();                                   // handle
    c.arc(-s * 0.92, s * 0.1, s * 0.42, Math.PI * 0.55, Math.PI * 1.5);
    c.lineWidth = s * 0.17; c.strokeStyle = o.color; c.stroke();
    ell(c, 0, -s * 0.48, s * 0.45, s * 0.2, o.color2);
    circ(c, 0, -s * 0.72, s * 0.16, o.color2);
    ell(c, -s * 0.3, -s * 0.05, s * 0.3, s * 0.42, HI, 0.3);
    rr(c, -s * 0.55, s * 0.82, s * 1.1, s * 0.14, s * 0.07, SHADE);
  },
  mug(c, o) {
    const s = o.s;
    rr(c, -s * 0.62, -s * 0.6, s * 1.24, s * 1.35, s * 0.16, o.color);
    c.beginPath(); c.arc(s * 0.78, s * 0.05, s * 0.42, -Math.PI / 2, Math.PI / 2);
    c.lineWidth = s * 0.2; c.strokeStyle = o.color; c.stroke();
    ell(c, 0, -s * 0.6, s * 0.62, s * 0.17, o.color2);
    circ(c, 0, s * 0.12, s * 0.3, o.color2);
    c.beginPath();
    c.moveTo(-s * 0.25, -s * 1.05);
    c.quadraticCurveTo(-s * 0.45, -s * 1.35, -s * 0.2, -s * 1.6);
    c.moveTo(s * 0.28, -s * 1.05);
    c.quadraticCurveTo(s * 0.08, -s * 1.35, s * 0.32, -s * 1.6);
    c.lineWidth = 3; c.strokeStyle = 'rgba(240,250,250,0.55)'; c.stroke();
  },
  clock(c, o) {
    const s = o.s;
    circ(c, 0, 0, s, o.color2);
    circ(c, 0, 0, s * 0.82, '#fff7e6');
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      circ(c, Math.cos(a) * s * 0.66, Math.sin(a) * s * 0.66, s * 0.055, '#7a5a36');
    }
    line(c, 0, 0, s * 0.34, -s * 0.42, s * 0.11, '#12303c');
    line(c, 0, 0, -s * 0.55, s * 0.18, s * 0.08, o.color);
    circ(c, 0, 0, s * 0.11, o.color);
  },
  plant(c, o) {
    const s = o.s;
    c.beginPath();
    c.moveTo(-s * 0.55, s * 0.15); c.lineTo(s * 0.55, s * 0.15);
    c.lineTo(s * 0.4, s * 0.95); c.lineTo(-s * 0.4, s * 0.95);
    c.closePath(); c.fillStyle = o.color2; c.fill();
    rr(c, -s * 0.62, -s * 0.02, s * 1.24, s * 0.24, s * 0.08, o.color2);
    for (let i = -2; i <= 2; i++) {
      const a = -Math.PI / 2 + i * 0.42;
      ell(c, Math.cos(a) * s * 0.55, s * 0.05 + Math.sin(a) * s * 0.55,
        s * 0.52, s * 0.2, o.color, a);
    }
    circ(c, 0, -s * 0.55, s * 0.16, '#ff8fab');
  },
  lamp(c, o) {
    const s = o.s;
    const g = c.createRadialGradient(0, -s * 0.35, s * 0.2, 0, -s * 0.35, s * 2.0);
    g.addColorStop(0, 'rgba(255,214,120,0.55)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    circ(c, 0, -s * 0.35, s * 2.0, g);
    line(c, 0, -s * 0.1, 0, s * 0.85, s * 0.13, o.color2);
    ell(c, 0, s * 0.92, s * 0.5, s * 0.14, o.color2);
    c.beginPath();
    c.moveTo(-s * 0.42, -s * 0.95); c.lineTo(s * 0.42, -s * 0.95);
    c.lineTo(s * 0.78, -s * 0.05); c.lineTo(-s * 0.78, -s * 0.05);
    c.closePath(); c.fillStyle = o.color; c.fill();
    ell(c, 0, -s * 0.05, s * 0.78, s * 0.13, '#ffe9b8');
  },
  fish(c, o) {
    const s = o.s;
    tri(c, -s * 0.75, 0, -s * 1.45, -s * 0.62, -s * 1.45, s * 0.62, o.color2);
    ell(c, 0, 0, s * 0.95, s * 0.58, o.color);
    ell(c, s * 0.15, s * 0.22, s * 0.6, s * 0.3, HI);
    c.beginPath(); c.arc(s * 0.32, 0, s * 0.52, -1.1, 1.1);
    c.lineWidth = s * 0.14; c.strokeStyle = o.color2; c.stroke();
    tri(c, -s * 0.15, -s * 0.45, s * 0.25, -s * 0.95, s * 0.45, -s * 0.4, o.color2);
    circ(c, s * 0.58, -s * 0.14, s * 0.13, '#fff');
    circ(c, s * 0.62, -s * 0.14, s * 0.07, '#12303c');
  },
  jellyfish(c, o) {
    const s = o.s;
    c.beginPath(); c.arc(0, 0, s * 0.8, Math.PI, 0);
    c.quadraticCurveTo(s * 0.8, s * 0.35, s * 0.45, s * 0.3);
    c.quadraticCurveTo(s * 0.2, s * 0.5, 0, s * 0.3);
    c.quadraticCurveTo(-s * 0.2, s * 0.5, -s * 0.45, s * 0.3);
    c.quadraticCurveTo(-s * 0.8, s * 0.35, -s * 0.8, 0);
    c.closePath(); c.fillStyle = o.color; c.fill();
    ell(c, -s * 0.3, -s * 0.42, s * 0.28, s * 0.18, HI, -0.5);
    circ(c, -s * 0.25, -s * 0.05, s * 0.08, '#12303c');
    circ(c, s * 0.25, -s * 0.05, s * 0.08, '#12303c');
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.moveTo(i * s * 0.3, s * 0.38);
      c.quadraticCurveTo(i * s * 0.3 + s * 0.28, s * 0.85, i * s * 0.3, s * 1.35);
      c.lineWidth = s * 0.13; c.strokeStyle = o.color2; c.lineCap = 'round'; c.stroke();
    }
  },
  turtle(c, o) {
    const s = o.s;
    ell(c, -s * 0.55, s * 0.45, s * 0.42, s * 0.2, o.color2, 0.7);
    ell(c, s * 0.45, s * 0.5, s * 0.42, s * 0.2, o.color2, -0.7);
    ell(c, 0, 0, s * 0.95, s * 0.68, o.color);
    ell(c, 0, -s * 0.08, s * 0.62, s * 0.42, o.color2);
    circ(c, -s * 0.25, -s * 0.15, s * 0.2, SHADE);
    circ(c, s * 0.3, s * 0.12, s * 0.17, SHADE);
    circ(c, s * 0.05, -s * 0.32, s * 0.14, SHADE);
    circ(c, s * 1.05, -s * 0.18, s * 0.34, o.color2);
    circ(c, s * 1.16, -s * 0.28, s * 0.08, '#12303c');
  },
  crab(c, o) {
    const s = o.s;
    for (let i = 0; i < 3; i++) {
      line(c, -s * 0.6, s * (0.1 + i * 0.22), -s * 1.25, s * (0.35 + i * 0.3), s * 0.13, o.color);
      line(c, s * 0.6, s * (0.1 + i * 0.22), s * 1.25, s * (0.35 + i * 0.3), s * 0.13, o.color);
    }
    ell(c, 0, 0, s * 0.78, s * 0.55, o.color);
    ell(c, 0, -s * 0.18, s * 0.5, s * 0.3, HI);
    circ(c, -s * 0.95, -s * 0.55, s * 0.36, o.color);
    circ(c, s * 0.95, -s * 0.55, s * 0.36, o.color);
    tri(c, -s * 0.95, -s * 0.9, -s * 0.68, -s * 0.62, -s * 1.22, -s * 0.6, o.color2);
    tri(c, s * 0.95, -s * 0.9, s * 0.68, -s * 0.62, s * 1.22, -s * 0.6, o.color2);
    line(c, -s * 0.22, -s * 0.45, -s * 0.3, -s * 0.78, s * 0.1, o.color);
    line(c, s * 0.22, -s * 0.45, s * 0.3, -s * 0.78, s * 0.1, o.color);
    circ(c, -s * 0.3, -s * 0.85, s * 0.14, '#fff');
    circ(c, s * 0.3, -s * 0.85, s * 0.14, '#fff');
    circ(c, -s * 0.3, -s * 0.85, s * 0.07, '#12303c');
    circ(c, s * 0.3, -s * 0.85, s * 0.07, '#12303c');
  },
  coral(c, o) {
    const s = o.s;
    c.lineCap = 'round';
    const branch = (x, y, a, len, w, d) => {
      const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      line(c, x, y, x2, y2, w, o.color);
      circ(c, x2, y2, w * 0.62, o.color2);
      if (d <= 0) return;
      branch(x2, y2, a - 0.5, len * 0.72, w * 0.72, d - 1);
      branch(x2, y2, a + 0.45, len * 0.68, w * 0.72, d - 1);
    };
    branch(0, s * 0.9, -Math.PI / 2, s * 0.85, s * 0.3, 3);
  },
  seaweed(c, o) {
    const s = o.s;
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(i * s * 0.42, s);
      c.quadraticCurveTo(i * s * 0.42 + s * 0.55, s * 0.2, i * s * 0.42, -s * (0.75 + (i === 0 ? 0.35 : 0)));
      c.quadraticCurveTo(i * s * 0.42 - s * 0.4, s * 0.1, i * s * 0.42 - s * 0.3, s);
      c.closePath(); c.fillStyle = i === 0 ? o.color : o.color2; c.fill();
    }
  },
  shell(c, o) {
    const s = o.s;
    c.beginPath(); c.arc(0, s * 0.35, s * 0.9, Math.PI, 0);
    c.closePath(); c.fillStyle = o.color; c.fill();
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI / 2 + i * 0.38;
      line(c, 0, s * 0.35, Math.cos(a) * s * 0.88, s * 0.35 + Math.sin(a) * s * 0.88, 3, o.color2);
    }
    ell(c, 0, s * 0.42, s * 0.34, s * 0.18, o.color2);
  },
  starfish(c, o) {
    const s = o.s;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.52 : s;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.fillStyle = o.color; c.fill();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      circ(c, Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.1, o.color2);
    }
    circ(c, 0, 0, s * 0.14, o.color2);
  },
  book(c, o) {
    const s = o.s;
    rr(c, -s * 0.62, -s * 0.9, s * 1.24, s * 1.8, s * 0.12, o.color);
    rr(c, -s * 0.62, -s * 0.9, s * 0.3, s * 1.8, s * 0.12, SHADE);
    rr(c, -s * 0.12, -s * 0.62, s * 0.55, s * 0.16, 3, o.color2);
    rr(c, -s * 0.12, -s * 0.3, s * 0.55, s * 0.16, 3, o.color2);
    circ(c, s * 0.16, s * 0.35, s * 0.26, o.color2);
    rr(c, s * 0.42, -s * 0.9, s * 0.14, s * 1.8, 3, 'rgba(255,247,230,0.85)');
  },
  globe(c, o) {
    const s = o.s;
    line(c, 0, s * 0.55, 0, s * 0.95, s * 0.14, o.color2);
    ell(c, 0, s * 1.0, s * 0.55, s * 0.15, o.color2);
    circ(c, 0, -s * 0.15, s * 0.78, o.color);
    ell(c, -s * 0.32, -s * 0.42, s * 0.34, s * 0.24, o.color2, -0.5);
    ell(c, s * 0.3, s * 0.05, s * 0.3, s * 0.4, o.color2, 0.4);
    ell(c, -s * 0.15, s * 0.32, s * 0.24, s * 0.16, o.color2, 0.2);
    c.beginPath(); c.arc(0, -s * 0.15, s * 0.92, Math.PI * 0.15, Math.PI * 1.25);
    c.lineWidth = s * 0.09; c.strokeStyle = o.color2; c.stroke();
  },
  candle(c, o) {
    const s = o.s;
    const g = c.createRadialGradient(0, -s * 0.75, 2, 0, -s * 0.75, s * 1.7);
    g.addColorStop(0, 'rgba(255,196,92,0.55)');
    g.addColorStop(1, 'rgba(255,196,92,0)');
    circ(c, 0, -s * 0.75, s * 1.7, g);
    rr(c, -s * 0.34, -s * 0.25, s * 0.68, s * 1.2, s * 0.12, o.color);
    ell(c, -s * 0.3, -s * 0.1, s * 0.14, s * 0.34, o.color);
    ell(c, 0, -s * 0.72, s * 0.2, s * 0.42, '#ffb84d');
    ell(c, 0, -s * 0.62, s * 0.1, s * 0.24, '#fff3c4');
    ell(c, 0, s * 1.0, s * 0.6, s * 0.14, o.color2);
  },
  tent(c, o) {
    const s = o.s;
    tri(c, 0, -s * 0.95, -s * 1.35, s * 0.85, s * 1.35, s * 0.85, o.color);
    tri(c, 0, -s * 0.95, 0, s * 0.85, s * 1.35, s * 0.85, SHADE);
    tri(c, 0, -s * 0.28, -s * 0.52, s * 0.85, s * 0.52, s * 0.85, o.color2);
    tri(c, 0, -s * 0.28, 0, s * 0.85, s * 0.52, s * 0.85, 'rgba(255,214,120,0.85)');
    line(c, 0, -s * 0.95, 0, -s * 1.3, 3, '#d8e6e4');
    tri(c, 0, -s * 1.3, s * 0.55, -s * 1.14, 0, -s * 0.98, '#ff7a59');
    line(c, -s * 1.35, s * 0.85, -s * 1.7, s * 1.0, 2.5, 'rgba(240,250,250,0.6)');
    line(c, s * 1.35, s * 0.85, s * 1.7, s * 1.0, 2.5, 'rgba(240,250,250,0.6)');
  },
  campfire(c, o) {
    const s = o.s;
    const g = c.createRadialGradient(0, -s * 0.2, s * 0.2, 0, -s * 0.2, s * 2.1);
    g.addColorStop(0, 'rgba(255,170,70,0.5)');
    g.addColorStop(1, 'rgba(255,170,70,0)');
    circ(c, 0, -s * 0.2, s * 2.1, g);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * 0.14);
      ell(c, Math.cos(a) * s * 1.05, s * 0.72 - Math.sin(a) * s * 0.18,
        s * 0.26, s * 0.18, '#7d8f96', a);
    }
    line(c, -s * 0.75, s * 0.72, s * 0.55, s * 0.3, s * 0.24, '#6b4630');
    line(c, s * 0.75, s * 0.72, -s * 0.55, s * 0.3, s * 0.24, '#7d543a');
    ell(c, 0, -s * 0.28, s * 0.52, s * 0.85, o.color);
    ell(c, -s * 0.3, s * 0.02, s * 0.34, s * 0.58, o.color2, -0.25);
    ell(c, s * 0.3, s * 0.05, s * 0.3, s * 0.52, '#ff9e4d', 0.25);
    ell(c, 0, s * 0.12, s * 0.26, s * 0.48, '#ffe9a8');
    circ(c, -s * 0.5, -s * 1.0, s * 0.09, '#ffd166');
    circ(c, s * 0.42, -s * 1.25, s * 0.07, '#ffd166');
    circ(c, s * 0.05, -s * 1.5, s * 0.06, '#ffb84d');
  },
  guitar(c, o) {
    const s = o.s;
    c.save(); c.rotate(0.7);
    circ(c, 0, s * 0.42, s * 0.62, o.color);
    circ(c, 0, -s * 0.18, s * 0.48, o.color);
    circ(c, 0, s * 0.05, s * 0.24, '#3a2417');
    rr(c, -s * 0.13, -s * 1.5, s * 0.26, s * 1.05, s * 0.08, o.color2);
    rr(c, -s * 0.2, -s * 1.85, s * 0.4, s * 0.42, s * 0.1, o.color2);
    for (let i = -1; i <= 1; i++)
      line(c, i * s * 0.09, -s * 1.45, i * s * 0.09, s * 0.55, 1.6, 'rgba(255,247,230,0.8)');
    c.restore();
  },
  backpack(c, o) {
    const s = o.s;
    rr(c, -s * 0.68, -s * 0.75, s * 1.36, s * 1.7, s * 0.42, o.color);
    rr(c, -s * 0.45, s * 0.05, s * 0.9, s * 0.72, s * 0.22, o.color2);
    rr(c, -s * 0.68, -s * 0.75, s * 1.36, s * 0.42, s * 0.2, SHADE);
    c.beginPath(); c.arc(0, -s * 0.82, s * 0.3, Math.PI, 0);
    c.lineWidth = s * 0.13; c.strokeStyle = o.color2; c.stroke();
    line(c, -s * 0.3, -s * 0.3, -s * 0.3, s * 0.05, s * 0.12, o.color2);
    line(c, s * 0.3, -s * 0.3, s * 0.3, s * 0.05, s * 0.12, o.color2);
    circ(c, 0, s * 0.42, s * 0.16, '#fff7e6');
  },
  tram(c, o) {
    const s = o.s;
    rr(c, -s * 1.9, -s * 0.95, s * 3.8, s * 1.55, s * 0.32, o.color);
    rr(c, -s * 1.9, s * 0.18, s * 3.8, s * 0.42, s * 0.1, o.color2);
    for (let i = 0; i < 5; i++)
      rr(c, -s * 1.68 + i * s * 0.72, -s * 0.78, s * 0.54, s * 0.72, s * 0.1, '#ffe9b8');
    rr(c, s * 1.28, -s * 0.78, s * 0.5, s * 1.28, s * 0.08, SHADE);
    line(c, -s * 0.4, -s * 0.95, s * 0.35, -s * 1.55, s * 0.09, '#33454e');
    line(c, s * 0.35, -s * 1.55, s * 1.0, -s * 0.95, s * 0.09, '#33454e');
    circ(c, -s * 1.15, s * 0.78, s * 0.3, '#26343c');
    circ(c, s * 1.15, s * 0.78, s * 0.3, '#26343c');
    circ(c, -s * 1.15, s * 0.78, s * 0.13, '#9fb6bd');
    circ(c, s * 1.15, s * 0.78, s * 0.13, '#9fb6bd');
    circ(c, s * 1.86, -s * 0.28, s * 0.15, '#fff3c4');
  },
  umbrella(c, o) {
    const s = o.s;
    c.beginPath(); c.arc(0, s * 0.1, s * 1.05, Math.PI, 0);
    c.quadraticCurveTo(s * 0.7, -s * 0.18, s * 0.36, s * 0.1);
    c.quadraticCurveTo(0, -s * 0.2, -s * 0.36, s * 0.1);
    c.quadraticCurveTo(-s * 0.7, -s * 0.18, -s * 1.05, s * 0.1);
    c.closePath(); c.fillStyle = o.color; c.fill();
    c.beginPath(); c.moveTo(0, -s * 0.95);
    c.quadraticCurveTo(s * 0.36, -s * 0.4, s * 0.36, s * 0.1);
    c.quadraticCurveTo(0, -s * 0.2, -s * 0.36, s * 0.1);
    c.quadraticCurveTo(-s * 0.36, -s * 0.4, 0, -s * 0.95);
    c.closePath(); c.fillStyle = o.color2; c.fill();
    line(c, 0, -s * 0.95, 0, -s * 1.2, 3.5, o.color2);
    line(c, 0, s * 0.1, 0, s * 1.05, s * 0.09, '#5b4632');
    c.beginPath(); c.arc(s * 0.22, s * 1.05, s * 0.22, Math.PI, 0, true);
    c.lineWidth = s * 0.09; c.strokeStyle = '#5b4632'; c.stroke();
  },
  signpost(c, o) {
    const s = o.s;
    line(c, 0, -s, 0, s, s * 0.14, '#5b4632');
    rr(c, -s * 0.15, -s * 0.92, s * 1.35, s * 0.44, s * 0.1, o.color);
    tri(c, s * 1.2, -s * 0.92, s * 1.55, -s * 0.7, s * 1.2, -s * 0.48, o.color);
    rr(c, -s * 1.2, -s * 0.32, s * 1.35, s * 0.44, s * 0.1, o.color2);
    tri(c, -s * 1.2, -s * 0.32, -s * 1.55, -s * 0.1, -s * 1.2, s * 0.12, o.color2);
    circ(c, s * 0.45, -s * 0.7, s * 0.13, '#fff7e6');
    circ(c, -s * 0.55, -s * 0.1, s * 0.13, '#fff7e6');
  },
  traffic(c, o) {
    const s = o.s;
    line(c, 0, s * 0.55, 0, s * 1.25, s * 0.14, '#33454e');
    rr(c, -s * 0.42, -s * 1.15, s * 0.84, s * 1.75, s * 0.2, o.color2);
    circ(c, 0, -s * 0.78, s * 0.26, '#ff5d5d');
    circ(c, 0, -s * 0.22, s * 0.26, '#ffd166');
    circ(c, 0, s * 0.34, s * 0.26, o.color);
    circ(c, -s * 0.08, -s * 0.86, s * 0.08, HI);
  },
  bicycle(c, o) {
    const s = o.s;
    const wheel = (x) => {
      c.beginPath(); c.arc(x, s * 0.55, s * 0.52, 0, Math.PI * 2);
      c.lineWidth = s * 0.09; c.strokeStyle = '#26343c'; c.stroke();
      circ(c, x, s * 0.55, s * 0.1, o.color2);
    };
    wheel(-s * 0.85); wheel(s * 0.85);
    line(c, -s * 0.85, s * 0.55, -s * 0.25, -s * 0.35, s * 0.1, o.color);
    line(c, -s * 0.25, -s * 0.35, s * 0.55, -s * 0.3, s * 0.1, o.color);
    line(c, s * 0.55, -s * 0.3, s * 0.85, s * 0.55, s * 0.1, o.color);
    line(c, s * 0.55, -s * 0.3, -s * 0.05, s * 0.55, s * 0.1, o.color);
    line(c, -s * 0.05, s * 0.55, -s * 0.85, s * 0.55, s * 0.08, o.color);
    line(c, -s * 0.25, -s * 0.35, -s * 0.38, -s * 0.62, s * 0.09, '#33454e');
    line(c, -s * 0.62, -s * 0.62, -s * 0.14, -s * 0.62, s * 0.13, o.color2);
    line(c, s * 0.55, -s * 0.3, s * 0.68, -s * 0.68, s * 0.09, '#33454e');
    line(c, s * 0.45, -s * 0.72, s * 0.92, -s * 0.6, s * 0.1, '#33454e');
    rr(c, s * 0.72, -s * 0.52, s * 0.62, s * 0.45, s * 0.08, o.color2);
  },
  rocket(c, o) {
    const s = o.s;
    c.save(); c.rotate(0.5);
    ell(c, 0, -s * 0.15, s * 0.52, s * 1.0, o.color);
    tri(c, -s * 0.45, s * 0.45, -s * 0.95, s * 1.05, -s * 0.3, s * 0.85, o.color2);
    tri(c, s * 0.45, s * 0.45, s * 0.95, s * 1.05, s * 0.3, s * 0.85, o.color2);
    circ(c, 0, -s * 0.4, s * 0.3, '#bfe9f2');
    circ(c, 0, -s * 0.4, s * 0.3, 'rgba(0,0,0,0)');
    c.beginPath(); c.arc(0, -s * 0.4, s * 0.3, 0, Math.PI * 2);
    c.lineWidth = s * 0.1; c.strokeStyle = o.color2; c.stroke();
    ell(c, 0, s * 1.05, s * 0.3, s * 0.55, '#ffb84d');
    ell(c, 0, s * 0.95, s * 0.16, s * 0.34, '#ffe9a8');
    c.restore();
  },
};

export const ASYMMETRIC = new Set([
  'fish', 'bird', 'cat', 'telescope', 'teapot', 'mug', 'tram', 'flag',
  'signpost', 'bicycle', 'rocket', 'turtle', 'comet', 'guitar', 'moon',
]);

export function drawObject(c, o) {
  const fn = P[o.kind];
  if (!fn) return;
  c.save();
  c.translate(o.x, o.y);
  if (o.rot) c.rotate(o.rot);
  if (o.flip) c.scale(-1, 1);
  fn(c, o);
  c.restore();
}
