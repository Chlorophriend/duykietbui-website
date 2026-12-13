/**
 * Biome home page: Stratosphere -> Sky -> Park
 * All art is drawn procedurally into small canvases and scaled up with
 * nearest-neighbour sampling, so there are no image files to maintain.
 * Each layer has its own light/dark state (data-mode on its <section>).
 */
(() => {
    'use strict';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SCENE_PX = 4; // CSS pixels per art pixel for full-bleed scenes

    /* ======================================================================
       Pixel helpers
       ====================================================================== */
    const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
    const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

    const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const smooth = (t) => t * t * (3 - 2 * t);
    const lerp = (a, b, t) => a + (b - a) * t;

    function hash2(x, y, seed = 0) {
        let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    function vnoise(x, y, seed) {
        const ix = Math.floor(x), iy = Math.floor(y), fx = smooth(x - ix), fy = smooth(y - iy);
        const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed), c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
        return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
    }
    function fbm(x, y, seed, oct = 4) {
        let v = 0, amp = 0.5, f = 1;
        for (let i = 0; i < oct; i++) { v += vnoise(x * f, y * f, seed + i * 17) * amp; f *= 2; amp *= 0.5; }
        return v / (1 - Math.pow(0.5, oct));
    }
    function rng(seed) {
        return () => {
            seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
            let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    /** A small RGBA pixel buffer that can be blitted to a canvas. */
    class Pix {
        constructor(w, h) {
            this.w = w; this.h = h;
            this.d = new Uint8ClampedArray(w * h * 4);
            this.tag = new Uint8Array(w * h);
        }
        in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
        set(x, y, c, a = 1, tag = 1) {
            x |= 0; y |= 0;
            if (!this.in(x, y)) return;
            const i = (y * this.w + x) * 4;
            if (a >= 1) { this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = 255; }
            else {
                const ea = this.d[i + 3] / 255, na = a + ea * (1 - a);
                if (na <= 0) return;
                for (let k = 0; k < 3; k++) this.d[i + k] = (c[k] * a + this.d[i + k] * ea * (1 - a)) / na;
                this.d[i + 3] = na * 255;
            }
            this.tag[y * this.w + x] = tag;
        }
        has(x, y) { return this.in(x, y) && this.d[(y * this.w + x) * 4 + 3] > 0; }
        tagAt(x, y) { return this.in(x, y) ? this.tag[y * this.w + x] : 0; }
        disc(cx, cy, r, fn) {
            for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
                for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
                    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
                    if (dx * dx + dy * dy <= r * r) fn(x, y, dx / r, dy / r);
                }
        }
        outline(color, tags) {
            const out = [];
            for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
                if (!this.has(x, y) || (tags && !tags.includes(this.tagAt(x, y)))) continue;
                if (!this.has(x - 1, y) || !this.has(x + 1, y) || !this.has(x, y - 1) || !this.has(x, y + 1)) out.push([x, y]);
            }
            out.forEach(([x, y]) => this.set(x, y, color, 1, this.tagAt(x, y)));
        }
        toCanvas(cv) {
            const c = cv || document.createElement('canvas');
            c.width = this.w; c.height = this.h;
            c.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0);
            return c;
        }
    }

    /* ======================================================================
       Sprites
       ====================================================================== */
    const C = (h) => hex(h);

    const SPRITES = {
        sunFar() {
            const p = new Pix(11, 11);
            p.disc(5.5, 5.5, 3.6, (x, y, dx, dy) => p.set(x, y, dx * dx + dy * dy < 0.35 ? C('#FFF6D2') : C('#FFD36B')));
            [[5, 0], [5, 10], [0, 5], [10, 5], [1, 1], [9, 1], [1, 9], [9, 9]].forEach(([x, y]) => p.set(x, y, C('#FFC94D')));
            return p;
        },
        moonFar() {
            const p = new Pix(11, 11);
            p.disc(5.5, 5.5, 4.2, (x, y) => {
                const dx = x + 0.5 - 7.3, dy = y + 0.5 - 4.2;
                if (dx * dx + dy * dy > 13) p.set(x, y, C('#E6EAF2'));
            });
            p.outline(C('#AEB6C8'));
            return p;
        },
        sun() {
            const p = new Pix(30, 30), c = 15;
            p.disc(c, c, 8.5, (x, y, dx, dy) => {
                const d = Math.sqrt(dx * dx + dy * dy) + (bayer(x, y) - 0.5) * 0.18;
                p.set(x, y, d < 0.55 ? C('#FFF7D9') : d < 0.82 ? C('#FFE08A') : C('#F6B83D'));
            });
            for (let k = 0; k < 8; k++) {
                const a = (k / 8) * Math.PI * 2, len = k % 2 ? 2 : 3;
                for (let s = 0; s < len; s++) {
                    const r = 11 + s;
                    p.set(Math.round(c - 0.5 + Math.cos(a) * r), Math.round(c - 0.5 + Math.sin(a) * r), C(s ? '#F6C451' : '#FFD873'));
                }
            }
            return p;
        },
        moon() {
            const p = new Pix(26, 26), c = 13;
            p.disc(c, c, 9, (x, y, dx, dy) => {
                const shade = dx * 0.7 + dy * 0.5 + (bayer(x, y) - 0.5) * 0.35;
                p.set(x, y, shade > 0.55 ? C('#AEB6C6') : shade > 0.15 ? C('#D3D8E2') : C('#EEF0F4'));
            });
            [[9, 10, 1.6], [15, 8, 1.1], [14, 15, 2.1], [8, 16, 1.1]].forEach(([cx, cy, r]) =>
                p.disc(cx, cy, r, (x, y) => p.set(x, y, C('#B9C0CE'))));
            p.outline(C('#8E97AB'));
            return p;
        },
        satellite() { return satellite(); },
        wave1() { return satWave(0); },
        wave2() { return satWave(1); },
        wave3() { return satWave(2); },
        nest() {
            const p = new Pix(30, 11), tones = ['#6B4A2B', '#8A6438', '#4A3020', '#A88050'].map(C);
            for (let y = 2; y < 11; y++) for (let x = 0; x < 30; x++) {
                const nx = (x + 0.5 - 15) / 14.5, ny = (y + 0.5 - 1.5) / 9.2;
                if (nx * nx + ny * ny > 1) continue;
                const weave = ((x + y * 2) % 5 === 0) ? 3 : ((x - y * 2 + 40) % 4 === 0) ? 2 : (hash2(x, y, 9) < 0.3 ? 1 : 0);
                p.set(x, y, tones[weave]);
            }
            for (let x = 7; x < 23; x++) p.set(x, 2, C('#2E1E12'));
            for (let x = 9; x < 21; x++) p.set(x, 3, C('#3A2616'));
            [[2, 2], [1, 3], [27, 2], [28, 1], [5, 1], [24, 1]].forEach(([x, y]) => p.set(x, y, C('#A88050')));
            p.outline(C('#2E1E12'));
            return p;
        },
        egg() {
            const p = new Pix(10, 12);
            for (let y = 0; y < 12; y++) for (let x = 0; x < 10; x++) {
                const ny = (y + 0.5 - 6.8) / 5.4, nx = (x + 0.5 - 5) / (4.6 - (ny < 0 ? -ny * 1.2 : 0));
                if (nx * nx + ny * ny > 1) continue;
                const s = nx * 0.7 + ny * 0.4 + (bayer(x, y) - 0.5) * 0.4;
                p.set(x, y, s > 0.45 ? C('#D8CCB0') : s < -0.55 ? C('#FFFFFF') : C('#F3EBD6'));
            }
            [[3, 5], [6, 4], [5, 8], [7, 7]].forEach(([x, y]) => p.set(x, y, C('#8E9A6B')));
            p.outline(C('#6E6250'));
            return p;
        },
        bulbPlantTall(night) { return bulbPlant(76, night, 1); },
        bulbPlantShort(night) { return bulbPlant(56, night, 2); },
        tree() { return tree(); }
    };

    /* Satellite, drawn on a diagonal: cylindrical body with a dark end cap,
       two blue solar wings (each split in two), and a dish with a feed horn.
       (s, t) are coordinates along the body axis and along the wings. */
    const SAT = { W: 76, H: 64, cx: 46, cy: 26, ax: 0.8, ay: -0.6, px: 0.6, py: 0.8 };
    const satPoint = (s, t) => [SAT.cx + s * SAT.ax + t * SAT.px, SAT.cy + s * SAT.ay + t * SAT.py];
    function satellite() {
        const p = new Pix(SAT.W, SAT.H);
        for (let y = 0; y < SAT.H; y++) for (let x = 0; x < SAT.W; x++) {
            const dx = x + 0.5 - SAT.cx, dy = y + 0.5 - SAT.cy;
            const s = dx * SAT.ax + dy * SAT.ay, t = dx * SAT.px + dy * SAT.py, at = Math.abs(t);
            let col = null;
            if (Math.abs(s) <= 6.5 && at >= 6.5 && at <= 27) {               // solar wings
                const edge = Math.abs(s) > 5.6 || at < 7.4 || at > 26.1;
                const gap = at > 16.1 && at < 17.5;
                const line = Math.abs(((at - 7) % 3.1) - 1.55) > 1.15 || Math.abs(((s + 6.5) % 4.3) - 2.15) > 1.7;
                col = gap ? C('#8A93A3') : edge ? C('#1A2238') : line ? C('#8FB2E8') : (s < -1.5 ? C('#3D63A8') : C('#2C4C8C'));
            } else if (Math.abs(s) <= 0.9 && at > 4.5 && at < 6.5) {        // struts
                col = C('#9AA0AA');
            } else if (s >= -10 && s <= 9 && at <= 5) {                       // body
                col = t < -2.5 ? C('#E4E8EE') : t < 1 ? C('#C2C8D2') : t < 3.5 ? C('#9AA2AE') : C('#6E7684');
                if ([-6, -1, 4].some((k) => Math.abs(s - k) < 0.55)) col = C('#7E8794');
                if ((s > -4.2 && s < -2 && Math.abs(t) < 1.2) || (s > 1 && s < 3 && t > 1.6 && t < 3.4)) col = C('#3B4250');
            } else if (s > 9 && s <= 14 && at <= 6) {                         // end cap
                col = s < 10.2 ? C('#2A303B') : t < -3 ? C('#5A6272') : C('#3C4350');
            } else if (s >= -15.5 && s < -10 && at <= 2) {                      // neck
                col = t < 0 ? C('#C2C8D2') : C('#9AA2AE');
            }
            const ds = s + 18;
            if (!col && (ds * ds) / 10 + (t * t) / 100 <= 1) {               // dish
                col = (ds * ds) / 10 + (t * t) / 100 > 0.75 ? C('#E3E7EE') : ds < 0 ? (t < 0 ? C('#D3D8E0') : C('#B5BCC6')) : C('#8D95A3');
            }
            if (col) p.set(x, y, col);
        }
        // feed horn and its two supports
        const line = (s0, t0, s1, t1, col) => {
            for (let k = 0; k <= 30; k++) { const [x, y] = satPoint(lerp(s0, s1, k / 30), lerp(t0, t1, k / 30)); p.set(Math.floor(x), Math.floor(y), col); }
        };
        line(-18, -9.5, -25, 0, C('#9AA2AE'));
        line(-18, 9.5, -25, 0, C('#6E7684'));
        line(-18, 0, -25, 0, C('#6E7684'));
        const [fx, fy] = satPoint(-25.6, 0);
        p.set(Math.floor(fx), Math.floor(fy), C('#3B4250')); p.set(Math.floor(fx) + 1, Math.floor(fy), C('#3B4250'));
        p.outline(C('#141A28'));
        return p;
    }
    /* One signal arc, sized to overlay the satellite canvas; arcs open away from the dish. */
    function satWave(k) {
        const p = new Pix(SAT.W, SAT.H), [ox, oy] = satPoint(-26, 0), r = [5, 10, 15][k];
        for (let y = 0; y < SAT.H; y++) for (let x = 0; x < SAT.W; x++) {
            const dx = x + 0.5 - ox, dy = y + 0.5 - oy, d = Math.hypot(dx, dy);
            const cos = (dx * -SAT.ax + dy * -SAT.ay) / (d || 1);
            if (Math.abs(d - r) < 0.8 && cos > Math.cos(0.85)) p.set(x, y, C('#F2C14E'));
        }
        return p;
    }

    /* Hanging-bulb plant: a stem that hooks over at the top, with a glass-like fruit hanging from the tip. */
    function bulbPlant(H, night, seed) {
        const W = 32, p = new Pix(W, H), sx = 12;
        const pal = night ? ['#22402E', '#355A3C', '#2B4A35', '#46704A', '#183020'] : ['#3F6A34', '#5F8F45', '#4C7E3C', '#77A852', '#2F5128'];
        const [stem, stemHi, leaf, leafHi, leafDk] = pal.map(C);
        const hookTop = 10, hookR = 5;
        // stem
        for (let y = hookTop + hookR; y < H; y++) {
            const x = sx + Math.round(Math.sin(y * 0.12 + seed) * 1.2);
            p.set(x, y, stem); p.set(x - 1, y, stemHi);
        }
        // hook arc
        for (let a = Math.PI; a >= 0; a -= 0.06) {
            const x = Math.round(sx + hookR + Math.cos(a) * hookR), y = Math.round(hookTop + hookR - Math.sin(a) * hookR);
            p.set(x, y, stem); p.set(x, y - 1, stemHi);
        }
        const tipX = sx + hookR * 2, tipY = hookTop + hookR;
        for (let y = tipY; y < tipY + 3; y++) p.set(tipX, y, stem);
        // leaves
        const leaves = [[H - 12, -1], [H - 22, 1], [H - 32, -1], [H - 44, 1]].filter(([y]) => y > hookTop + hookR + 6);
        leaves.forEach(([y0, dir]) => {
            for (let i = 0; i < 7; i++) {
                const x = sx + dir * (i + 1), w = i < 1 || i > 5 ? 0 : i < 3 ? 1 : 2;
                for (let k = -w; k <= Math.max(0, w - 1); k++) p.set(x, y0 - Math.round(i * 0.6) + k, k === -w ? leafHi : k > 0 ? leafDk : leaf);
            }
        });
        // tuft at the base
        [[-3, 0], [-2, -1], [-1, -2], [1, -2], [2, -1], [3, 0], [0, -3]].forEach(([dx, dy]) => p.set(sx + dx, H - 1 + dy, leafDk));
        // bulb (glass fruit)
        const bx = tipX + 0.5, by = tipY + 9;
        if (night) {
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
                const d = Math.hypot(x + 0.5 - bx, y + 0.5 - by);
                if (d < 11 && !p.has(x, y)) {
                    const a = d < 7 ? 0.32 : 0.16;
                    if (bayer(x, y) < (d < 7 ? 0.75 : 0.4)) p.set(x, y, C('#FFE27A'), a, 3);
                }
            }
        }
        for (let y = -6; y <= 5; y++) for (let x = -5; x <= 5; x++) {
            const ny = y / 5.5, nx = x / (4.6 - (ny < 0 ? -ny * 2 : 0));
            if (nx * nx + ny * ny > 1) continue;
            const s = nx * 0.6 + ny * 0.5 + (bayer(x + 8, y + 8) - 0.5) * 0.4;
            let col;
            if (night) col = s > 0.5 ? C('#F5A83C') : s < -0.35 ? C('#FFF8D8') : C('#FFD95E');
            else col = s > 0.45 ? C('#BDB98F') : s < -0.4 ? C('#FFFFFF') : C('#E6E3C6');
            p.set(Math.round(bx - 0.5 + x), Math.round(by - 0.5 + y), col, 1, 2);
        }
        p.set(tipX, by - 7, C('#5C6B3A')); p.set(tipX - 1, by - 6, C('#5C6B3A')); p.set(tipX + 1, by - 6, C('#5C6B3A'));
        if (!night) { p.set(tipX, by - 1, C('#B8A35A')); p.set(tipX, by, C('#B8A35A')); }
        p.outline(night ? C('#B5651D') : C('#6E6B4E'), [2]);
        return p;
    }

    /* An old, broad, original tree: buttress roots, a hollow, moss, and a wide layered canopy.
       The fork between the two main limbs is where the nest sits. */
    function tree() {
        const W = 150, H = 140, p = new Pix(W, H);
        const WOOD = 1, LEAF = 2, MOSS = 3;
        const bark = { dk: C('#2E211B'), md: C('#4E3829'), lt: C('#6E5038'), hi: C('#8C6A48'), line: C('#1E1612') };
        const moss = [C('#4F6B2E'), C('#6E8E3E')];
        const leaf = { out: C('#16261A'), dk: C('#22402A'), md: C('#2F5E37'), lt: C('#4A8040'), hi: C('#83AD57') };
        const fork = { x: 75, y: 86 };
        const trunkCx = (y) => 75 + Math.sin(y * 0.09) * 2;

        const woodShade = (x, y, u) => {
            const q = u + (bayer(x, y) - 0.5) * 0.35;
            return q < -0.6 ? bark.hi : q < -0.15 ? bark.lt : q < 0.45 ? bark.md : bark.dk;
        };
        const limb = (x0, y0, x1, y1, r0, r1) => {
            const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
            for (let i = 0; i <= n; i++) {
                const t = i / n, cx = lerp(x0, x1, t), cy = lerp(y0, y1, t), r = lerp(r0, r1, t);
                p.disc(cx, cy, r, (x, y, dx) => p.set(x, y, woodShade(x, y, dx), 1, WOOD));
            }
        };
        // limbs
        limb(fork.x - 2, fork.y + 8, 47, 58, 8, 4);
        limb(fork.x + 2, fork.y + 8, 104, 56, 8, 4);
        limb(fork.x + 2, fork.y - 4, 80, 58, 4, 2.5);
        limb(47, 58, 28, 47, 3.5, 2);
        limb(104, 56, 123, 45, 3.5, 2);

        // trunk
        for (let y = fork.y - 2; y < H; y++) {
            const t = (y - (fork.y - 2)) / (H - 1 - (fork.y - 2));
            const hw = 9 + Math.sqrt(t) * 7 + (t > 0.55 ? Math.pow((t - 0.55) / 0.45, 2.2) * 18 : 0);
            const cx = trunkCx(y);
            for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
                const u = (x + 0.5 - cx) / hw;
                let col = woodShade(x, y, u);
                const fissure = ((x + 60 + Math.round(Math.sin(y * 0.22 + x * 0.5) * 1.3)) % 6 === 0) && Math.abs(u) < 0.85;
                if (fissure) col = u < -0.4 ? bark.md : bark.dk;
                p.set(x, y, col, 1, WOOD);
            }
        }
        // roots running along the ground
        [[-1, 26, 0], [1, 28, 0], [-1, 16, 2], [1, 14, 3]].forEach(([dir, len, lift]) => {
            const baseHw = 34;
            for (let i = 0; i < len; i++) {
                const th = Math.round(4.5 * (1 - i / len)) + 1, x = Math.round(75 + dir * (baseHw - 6 + i));
                for (let k = 0; k < th; k++) {
                    const y = H - 1 - lift * (1 - i / len) - k;
                    p.set(x, y, k === th - 1 ? bark.lt : k === 0 ? bark.dk : bark.md, 1, WOOD);
                }
            }
        });
        // hollow
        for (let y = -7; y <= 7; y++) for (let x = -5; x <= 5; x++) {
            const d = (x * x) / 20 + (y * y) / 42;
            const px = 84 + x, py = 110 + y;
            if (d <= 1) p.set(px, py, d > 0.62 ? (x + y < 0 ? bark.dk : bark.hi) : C('#120C09'), 1, WOOD);
        }
        // moss on the sunlit side of trunk and roots
        for (let y = 96; y < H; y++) for (let x = 30; x < 120; x++) {
            if (p.tagAt(x, y) !== WOOD) continue;
            const u = (x + 0.5 - trunkCx(y));
            if (u < -2 && fbm(x * 0.25, y * 0.25, 3, 3) > 0.58) p.set(x, y, moss[(hash2(x, y, 4) < 0.35) | 0], 1, MOSS);
        }
        p.outline(bark.line, [WOOD, MOSS]);

        // canopy: back clumps first (darker), then front clumps
        const L = [-0.55, -0.83];
        const blobs = [
            [40, 40, 20, -0.35], [75, 30, 24, -0.35], [110, 38, 21, -0.35], [19, 52, 14, -0.3], [131, 52, 14, -0.3],
            [62, 21, 15, 0], [90, 19, 15, 0], [28, 60, 12, 0], [122, 60, 12, 0], [52, 56, 17, 0], [98, 55, 17, 0], [75, 49, 18, 0.05]
        ];
        blobs.forEach(([cx, cy, r, depth], bi) => {
            for (let y = Math.floor(cy - r - 2); y <= cy + r + 2; y++) for (let x = Math.floor(cx - r - 2); x <= cx + r + 2; x++) {
                const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
                const edge = r + (vnoise(x * 0.45, y * 0.45, 40 + bi) - 0.5) * 3.2;
                if (d > edge) continue;
                const v = -(dx * L[0] + dy * L[1]) / r + depth + (bayer(x, y) - 0.5) * 0.45;
                let col = v > 0.6 ? leaf.hi : v > 0.15 ? leaf.lt : v > -0.4 ? leaf.md : leaf.dk;
                if (v > 0 && hash2(x, y, 7) < 0.05) col = leaf.hi;
                p.set(x, y, col, 1, LEAF);
            }
        });
        p.outline(leaf.out, [LEAF]);

        // hanging moss strands under the canopy
        for (let x = 14; x < 136; x += 1) {
            if (hash2(x, 0, 21) > 0.16) continue;
            let yb = -1;
            for (let y = H - 1; y >= 0; y--) if (p.tagAt(x, y) === LEAF) { yb = y; break; }
            if (yb < 0) continue;
            const len = 3 + Math.floor(hash2(x, 1, 22) * 7);
            for (let k = 1; k <= len; k++) if (!p.has(x, yb + k)) p.set(x, yb + k, k % 3 === 0 ? moss[0] : moss[1], 1, MOSS);
        }

        p.meta = { fork: { x: fork.x / W, y: (fork.y + 3) / H } };
        return p;
    }

    /* Draw a sprite into a [data-sprite] canvas and size it via CSS vars. */
    function paintSprite(cv, arg) {
        const name = cv.dataset.sprite, fn = SPRITES[name];
        if (!fn) return null;
        const pix = fn(arg);
        pix.toCanvas(cv);
        cv.style.setProperty('--w', pix.w);
        cv.style.setProperty('--h', pix.h);
        return pix;
    }

    /* ======================================================================
       Scene backdrops
       ====================================================================== */
    function sizeScene(cv) {
        const r = cv.getBoundingClientRect();
        const w = Math.max(40, Math.ceil(r.width / SCENE_PX)), h = Math.max(40, Math.ceil(r.height / SCENE_PX));
        cv.width = w; cv.height = h;
        return [w, h];
    }

    function bands(p, top, bottom, n, y0 = 0, y1 = p.h) {
        for (let y = y0; y < y1; y++) {
            const t = (y - y0) / Math.max(1, y1 - y0 - 1);
            for (let x = 0; x < p.w; x++) {
                const f = t * (n - 1), i = Math.floor(f), step = (f - i) > bayer(x, y) ? i + 1 : i;
                p.set(x, y, mix(top, bottom, step / (n - 1)), 1, 0);
            }
        }
    }

    function drawStrat(cv, variant) {
        const [W, H] = sizeScene(cv), p = new Pix(W, H), light = variant === 'light';
        if (light) bands(p, C('#0B1E4A'), C('#6FA4DE'), 9);
        else {
            bands(p, C('#04060D'), C('#0A1022'), 4);
            const r = rng(11);
            for (let i = 0; i < (W * H) / 70; i++) {
                const x = (r() * W) | 0, y = (r() * H * 0.85) | 0, b = r();
                p.set(x, y, b > 0.92 ? C('#FFFFFF') : b > 0.6 ? C('#C9CFE0') : C('#6F7894'));
                if (b > 0.985) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => p.set(x + dx, y + dy, C('#8C95B0')));
            }
        }
        // Earth: a large sphere whose cap rises from the bottom edge
        const R = Math.max(W * 1.05, H * 1.3), cx = W * 0.4, cy = H + R - H * 0.27;
        const Lx = -0.45, Ly = -0.62, Lz = 0.64;
        for (let y = Math.max(0, Math.floor(cy - R - 6)); y < H; y++) for (let x = 0; x < W; x++) {
            const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
            const dith = bayer(x, y);
            if (d > R) {
                const g = d - R, reach = light ? 7 : 4;
                if (g < reach) {
                    const k = 1 - g / reach;
                    const sunrise = clamp((x / W - 0.55) * 2.2);
                    const col = light ? C('#BFE1FF') : mix(C('#1E4F9C'), C('#7DB4FF'), sunrise);
                    if (dith < k * (light ? 0.9 : 0.8 + sunrise * 0.2)) p.set(x, y, col, 1, 0);
                }
                continue;
            }
            const nx = dx / R, ny = dy / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            const lon = Math.atan2(nx, nz) * 3.2, lat = Math.asin(clamp(ny, -1, 1)) * 7;
            const land = fbm(lon * 2.2 + 5, lat * 1.1 + 3, 31) > 0.56;
            const cloud = fbm(lon * 4 + 1, lat * 2.4, 77) > 0.6;
            const limb = nz < 0.18;
            let col;
            if (light) {
                const sh = clamp(nx * Lx + ny * Ly + nz * Lz) + (dith - 0.5) * 0.25;
                if (cloud) col = sh > 0.45 ? C('#F2F5FA') : C('#C5D0E2');
                else if (land) col = sh > 0.5 ? C('#7E9A4E') : sh > 0.3 ? C('#5E8040') : C('#45622F');
                else col = sh > 0.55 ? C('#3F80C8') : sh > 0.3 ? C('#2B66B0') : C('#1F4F94');
                if (limb && dith > nz / 0.18) col = C('#A7CFF5');
            } else {
                col = land ? C('#0F1B16') : C('#081327');
                if (land && hash2(x, y, 5) < 0.07 && fbm(lon * 9, lat * 5, 91) > 0.55) col = hash2(x, y, 6) < 0.5 ? C('#FFD27A') : C('#E9A23B');
                if (cloud && !land && dith < 0.25) col = C('#121E36');
                if (limb && dith > nz / 0.18) col = mix(C('#173A78'), C('#3A72C8'), clamp((x / W - 0.5) * 2));
            }
            p.set(x, y, col, 1, 0);
        }
        p.toCanvas(cv);
    }

    function makeCloud(seed, w, h) {
        const r = rng(seed), bumps = 3 + ((r() * 3) | 0);
        h = 18;
        const m = new Pix(w, h);
        for (let i = 0; i < bumps; i++) {
            const t = i / Math.max(1, bumps - 1), cx = w * (0.18 + 0.64 * t) + (r() - 0.5) * 3;
            const rad = 3 + (1 - Math.abs(t - 0.5) * 2) * 5 + r() * 2;
            m.disc(cx, h - 3 - rad * 0.55, rad, (x, y) => m.set(x, y, [255, 255, 255]));
        }
        for (let x = 3; x < w - 3; x++) for (let y = h - 4; y < h - 1; y++) m.set(x, y, [255, 255, 255]);
        const tint = (base, shade) => {
            const t = new Pix(w, h);
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m.has(x, y)) t.set(x, y, (y > h - 6 || !m.has(x, y + 2)) ? shade : base);
            return t.toCanvas();
        };
        return {
            w, h,
            day: tint(C('#FFFFFF'), C('#DCE6F0')),
            dusk: tint(C('#F7C9B3'), C('#D99896')),
            night: tint(C('#34406A'), C('#28325A'))
        };
    }

    function drawPark(cv, variant) {
        const [W, H] = sizeScene(cv), p = new Pix(W, H), night = variant === 'dark';
        const ground = Math.round(H * 0.84), horizon = Math.round(H * 0.7);
        if (night) bands(p, C('#0A1128'), C('#26365C'), 7, 0, horizon + 8);
        else bands(p, C('#7FB8E6'), C('#DDEFF0'), 7, 0, horizon + 8);
        if (night) {
            const r = rng(4);
            for (let i = 0; i < (W * horizon) / 90; i++) {
                const x = (r() * W) | 0, y = (r() * horizon * 0.9) | 0;
                p.set(x, y, r() > 0.8 ? C('#FFFFFF') : C('#8A93B5'));
            }
            const mx = W * 0.82, my = H * 0.16;
            p.disc(mx, my, 4.5, (x, y) => { if (Math.hypot(x + 0.5 - mx - 2, y + 0.5 - my + 1.5) > 3.8) p.set(x, y, C('#EEF0F4')); });
        }
        const hill = (base, amp, f, seed, col) => {
            for (let x = 0; x < W; x++) {
                const hgt = base - amp * (0.55 * Math.sin(x * f + seed) + 0.3 * Math.sin(x * f * 2.3 + seed * 2) + 0.15 * Math.sin(x * f * 5.1));
                for (let y = Math.round(hgt); y < ground + 2; y++) p.set(x, y, col, 1, 0);
            }
        };
        hill(horizon - 2, 9, 0.035, 1, night ? C('#1C2B45') : C('#A9C9A6'));
        hill(horizon + 6, 7, 0.05, 4, night ? C('#18303A') : C('#7FA96C'));
        for (let y = ground; y < H; y++) for (let x = 0; x < W; x++) {
            const stripe = ((y - ground) % 6 < 3) !== (bayer(x, y) < 0.12);
            const col = night ? (stripe ? C('#1A2E1F') : C('#16281B')) : (stripe ? C('#5E8F3E') : C('#568636'));
            p.set(x, y, col, 1, 0);
        }
        for (let x = 0; x < W; x++) {
            if (hash2(x, 3, 8) < 0.22) {
                const hgt = 1 + ((hash2(x, 4, 8) * 3) | 0);
                for (let k = 0; k < hgt; k++) p.set(x, ground - 1 - k, night ? C('#24402A') : C('#7FB04F'), 1, 0);
            }
            p.set(x, ground, night ? C('#24402A') : C('#7FB04F'), 1, 0);
        }
        p.toCanvas(cv);
    }

    /* ======================================================================
       One theme for the whole site
       ====================================================================== */
    const themeListeners = [];
    const getTheme = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    function setTheme(t) {
        if (t === getTheme()) return;
        document.documentElement.setAttribute('data-theme', t);
        try { localStorage.setItem('theme', t); } catch (e) { /* storage blocked (file://) */ }
        syncPressed();
        themeListeners.forEach((fn) => fn(t));
    }
    function syncPressed() {
        const t = getTheme();
        document.querySelectorAll('[data-set-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setMode === t)));
        document.querySelectorAll('.bulb-plant').forEach((b) => b.setAttribute('aria-pressed', String(t === 'dark')));
    }

    /* ======================================================================
       LAYER 01 · Stratosphere: far sun / moon set light or dark
       ====================================================================== */
    function initStrat() {
        const sec = document.getElementById('stratosphere');
        if (!sec) return;
        const scenes = sec.querySelectorAll('canvas[data-scene="strat"]');
        const redraw = () => scenes.forEach((cv) => drawStrat(cv, cv.dataset.variant));
        redraw();
        onResize(redraw);
        sec.querySelectorAll('[data-set-mode]').forEach((btn) => {
            btn.addEventListener('click', () => setTheme(btn.dataset.setMode));
        });
    }

    /* ======================================================================
       LAYER 02 · Sky: time-lapse day <-> night
       ====================================================================== */
    function initSky() {
        const sec = document.getElementById('sky');
        if (!sec) return;
        const cv = sec.querySelector('.sky-canvas'), sunBtn = sec.querySelector('.sky-sun'), moonBtn = sec.querySelector('.sky-moon');
        const ctx = cv.getContext('2d');
        let W = 0, H = 0, img = null, stars = [], clouds = [];
        let p = getTheme() === 'dark' ? 1 : 0; // 0 = day, 1 = night
        let starAngle = 0, spin = 0, anim = null, visible = false, last = 0, cloudBoost = 0;

        const KEYS = [ // [p, top, bottom]
            [0.0, C('#3B7AC8'), C('#A9D2F2')],
            [0.32, C('#4A62A6'), C('#F3B566')],
            [0.55, C('#262E66'), C('#C0607A')],
            [0.75, C('#121A44'), C('#3A3E78')],
            [1.0, C('#070C24'), C('#1A2752')]
        ];
        const skyAt = (q) => {
            for (let i = 0; i < KEYS.length - 1; i++) {
                const [a, t0, b0] = KEYS[i], [b, t1, b1] = KEYS[i + 1];
                if (q <= b) { const t = (q - a) / (b - a); return [mix(t0, t1, t), mix(b0, b1, t)]; }
            }
            return [KEYS[4][1], KEYS[4][2]];
        };

        function setup() {
            [W, H] = sizeScene(cv);
            img = ctx.createImageData(W, H);
            const r = rng(2026), R = Math.hypot(W, H * 1.5);
            stars = [];
            for (let i = 0; i < (4 * R * R) / 260; i++) stars.push([(r() * 2 - 1) * R, (r() * 2 - 1) * R, 0.35 + r() * 0.65, r() * 6.28]);
            clouds = [];
            const rc = rng(7);
            for (let i = 0; i < 7; i++) {
                const cw = 26 + ((rc() * 34) | 0), ch = 9 + ((rc() * 8) | 0);
                clouds.push({ ...makeCloud(100 + i, cw, ch), x: rc() * W, y: H * (0.08 + rc() * 0.75), v: 0.6 + rc() * 1.4 });
            }
        }

        function render(time) {
            const [top, bot] = skyAt(p), d = img.data;
            const N = 10;
            for (let y = 0; y < H; y++) {
                const t = y / (H - 1);
                for (let x = 0; x < W; x++) {
                    const f = t * (N - 1), i = Math.floor(f), s = (f - i) > bayer(x, y) ? i + 1 : i;
                    const c = mix(top, bot, s / (N - 1)), o = (y * W + x) * 4;
                    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
                }
            }
            // stars rotate about a pole above the frame; fast spin leaves short trails
            const sa = smooth(clamp((p - 0.4) / 0.45));
            if (sa > 0) {
                const px = W * 0.5, py = -H * 0.35, trail = Math.min(6, Math.floor(Math.abs(spin) * 40));
                for (let k = 0; k <= trail; k++) {
                    const ang = starAngle - Math.sign(spin) * k * 0.004, ca = Math.cos(ang), sn = Math.sin(ang);
                    const fade = k === 0 ? 1 : 0.55 * (1 - k / (trail + 1));
                    for (const [sx, sy, b, ph] of stars) {
                        const x = Math.round(px + sx * ca - sy * sn), y = Math.round(py + sx * sn + sy * ca);
                        if (x < 0 || y < 0 || x >= W || y >= H * 0.92) continue;
                        const tw = reduceMotion ? 1 : 0.75 + 0.25 * Math.sin(time * 0.002 + ph);
                        const a = sa * b * fade * tw, o = (y * W + x) * 4;
                        d[o] += (255 - d[o]) * a; d[o + 1] += (250 - d[o + 1]) * a; d[o + 2] += (235 - d[o + 2]) * a;
                    }
                }
            }
            ctx.putImageData(img, 0, 0);
            // clouds tinted by time of day
            const dusk = Math.max(0, 1 - Math.abs(p - 0.42) / 0.25);
            clouds.forEach((c) => {
                const x = Math.round(c.x), y = Math.round(c.y);
                ctx.globalAlpha = clamp(1 - p * 1.4); ctx.drawImage(c.day, x, y); ctx.drawImage(c.day, x - W - c.w, y);
                ctx.globalAlpha = dusk; ctx.drawImage(c.dusk, x, y); ctx.drawImage(c.dusk, x - W - c.w, y);
                ctx.globalAlpha = clamp((p - 0.5) * 2) * 0.85; ctx.drawImage(c.night, x, y); ctx.drawImage(c.night, x - W - c.w, y);
            });
            ctx.globalAlpha = 1;
            placeBodies();
        }

        function placeBodies() {
            const bw = sec.clientWidth, bh = window.innerHeight;
            const e = smooth(clamp(p / 0.6)), q = smooth(clamp((p - 0.4) / 0.6));
            const sunSize = sunBtn.offsetWidth || 140, moonSize = moonBtn.offsetWidth || 124;
            const top = Math.min(110, bh * 0.12);
            const sx = lerp(0.74, 1.06, e) * bw - sunSize / 2, sy = top + e * e * bh * 0.6;
            const mx = lerp(-0.1, 0.18, q) * bw - moonSize / 2, my = top + (1 - q) * (1 - q) * bh * 0.6;
            sunBtn.style.transform = `translate(${Math.round(sx)}px, ${Math.round(sy)}px)`;
            moonBtn.style.transform = `translate(${Math.round(mx)}px, ${Math.round(my)}px)`;
            sunBtn.hidden = p > 0.62;
            moonBtn.hidden = p < 0.38;
        }

        function loop(time) {
            const dt = Math.min(64, time - (last || time));
            last = time;
            if (anim) {
                const t = clamp((time - anim.start) / anim.dur);
                p = lerp(anim.from, anim.to, smooth(t));
                spin = anim.dir * 0.03 * Math.sin(Math.PI * t);
                cloudBoost = Math.sin(Math.PI * t);
                if (t >= 1) { anim = null; spin = 0; cloudBoost = 0; sec.classList.remove('is-turning'); }
            }
            const idleSpin = reduceMotion ? 0 : 0.00004 * dt;
            starAngle += spin * (dt / 16) + idleSpin;
            if (!reduceMotion) clouds.forEach((c) => {
                c.x += c.v * (dt / 1000) * (2 + cloudBoost * 90);
                if (c.x > W) c.x -= W + c.w;
            });
            if (visible || anim) render(time);
            if (visible || anim) requestAnimationFrame(loop); else last = 0;
        }

        function go(to) {
            const from = p;
            if (from === to && !anim) return;
            if (reduceMotion) { anim = null; p = to; render(0); return; }
            anim = { from, to, start: performance.now(), dur: 2800, dir: to === 1 ? 1 : -1 };
                        if (!visible) requestAnimationFrame(loop);
        }

        sunBtn.querySelector('canvas') && paintSprite(sunBtn.querySelector('canvas'));
        moonBtn.querySelector('canvas') && paintSprite(moonBtn.querySelector('canvas'));
        sunBtn.addEventListener('click', () => setTheme('dark'));
        moonBtn.addEventListener('click', () => setTheme('light'));
        themeListeners.push((t) => go(t === 'dark' ? 1 : 0));

        setup(); render(0);
        onResize(() => { setup(); render(0); });
        new IntersectionObserver(([en]) => {
            const was = visible; visible = en.isIntersecting;
            if (visible && !was && !anim) requestAnimationFrame(loop);
        }).observe(sec);
    }

    /* ======================================================================
       LAYER 03 · Park: bulb plants toggle day / night; nest hides in the tree
       ====================================================================== */
    function initPark() {
        // park meadow: the home page's last layer, and the backdrop of every subpage
        const scenes = document.querySelectorAll('canvas[data-scene="park"]');
        const redraw = () => scenes.forEach((cv) => drawPark(cv, cv.dataset.variant));
        redraw();
        onResize(redraw);

        const sec = document.getElementById('park');
        if (!sec) return;

        const plants = [...sec.querySelectorAll('.bulb-plant canvas')];
        const paintPlants = (night, stagger) => plants.forEach((cv, i) => {
            const run = () => paintSprite(cv, night);
            if (stagger && !reduceMotion) setTimeout(run, 120 + i * 140); else run();
        });
        paintPlants(getTheme() === 'dark', false);
        sec.querySelectorAll('.bulb-plant').forEach((b) => b.addEventListener('click', () => {
            setTheme(getTheme() === 'dark' ? 'light' : 'dark');
        }));
        themeListeners.push((t) => paintPlants(t === 'dark', true));

        // tree + nest position
        const treeCv = sec.querySelector('canvas[data-sprite="tree"]');
        const pix = treeCv && paintSprite(treeCv);
        const spot = sec.querySelector('.nest-spot');
        if (pix && spot) {
            spot.style.left = (pix.meta.fork.x * 100) + '%';
            spot.style.top = (pix.meta.fork.y * 100) + '%';
            // touch: first tap reveals the nest, a tap on the egg then follows the link
            spot.addEventListener('touchstart', (e) => {
                if (!spot.classList.contains('is-open')) { spot.classList.add('is-open'); if (!e.target.closest('.egg')) e.preventDefault(); }
            }, { passive: false });
            document.addEventListener('touchstart', (e) => { if (!spot.contains(e.target)) spot.classList.remove('is-open'); }, { passive: true });
        }

        // fireflies (visible at night only)
        const r = rng(99);
        for (let i = 0; i < 10; i++) {
            const f = document.createElement('span');
            f.className = 'firefly';
            f.style.left = (8 + r() * 84) + '%';
            f.style.top = (30 + r() * 48) + '%';
            f.style.animationDelay = (r() * 3).toFixed(2) + 's';
            sec.appendChild(f);
        }
    }

    const resizeFns = [];
    let resizeT = 0;
    function onResize(fn) { resizeFns.push(fn); }
    window.addEventListener('resize', () => {
        clearTimeout(resizeT);
        resizeT = setTimeout(() => resizeFns.forEach((f) => f()), 180);
    });

    function init() {
        document.querySelectorAll('canvas[data-sprite]').forEach((cv) => {
            const n = cv.dataset.sprite;
            if (n === 'tree' || n.startsWith('bulbPlant') || n === 'sun' || n === 'moon') return; // painted by their layer
            paintSprite(cv);
        });
        initStrat();
        initSky();
        initPark();
        const hudTheme = document.querySelector('.hud-theme');
        if (hudTheme) hudTheme.addEventListener('click', () => setTheme(getTheme() === 'dark' ? 'light' : 'dark'));
        syncPressed();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
