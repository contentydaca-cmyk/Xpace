// Gameplay scenery only. The stages and effect sprites are cached; live lights
// and parallax use the simulation clock, so they also stop at a pause or checkpoint.
(() => {
    const TAU = Math.PI * 2;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rush = ['#a77de2', '#df9358', '#78adcf', '#cb7cba', '#58b4b8', '#d3b275'];
    const fract = n => n - Math.floor(n);
    const noise = n => fract(Math.sin(n * 91.763 + 21.56) * 43758.545);
    const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

    function circle(ctx, x, y, r) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
    }

    function glow(ctx, x, y, r, color, a) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rgba(color, a));
        g.addColorStop(.42, rgba(color, a * .42));
        g.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    function metal(ctx, x0, y0, x1, y1) {
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, '#333648');
        g.addColorStop(.18, '#222638');
        g.addColorStop(.46, '#101522');
        g.addColorStop(.52, '#192031');
        g.addColorStop(1, '#0b0e19');
        return g;
    }

    // High-resolution SVG artwork; reuse decoded images across waves and resizes.
    const spacePlanetTypes = [
        ['gas-giant', .064], ['ice', .060], ['ocean', .061],
        ['volcanic', .058], ['crater-moon', .050], ['verdant', .064]
    ];

    function loadSpacePlanet(planet, space) {
        if (planet.image) return;
        const image = planet.image = new Image();
        image.decoding = 'async';
        image.onload = () => { image.onload = null; space.revision++; };
        image.src = `./assets/boss-rush-planets/${planet.name}.svg`;
    }

    function planetSprite(planet, mobile) {
        const image = planet.image;
        if (!image.complete || !image.naturalWidth) return null;
        if (!mobile) return image;
        if (!planet.sprite) {
            // Rasterize once for the smaller mobile background, not at each zoom level.
            const sprite = planet.sprite = document.createElement('canvas');
            sprite.width = sprite.height = 384;
            const ctx = sprite.getContext('2d');
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(image, 0, 0, sprite.width, sprite.height);
        }
        return planet.sprite;
    }

    function drawSpace(ctx, scene, w, h, unit) {
        const sky = ctx.createLinearGradient(0, 0, w * .5, h);
        sky.addColorStop(0, '#10112a');
        sky.addColorStop(.53, '#080a1e');
        sky.addColorStop(1, '#050816');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Sparse clouds along a diagonal, not a solid band across the arena.
        for (let i = 0; i < 64; i++) {
            const n = 300 + i * 8;
            const p = noise(n);
            const y = .71 - p * .56 + (noise(n + 1) - .5) * .28;
            const edge = .46 + Math.abs(p - .5);
            glow(ctx, p * w, y * h, unit * (.04 + noise(n + 2) * .29),
                p < .49 ? '#6751b1' : '#365b9a', (.025 + noise(n + 3) * .10) * edge);
        }
        for (let i = 0; i < 255; i++) {
            const n = 1010 + i * 5;
            const x = noise(n) * w, y = noise(n + 1) * h;
            const size = .45 + noise(n + 2) * .93;
            ctx.fillStyle = rgba(i % 3 ? '#c5cdec' : '#caa1ea', .13 + noise(n + 3) * .36);
            ctx.fillRect(x, y, size, size);
        }
        if (!scene.space) {
            scene.space = {
                planets: spacePlanetTypes.map(([name, scale]) => ({ name, scale })),
                revision: 0,
                ships: ['#83d4ed', '#ec9dbf', '#b4a7f0'].map(bakeDistantShip),
                stars: Array.from({ length: 88 }, (_, i) => {
                    const n = 2770 + i * 7;
                    const x = noise(n) - .5, y = noise(n + 1) - .5;
                    const edge = Math.max(Math.abs(x) / .54, Math.abs(y) / (y < 0 ? .43 : .65), .001);
                    return { dx: x / edge, dy: y / edge, depth: noise(n + 2), phase: noise(n + 3) };
                })
            };
        }
    }


    function polygon(ctx, points, fill, stroke) {
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.stroke();
        }
    }

    function drawSkylineBuilding(ctx, x, base, width, height, n, windows) {
        const roof = -height;
        const lip = width * .16;
        const profile = n % 4;
        const tops = [
            [[0, .12], [.14, .12], [.14, .03], [.68, .03], [.68, 0], [1, .06]],
            [[0, .20], [.22, .20], [.22, .08], [.38, .08], [.38, 0], [.78, 0], [1, .13]],
            [[0, .09], [.27, 0], [.47, .03], [.55, .14], [.77, .09], [1, .17]],
            [[0, .23], [.18, .23], [.18, .02], [.54, .02], [.71, 0], [1, .09]]
        ][profile].map(([u, v]) => [width * u, roof + v * height]);
        const face = [[0, 0], ...tops, [width, 0]];
        const eave = tops[tops.length - 1][1];
        ctx.save();
        ctx.translate(x, base);
        ctx.lineWidth = 1;
        const stone = ctx.createLinearGradient(0, roof, width * .8, 0);
        stone.addColorStop(0, '#232039');
        stone.addColorStop(.34, '#18192e');
        stone.addColorStop(1, '#0a0e1a');
        polygon(ctx, [[width, eave], [width + lip, eave + lip * .74], [width + lip, 0], [width, 0]], '#101322');
        polygon(ctx, face, stone);
        ctx.clip();
        const floors = 9, cols = 3 + n % 4;
        for (let row = 1; row < floors; row++) {
            const y = roof + row * height / floors;
            ctx.fillStyle = '#0d111f';
            ctx.fillRect(0, y, width, 1);
            for (let col = 0; col < cols; col++) {
                const seed = n * 1000 + row * 41 + col;
                const r = noise(seed);
                const winW = width / cols * .52;
                const wx = (col + .25) * width / cols;
                const wy = y + 2;
                const winH = Math.max(1, height / floors * (profile === 1 ? .51 : .34));
                ctx.fillStyle = r > .97 ? '#4e4354' : '#090e1b';
                ctx.fillRect(wx, wy, winW * (r < .18 ? .59 : 1), winH);
                if (windows && row >= 3 && row <= 6 && col < cols - 1 && r >= .18) {
                    windows.push({ x: x + wx, y: base + wy, w: winW, h: winH, seed });
                }
                if (r < .18) {
                    ctx.fillStyle = '#3a3543';
                    ctx.fillRect(wx, wy + winH, winW * .73, 1);
                }
            }
        }
        for (let i = 1; i < cols; i++) {
            ctx.fillStyle = '#292837';
            ctx.fillRect(i * width / cols, roof, 1, height);
        }
        ctx.restore();
        if (profile === 1) {
            ctx.beginPath();
            ctx.moveTo(x + width * .58, base + roof);
            ctx.lineTo(x + width * .57, base + roof - lip * 1.6);
            ctx.lineTo(x + width * .70, base + roof - lip * 1.13);
            ctx.strokeStyle = '#393145';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }

    // Vanishing point, uneven banks and forward motion are inspired by the Drive city.
    function roadPoint(scene, w, h, q, lane) {
        return [w * (.5 + scene.bend * q * q + lane * (.016 + .68 * q)), scene.horizon + (h - scene.horizon) * q];
    }

    function roadPath(ctx, scene, w, h, from, to, lane) {
        ctx.beginPath();
        for (let i = 0; i <= 12; i++) {
            const [x, y] = roadPoint(scene, w, h, from + (to - from) * i / 12, lane);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
    }

    function drawRoad(ctx, scene, w, h, color) {
        const asphalt = ctx.createLinearGradient(0, scene.horizon, 0, h);
        asphalt.addColorStop(0, '#121423');
        asphalt.addColorStop(1, '#080b14');
        for (const [from, to, projected] of scene.road) {
            const left = [], right = [];
            for (let i = 0; i <= 12; i++) {
                const q = from + (to - from) * i / 12;
                left.push(roadPoint(scene, w, h, q, -1));
                right.push(roadPoint(scene, w, h, q, 1));
            }
            const projection = ctx.createLinearGradient(0, left[0][1], 0, left[12][1]);
            projection.addColorStop(0, rgba(color, .033));
            projection.addColorStop(.72, rgba(color, .073));
            projection.addColorStop(1, rgba(color, .041));
            polygon(ctx, [...left, ...right.reverse()], projected ? projection : asphalt);
            if (projected) {
                // Faint crossbars show through the projected deck instead of solid asphalt.
                for (let q = from + .012; q < to - .005; q += .009 + q * .031) {
                    const [x, y] = roadPoint(scene, w, h, q, -.81);
                    const [xx, yy] = roadPoint(scene, w, h, q, .81);
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(xx, yy);
                    ctx.lineWidth = 1;
                    ctx.strokeStyle = rgba(color, .096);
                    ctx.stroke();
                }
            }
            for (const side of [-1, 1]) {
                for (const lane of [side, side * .82]) {
                    roadPath(ctx, scene, w, h, from, to, lane);
                    ctx.lineWidth = projected ? Math.max(4, w * .006) : 3;
                    ctx.strokeStyle = projected ? rgba(color, .068) : '#151927';
                    ctx.stroke();
                    ctx.lineWidth = 1;
                    ctx.strokeStyle = projected ? rgba(color, lane === side ? .43 : .23) : '#252737';
                    ctx.stroke();
                }
            }
            for (let q = from + .016; q < to - .005; q += .004 + q * .025) {
                const side = Math.floor(q * 376) % 2 ? -1 : 1;
                const [x, y] = roadPoint(scene, w, h, q, side * (projected ? .84 : .73));
                const [xx, yy] = roadPoint(scene, w, h, q + q * .006, side * (projected ? .995 : .89));
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(xx, yy);
                if (!projected) ctx.lineTo(xx + side * 5, yy + 3);
                ctx.strokeStyle = projected ? rgba(color, .19) : '#20202c';
                ctx.stroke();
            }
        }
    }

    // Footprints share a ground anchor, but each ruin has a different kind of structural failure.
    const ruinProfiles = [
        { span: 108, floors: 6, bays: 4, top: [[0,49],[15,44],[22,51],[29,38],[42,43],[54,30],[63,36],[75,21],[83,26],[89,17],[108,19]], hole: [[67,49],[85,27],[89,47],[108,51],[108,101],[94,91],[82,97],[78,79],[60,69]] },
        { span: 67, floors: 10, bays: 3, top: [[0,14],[14,14],[14,7],[38,7],[41,17],[51,15],[57,36],[67,44]], hole: [[0,71],[18,75],[23,88],[35,83],[46,104],[29,111],[20,101],[0,106]] },
        { span: 124, floors: 4, bays: 5, top: [[0,91],[23,71],[40,63],[53,62],[64,70],[79,68],[99,87],[110,78],[124,80]], hole: [[37,72],[58,66],[59,85],[76,80],[94,95],[82,111],[55,105],[43,113],[31,98]] },
        { span: 86, floors: 7, bays: 3, top: [[0,46],[15,45],[15,25],[31,25],[31,13],[48,13],[48,22],[60,22],[60,49],[69,42],[76,61],[86,61]], hole: [[50,64],[67,66],[75,56],[86,62],[86,119],[68,109],[72,92],[54,89]] },
        { span: 115, floors: 6, bays: 5, top: [[0,33],[26,24],[39,35],[49,52],[60,58],[73,84],[88,79],[94,97],[115,98]], hole: [[29,64],[45,68],[49,83],[70,90],[59,106],[41,100],[30,114],[16,97]] },
        { span: 86, floors: 9, bays: 3, top: [[0,61],[12,55],[20,31],[32,22],[43,21],[47,38],[62,37],[73,57],[86,58]], hole: [[23,40],[31,50],[56,44],[65,60],[54,80],[49,110],[33,100],[34,84],[13,81],[19,65]] }
    ];

    function ruinLine(ctx, points, ink, width = 1) {
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
        ctx.strokeStyle = ink;
        ctx.lineWidth = width;
        ctx.stroke();
    }

    function bakeRuin(style, projected, color) {
        const { span, floors, bays, top, hole } = ruinProfiles[style];
        const image = document.createElement('canvas');
        image.width = span + 34;
        image.height = 185;
        const ctx = image.getContext('2d');
        ctx.translate(6, 0);
        const ground = 171, edge = top[top.length - 1][1];
        const ink = (a, stone) => projected ? rgba(color, a) : stone;
        const face = [[0, ground], ...top, [span, ground]];
        const side = ctx.createLinearGradient(span - 4, edge, span + 24, ground);
        side.addColorStop(0, ink(.17, '#292638'));
        side.addColorStop(1, ink(.035, '#131724'));
        ctx.lineWidth = 1;
        polygon(ctx, [[span,edge],[span+9,edge+5],[span+14,edge+4],[span+22,edge+15],[span+22,ground-5],[span,ground]], side, ink(.23, '#393144'));
        for (let y = edge + 20; y < ground - 7; y += 14) {
            ruinLine(ctx, [[span+1,y],[span+21,y+4]], ink(.20, '#383243'));
            polygon(ctx, [[span+5,y+2],[span+17,y+5],[span+16,y+11],[span+5,y+9]], ink(.065, '#111423'));
        }
        const wall = ctx.createLinearGradient(0, 28, span * .9, ground);
        wall.addColorStop(0, ink(.24, '#4e4657'));
        wall.addColorStop(.43, ink(.095, '#363344'));
        wall.addColorStop(.69, ink(.16, '#262837'));
        wall.addColorStop(1, ink(.055, '#161a2b'));
        ctx.save();
        polygon(ctx, face, wall);
        ctx.clip();
        const storey = (ground - 20) / floors, bay = span / bays;
        for (let row = 0; row < floors; row++) {
            const y = 20 + row * storey;
            ctx.fillStyle = ink(.035, row % 2 ? '#211f2d' : '#302c3b');
            ctx.fillRect(0, y, span, storey * .83);
            for (let col = 0; col < bays; col++) {
                const n = style * 1000 + row * 19 + col * 3;
                const x = (col + .18) * bay, ww = bay * (style === 3 ? .67 : .62);
                const yy = y + storey * .18, hh = storey * (style === 2 ? .64 : .49);
                const broken = noise(n) > .51;
                polygon(ctx, [[x-1,yy+1],[x+3,yy-1],[x+ww,yy-1],[x+ww+1,yy+hh+2],[x,yy+hh+2]], ink(.105, '#4c4353'));
                const windowShape = style === 2
                    ? [[x,yy+hh],[x,yy+hh*.40],[x+ww*.20,yy+hh*.12],[x+ww*.50,yy],[x+ww*.82,yy+hh*.12],[x+ww,yy+hh*.40],[x+ww,yy+hh]]
                    : [[x,yy],[x+ww,yy],[x+ww,yy+hh],[x+ww*.59,yy+hh+(broken ? 2 : 0)],[x,yy+hh]];
                polygon(ctx, windowShape, ink(.025, '#121624'));
                if (broken) {
                    polygon(ctx, [[x,yy+1],[x+ww*.54,yy+1],[x+ww*.38,yy+hh*.37],[x+ww*.78,yy+hh*.47],[x+ww*.22,yy+hh],[x,yy+hh]], ink(.13, '#303a4b'));
                } else {
                    ruinLine(ctx, [[x+ww*.51,yy+2],[x+ww*.51,yy+hh]], ink(.10, '#2b2c3a'));
                }
                if (style === 0 || style === 4) ruinLine(ctx, [[x-2,yy+hh+2],[x+ww+2,yy+hh+2]], ink(.19, '#5c4d55'), 1.5);
            }
            ruinLine(ctx, [[0,y+storey*.92],[span,y+storey*.92]], ink(.17, '#4c4352'), style === 2 ? 2 : 1);
        }
        for (let c = 1; c < bays; c++) {
            const x = c * bay;
            if (style === 1 || style === 5) {
                ctx.fillStyle = ink(.095, '#454354');
                ctx.fillRect(x - 1, 0, 2.5, ground);
            } else {
                ruinLine(ctx, [[x,0],[x-1,ground]], ink(.085, '#242331'));
            }
        }
        for (let i = 0; i < 70; i++) {
            const n = style * 113 + i * 5;
            const x = noise(n) * span, y = 20 + noise(n + 1) * 147;
            ctx.fillStyle = ink(i % 3 ? .048 : .12, i % 3 ? '#453a48' : '#5b4247');
            ctx.fillRect(x, y, 1 + noise(n + 2) * (i % 3 ? 6 : 2), 1 + noise(n + 3) * (i % 3 ? 2 : 12));
        }
        const crack = [[span*.31,16],[span*.27,49],[span*.37,65],[span*.31,82],[span*.44,102],[span*.38,116],[span*.47,134]];
        ruinLine(ctx, crack.map(([x,y]) => [x+1.6,y]), ink(.16, '#5a4951'));
        ruinLine(ctx, crack, ink(.31, '#171725'), 1.5);
        ruinLine(ctx, [crack[4], [span*.57,104],[span*.64,120]], ink(.18, '#191a28'));
        if (projected) {
            for (let y = 25; y < ground; y += 4) {
                ctx.fillStyle = rgba(color, y % 3 ? .05 : .10);
                ctx.fillRect(0, y, span, .8);
            }
            for (const [i, y] of [42, 73, 127].entries()) {
                ctx.clearRect(span * (.17 + i * .10), y + style * 2, span * (.58 - i * .12), 2 + i);
            }
        }
        ctx.restore();
        ruinLine(ctx, top, ink(.47, '#615361'), 1.3);

        // Knock out whole sections, then bridge the gaps with snapped floor plates and steel.
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        polygon(ctx, hole, '#000', '#000');
        ctx.restore();
        ruinLine(ctx, [...hole, hole[0]], ink(.29, '#504351'));
        const cut = hole[0];
        ruinLine(ctx, [cut,[cut[0]+8,cut[1]+7],[cut[0]+17,cut[1]+7]], ink(.47, '#7d5d5e'), 1.4);
        ruinLine(ctx, [[cut[0]+9,cut[1]+6],[cut[0]+10,cut[1]+17],[cut[0]+15,cut[1]+23]], ink(.31, '#504b5c'));
        const [rx, ry] = top[style === 1 ? 2 : 4];
        ruinLine(ctx, [[rx,ry+1],[rx-2,ry-8],[rx+3,ry-7],[rx+5,ry-13]], ink(.39, '#706073'));
        for (let i = 0; i < 13; i++) {
            const x = noise(55 + style * 19 + i) * (span + 19) - 4;
            const y = 164 + noise(14 + i * 7) * 11;
            const d = 2 + noise(8 + i) * 7;
            polygon(ctx, [[x,y+3],[x+d*.25,y],[x+d*.69,y+1],[x+d,y+4]], ink(.12 + i % 3 * .06, i % 2 ? '#474050' : '#2d2c3c'));
        }
        return image;
    }

    function drawCityGround(ctx, w, h, skyline, color, leg) {
        const crest = skyline - h * .012;
        const pavement = ctx.createLinearGradient(0, crest, 0, h);
        pavement.addColorStop(0, '#1a1929');
        pavement.addColorStop(.09, '#242234');
        pavement.addColorStop(.38, '#141725');
        pavement.addColorStop(1, '#090d17');
        ctx.fillStyle = pavement;
        ctx.fillRect(0, crest, w, h - crest);
        const curb = skyline + h * .031;
        ctx.fillStyle = '#302c3e';
        ctx.fillRect(0, curb, w, Math.max(1, h * .003));
        ctx.fillStyle = '#10121e';
        ctx.fillRect(0, curb + h * .003, w, Math.max(1, h * .007));

        // Broken paving and thin seams grow wider toward the camera.
        for (let i = 0; i < 66; i++) {
            const seed = i * 11 + leg * 479;
            const q = noise(seed + 1) ** 1.9;
            const x = w * noise(seed + 2), y = curb + (h - curb) * q;
            const d = Math.min(w, h) * (.009 + q * .085) * (.6 + noise(seed + 3));
            polygon(ctx, [[x - d, y], [x - d * .36, y - d * .09], [x + d * .58, y - d * .05],
                [x + d, y + d * .13], [x - d * .43, y + d * .17]], i % 4 ? '#181a27' : '#252332');
            if (i % 3 === 0) {
                ruinLine(ctx, [[x - d, y], [x - d * .36, y - d * .09], [x + d * .13, y + d * .04],
                    [x + d * .58, y - d * .05]], rgba(color, .095), 1);
            }
        }
    }

    function bakeSmoke() {
        const sprite = document.createElement('canvas');
        sprite.width = 72;
        sprite.height = 56;
        const ctx = sprite.getContext('2d');
        glow(ctx, 28, 32, 22, '#4b3c50', .64);
        glow(ctx, 45, 26, 25, '#5f5169', .63);
        glow(ctx, 32, 22, 17, '#84728d', .38);
        glow(ctx, 51, 33, 16, '#736278', .28);
        return sprite;
    }

    function drawCity(ctx, scene, w, h, unit, color, leg, aboveFog = false) {
        const skyline = h * .44;
        scene.horizon = skyline;
        scene.bend = (leg % 2 ? -1 : 1) * (.13 + leg * .016);
        const split = .21 + leg * .013;
        scene.road = [[0, .105, true], [.105, split, false], [split, .51, true], [.51, .68, false], [.68, .92, true], [.92, 1, false]];
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#080a19');
        sky.addColorStop(.28, '#15132b');
        sky.addColorStop(.45, '#2d213c');
        sky.addColorStop(.50, '#161627');
        sky.addColorStop(1, '#080a13');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
        const moonX = w * (leg % 2 ? .31 : .72), moonY = h * .195;
        const r = Math.min(unit * .105, h * .105);
        glow(ctx, moonX, moonY, r * 3, color, .16);
        for (let i = 0; i < 64; i++) {
            ctx.fillStyle = rgba('#acb3d6', .13 + noise(i + 84) * .3);
            const size = i % 13 ? 1 : 1.6;
            ctx.fillRect(noise(i * 3) * w, noise(i * 3 + 1) * skyline, size, size);
        }
        circle(ctx, moonX, moonY, r);
        const moon = ctx.createLinearGradient(moonX, moonY - r, moonX + r * .4, moonY + r);
        moon.addColorStop(0, '#81728f');
        moon.addColorStop(.41, '#594b68');
        moon.addColorStop(1, '#252238');
        ctx.fillStyle = moon;
        ctx.fill();
        for (let i = 0; i < 9; i++) {
            const a = i * 2.4, d = r * (.17 + noise(i + 24) * .53);
            circle(ctx, moonX + Math.cos(a) * d, moonY + Math.sin(a) * d, r * (.05 + noise(i + 12) * .11));
            ctx.fillStyle = 'rgba(23,21,39,.17)';
            ctx.fill();
        }
        glow(ctx, w * .5, skyline, Math.max(w * .43, h * .23), color, .22);
        if (!aboveFog) drawCityGround(ctx, w, h, skyline, color, leg);
        const candidates = [];
        const count = Math.max(14, Math.min(31, Math.round(w / 41)));
        const step = w / count;
        for (let i = -1; i <= count; i++) {
            const n = (i + 2) * 9 + leg * 83;
            const windows = i >= 0 && i < count && (i + leg) % 2 === 0 ? [] : null;
            drawSkylineBuilding(ctx, i * step, skyline + h * .014, step * (.62 + noise(n) * .6),
                h * (.043 + noise(n + 2) * .14), n, windows);
            if (windows) candidates.push(windows);
        }
        // Cache the skyline and reuse the transparent ruin sprites for live scan bands.
        const solids = scene.solidRuins ??= [];
        const ruins = ruinProfiles.map((_, i) => i % 3 === 1
            ? bakeRuin(i, true, color)
            : (solids[i] ??= bakeRuin(i, false, color)));
        scene.roofVents = [];
        scene.projections = [];
        if (!scene.smokeSprite) scene.smokeSprite = bakeSmoke();
        if (!scene.fireGlow) scene.fireGlow = bakeGlowSprite('#ff682f', 48);
        if (!aboveFog && color === '#cd667f' && !scene.alarmGlow) scene.alarmGlow = bakeGlowSprite(color, 128);
        const frontage = aboveFog ? Math.max(4, Math.min(12, Math.round(w / (unit * .22)))) : Math.max(8, Math.round(count * .64));
        const ruinFires = [];
        const front = [];
        for (let i = 0; i < frontage; i++) {
            const seed = i * 43 + leg * 137;
            const style = (i + leg) % ruins.length;
            const image = ruins[style];
            const height = (aboveFog ? Math.min(h * .25, unit * .42) : Math.min(h * .13, unit * .20)) * (.53 + noise(seed) * .45);
            const width = height * image.width / image.height;
            const x = (i + .25 + noise(seed + 1) * .45) * w / frontage;
            const base = skyline + h * .02;
            const left = x - width / 2, top = base - height * (171 / 185);
            const profile = ruinProfiles[style];
            const roof = Math.min(...profile.top.map(p => p[1]));
            const phase = noise(seed + 27);
            if (aboveFog && (style === 0 || style === 3 || style === 2 || style === 5)) {
                // First intact window on an inhabited floor, in bakeRuin's local coordinates.
                const storey = 151 / profile.floors, bay = profile.span / profile.bays;
                const row = style === 2 ? 2 : style === 5 ? 4 : 2;
                const scale = height / image.height;
                ruinFires.push({ x: left + (6 + bay * .25) * scale,
                    y: top + (20 + (row + .30) * storey) * scale,
                    w: bay * .45 * scale, h: storey * .34 * scale, phase: phase * TAU });
            }
            front.push({ left, right: left + width, top: top + height * (roof - 14) / 185 });
            if (style % 3 === 1) {
                scene.projections.push({ image, left, top, width, height, roof, phase });
            } else if (style === 0 || style === 2 || (style === 5 && i % 2 === 0)) {
                // Position each vent at a damaged section of its silhouette.
                const [rx, ry] = profile.top[style === 0 ? 6 : style === 2 ? 4 : 5];
                scene.roofVents.push({ x: left + (rx + 6) * width / image.width,
                    y: top + ry * height / image.height, size: Math.max(15, height * .52), phase,
                    wind: (leg % 2 ? -1 : 1) * (.45 + noise(seed + 29) * .45) });
            }
            polygon(ctx, [[left, base - 1], [left + width * .83, base - 1], [left + width, base + height * .062],
                [left + width * .15, base + height * .081]], 'rgba(7,9,18,.64)');
            if (style % 3 === 1) ctx.globalAlpha = .62;
            ctx.drawImage(image, left, top, width, height);
            ctx.globalAlpha = 1;
        }
        // Keep fire on visible windows of solid buildings, not on the projections in front.
        scene.fires = ruinFires;
        for (const windows of candidates) {
            const visible = windows.filter(f => f.x >= 1 && f.x + f.w < w &&
                !front.some(b => f.x + f.w > b.left && f.x < b.right && f.y + f.h >= b.top));
            if (!visible.length) continue;
            const f = visible[Math.floor(noise(visible[0].seed + 8) * visible.length)];
            scene.fires.push({ ...f, phase: noise(f.seed + 3) * TAU });
        }
        const haze = ctx.createLinearGradient(0, skyline - h * .054, 0, skyline + h * .033);
        haze.addColorStop(0, rgba(color, 0));
        haze.addColorStop(.66, rgba(color, .14));
        haze.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = haze;
        ctx.fillRect(0, skyline - h * .054, w, h * .087);
        if (!aboveFog) drawRoad(ctx, scene, w, h, color);
    }

    function bakeCrate(sprite) {
        sprite.width = 144;
        sprite.height = 132;
        const ctx = sprite.getContext('2d');
        ctx.translate(72, 69);
        const lid = [[-58, -25], [-55, -58], [15, -64], [49, -46], [20, -12]];
        const lip = [[-58, -25], [12, -36], [59, -13], [41, 12], [-32, 17]];
        ctx.lineWidth = 1.5;
        polygon(ctx, lid, metal(ctx, -39, -66, 14, -7), '#65607b');
        polygon(ctx, [[-49, -29], [-46, -53], [13, -57], [38, -45], [18, -19]], '#171b28', '#3d404f');
        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = '#424452';
            ctx.fillRect(-43, -46 + i * 6, 60 - i * 5, 1.3);
        }
        polygon(ctx, [[-58, -25], [-32, 14], [41, 9], [59, -13], [51, 30], [31, 49], [-29, 45], [-51, 28]],
            metal(ctx, -52, -13, 39, 49), '#5d596b');
        polygon(ctx, [[-32, 14], [41, 9], [31, 49], [-29, 45]], metal(ctx, -20, 9, 19, 52), '#535063');
        polygon(ctx, [[41, 9], [59, -13], [51, 30], [31, 49]], '#131826', '#464658');
        polygon(ctx, lip, '#222632', '#6d6577');
        polygon(ctx, [[-49, -23], [12, -29], [49, -12], [36, 5], [-29, 9]], '#080d19', '#4e4d62');
        polygon(ctx, [[-39, -15], [-1, -19], [33, -9], [32, 1], [-26, 5]], '#181e31');
        ctx.fillStyle = '#73718a';
        for (let i = 0; i < 5; i++) ctx.fillRect(-23 + i * 9, -1 - i * .48, 4, 1.4);
        // Reinforced corners, rust, dented faceplate and faded hazard stripes.
        for (const x of [-24, 18]) {
            polygon(ctx, [[x, 16], [x + 10, 15], [x + 8, 42], [x + 1, 41]], '#3e3d4c', '#535267');
            ctx.fillStyle = '#9290a2';
            ctx.fillRect(x + 3, 18, 2, 2);
            ctx.fillRect(x + 3, 37, 2, 2);
        }
        ctx.fillStyle = '#111522';
        ctx.fillRect(-10, 24, 26, 11);
        for (let i = 0; i < 5; i++) {
            const x = -9 + i * 5;
            polygon(ctx, [[x + 3, 26], [x + 6, 26], [x + 3, 33], [x, 33]], '#805842');
        }
        for (let i = 0; i < 32; i++) {
            const x = -26 + noise(i * 4 + 1) * 60, y = 18 + noise(i * 4 + 3) * 23;
            ctx.fillStyle = i % 4 === 0 ? '#62404a' : '#252635';
            ctx.fillRect(x, y, 1 + noise(i + 167) * 4, 1);
        }
    }

    function bake(scene, w, h, unit, arena, color, index, mobile) {
        const surface = scene.surface;
        const density = Math.min(1, (mobile ? 1080 : 1440) / w, (mobile ? 920 : 1000) / h);
        surface.width = Math.max(1, Math.round(w * density));
        surface.height = Math.max(1, Math.round(h * density));
        const ctx = surface.getContext('2d', { alpha: false });
        ctx.setTransform(surface.width / w, 0, 0, surface.height / h, 0, 0);
        if (arena) {
            drawSpace(ctx, scene, w, h, unit);
        } else {
            drawCity(ctx, scene, w, h, unit, color, index);
            if (!scene.crateReady) {
                bakeCrate(scene.sprite);
                scene.crateReady = true;
            }
        }
        const shade = ctx.createRadialGradient(w * .5, h * .64, 0, w * .5, h * .64, Math.max(w * .57, h * .61));
        shade.addColorStop(0, 'rgba(5,8,16,.61)');
        shade.addColorStop(.63, 'rgba(5,8,16,.25)');
        shade.addColorStop(1, 'rgba(5,8,16,0)');
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, w, h);
    }

    function drawOrbitalHologram(ctx, x, y, r, color, t, tilt) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(r, r);
        const pulse = .86 + Math.sin(t * 1.5 + tilt * 5) * .14;
        ctx.globalAlpha *= pulse;
        glow(ctx, 0, 0, 1.55, color, .19);
        circle(ctx, 0, 0, 1);
        ctx.fillStyle = rgba(color, .07);
        ctx.fill();
        ctx.strokeStyle = rgba(color, .5);
        ctx.lineWidth = .026;
        ctx.stroke();
        ctx.save();
        ctx.rotate(tilt);
        ctx.beginPath();
        for (let i = -2; i <= 2; i++) {
            const y = i * .31;
            const rx = Math.sqrt(1 - y * y) * .97;
            ctx.moveTo(rx, y);
            ctx.ellipse(0, y, rx, .13, 0, 0, TAU);
        }
        for (let i = 0; i < 3; i++) {
            const rx = Math.max(.012, Math.abs(Math.sin(t * .49 + i * Math.PI / 3)) * .98);
            ctx.moveTo(rx, 0);
            ctx.ellipse(0, 0, rx, .99, 0, 0, TAU);
        }
        ctx.strokeStyle = rgba(color, .35);
        ctx.lineWidth = .021;
        ctx.stroke();
        ctx.restore();

        ctx.save();
        circle(ctx, 0, 0, 1);
        ctx.clip();
        const scan = -1.25 + 2.52 * fract(t * .28 + (tilt > 0 ? .44 : .04));
        const beam = ctx.createLinearGradient(0, scan - .25, 0, scan + .03);
        beam.addColorStop(0, rgba(color, 0));
        beam.addColorStop(.84, rgba(color, .37));
        beam.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = beam;
        ctx.fillRect(-1, scan - .25, 2, .28);
        ctx.restore();

        ctx.rotate(-tilt * 1.4);
        ctx.beginPath();
        ctx.ellipse(0, 0, 1.4, .38, 0, 0, TAU);
        ctx.strokeStyle = rgba(color, .43);
        ctx.lineWidth = .022;
        ctx.stroke();
        const a = t * .7 + tilt * 4;
        circle(ctx, Math.cos(a) * 1.4, Math.sin(a) * .38, .068);
        ctx.fillStyle = rgba(color, .8);
        ctx.fill();
        ctx.restore();
    }

    const surveyNodes = [[-.88, .21], [-.56, -.48], [-.08, -.32], [.32, -.86], [.73, -.23], [.94, .43], [.27, .67], [-.39, .79]];
    const surveyLinks = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [2, 6], [2, 4]];

    function drawSurveyHologram(ctx, x, y, r, color, t, tilt, kind) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(r, r);
        ctx.rotate(tilt * .52 + Math.sin(t * .6) * .085);
        glow(ctx, 0, 0, 1.6, color, .16);
        ctx.lineWidth = .022;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeStyle = rgba(color, .44);
        ctx.fillStyle = rgba(color, .10);

        if (kind === 1) {
            // Relay blueprint: central dish, antenna mast and ribbed solar arrays.
            for (const side of [-1, 1]) {
                ctx.save();
                ctx.scale(side, 1);
                ctx.beginPath();
                ctx.moveTo(.29, .29); ctx.lineTo(.51, .25);
                ctx.lineTo(.52, -.22); ctx.lineTo(1.19, -.34);
                ctx.lineTo(1.19, .37); ctx.lineTo(.52, .44); ctx.closePath();
                ctx.fill(); ctx.stroke();
                ctx.beginPath();
                for (let i = 1; i < 5; i++) {
                    const a = i / 5;
                    ctx.moveTo(.52 + .67 * a, -.22 - .12 * a);
                    ctx.lineTo(.52 + .67 * a, .44 - .07 * a);
                }
                ctx.moveTo(.52, .11); ctx.lineTo(1.19, .015);
                ctx.stroke();
                ctx.restore();
            }
            ctx.beginPath();
            ctx.ellipse(0, -.11, .52, .23, 0, 0, TAU);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-.52, -.11); ctx.quadraticCurveTo(0, .69, .52, -.11);
            ctx.moveTo(-.32, .19); ctx.lineTo(-.22, .63); ctx.lineTo(.22, .63); ctx.lineTo(.32, .19);
            ctx.moveTo(0, -.13); ctx.lineTo(.06, -.68);
            ctx.stroke();
            circle(ctx, .06, -.68, .06);
            ctx.fillStyle = rgba(color, .64 + Math.sin(t * 3) * .23);
            ctx.fill();
        } else if (kind === 2) {
            // Deep-space navigation: a signal travels from star to star.
            ctx.beginPath();
            for (const [a, b] of surveyLinks) {
                ctx.moveTo(...surveyNodes[a]); ctx.lineTo(...surveyNodes[b]);
            }
            ctx.stroke();
            const step = fract(t * .43) * surveyLinks.length;
            const [a, b] = surveyLinks[Math.floor(step)];
            for (let i = 0; i < surveyNodes.length; i++) {
                const [px, py] = surveyNodes[i];
                circle(ctx, px, py, i === a ? .092 : .045);
                ctx.fillStyle = rgba(color, i === a ? .74 : .49);
                ctx.fill();
            }
            circle(ctx, surveyNodes[a][0] + (surveyNodes[b][0] - surveyNodes[a][0]) * fract(step),
                surveyNodes[a][1] + (surveyNodes[b][1] - surveyNodes[a][1]) * fract(step), .045);
            ctx.fillStyle = '#dbeafa'; ctx.fill();
        } else {
            // Pulsar scan: counter-rotating orbital traces and a pulsing core.
            for (let i = 0; i < 3; i++) {
                const a = i * Math.PI / 3 + t * .42;
                ctx.beginPath();
                ctx.ellipse(0, 0, 1.17, .36 + i * .08, a, 0, TAU);
                ctx.stroke();
                const u = t * (i % 2 ? -1.5 : 1) + i * 2;
                const px = 1.17 * Math.cos(u), py = (.36 + i * .08) * Math.sin(u);
                circle(ctx, px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a), .055);
                ctx.fillStyle = rgba(color, .69); ctx.fill();
            }
            const pulse = fract(t * .65);
            circle(ctx, 0, 0, .21 + pulse * .66);
            ctx.strokeStyle = rgba(color, .49 * (1 - pulse)); ctx.stroke();
            glow(ctx, 0, 0, .29 + .09 * Math.cos(t * 4.1), color, .74);
        }

        // The projection sweeps between four open registration corners.
        ctx.strokeStyle = rgba(color, .30);
        ctx.beginPath();
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
            ctx.moveTo(sx * 1.03, sy * .92); ctx.lineTo(sx * 1.23, sy * .92);
            ctx.lineTo(sx * 1.23, sy * .72);
        }
        ctx.stroke();
        const scan = -1 + 2 * fract(t * .31);
        const gradient = ctx.createLinearGradient(-1.23, 0, 1.23, 0);
        gradient.addColorStop(0, rgba(color, 0));
        gradient.addColorStop(.5, rgba(color, .36));
        gradient.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = gradient;
        ctx.fillRect(-1.23, scan, 2.46, .024);
        ctx.restore();
    }

    const spaceFlightY = .39;
    const softStep = x => {
        x = Math.max(0, Math.min(1, x));
        return x * x * (3 - 2 * x);
    };

    function bakeDistantShip(ink, kind) {
        const sprite = document.createElement('canvas');
        sprite.width = 112;
        sprite.height = 48;
        const ctx = sprite.getContext('2d');
        const plume = ctx.createLinearGradient(2, 24, 59, 24);
        plume.addColorStop(0, rgba(ink, 0));
        plume.addColorStop(.68, rgba(ink, .26));
        plume.addColorStop(1, rgba(ink, .9));
        const wide = [4, 11, 8][kind];
        ctx.fillStyle = plume;
        ctx.beginPath();
        ctx.moveTo(2, 24);
        ctx.quadraticCurveTo(36, 18, 57, 23 - wide * .31);
        ctx.lineTo(57, 25 + wide * .31);
        ctx.quadraticCurveTo(34, 30, 2, 24);
        ctx.fill();
        const hull = ctx.createLinearGradient(0, 10, 0, 37);
        hull.addColorStop(0, '#b8b7d0');
        hull.addColorStop(.44, '#535b7e');
        hull.addColorStop(.54, '#343b59');
        hull.addColorStop(1, '#141a30');
        ctx.beginPath();
        ctx.moveTo(40, 22);
        ctx.quadraticCurveTo(44, 22 - wide, 52, 20 - wide);
        ctx.lineTo(74, 21 - wide * .3);
        ctx.quadraticCurveTo(94, 19, 108, 24);
        ctx.quadraticCurveTo(98, 28, 76, 29);
        ctx.lineTo(52, 28 + wide);
        ctx.quadraticCurveTo(46, 30 + wide, 40, 26);
        ctx.closePath();
        ctx.fillStyle = hull;
        ctx.fill();
        ctx.strokeStyle = 'rgba(187,193,226,.56)';
        ctx.lineWidth = .8;
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.fillRect(41, 22, 9, 4);
        ctx.globalAlpha = .7;
        ctx.fillRect(60, 24, 8, 1.5);
        ctx.fillRect(87, 22, 8, 1.4);
        return sprite;
    }

    function drawDistantTraffic(ctx, ships, w, h, unit, t) {
        const spacing = 5.1, clock = t + 7;
        const latest = Math.floor(clock / spacing);
        for (let id = latest - 1; id <= latest; id++) {
            const u = (clock - id * spacing) / (spacing * 1.59);
            if (u <= 0 || u >= 1) continue;
            const side = id % 2 ? 1 : -1;
            const x = w * (.5 + side * (.19 + .36 * u));
            const y = h * (.14 + noise(id * 23 + 867) * .16 + u * .056 + Math.sin(u * Math.PI) * .014);
            const size = Math.max(21, unit * .058) * (.72 + u * .52);
            if (x < -size || x > w + size) continue;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(side * .16);
            ctx.scale(side, 1);
            ctx.globalAlpha = softStep(u / .17) * softStep((1 - u) / .21) * .82;
            ctx.drawImage(ships[id % ships.length], -size * .65, -size * .21, size, size * .43);
            if (id % 3 === 1) {
                ctx.globalAlpha *= .71;
                ctx.drawImage(ships[(id + 1) % ships.length], -size * 1.02, size * .25, size * .68, size * .29);
            }
            ctx.restore();
        }
    }

    const holoColors = ['', '#7cbacb', '#c099df', '#eb9bb8'];

    function drawSpacePasses(ctx, space, w, h, unit, color, t, hologram, mobile) {
        const spacing = hologram ? 4.8 : 6.2;
        const clock = t + (hologram ? 8.4 : 5.7);
        const latest = Math.floor(clock / spacing);
        const planets = space.planets;
        if (!hologram && space.prefetched !== latest) {
            space.prefetched = latest;
            loadSpacePlanet(planets[latest % planets.length], space);
            loadSpacePlanet(planets[(latest + 1) % planets.length], space);
        }
        for (let id = latest; id >= Math.max(0, latest - 1); id--) {
            const u = (clock - id * spacing) / (spacing * 2);
            const perspective = 1 / (1 - .86 * u);
            const seed = id * 17 + (hologram ? 160 : 40);
            const side = (id + (hologram ? 1 : 0)) % 2 ? 1 : -1;
            const x = w * (.5 + side * (.139 + noise(seed) * .033) * perspective);
            const lane = (hologram ? .057 : -.056) + (noise(seed + 1) - .5) * .085;
            const y = h * (spaceFlightY + lane * perspective);
            const opacity = softStep(u / .16) * softStep((1 - u) / .15);
            if (opacity === 0 || x < -unit * .6 || x > w + unit * .6) continue;

            if (hologram) {
                const r = unit * (.029 + noise(seed + 2) * .011) * perspective;
                if (x + r * 1.5 < 0 || x - r * 1.5 > w || y + r * 1.5 < 0 || y - r * 1.5 > h) continue;
                ctx.globalAlpha = opacity * .73;
                const kind = id % 4;
                const ink = holoColors[kind] || color;
                const phase = t + id * .7;
                if (kind === 0) drawOrbitalHologram(ctx, x, y, r, ink, phase, side * .41);
                else drawSurveyHologram(ctx, x, y, r, ink, phase, side * .41, kind);
            } else {
                const planet = planets[id % planets.length];
                const r = unit * (planet.scale + noise(seed + 2) * .018) * perspective;
                const size = r * 3.6; // 360-unit SVG viewBox, 100-unit globe radius.
                if (x + size / 2 < 0 || x - size / 2 > w || y + size / 2 < 0 || y - size / 2 > h) continue;
                loadSpacePlanet(planet, space);
                const image = planetSprite(planet, mobile);
                if (!image) continue;
                ctx.globalAlpha = opacity * .89;
                ctx.drawImage(image, x - size / 2, y - size / 2, size, size);
            }
        }
        ctx.globalAlpha = 1;
    }

    function animateSpace(ctx, scene, w, h, unit, color, t, mobile) {
        const { stars, ships } = scene.space;
        // The fixed distant field keeps the sky full even between foreground flybys.
        for (const star of stars) {
            const u = fract(star.phase + t * (.088 + star.depth * .091));
            const travel = .22 + .83 * u * (.37 + .63 * u);
            const x = w * (.5 + star.dx * travel);
            const y = h * (spaceFlightY + star.dy * travel);
            const edge = .44 + Math.min(1, 2.2 * Math.abs(x / w - .5)) * .56;
            const fade = Math.min(1, u * 7, (1 - u) * 10);
            const flicker = .84 + Math.sin(t * (1 + star.depth) + star.phase * TAU) * .16;
            ctx.globalAlpha = (.29 + star.depth * .39) * fade * flicker * edge;
            ctx.fillStyle = star.depth > .65 ? '#b9d8ed' : '#b0add6';
            circle(ctx, x, y, .42 + u * (.34 + star.depth * .55));
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = mobile ? 'medium' : 'high';
        drawDistantTraffic(ctx, ships, w, h, unit, t);
        drawSpacePasses(ctx, scene.space, w, h, unit, color, t, false, mobile);
        drawSpacePasses(ctx, scene.space, w, h, unit, color, t, true, mobile);

        const phase = fract(t * .087 + .53);
        if (phase < .26) {
            const u = phase / .26;
            const x = w * .94 + unit * (.15 - .20 * u);
            const y = h * (.13 + .3 * u);
            const tail = unit * .115;
            const trail = ctx.createLinearGradient(x, y, x + tail * .56, y - tail);
            const alpha = Math.sin(u * Math.PI) * .50;
            trail.addColorStop(0, rgba('#ceddf3', alpha));
            trail.addColorStop(1, rgba('#ceddf3', 0));
            ctx.beginPath();
            ctx.moveTo(x + tail * .56, y - tail);
            ctx.quadraticCurveTo(x + tail * .18, y - tail * .24, x, y);
            ctx.strokeStyle = trail;
            ctx.lineWidth = Math.max(1, unit * .003);
            ctx.stroke();
            circle(ctx, x, y, Math.max(1, unit * .003));
            ctx.fillStyle = rgba('#ddedfe', alpha);
            ctx.fill();
        }

    }


    function bakeGlowSprite(color, size) {
        const sprite = document.createElement('canvas');
        sprite.width = sprite.height = size;
        const ctx = sprite.getContext('2d');
        glow(ctx, size / 2, size / 2, size / 2, color, 1);
        return sprite;
    }

    function drawWindowFires(ctx, fires, t, fireGlow) {
        for (const { x, y, w, h, phase } of fires) {
            const cx = x + w * .5, base = y + h * .94;
            const beat = .54 + .25 * Math.sin(t * 6.3 + phase) + .15 * Math.sin(t * 11.9 + phase * 2);
            const r = Math.max(w, h) * 1.7;
            ctx.globalAlpha = .14 + beat * .16;
            ctx.drawImage(fireGlow, cx - r, y + h * .62 - r, 2 * r, 2 * r);
            ctx.globalAlpha = 1;
            ctx.fillStyle = rgba('#9a3b2c', .40 + beat * .36);
            ctx.fillRect(x, y + h * .17, w, h * .83);
            for (let i = 0; i < 3; i++) {
                const px = x + w * (.24 + i * .26);
                const flame = Math.max(1.4, h) * (.56 + .34 * Math.sin(t * (5 + i) + phase + i * 2.1));
                const lean = w * .19 * Math.sin(t * 4.3 + phase + i);
                ctx.beginPath();
                ctx.moveTo(px - w * .22, base);
                ctx.quadraticCurveTo(px - w * .20, base - flame * .47, px + lean, base - flame);
                ctx.quadraticCurveTo(px + w * .25, base - flame * .36, px + w * .21, base);
                ctx.closePath();
                ctx.fillStyle = i === 1 ? rgba('#ffd28e', .61 + beat * .25) : rgba('#ff8d4b', .51 + beat * .31);
                ctx.fill();
            }
        }
    }

    function drawRoofSmoke(ctx, scene, t) {
        for (const { x, y, size, phase, wind } of scene.roofVents) {
            for (let i = 0; i < 5; i++) {
                const age = fract(t * (.18 + phase * .07) + phase + i / 5);
                const sway = Math.sin(age * 7 + phase * TAU + t * .53);
                const cx = x + size * age * (wind + sway * .25);
                const cy = y - size * (.10 + age * 2.05);
                const spread = size * (.49 + age * 1.15);
                ctx.globalAlpha = Math.min(age * 12, 1) * (1 - age) ** 1.4 * .82;
                ctx.drawImage(scene.smokeSprite, cx - spread / 2, cy - spread * .4, spread, spread * .8);
            }
        }
        ctx.globalAlpha = 1;
    }

    function drawCityProjections(ctx, projections, t, red) {
        for (const { image, left, top, width, height, roof, phase } of projections) {
            const beat = .5 + .5 * Math.sin(t * 2.1 + phase * TAU);
            const glitch = Math.max(0, Math.sin(t * 3.7 + phase * 19)) ** 28;
            ctx.globalAlpha = .30 + beat * .38 - glitch * .27;
            ctx.drawImage(image, left, top, width, height);
            // Sampling the original sprite keeps the scan out of holes and missing floors.
            const sweep = fract(t * (red ? .78 : .49) + phase);
            const line = roof + (170 - roof) * sweep;
            const fade = Math.min(sweep * 10, (1 - sweep) * 10, 1);
            for (let i = 0; i < 4; i++) {
                const start = Math.max(roof, line - (i + 1) * 4);
                const band = line - i * 4 - start;
                if (band <= 0) break;
                ctx.globalAlpha = fade * (.94 - i * .23);
                ctx.drawImage(image, 0, start, image.width, band,
                    left, top + start * height / image.height, width, band * height / image.height);
            }
        }
        ctx.globalAlpha = 1;
    }

    function animateSector(ctx, scene, w, h, unit, color, t, leg, red) {
        drawRoofSmoke(ctx, scene, t);
        drawCityProjections(ctx, scene.projections, t, red);
        drawWindowFires(ctx, scene.fires, t, scene.fireGlow);
        for (const [from, to, projected] of scene.road) {
            if (!projected) continue;
            const phase = fract(t * (red ? .95 : .68) + from * 1.8);
            const a = from + (to - from) * phase;
            const b = Math.min(to, a + .031 + a * .045);
            const opacity = Math.min(phase * 5, (1 - phase) * 7, 1);
            for (const side of [-1, 1]) {
                roadPath(ctx, scene, w, h, a, b, side * .98);
                ctx.lineWidth = 1.5;
                ctx.strokeStyle = rgba(color, opacity * .42);
                ctx.stroke();
            }
        }

        // Open cases drift along the edges, leaving the flight path clear.
        for (let tier = 0; tier < 3; tier++) {
            for (const side of [-1, 1]) {
                const n = leg * 17 + tier * 2 + (side > 0 ? 1 : 0);
                const phase = t * (.30 + tier * .09) + noise(n + 151) * TAU;
                const inset = .105 + (tier === 1 ? .077 : tier * .014);
                const x = w * (.5 + side * (.5 - inset) + Math.sin(phase) * .017);
                const y = h * (.14 + tier * .113 + (side > 0 ? .026 : 0) + Math.cos(phase * 1.13) * .018);
                const size = unit * (.082 + tier * .038);
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(side * .17 + Math.sin(phase * .85) * .24);
                ctx.scale(side, .93 + Math.sin(phase * .95) * .07);
                ctx.globalAlpha = .65 + tier * .12;
                ctx.drawImage(scene.sprite, -size / 2, -size * .46, size, size * .92);
                ctx.restore();
            }
        }
        ctx.fillStyle = color;
        for (const p of scene.dust) {
            const z = fract(p.y + t * p.speed * (red ? 1.55 : 1));
            const x = w * (.5 + (p.x - .5) * (.75 + z * .39));
            ctx.globalAlpha = p.light * .61 * Math.min(1, z * 6, (1 - z) * 9);
            ctx.fillRect(x, z * h, p.size, p.size * (1 + z));
        }
        ctx.globalAlpha = 1;
        if (red) {
            const pulse = .48 + .18 * Math.sin(t * 3.8);
            const r = unit * .28;
            ctx.globalAlpha = pulse * .30;
            ctx.drawImage(scene.alarmGlow, w * .05 - r, scene.horizon - r, r * 2, r * 2);
            ctx.globalAlpha = (1 - pulse) * .30;
            ctx.drawImage(scene.alarmGlow, w * .95 - r, scene.horizon - r, r * 2, r * 2);
            ctx.globalAlpha = 1;
        }
    }

    function paintScenery(ctx, scene, w, h, unit, color, t, index, red, mobile) {
        ctx.drawImage(scene.surface, 0, 0, w, h);
        ctx.save();
        if (scene.arena) animateSpace(ctx, scene, w, h, unit, color, t, mobile);
        else animateSector(ctx, scene, w, h, unit, color, t, index, red);
        ctx.restore();
    }

    defineNeonDriftGameMethods({
        bakeBlackboxCity(ctx, scene, color) {
            drawCity(ctx, scene, scene.w, scene.h, Math.min(scene.w, scene.h), color, scene.leg, true);
        },
        animateBlackboxCity(ctx, scene, t) {
            drawRoofSmoke(ctx, scene, t);
            drawCityProjections(ctx, scene.projections, t, scene.red);
            drawWindowFires(ctx, scene.fires, t, scene.fireGlow);
        },
        drawSpecialModeBackground(ctx, arena) {
            const w = this.width, h = this.height;
            if (w <= 0 || h <= 0) return;
            if (!arena) {
                this.drawBlackboxBackground(ctx);
                return;
            }
            const index = this.bossRush.defeated % rush.length;
            const color = rush[index];
            const red = false;
            const mobile = this.isCoarseDevice;
            const unit = Math.min(w, h);
            let scene = this.specialModeScene;
            if (!scene) {
                scene = this.specialModeScene = {
                    surface: document.createElement('canvas'), sprite: document.createElement('canvas'),
                    dust: Array.from({ length: 38 }, (_, i) => ({
                        x: noise(i * 5 + 9), y: noise(i * 5 + 10), speed: .026 + noise(i * 5 + 11) * .092,
                        light: .13 + noise(i * 5 + 12) * .23, size: .7 + noise(i * 5 + 13) * 1.24
                    }))
                };
            }
            if (scene.w !== w || scene.h !== h || scene.arena !== arena ||
                (!arena && (scene.index !== index || scene.color !== color))) {
                bake(scene, w, h, unit, arena, color, index, mobile);
                Object.assign(scene, { w, h, arena, index, color, tick: -1 });
            }
            const t = motion.matches ? 0 : this.runTime;
            if (!mobile) {
                paintScenery(ctx, scene, w, h, unit, color, t, index, red, false);
                return;
            }
            // Only the decorative background is capped; the game still draws at its selected FPS.
            const tick = Math.floor(t * 30);
            const revision = arena ? scene.space.revision : 0;
            const frame = scene.frame || (scene.frame = document.createElement('canvas'));
            if (scene.tick !== tick || scene.frameColor !== color || scene.revision !== revision) {
                const fw = scene.surface.width, fh = scene.surface.height;
                if (frame.width !== fw) frame.width = fw;
                if (frame.height !== fh) frame.height = fh;
                const target = frame.getContext('2d', { alpha: false });
                target.setTransform(fw / w, 0, 0, fh / h, 0, 0);
                paintScenery(target, scene, w, h, unit, color, t, index, red, true);
                Object.assign(scene, { tick, frameColor: color, revision });
            }
            ctx.drawImage(frame, 0, 0, w, h);
        }
    });
})();


