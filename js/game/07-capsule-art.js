// A perspective-rendered capsule, shared by the terminal preview and opening scene.
const CAPSULE_OPEN_SECONDS = 3.05;
const CAPSULE_ART = {
    standard: {
        sides: 6, radius: 45, height: 1, light: '#aaffed', energy: '#38e5f9', secondary: '#8b67ff',
        metal: ['#aacbd4', '#365769', '#121b34'], bevel: ['#c9fff3', '#637a99', '#25304e'],
        inset: ['#40586b', '#212542', '#0a1328']
    },
    deep: {
        sides: 8, radius: 51, height: 1.06, light: '#ffe5bf', energy: '#ff61cd', secondary: '#9366ff',
        metal: ['#c6a2d4', '#574064', '#21172f'], bevel: ['#ffdbb8', '#936b9a', '#3d2948'],
        inset: ['#544065', '#28213e', '#120f26']
    }
};
const capsuleUnit = value => Math.max(0, Math.min(1, value));
const capsuleEase = value => value * value * (3 - 2 * value);
const capsuleTau = Math.PI * 2;

function capsuleGlow(ctx, x, y, rx, ry, color, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, color);
    glow.addColorStop(.36, color + '72');
    glow.addColorStop(1, color + '00');
    ctx.globalAlpha = opacity;
    ctx.fillStyle = glow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

function capsulePolygon(ctx, points) {
    ctx.beginPath();
    for (const [index, point] of points.entries()) {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
    }
    ctx.closePath();
}

function paintCapsuleDock(ctx, palette, elapsed, lift) {
    const floor = 245;
    capsuleGlow(ctx, 0, floor, 180, 33, palette.secondary, .16);
    capsuleGlow(ctx, 0, floor - 7, 95, 20, '#040514', .9 - lift * .26);
    ctx.save();
    ctx.translate(0, floor);
    ctx.scale(1, .28);
    for (const [radius, color, width] of [
        [158, palette.secondary + '6c', 2.5], [140, '#514979', 1.8], [108, palette.energy + '6a', 2]
    ]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, capsuleTau);
        ctx.stroke();
    }
    ctx.strokeStyle = palette.light + '9c';
    for (let index = 0; index < 20; index++) {
        const angle = index * capsuleTau / 20;
        ctx.lineWidth = index % 5 ? 1.8 : 3.5;
        ctx.beginPath();
        ctx.moveTo(148 * Math.cos(angle), 148 * Math.sin(angle));
        ctx.lineTo(157 * Math.cos(angle), 157 * Math.sin(angle));
        ctx.stroke();
    }
    ctx.lineCap = 'round';
    ctx.strokeStyle = palette.energy;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 139, .46 + elapsed * .85, 1.57 + elapsed * .85);
    ctx.stroke();
    ctx.restore();
}

function paintCapsuleBody(ctx, palette, centerY, yaw, opening, charge, fade) {
    const faces = [];
    const step = capsuleTau / palette.sides;
    const pitchSin = .28, pitchCos = Math.sqrt(1 - pitchSin * pitchSin);
    const turnSin = Math.sin(yaw), turnCos = Math.cos(yaw);
    const project = (x, y, z) => {
        const depth = x * turnSin + z * turnCos;
        const lift = y * pitchCos + depth * pitchSin;
        const cameraDepth = depth * pitchCos - y * pitchSin;
        const size = 550 / (550 - cameraDepth);
        return { x: (x * turnCos - z * turnSin) * size, y: centerY + lift * size, depth: cameraDepth };
    };
    const addFace = (points, material, depthOffset = 0, rim = '#171426') => {
        const depth = points.reduce((sum, p) => sum + p.depth, 0) / points.length + depthOffset;
        faces.push({ points, material, depth, rim });
    };

    for (let side = 0; side < palette.sides; side++) {
        const angle = step * side;
        const delay = side % 2 ? .12 : 0;
        const panelOpen = capsuleEase(capsuleUnit((opening - delay) / (1 - delay)));
        const fold = panelOpen * (palette.sides === 8 ? 1.02 : 1.12);
        const foldSin = Math.sin(fold), foldCos = Math.cos(fold);
        const shell = (u, radius, y) => {
            const edge = angle + u * step;
            const distance = (y - 40) * palette.height;
            const radial = radius * Math.cos(edge - angle) - palette.radius;
            const cross = radius * Math.sin(edge - angle);
            const pushed = palette.radius + radial * foldCos - distance * foldSin;
            return project(pushed * Math.cos(angle) - cross * Math.sin(angle),
                40 * palette.height + radial * foldSin + distance * foldCos,
                pushed * Math.sin(angle) + cross * Math.cos(angle));
        };
        const panel = [
            [palette.radius * .59, -66, .35], [palette.radius * .93, -49, .46],
            [palette.radius * 1.07, -28, .46], [palette.radius * 1.01, 23, .46],
            [palette.radius * .79, 42, .40], [palette.radius * .59, 54, .31]
        ];
        for (let index = 0; index < panel.length - 1; index++) {
            const [r1, y1, u1] = panel[index];
            const [r2, y2, u2] = panel[index + 1];
            addFace([shell(-u1, r1, y1), shell(u1, r1, y1), shell(u2, r2, y2), shell(-u2, r2, y2)],
                index % 2 ? palette.bevel : palette.metal);
        }
        addFace([
            shell(-.31, palette.radius * 1.077, -26), shell(.31, palette.radius * 1.077, -26),
            shell(.37, palette.radius * 1.055, -15), shell(.18, palette.radius * 1.022, 17),
            shell(-.28, palette.radius * 1.025, 14), shell(-.37, palette.radius * 1.054, -11)
        ], palette.inset, .85);
        for (const [u, y] of [[-.23, -12], [-.1, -5], [.03, 2]]) {
            addFace([
                shell(u, palette.radius * 1.08, y), shell(u + .14, palette.radius * 1.08, y - 6),
                shell(u + .18, palette.radius * 1.08, y - 2), shell(u + .04, palette.radius * 1.08, y + 4)
            ], [palette.light, palette.energy, palette.secondary], 1.6, palette.energy + '5c');
        }
        const upper = (radius, y, u) => shell(u, palette.radius * radius, y);
        addFace([upper(.966, -44, -.27), upper(.966, -44, .27), upper(1.035, -38, .18), upper(1.035, -38, -.18)],
            [palette.light, palette.energy, palette.secondary], 1.4, '#27374c');

        const point = (radius, y, offset = 0) => project(radius * Math.cos(angle + offset), y, radius * Math.sin(angle + offset));
        const bottomRing = [point(24, 38, -step / 2), point(24, 38, step / 2),
            point(18, 52, step / 2), point(18, 52, -step / 2)];
        addFace(bottomRing, palette.bevel);
        const lid = [point(21, -55, -step / 2), point(21, -55, step / 2), point(0, -58)];
        addFace(lid, palette.inset);

        const coreTilt = -33 * opening;
        const center = index => point(19, coreTilt, index);
        const top = point(0, -40 + coreTilt);
        const bottom = point(0, 34 + coreTilt);
        addFace([top, center(-step / 2), center(step / 2)], [palette.light, palette.energy, palette.secondary], 0, palette.light + 'a0');
        addFace([bottom, center(step / 2), center(-step / 2)], [palette.energy, palette.secondary, '#1b1733'], 0, palette.energy + '9c');
    }

    capsuleGlow(ctx, 0, centerY - 22 * opening, 82 + 43 * opening, 109, palette.energy, (.2 + .32 * charge) * fade);
    ctx.save();
    ctx.globalAlpha = fade;
    faces.sort((a, b) => a.depth - b.depth);
    for (const { points, material, depth, rim } of faces) {
        capsulePolygon(ctx, points);
        const [first] = points;
        const last = points[Math.floor(points.length / 2)];
        const metal = ctx.createLinearGradient(first.x, first.y, last.x, last.y);
        const front = capsuleUnit((depth + 40) / 90);
        metal.addColorStop(0, depth >= 0 ? material[0] : material[1]);
        metal.addColorStop(.17 + front * .26, material[1]);
        metal.addColorStop(1, material[2]);
        ctx.fillStyle = metal;
        ctx.fill();
        ctx.strokeStyle = rim;
        ctx.lineWidth = .9;
        ctx.stroke();
    }
    ctx.restore();
}

function paintCapsuleRelease(ctx, palette, elapsed, centerY) {
    const wave = capsuleUnit((elapsed - 2.08) / .82);
    if (wave === 0 || wave === 1) return;
    const spread = capsuleEase(wave);
    const radius = 24 + spread * 156;
    ctx.save();
    ctx.globalAlpha = Math.sin(Math.PI * Math.sqrt(wave)) * .83;
    ctx.strokeStyle = palette.light;
    ctx.lineWidth = 2.6 - spread * 1.7;
    ctx.beginPath();
    ctx.ellipse(0, centerY - 8, radius, radius * .51, -.16, 0, capsuleTau);
    ctx.stroke();
    for (let index = 0; index < 27; index++) {
        const angle = index * 2.39996;
        const range = radius * (.67 + (index % 5) * .12);
        const x = Math.cos(angle) * range;
        const y = centerY + Math.sin(angle) * range * .73 - spread * 16;
        ctx.strokeStyle = index % 3 ? palette.energy : palette.light;
        ctx.lineWidth = index % 4 === 0 ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - Math.cos(angle) * 13 * (1 - wave), y - Math.sin(angle) * 13 * (1 - wave));
        ctx.stroke();
    }
    ctx.restore();
    capsuleGlow(ctx, 0, centerY - 15, 130 * spread + 40, 88, palette.light, (1 - wave) * .34);
}

function createCapsulePainter(canvas, deep, preview = false) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const width = preview ? 150 : canvas.clientWidth || canvas.width;
    const viewHeight = preview ? 170 : 278;
    const viewWidth = preview ? width : width < 360 ? 316 : 420;
    const dpr = window.devicePixelRatio || 1;
    if (preview) {
        // Shop and account previews are drawn before the canvas has a layout size.
        const density = Math.min(3, Math.max(2, dpr));
        canvas.width = Math.round(viewWidth * density);
        canvas.height = Math.round(viewHeight * density);
    } else {
        const height = canvas.clientHeight || canvas.height;
        const density = Math.min(2, dpr);
        canvas.width = Math.max(1, Math.round(width * density));
        canvas.height = Math.max(1, Math.round(height * density));
    }
    const palette = deep ? CAPSULE_ART.deep : CAPSULE_ART.standard;
    const scale = Math.min(canvas.width / viewWidth, canvas.height / viewHeight);
    const top = (canvas.height - viewHeight * scale) / 2;
    if (preview) return () => {
        ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, top);
        paintCapsuleBody(ctx, palette, 83, .47, 0, .28, 1);
    };
    return (elapsed = 0) => {
        const rise = capsuleEase(capsuleUnit(elapsed / .7));
        const scan = capsuleUnit((elapsed - .55) / 1.05);
        const opening = capsuleUnit((elapsed - 1.53) / .96);
        const centerY = 140 + 53 * (1 - rise) - 21 * capsuleEase(opening);
        const yaw = -.56 + rise * .78 + capsuleEase(scan) * 1.15 + opening * .4;
        const fade = 1 - capsuleEase(capsuleUnit((elapsed - 2.51) / .54));
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, top);
        capsuleGlow(ctx, 0, 126, 190, 130, palette.secondary, .25);
        paintCapsuleDock(ctx, palette, elapsed, rise);
        paintCapsuleBody(ctx, palette, centerY, yaw, opening, scan, fade);
        if (scan > 0 && scan < 1) {
            const y = centerY + 54 - scan * 122;
            const strength = Math.sin(scan * Math.PI);
            capsuleGlow(ctx, 0, y, 98, 22, palette.energy, strength * .67);
            ctx.strokeStyle = palette.light;
            ctx.globalAlpha = strength;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(0, y, 80, 12, -.05, 0, capsuleTau);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
        paintCapsuleRelease(ctx, palette, elapsed, centerY);
    };
}
