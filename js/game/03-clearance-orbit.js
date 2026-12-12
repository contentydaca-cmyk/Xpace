// Clearance: a backlit gas giant beyond a belt of derelict power stations.
(() => {
    const tau = 2 * Math.PI;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function haze(ctx, x, y, radius, color) {
        const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
        light.addColorStop(0, color);
        light.addColorStop(1, color.slice(0, 7) + '00');
        ctx.fillStyle = light;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    function disc(ctx, x, y, r, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, tau);
        ctx.fill();
    }

    // Work in planet radii. The far arcs disappear behind the globe.
    function rings(ctx, near, r) {
        const light = ctx.createLinearGradient(-2.5, 0, 2.5, 0);
        light.addColorStop(0, '#7a7ac9');
        light.addColorStop(.24, '#444482');
        light.addColorStop(.38, '#171831');
        light.addColorStop(.57, '#8a6182');
        light.addColorStop(.81, '#f2a476');
        light.addColorStop(1, '#e57773');
        ctx.strokeStyle = light;
        ctx.save();
        ctx.scale(1, .236);
        const bands = [[1.23,1.43,.2], [1.46,1.86,.55], [1.94,2.13,.38], [2.16,2.21,.57], [2.37,2.39,.33]];
        const step = Math.max(.007, 1.15 / r);
        for (const [inner, outer, opacity] of bands) {
            for (let radius = inner; radius < outer; radius += step) {
                ctx.globalAlpha = opacity * (.78 + .22 * Math.cos(radius * 183));
                ctx.lineWidth = step * 1.12;
                ctx.beginPath();
                ctx.arc(0, 0, radius, near ? 0 : Math.PI, near ? Math.PI : tau);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    // Keep the rings and backlight fixed while cloud features travel on the sphere.
    function gasGiant(ctx, x, y, r, random) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(r, r);
        ctx.rotate(-.34);
        haze(ctx, .28, -.45, 1.85, '#98386486');
        haze(ctx, .8, -.61, .8, '#eb795a94');
        rings(ctx, false, r);
        const size = Math.min(640, Math.ceil(r * 2.5));
        function layer() {
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = size;
            const layerCtx = canvas.getContext('2d');
            layerCtx.translate(size / 2, size / 2);
            layerCtx.scale(size / 2, size / 2);
            return layerCtx;
        }
        const base = layer();
        const shadow = layer();
        const surface = layer();
        paintBelts(base, random);
        paintShadow(shadow);
        // The inner portion of each foreground ring must occlude moving clouds.
        rings(shadow, true, r);
        haze(shadow, .8, -.6, .29, '#ff935da8');
        haze(shadow, .8, -.6, .075, '#ffefd4');
        disc(ctx, 0, 0, 1, '#101127');
        ctx.beginPath();
        ctx.arc(0, 0, 1, -2.95, .63);
        ctx.lineWidth = .009;
        ctx.strokeStyle = '#ffc194b3';
        ctx.stroke();
        rings(ctx, true, r);
        haze(ctx, .8, -.6, .29, '#ff935da8');
        haze(ctx, .8, -.6, .075, '#ffefd4');
        ctx.restore();

        const clouds = Array.from({ length: 135 }, (_, i) => {
            const latitude = (random() - .5) * 2.52;
            return {
                latitude, longitude: random() * tau,
                speed: .134 + .036 * Math.sin(latitude * 17),
                length: .09 + random() * .58,
                width: .004 + random() ** 2 * .026,
                color: ['#ffcc9880', '#46204f88', '#f694786b'][i % 3]
            };
        });
        return { x, y, r, base, shadow, surface, clouds, frame: -1 };
    }

    function paintBelts(ctx, random) {
        const globe = ctx.createLinearGradient(.2, -1, -.4, 1);
        globe.addColorStop(0, '#ea9679');
        globe.addColorStop(.29, '#aa5268');
        globe.addColorStop(.48, '#834173');
        globe.addColorStop(.72, '#3c3362');
        globe.addColorStop(1, '#242555');
        disc(ctx, 0, 0, 1, globe);
        ctx.save();
        ctx.clip();
        // Curved belts and shear along the latitude lines.
        for (let i = 0; i < 145; i++) {
            const latitude = random() * 2 - 1;
            const depth = Math.sqrt(1 - latitude * latitude);
            ctx.strokeStyle = i % 3 ? '#31144132' : '#ffc28c42';
            ctx.lineWidth = .002 + random() ** 3 * .043;
            ctx.beginPath();
            ctx.ellipse(0, latitude, depth, depth * .23, 0, 0, Math.PI);
            ctx.stroke();
        }
        ctx.restore();
    }

    function paintShadow(ctx) {
        const shade = ctx.createRadialGradient(-.36, .34, .18, -.36, .34, 1.5);
        shade.addColorStop(0, '#080d22');
        shade.addColorStop(.57, '#0b1027cf');
        shade.addColorStop(.77, '#1b1234a8');
        shade.addColorStop(.94, '#38113544');
        shade.addColorStop(1, '#4b1b3000');
        disc(ctx, 0, 0, 1, shade);
        const air = ctx.createRadialGradient(0, 0, .86, 0, 0, 1);
        air.addColorStop(0, '#90459000');
        air.addColorStop(.85, '#c159863d');
        air.addColorStop(1, '#ffb68f91');
        disc(ctx, 0, 0, 1, air);
    }

    // Project the local east and north axes, including foreshortening at the limb.
    const tilt = .236;
    const upright = Math.sqrt(1 - tilt * tilt);
    function atLatitude(ctx, latitude, longitude) {
        const sin = Math.sin(longitude), cos = Math.cos(longitude);
        const row = Math.cos(latitude), height = Math.sin(latitude);
        const depth = row * cos * upright - height * tilt;
        if (depth <= 0) return false;
        ctx.save();
        ctx.transform(cos, -tilt * sin, -height * sin, upright * row - tilt * height * cos,
            row * sin, upright * height + tilt * row * cos);
        ctx.globalAlpha = Math.min(1, depth * 5);
        return true;
    }

    const stormWake = new Path2D('M-2.5 .14C-1.6 .1-1.2 1.22 .04 1.05C1.5 .84 1.15-.9 2.65-.42C1.4-1.22 .63-1.26-.26-.94C-1.35-.57-1.1-.05-2.5 .14Z');
    const spiral = new Path2D('M-.98 0C-.97-.99 .52-1.31 .85-.28C1.03 .47 .15 .93-.4 .51C-.91 .12-.34-.6 .12-.32Q.48-.12 .12 .18Q.29-.22-.14-.14C-.54-.04-.16 .53 .32 .29C1.14-.13 .06-1.5-.98 0Z');
    function storm(ctx, latitude, longitude, size, phase, red = false) {
        if (!atLatitude(ctx, latitude, longitude)) return;
        ctx.scale(size, size * .5);
        ctx.fillStyle = red ? '#ffb37873' : '#ffd7b55c';
        ctx.fill(stormWake);
        ctx.rotate(phase);
        haze(ctx, 0, 0, 1.28, red ? '#ff6b35' : '#ffcec2');
        ctx.fillStyle = red ? '#ff9c6e' : '#ffe5c78c';
        ctx.fill(spiral);
        ctx.rotate(Math.PI);
        ctx.scale(.8, .91);
        ctx.fillStyle = red ? '#b93829' : '#84405685';
        ctx.fill(spiral);
        ctx.restore();
    }

    function drawJupiter(ctx, planet, time) {
        const { x, y, r, base, shadow, surface, clouds } = planet;
        const frame = Math.floor(time * 24);
        if (planet.frame !== frame) {
            planet.frame = frame;
            surface.clearRect(-1, -1, 2, 2);
            surface.drawImage(base.canvas, -1, -1, 2, 2);
            for (const cloud of clouds) {
                const longitude = cloud.longitude + time * cloud.speed;
                if (!atLatitude(surface, cloud.latitude, longitude)) continue;
                const length = cloud.length * .5;
                const bend = Math.sin(longitude * 4 + time * .5) * cloud.width;
                surface.beginPath();
                surface.moveTo(-length, 0);
                surface.quadraticCurveTo(0, bend - cloud.width, length, 0);
                surface.quadraticCurveTo(0, bend + cloud.width, -length, 0);
                surface.fillStyle = cloud.color;
                surface.fill();
                surface.restore();
            }
            storm(surface, -.415, .36 + time * .116, .23, -time * .94, true);
            storm(surface, -.76, -1.42 + time * .15, .108, time * .82);
            storm(surface, -.52, -2.96 + time * .12, .083, -time);
            storm(surface, -.7, 2.14 + time * .14, .14, time * .93);
            surface.drawImage(shadow.canvas, -1, -1, 2, 2);
        }
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-.34);
        ctx.beginPath();
        ctx.arc(0, 0, r * .998, 0, tau);
        ctx.clip();
        ctx.drawImage(surface.canvas, -r, -r, r * 2, r * 2);
        ctx.restore();
    }

    function makeOrbit(w, h) {
        const sky = document.createElement('canvas');
        const resolution = Math.min(1.5, Math.sqrt(2200000 / (w * h)));
        sky.width = Math.ceil(w * resolution);
        sky.height = Math.ceil(h * resolution);
        const ctx = sky.getContext('2d');
        ctx.scale(sky.width / w, sky.height / h);
        let seed = 7249;
        function random() {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            return seed / 4294967296;
        }
        const unit = Math.min(w, h);
        const skyColor = ctx.createLinearGradient(0, 0, 0, h);
        skyColor.addColorStop(0, '#160d28');
        skyColor.addColorStop(.5, '#080e22');
        skyColor.addColorStop(1, '#050818');
        ctx.fillStyle = skyColor;
        ctx.fillRect(0, 0, w, h);
        haze(ctx, w, h * .33, unit * .85, '#35307d88');
        haze(ctx, 0, h * .9, unit * .68, '#15557a83');
        haze(ctx, w, h * .82, unit * .51, '#46226963');
        for (let i = 0; i < 155; i++) {
            const t = random();
            const y = h * (.84 - .68 * t + .076 * Math.sin(t * 7) + (random() - .5) * .17);
            haze(ctx, w * t, y, unit * (.045 + .23 * random()), i % 3 ? '#5467c411' : '#ce498514');
        }
        const count = Math.min(1700, Math.round(w * h / 660));
        for (let i = 0; i < count; i++) {
            const x = w * random(), y = h * random();
            const size = .4 + 1.15 * random() ** 4;
            if (i % 39 === 0) haze(ctx, x, y, 6, '#88c9ff57');
            ctx.fillStyle = i % 7 ? '#a0b7e67a' : '#ffd6bd88';
            ctx.fillRect(x, y, size, size);
        }
        const radius = Math.min(w * .345, h * .278);
        const planet = gasGiant(ctx, w * .216, Math.max(radius * 1.025, h * .19), radius, random);
        const moonX = w * .84, moonY = h * .34, moonR = unit * .052;
        haze(ctx, moonX, moonY, moonR * 2.5, '#856fb54f');
        disc(ctx, moonX, moonY, moonR, '#d78a94');
        disc(ctx, moonX + moonR * .1, moonY + moonR * .08, moonR, '#171a37');
        haze(ctx, w * .5, h * .6, Math.max(w * .44, h * .6), '#050a1ad9');
        return { w, h, sky, planet, distance: 0, lastTime: 0 };
    }

    // Generate solid pieces once. Face winding is outward. Lighting follows
    // the surface normal as the wreckage tumbles around two independent axes.
    function wreckage(brokenRing) {
        const vertices = [], faces = [];
        function box(x, y, z, width, height, depth, material, roll = 0) {
            const base = vertices.length;
            const c = Math.cos(roll), s = Math.sin(roll);
            for (const dz of [-1, 1]) {
                for (const [dx, dy] of [[-1,-1], [1,-1], [1,1], [-1,1]]) {
                    const u = dx * width / 2, v = dy * height / 2;
                    vertices.push([x + c * u - s * v, y + s * u + c * v, z + dz * depth / 2]);
                }
            }
            for (const corners of [[3,2,1,0], [4,5,6,7], [0,1,5,4], [1,2,6,5], [2,3,7,6], [3,0,4,7]]) {
                faces.push({ ids: corners.map(n => base + n), material, depth: 0, panel: material === 1 && corners[0] >= 3 });
            }
        }
        if (brokenRing) {
            for (let i = 0; i < 9; i++) {
                const angle = tau * i / 12;
                const x = Math.cos(angle), y = Math.sin(angle);
                box(x * .87, y * .87, 0, .23, .46, .26, i % 4 ? 0 : 2, angle);
                if (i % 3 === 1) box(x * .42, y * .42, 0, .76, .084, .12, 0, angle);
            }
            box(0, 0, 0, .42, .42, .58, 0);
            box(0, 0, .32, .26, .26, .08, 2);
            return { vertices, faces, points: vertices.map(() => [0,0,0]) };
        }
        box(0, 0, 0, .46, .74, .44, 0);
        box(0, -.38, 0, .33, .13, .33, 2);
        box(0, -.59, 0, .034, .33, .034, 0);
        box(0, .41, 0, .39, .13, .37, 0);
        box(0, 0, 0, .74, .08, .08, 0);
        box(0, .08, .24, .31, .12, .05, 2);
        box(0, -.13, .24, .24, .18, .07, 1);
        for (const side of [-1, 1]) {
            for (let i = 0; i < (side === 1 ? 2 : 3); i++) {
                box(side * (.49 + .29 * i), 0, 0, .27, .61, .054, 1);
            }
        }
        return { vertices, faces, points: vertices.map(() => [0,0,0]) };
    }

    const station = wreckage(false);
    const ring = wreckage(true);
    const metals = [
        ['#121733', '#242849', '#454262', '#826076'],
        ['#10102b', '#151b3d', '#262d58', '#474878'],
        ['#211937', '#4b283f', '#764459', '#ac6a59']
    ];

    function drawStation(ctx, model, x, y, size, angle, pitch) {
        const { points, faces, vertices } = model;
        const c = Math.cos(angle), s = Math.sin(angle);
        const cp = Math.cos(pitch), sp = Math.sin(pitch);
        for (let i = 0; i < vertices.length; i++) {
            const [vx, vy, vz] = vertices[i];
            const z = vy * sp + vz * cp;
            const u = vx * c + z * s;
            const v = vy * cp - vz * sp;
            const p = points[i];
            p[2] = z * c - vx * s;
            const scale = size / (1 - p[2] * .18);
            p[0] = u * scale;
            p[1] = v * scale;
        }
        for (const face of faces) {
            const [a,b,d,e] = face.ids;
            face.depth = points[a][2] + points[b][2] + points[d][2] + points[e][2];
        }
        faces.sort((a,b) => a.depth - b.depth);
        ctx.save();
        ctx.translate(x, y);
        const roll = .43 + angle * .42;
        ctx.rotate(roll);
        const lightX = -.4 * Math.cos(roll) - .84 * Math.sin(roll);
        const lightY = .4 * Math.sin(roll) - .84 * Math.cos(roll);
        ctx.lineWidth = Math.max(.55, size * .012);
        ctx.lineJoin = 'round';
        for (const face of faces) {
            const [a,b,d,e] = face.ids;
            const p = points[a], q = points[b], r = points[d], t = points[e];
            const ux = q[0] - p[0], uy = q[1] - p[1];
            const vx = t[0] - p[0], vy = t[1] - p[1];
            const area = ux * vy - uy * vx;
            if (area <= 0) continue;
            const uz = (q[2] - p[2]) * size, vz = (t[2] - p[2]) * size;
            const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz;
            const intensity = (.35 * area + lightY * ny + lightX * nx) / Math.hypot(nx, ny, area);
            const shade = Math.max(0, Math.min(3, Math.floor(1.3 + intensity * 2.3)));
            ctx.fillStyle = metals[face.material][shade];
            ctx.strokeStyle = face.material === 1 ? '#566697' : '#0c1027';
            ctx.beginPath();
            ctx.moveTo(p[0], p[1]);
            ctx.lineTo(q[0], q[1]);
            ctx.lineTo(r[0], r[1]);
            ctx.lineTo(t[0], t[1]);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            if (face.panel && size > 22) {
                ctx.beginPath();
                for (let k = 1; k < 5; k++) {
                    const f = k / 5;
                    ctx.moveTo(p[0] + vx * f, p[1] + vy * f);
                    ctx.lineTo(q[0] + (r[0] - q[0]) * f, q[1] + (r[1] - q[1]) * f);
                }
                ctx.strokeStyle = '#7990c064';
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    defineNeonDriftGameMethods({
        drawClearanceOrbit(ctx) {
            const w = this.width, h = this.height;
            let scene = this._clearanceBgCache;
            if (!scene?.sky || scene.w !== w || scene.h !== h) {
                scene = this._clearanceBgCache = makeOrbit(w, h);
            }
            const now = this.runTime || 0;
            const speed = this.overdriveActive ? 2.2 : this.slowmoTimer > 0 ? .45 : 1;
            if (now < scene.lastTime) scene.distance = 0;
            scene.distance += Math.min(.1, Math.max(0, now - scene.lastTime)) * speed;
            scene.lastTime = now;
            const time = reducedMotion.matches ? 0 : scene.distance;
            const unit = Math.min(w, h);
            const lean = reducedMotion.matches ? 0 : (this.player.x / w - .5) * 2;
            ctx.save();
            ctx.save();
            ctx.translate(-5 - lean * 4, -5);
            ctx.scale((w + 10) / w, (h + 10) / h);
            ctx.drawImage(scene.sky, 0, 0, w, h);
            drawJupiter(ctx, scene.planet, reducedMotion.matches ? 0 : now);
            ctx.restore();
            if (!reducedMotion.matches) {
                ctx.fillStyle = this.overdriveActive ? '#ffcb8c82' : this.slowmoTimer > 0 ? '#99f7ff75' : '#bad4ff63';
                for (const star of this.stars) {
                    const length = this.overdriveActive ? star.size * 5 : star.size;
                    ctx.fillRect(star.x - lean * 8, star.y, star.size * .52, length);
                }
            }
            const scale = Math.min(90, unit * .115);
            for (let i = 0; i < 3; i++) {
                const right = i % 2 === 0;
                const size = scale * [1, 1.13, .39][i];
                const margin = size * 1.65;
                const travel = h + margin * 2;
                const y = ((.51 + i * .29) * travel + time * (10 + 16 * size / scale)) % travel - margin;
                const x = w * (right ? .93 : .076) - lean * size * .26;
                ctx.globalAlpha = i === 2 ? .44 : .81;
                drawStation(ctx, right ? station : ring, x, y, size, .38 + i * 2.7 + time * .105, i * .87 + time * .144);
            }
            ctx.restore();
        }
    });
})();
