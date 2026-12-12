// New Year collection: layered procedural hulls shared by previews and flight.
(() => {
    const tau = Math.PI * 2;
    const frame = '#090d1c';
    const path = data => new Path2D(data);
    const paint = (ctx, shape, fill, edge, width = .8) => {
        if (fill) { ctx.fillStyle = fill; ctx.fill(shape); }
        if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.stroke(shape); }
    };
    const alloy = (ctx, x1, y1, x2, y2, light, middle, dark) => {
        const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
        gradient.addColorStop(0, light);
        gradient.addColorStop(.38, middle);
        gradient.addColorStop(1, dark);
        return gradient;
    };
    const disc = (ctx, x, y, radius, fill) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, tau);
        ctx.fill();
    };
    const bloom = (ctx, x, y, radius, color) => {
        const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, color + '99');
        glow.addColorStop(1, color + '00');
        disc(ctx, x, y, radius, glow);
    };
    const jet = (ctx, x, y, width, length, color, core = '#fff9df') => {
        const flame = ctx.createLinearGradient(0, y, 0, y + length);
        flame.addColorStop(0, core);
        flame.addColorStop(.3, color);
        flame.addColorStop(1, color + '00');
        ctx.fillStyle = flame;
        ctx.beginPath();
        ctx.moveTo(x - width, y);
        ctx.quadraticCurveTo(x - width * .8, y + length * .55, x, y + length);
        ctx.quadraticCurveTo(x + width * .8, y + length * .55, x + width, y);
        ctx.closePath();
        ctx.fill();
    };
    const star = (ctx, x, y, outer, color, inner = outer * .43, points = 5) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = outer * .85;
        ctx.beginPath();
        for (let i = 0; i < points * 2; i++) {
            const angle = -Math.PI / 2 + i * Math.PI / points;
            const radius = i % 2 ? inner : outer;
            const px = Math.cos(angle) * radius;
            const py = Math.sin(angle) * radius;
            if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        disc(ctx, -outer * .12, -outer * .18, Math.max(.45, outer * .16), '#fffce8');
        ctx.restore();
    };
    const snowflake = (ctx, x, y, radius, color = '#e8ffff') => {
        ctx.save();
        ctx.translate(x, y);
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(.45, radius * .16);
        ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(-radius, 0);
            ctx.lineTo(radius, 0);
            ctx.moveTo(radius * .55, 0);
            ctx.lineTo(radius * .3, -radius * .25);
            ctx.moveTo(radius * .55, 0);
            ctx.lineTo(radius * .3, radius * .25);
            ctx.moveTo(-radius * .55, 0);
            ctx.lineTo(-radius * .3, -radius * .25);
            ctx.moveTo(-radius * .55, 0);
            ctx.lineTo(-radius * .3, radius * .25);
            ctx.stroke();
        }
        ctx.restore();
    };
    const hollyLeaves = path('M0 1Q-7-6-8-1L-6 1-8 4Q-3 6 0 1Z M1 1Q5-7 8-3L6 0 9 1Q7 6 1 1Z');
    const holly = (ctx, x, y, scale = 1) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        paint(ctx, hollyLeaves, '#2c9b62', '#b5f2b4', .45);
        disc(ctx, 0, 2, 1.45, '#e8394d');
        disc(ctx, 2.1, 2.5, 1.25, '#ff6570');
        ctx.restore();
    };
    const bulb = (ctx, x, y, color, pulse, radius = 1.25) => {
        ctx.save();
        ctx.globalAlpha *= .48 + .52 * pulse;
        bloom(ctx, x, y, radius * (2.7 + pulse * 1.55), color);
        disc(ctx, x, y, radius, color);
        disc(ctx, x - radius * .25, y - radius * .3, radius * .35, '#ffffff');
        ctx.restore();
    };

    const viper = {
        wing: path('M6-10C10-10 12-5 16 0C20 5 24 6 29 8L29 15Q25 18 21 16L13 13Q9 16 6 14Z'),
        panel: path('M8-8C12-7 13-2 17 2Q23 7 28 9L27 15Q24 16 20 14L13 11 8 13Z'),
        icing: path('M7-10C12-11 13-5 17-1Q23 5 29 7L28 9Q26 11 24 7L21 7Q19 8 18 4Q16 5 15 1Q12 0 11-4Q8-6 7-10Z'),
        icicles: path('M15 12Q21 16 26 15L29 14 28 20Q27 23 26.5 19L26 17Q24 17 23 20Q22 21 22 18L20 17 19 18 18 15Z'),
        seams: path('M12-3Q15 2 17 3 M16 9 20 12 M25 10 24 14'),
        hull: path('M0-34C3-33 4.5-27 6-21L9-9Q11-2 9 6L6 12 4 20Q1 24-2 22L-4 20-6 12-9 6Q-11-2-9-9L-6-21C-4.5-27-3-33 0-34Z'),
        deck: path('M0-31Q3-28 4.5-21 M-5.5-19-7.2-10 M4.5 4Q5 12 2 18Q0 20-2 18L-4 8'),
        cockpit: path('M0-21Q3.2-21 4.7-12Q6-6 2-2H-2Q-6-6-4.7-12Q-3.2-21 0-21Z'),
        glass: path('M0-18.8Q2.6-19 3.6-11.8Q4.5-7 1.5-4.1H-1.5Q-4.5-7-3.6-11.8Q-2.6-19 0-18.8Z'),
        glassRim: path('M-3.5-8.5Q0-10 3.5-8.5 M-1.5-16Q-2.5-13-2.4-10'),
        intake: path('M7-4Q9-5 12-2L14 1Q13 3 10 2L7 .5Q5-1 7-4Z'),
        inlet: path('M7.8-3Q10-3 12.5.7Q11 1.5 8.5-.5Z'),
        rail: path('M17-1 17.5-9Q19-12 20.2-9L20.7 2Z'),
        pod: path('M5 5Q9 2.8 13 5L15 13Q15 18 10 19Q5.8 18 5 14Z'),
        nozzle: path('M5.7 14Q10.2 12 14.6 14L13.5 19.3Q10 21 7 19.3Z'),
        ribs: path('M7.6 15.6 8.3 19.3 M10 15.1V19.7 M12.7 15.5 12 19.4'),
        candyHook: path('M26 15C33 15 35 10 34 5Q33.7 1 32-1'),
        hookGloss: path('M29 13Q34 9 32.3 2')
    };

    function candyCoat(ctx, shape, side = 1) {
        paint(ctx, shape, alloy(ctx, -17, -24, 23, 24, '#fffef4', '#f3e6e2', '#9da8b8'));
        ctx.save();
        ctx.clip(shape);
        ctx.scale(side, 1);
        ctx.rotate(.88);
        ctx.fillStyle = alloy(ctx, 0, -35, 0, 24, '#fa7570', '#e33c42', '#871f36');
        for (let x = -49; x <= 49; x += 8.2) ctx.fillRect(x, -54, 4.2, 108);
        ctx.fillStyle = '#ffe4da55';
        for (let x = -49; x <= 49; x += 8.2) ctx.fillRect(x, -54, .65, 108);
        ctx.restore();
        paint(ctx, shape, null, '#762638', .85);
    }

    const festiveLights = ['#ff5767', '#6ceaff', '#ffe278', '#71f8a1', '#f98ae8'];
    const baubleGloss = path('M-.9 .2Q-1.3-.65-.45-1.1');
    const pointedBulb = path('M0 0C-1.7.6-1.4 2.55 0 3.1C1.4 2.55 1.7.6 0 0Z');
    const bellShell = path('M-1.35 0Q0-1.2 1.35 0L1.65 2.05 2.25 2.95Q0 4-2.25 2.95L-1.65 2.05Z');
    const bowTie = path('M0 0C-1-2.4-3-2.5-2.95-.85Q-2.8 1.15 0 .65Q2.8 1.15 2.95-.85C3-2.5 1-2.4 0 0Z');

    // Place the sockets on the same quadratic as the cable so they never detach.
    function lightStrand(ctx, x0, y0, cx, cy, x1, y1, count, phase, offset, beads = false) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
        ctx.strokeStyle = beads ? '#6f4729' : '#0c201c';
        ctx.lineWidth = beads ? 1.35 : 1.55;
        ctx.stroke();
        ctx.strokeStyle = beads ? '#ddad48' : '#64805a';
        ctx.lineWidth = .6;
        ctx.stroke();
        for (let i = 0; i < count; i++) {
            const t = (i + .5) / count, u = 1 - t;
            const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
            const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
            const glow = .5 + .5 * Math.sin(phase * 4.1 - (i + offset) * 1.05);
            if (beads) {
                disc(ctx, x, y, .64, glow > .7 ? '#fff0a5' : '#d9a545');
                continue;
            }
            const color = festiveLights[(i + offset) % festiveLights.length];
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-.6 + (i % 2) * 1.2 + Math.sin(phase * 2.2 + i) * .18 + (i % 3 === 0 ? Math.PI : 0));
            ctx.scale(.72, .72);
            ctx.globalAlpha *= .58 + .42 * glow;
            bloom(ctx, 0, 1.7, 2.2 + glow * 1.7, color);
            paint(ctx, pointedBulb, color, '#101d26', .43);
            disc(ctx, -.28, 1.1, .35, '#fff9dd');
            ctx.restore();
        }
        ctx.restore();
    }

    function glassBauble(ctx, x, y, radius, color, phase) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(phase * 2.3 + x * .3) * .23);
        ctx.scale(radius, radius);
        disc(ctx, 0, .3, 1.08, '#0b2226');
        disc(ctx, 0, .16, 1, alloy(ctx, -.75, -.8, .6, 1.1, '#fff2bf', color, '#113044'));
        disc(ctx, 0, -1.02, .31, '#eacd78');
        ctx.globalAlpha *= .58 + .42 * Math.sin(phase * 2 + x) ** 2;
        paint(ctx, baubleGloss, null, '#ffffff', .16);
        ctx.restore();
    }

    function firSprig(ctx, x, y, angle, length, phase) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle + Math.sin(phase * 2.2 + x) * .055);
        ctx.lineCap = 'round';
        for (let layer = 0; layer < 3; layer++) {
            ctx.beginPath();
            if (layer < 2) { ctx.moveTo(0, 0); ctx.quadraticCurveTo(length * .52, -.9, length, 0); }
            for (let i = 1; i <= 5; i++) {
                const root = length * i / 6;
                const spread = (6 - i) * .52;
                ctx.moveTo(root, -.3);
                ctx.lineTo(root + 1.8, -spread);
                if (layer < 2) { ctx.moveTo(root, 0); ctx.lineTo(root + 1.5, spread * .8); }
            }
            ctx.strokeStyle = ['#15342e', '#549260', '#d9f4ed'][layer];
            ctx.lineWidth = [2.2, 1.02, .55][layer];
            ctx.stroke();
        }
        ctx.restore();
    }

    const garland = {
        wing: path('M5-13C12-10 18-3 29 3Q32 5 31 15L30 19Q24 17 19 15L10 17 5 11Z'),
        panel: path('M8-9C15-5 20 1 28 5Q30 7 28.8 15L21 12 13 14 8 9Z'),
        red: path('M10 10Q20 7 29 13L29 16Q19 12 11 15Z'),
        seams: path('M10-6 14-2 12 6 15 11 M17 0 20 3 19 8 25 11 M25 6 27 8'),
        tip: path('M29 3 Q31-.3 31-1 Q33 3 32 13L31 20Q29 21 29.5 17Z'),
        nacelle: path('M5 4Q11 1 16 5L17 14Q16 19 12 20Q7 20 6 16Z'),
        throat: path('M6.5 15 Q11.5 12.2 16.5 15L15.8 19.4Q11.5 21.4 7.3 19.4Z'),
        collar: path('M7.8 16.4 8.6 19.7 M10 15.6 10.5 20.1 M13 15.6 12.6 20.1 M15 16.3 14.4 19.7'),
        rails: path('M18-2 18.2-8.8 19-10 19.7-8.8 19.4-.5Z M20.5-1 20.8-6.9 21.4-8 22-7 21.7 1Z'),
        hull: path('M0-31Q4-30 5.5-25C8-19 7-9 11-3Q10 3 7 8L4 19Q0 23-4 19L-7 8Q-10 3-11-3C-7-9-8-19-5.5-25Q-4-30 0-31Z'),
        spine: path('M0-30Q4-28 4.5-23L2.8-21H-2.8L-4.5-23Q-4-28 0-30Z M-4 5Q0 7 4 5L2.8 17 0 19-2.8 17Z'),
        vents: path('M5-4Q7-5 8-2L7.5 1 5 0Z M-5-4Q-7-5-8-2L-7.5 1-5 0Z M-2.1 11H2.1L1.5 16H-1.5Z'),
        cockpit: path('M-2.8-22Q0-24 2.8-22L4.4-10Q4-5 0-3.8Q-4-5-4.4-10Z'),
        glass: path('M-1.65-20.4Q0-21.1 1.65-20.4L2.6-11Q2.4-8 0-6.8Q-2.4-8-2.6-11Z'),
        glazing: path('M-3.2-11Q0-12.1 3.2-11 M-1.7-19.7-2.3-13.6')
    };

    function drawGarlandViper(ctx, time, deployment, steering, shot) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const pulse = .5 + .5 * Math.sin(phase * 4.6);
        const steel = alloy(ctx, -11, -25, 18, 20, '#e9f4f6', '#81949f', '#253147');
        const red = alloy(ctx, 9, 3, 24, 17, '#fc8a6e', '#bb483f', '#5b2935');
        const warmMetal = alloy(ctx, 6, 12, 14, 20, '#ffdd94', '#95755c', '#303847');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(deployment * 2.2, 0);
            ctx.rotate(side * steering * .045 + deployment * .05 + Math.sin(phase * 2.4) * .022);
            jet(ctx, 11.5, 19, 2.8 + deployment * .7, 9 + pulse * 4 + deployment * 7 + shot * 3, '#ffb85e', '#fff5cc');
            paint(ctx, garland.rails, warmMetal, frame, .75);
            paint(ctx, garland.wing, steel, frame, 1.3);
            paint(ctx, garland.panel, alloy(ctx, 10, -7, 23, 15, '#cbdce1', '#667b88', '#283547'), '#a5b2ba', .55);
            paint(ctx, garland.red, red, '#442935', .65);
            paint(ctx, garland.seams, null, '#273644', .65);
            paint(ctx, garland.tip, steel, frame, .78);
            paint(ctx, garland.nacelle, steel, frame, 1.1);
            paint(ctx, garland.throat, warmMetal, frame, .67);
            paint(ctx, garland.collar, null, '#3e3940', .56);
            snowflake(ctx, 23.2, 7.8, 1.45, '#dcf7ffb8');
            lightStrand(ctx, 7, -7, 30, -2, 30, 14, 7, phase, side < 0 ? 0 : 3);
            lightStrand(ctx, 13, 1, 15, 22, 30, 10, 6, phase, side < 0 ? 5 : 2);
            firSprig(ctx, 16, 1.5, -.42, 8, phase);
            firSprig(ctx, 16, 1.5, 2.58, 7, phase);
            firSprig(ctx, 12, 12, .36, 6, phase);
            glassBauble(ctx, 21, 5.5, 1.18, side < 0 ? '#e8753e' : '#41cde2', phase);
            ctx.save();
            ctx.translate(16, 1.5);
            ctx.rotate(Math.sin(phase * 2.6 + side) * .22);
            paint(ctx, bellShell, alloy(ctx, -1.4, 0, 2.2, 3.7, '#fff5b2', '#e1a436', '#78452f'), '#603425', .56);
            disc(ctx, 0, 3.65, .55, '#ffe28a');
            paint(ctx, bowTie, '#bd3044', '#662337', .5);
            ctx.restore();
            ctx.restore();
        }
        paint(ctx, garland.hull, steel, frame, 1.35);
        paint(ctx, garland.spine, steel, '#b5c4c9', .57);
        paint(ctx, garland.vents, '#172836', '#8a9fa8', .58);
        paint(ctx, garland.cockpit, warmMetal, frame, .9);
        paint(ctx, garland.glass, alloy(ctx, -2, -19, 2, -7, '#fff1b2', '#e9a83a', '#734024'), '#472d2d', .65);
        paint(ctx, garland.glazing, null, '#ffe8a4', .57);
        lightStrand(ctx, -3, -28, 7, -28, 7.3, -10, 5, phase, 2);
        lightStrand(ctx, 2, -28, -7, -22, -7.8, -9, 5, phase, 4);
        lightStrand(ctx, -8.5, 1, 0, 15, 8.5, 1, 7, phase, 1);
        firSprig(ctx, 0, -2.5, -2.52, 8.5, phase);
        firSprig(ctx, 0, -2.5, -.62, 8.5, phase);
        glassBauble(ctx, 0, -2.5, 2.45, '#49cddf', phase);
        paint(ctx, accents.runner, warmMetal, frame, .6);
        for (const x of [-4, 4]) glassBauble(ctx, x, 3.8, 1.7, '#ec3760', phase);
        bloom(ctx, 0, -34, 5 + pulse * 2.3, '#ffc65c');
        star(ctx, 0, -34, 3.8 + pulse * .32, '#ffe08b');
    }

    function drawCandyViper(ctx, time, deployment, steering, shot) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const pulse = .5 + .5 * Math.sin(phase * 6);
        const gold = alloy(ctx, 4, -8, 16, 20, '#fff3b0', '#dca454', '#735039');
        const ice = alloy(ctx, 9, -9, 29, 18, '#f6ffff', '#c6effa', '#66a5c5');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(deployment * 1.65, 0);
            ctx.rotate(side * steering * .045 + deployment * .04 + Math.sin(phase * 3) * .022);
            jet(ctx, 10.2, 19, 2.7 + deployment * .5, 8 + pulse * 4 + deployment * 7 + shot * 3, '#ff8272', '#fff5c8');
            paint(ctx, viper.rail, gold, frame, .75);
            paint(ctx, viper.candyHook, null, '#6d2432', 6.4);
            paint(ctx, viper.candyHook, null, '#fff6e8', 5.1);
            ctx.save();
            ctx.lineCap = 'butt';
            ctx.setLineDash([3.75, 3.6]);
            ctx.lineDashOffset = .8;
            paint(ctx, viper.candyHook, null, '#d83446', 5.12);
            ctx.restore();
            ctx.save();
            ctx.globalAlpha *= .38 + .62 * pulse;
            paint(ctx, viper.hookGloss, null, '#fff1dfb8', .95);
            ctx.restore();
            paint(ctx, viper.wing, '#632737', frame, 1.25);
            candyCoat(ctx, viper.panel, side);
            paint(ctx, viper.seams, null, '#782c415f', .68);
            paint(ctx, viper.icing, ice, '#73b4cf', .58);
            paint(ctx, viper.icicles, ice, '#73b4cf', .54);
            snowflake(ctx, 21.3, 10, 1.95, '#fff9ee');
            holly(ctx, 25.7, 12.2, .39);
            paint(ctx, viper.pod, '#f3e2df', '#71374a', .85);
            paint(ctx, viper.nozzle, alloy(ctx, 7, 14, 13, 20, '#ffe5a1', '#827472', '#303143'), frame, .72);
            paint(ctx, viper.ribs, null, '#4c3d48', .65);
            paint(ctx, viper.intake, gold, '#6e3641', .78);
            paint(ctx, viper.inlet, '#362a38');
            bloom(ctx, 10.2, 19.6, 3 + pulse * 1.25, '#ffad76');
            ctx.restore();
        }
        candyCoat(ctx, viper.hull);
        paint(ctx, viper.deck, null, '#773448', .72);
        paint(ctx, viper.cockpit, alloy(ctx, -4, -20, 4, -2, '#ffefaf', '#d7a34c', '#8d5634'), '#663a36', 1.05);
        paint(ctx, viper.glass, alloy(ctx, -2, -19, 3, -4, '#fff2bd', '#dca037', '#623249'), '#85542b', .65);
        paint(ctx, viper.glassRim, null, '#ffe4a2', .65);
        bloom(ctx, -.8, -12, 3 + pulse * 1.25, '#ffca78');
        ctx.save();
        ctx.translate(0, 5);
        ctx.rotate(phase * .9);
        disc(ctx, 0, 0, 5.3, gold);
        disc(ctx, 0, 0, 4.3, '#fff5e3');
        paint(ctx, accents.peppermint, '#db2247', '#db2247', .52);
        ctx.restore();
    }

    const frost = {
        wing: path('M3-13 10-24 14-15 26-10 23-3 31 3 23 8 17 7 13 17 7 12Z'),
        facetA: path('M6-12 11-20 13-10 21-7 15-1 8 3Z'),
        facetB: path('M16 0 24-7 22-2 28 3 21 5 17 4Z'),
        facetC: path('M8 4 15 0 13 12 9 10Z'),
        veins: path('M5-11 14-4 24-7 M14-4 21 5 M14-4 12 12 M8 4 17 4'),
        body: path('M0-31 5-24 8-12 7 1 4 12 2 24 0 31-2 24-4 12-7 1-8-12-5-24Z'),
        armor: path('M0-27 4-20 5-10 0-5-5-10-4-20Z M-5 2 0 7 5 2 3 12 0 19-3 12Z'),
        core: path('M0-20 4-13 3-5 0 0-3-5-4-13Z'),
        tail: path('M0 9 3 16 0 28-3 16Z')
    };

    function drawFrostManta(ctx, time, deployment, steering, shot) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const pulse = .5 + .5 * Math.sin(phase * 4.2);
        bloom(ctx, 0, 1, 22 + pulse * 4, '#52dfff');
        jet(ctx, 0, 19, 2.2 + deployment, 11 + pulse * 4 + deployment * 8 + shot * 2, '#69dcff', '#efffff');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(deployment * 2.8, 0);
            ctx.rotate(side * steering * .055 + Math.sin(phase * 2.8) * .068 + deployment * .07);
            paint(ctx, frost.wing, alloy(ctx, 7, -20, 25, 13, '#c8f7ff', '#4fb4db', '#163c70'), '#a4edff', 1.1);
            paint(ctx, frost.facetA, alloy(ctx, 7, -19, 17, 2, '#e5ffff', '#7ad8ed', '#28759f'), '#bcefff', .55);
            paint(ctx, frost.facetB, alloy(ctx, 18, -7, 25, 6, '#8de9fa', '#397fae', '#172f64'), '#77d7f3', .55);
            paint(ctx, frost.facetC, alloy(ctx, 8, 1, 14, 13, '#a4f1ff', '#347aa9', '#172d59'), '#80d8ef', .55);
            paint(ctx, frost.veins, null, '#c9faff', .68);
            for (const [x, y, r] of [[24, -9, 2.2], [28, 3, 1.8], [15, 12, 1.6]]) {
                paint(ctx, path(`M${x} ${y - r * 2}L${x + r} ${y} ${x} ${y + r * 2} ${x - r} ${y}Z`), '#9cecff99', '#dfffff', .45);
            }
            ctx.restore();
        }
        paint(ctx, frost.body, alloy(ctx, -5, -25, 7, 20, '#ddffff', '#58b5d7', '#173a70'), frame, 1.2);
        paint(ctx, frost.armor, alloy(ctx, -4, -21, 5, 14, '#c8fbff', '#64c7e3', '#27578a'), '#b8f5ff', .65);
        paint(ctx, frost.tail, alloy(ctx, 0, 9, 0, 28, '#d9ffff', '#55a9d1', '#1c3f76'), '#a7efff', .55);
        bloom(ctx, 0, -11, 10 + pulse * 3, '#71e8ff');
        paint(ctx, frost.core, alloy(ctx, -2, -19, 3, -2, '#ffffff', '#8df3ff', '#2795c7'), '#dfffff', .8);
        paint(ctx, path('M0-18V-3 M-3-12 0-9 3-12'), null, '#ffffff', .7);
        for (let i = 0; i < 4; i++) {
            const orbit = phase * .65 + i * tau / 4;
            snowflake(ctx, Math.cos(orbit) * (24 + deployment * 3), 9 + Math.sin(orbit) * 8,
                1.25 + (i % 2) * .45, '#dfffffcc');
        }
    }

    const sleigh = {
        hull: path('M0-32Q4-27 7-25C11-18 9-10 10-4Q11 4 9 11Q9 17 5 20Q0 23-5 20Q-9 17-9 11Q-11 4-10-4C-9-10-11-18-7-25Q-4-27 0-32Z'),
        prow: path('M0-30Q4-27 6-24Q7-19 6-13 M0-30Q-4-27-6-24Q-7-19-6-13 M-6-12Q-8-10-7-4Q-5-3-4-6 M6-12Q8-10 7-4Q5-3 4-6'),
        wing: path('M7-14C12-7 19-5 24 1Q29 7 28 16Q27 19 26 16Q22 12 16 12L9 12Q6 5 7-14Z'),
        rim: path('M7-14C12-7 19-5 24 1Q29 7 28 16Q27 19 26 16Q21 11 13 12'),
        runner: path('M11 23Q14 14 12 5Q9-5 11-22Q12-29 10-31C7-32 7-26 8.7-26.5'),
        tip: path('M26.7 17Q30 16 29 10Q29 7 28 4'),
        wingRail: path('M20-1 20.4-7Q22-11 23.4-7L24 2Z'),
        cockpit: path('M0-23C4-23 6-18 5-12Q4-8 0-7Q-4-8-5-12C-6-18-4-23 0-23Z'),
        glass: path('M0-21Q3.7-21 3.4-15Q3.4-11 0-9.5Q-3.4-11-3.4-15Q-3.7-21 0-21Z'),
        glassTrim: path('M-3.4-14Q0-15 3.4-14 M-1.2-20Q-2.4-17-2-15.8'),
        seatWell: path('M-5.8-5Q0-7 5.8-5L8 11Q8 17 0 18Q-8 17-8 11Z'),
        cushion: path('M-4.7-3.6Q0-5.3 4.7-3.6Q6 2.5 4.8 5Q0 6.7-4.8 5Q-6 2.5-4.7-3.6Z M-5 5.4Q0 4 5 5.4Q7.3 8 6 11Q0 14-6 11Q-7.3 8-5 5.4Z'),
        quilt: path('M-4-1.8Q-1 0 2 4 M-2-3.5Q1-1 4 1 M4-1.8Q1 0-2 4 M2-3.5Q-1-1-4 1 M-2.5 6.1Q-3.6 9-2.5 11.6 M2.5 6.1Q3.6 9 2.5 11.6'),
        swirls: path('M12-5C11-1 16 1 17-1Q17-3 15-2 M13 8C15 1 22 0 21 4Q21 6 19.5 5 M19 9Q22 6 25 9 M22 2 24 4'),
        engine: path('M-6 14Q0 12 6 14L5.6 19Q0 23-5.6 19Z'),
        engineRibs: path('M-4 16-3.7 19.7 M-1.8 15.5-1.6 20.4 M1.8 15.5 1.6 20.4 M4 16 3.7 19.7')
    };

    function drawStarSleigh(ctx, time, deployment, steering, shot) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const pulse = .5 + .5 * Math.sin(phase * 4.2);
        const gold = alloy(ctx, 5, -27, 27, 19, '#fff4aa', '#dea347', '#79462b');
        const scarlet = alloy(ctx, -12, -26, 18, 17, '#ff9277', '#bd343f', '#4e1b30');
        jet(ctx, 0, 20, 4.25 + deployment, 10 + pulse * 4 + deployment * 8 + shot * 3, '#ffc34f', '#fff7c7');
        bloom(ctx, 0, 20, 8 + pulse * 2.2, '#ffd45f');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.rotate(side * steering * .04);
            paint(ctx, sleigh.wingRail, gold, '#4c2830', .74);
            paint(ctx, sleigh.wing, scarlet, frame, 1.25);
            paint(ctx, sleigh.rim, null, '#6c3b29', 2.05);
            paint(ctx, sleigh.rim, null, gold, 1.22);
            paint(ctx, sleigh.swirls, null, '#f6c770', .85);
            paint(ctx, sleigh.tip, null, gold, 1.7);
            paint(ctx, sleigh.runner, null, '#502a29', 3.45);
            paint(ctx, sleigh.runner, null, gold, 2.35);
            holly(ctx, 13.5, 8.4, .54);
            ctx.save();
            ctx.translate(13.7, 11.2);
            ctx.rotate(-.46 + Math.sin(phase * 2.8 + side) * .29);
            ctx.scale(1.25, 1.25);
            paint(ctx, bellShell, gold, '#623623', .65);
            disc(ctx, 0, 3.35, .63, '#fff0a0');
            ctx.restore();
            ctx.restore();
        }
        paint(ctx, sleigh.hull, scarlet, frame, 1.28);
        paint(ctx, sleigh.prow, null, '#ffd592', .85);
        paint(ctx, sleigh.engine, gold, '#5d342c', .83);
        paint(ctx, sleigh.engineRibs, null, '#6f492b', .63);
        paint(ctx, sleigh.cockpit, gold, '#61382b', .94);
        paint(ctx, sleigh.glass, alloy(ctx, -3, -20, 3, -10, '#fff8c7', '#e9ab48', '#98542c'), '#8b552e', .7);
        paint(ctx, sleigh.glassTrim, null, '#fff3c0', .73);
        bloom(ctx, -.9, -16.3, 3 + pulse * 1.4, '#ffcb6b');
        paint(ctx, sleigh.seatWell, '#472332', '#dfaa52', 1.25);
        paint(ctx, sleigh.cushion, alloy(ctx, -4, -4, 5, 12, '#f87b72', '#b63349', '#661e37'), '#691f33', .66);
        paint(ctx, sleigh.quilt, null, '#742436', .64);
        paint(ctx, accents.runner, gold, '#6d2630');
        star(ctx, 0, 5, 4 + pulse * .5, '#ffdf86', 1.8);
        star(ctx, 0, -28.7, 1.35 + pulse * .25, '#ffd885', .55, 4);
        for (let i = 0; i < 4; i++) {
            const age = (phase * .58 + i / 4 + .12) % 1;
            ctx.save();
            ctx.globalAlpha *= Math.sin(age * Math.PI);
            star(ctx, Math.sin(phase * 2 + age * 4 + i * Math.PI) * (3 + age * 8), 23 + age * 11, .8 + age * .53, '#ffe7a1', .34, 4);
            ctx.restore();
        }
    }

    const spruce = {
        root: path('M-6 8Q0 5 6 8L6.5 21Q0 25-6.5 21Z'),
        rootRibs: path('M-4 17-4.5 21.5 M-1.5 17-1.6 22.6 M1.5 17 1.6 22.6 M4 17 4.5 21.5'),
        wing: path('M6-8Q11-5 15 0C19 5 25 8 27 13L26 18Q22 16 18 16L8 17Z'),
        wingSnow: path('M9-5C15-1 16 4 22 8Q25 10 25.8 12.5Q23 13 21 10Q15 8 14 4Q11 3 9-5Z'),
        engine: path('M8 14Q12 12 16 14L15.5 20Q12 22 8.5 20Z'),
        rail: path('M20 5 20.5-2.3 21.6-4.4 22.5-2.1 23 9Z M25 11 25.4 4 26.1 2 27 4 27.5 15Z'),
        lower: path('M0-15C6-12 10-4 14 1Q17 6 23 9Q25 11 22 12L18 12Q19 15 17 16L12 15Q13 19 10 19Q6 18 4 16Q3 20 0 20Q-3 20-4 16Q-8 19-11 18Q-13 18-12 15Q-16 17-18 16Q-20 15-18 12L-22 12Q-25 12-22 9Q-15 5-13 0C-9-4-6-12 0-15Z'),
        mid: path('M0-25Q5-22 9-14C12-8 14-5 18-3Q21-1 17 0L14 0Q17 4 15 5Q12 5 9 3Q10 7 7 8Q3 7 2 5Q0 10-2 8L-5 5Q-7 8-9 6L-10 3Q-14 6-16 4L-15 0Q-21 1-18-3Q-12-7-9-14Q-5-22 0-25Z'),
        crown: path('M0-32Q4-30 6-25Q9-19 12-17Q14-15 10-15L7-16Q9-12 7-11Q5-11 3-13Q2-9 0-9Q-2-9-3-13Q-6-10-8-12L-7-16Q-13-14-12-17Q-7-20-6-25Q-3-31 0-32Z'),
        snow: path('M0-32Q-3-31-5-26Q-6-24-7-23Q-5-22-3-24Q-2-22-1-23L1-26Q3-23 5-24Q4-28 0-32Z M-10-13Q-13-7-17-4Q-18-2-15-3Q-12-4-11-7Q-9-7-8-10Z M9-14Q12-8 17-4Q18-3 16-2Q13-3 12-6Q10-6 9-10Z M-15 4Q-19 8-22 9Q-24 11-21 11Q-17 10-15 8Q-13 8-12 5Z M15 3Q18 7 22 9Q24 10 22 11Q18 11 16 8Q14 8 13 6Z'),
        needleRims: path('M-2-27Q-3-22-7-18 M2-25Q3-20 7-17 M-3-15Q-5-9-9-5 M4-14Q5-9 10-4 M-4-4Q-7 3-12 7 M5-3Q8 3 13 6 M-6 12Q-9 16-11 16 M6 10Q8 14 11 15')
    };
    const spruceOrnaments = [[-3,-21,1.2,2],[5,-17,1.25,1],[-9,-9,1.5,2],[8,-6,1.65,4],[-5,-2,1.25,3],[12,0,1.5,0],[-12,3,1.45,1],[2,5,1.6,2],[-11,11,1.55,0],[7,12,1.5,4],[15,10,1.45,3],[-2,15,1.18,2]];

    function drawFestiveSpruce(ctx, time, deployment, steering, shot) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const pulse = .5 + .5 * Math.sin(phase * 4.8);
        const brass = alloy(ctx, -5, 13, 7, 23, '#eec773', '#94613e', '#362c31');
        const snowPaint = alloy(ctx, -11, -28, 17, 15, '#f1ffff', '#d2edf3', '#87bac8');
        jet(ctx, 0, 22, 3.9 + deployment * .7, 9 + pulse * 3 + deployment * 8 + shot * 2, '#ffb64d', '#fffbd7');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(deployment * 1.8, 0);
            ctx.rotate(side * steering * .035 + Math.sin(phase * 2.4) * .018);
            jet(ctx, 12, 20, 2.2 + deployment * .55, 7 + pulse * 3 + deployment * 8, '#ffc45d', '#fff6c9');
            paint(ctx, spruce.rail, alloy(ctx, 20, -4, 26, 9, '#fff0b6', '#c6684f', '#492d37'), frame, .7);
            paint(ctx, spruce.wing, alloy(ctx, 9, -6, 25, 18, '#89bd94', '#3f8267', '#153d46'), frame, 1.05);
            paint(ctx, spruce.wingSnow, snowPaint, '#89b9bf', .46);
            paint(ctx, spruce.engine, brass, frame, .8);
            ctx.restore();
        }
        paint(ctx, spruce.root, brass, frame, 1);
        paint(ctx, spruce.rootRibs, null, '#5f3a2e', .6);
        paint(ctx, spruce.lower, alloy(ctx, -15, -2, 11, 20, '#81ca82', '#347d58', '#103b3a'), frame, 1.13);
        paint(ctx, spruce.mid, alloy(ctx, -11, -17, 12, 9, '#8cce83', '#408d5e', '#184b42'), '#153f3b', .9);
        paint(ctx, spruce.crown, alloy(ctx, -7, -28, 8, -8, '#bee898', '#4e9b65', '#235d4a'), '#1a5042', .8);
        paint(ctx, spruce.snow, snowPaint, '#a2ccd2', .42);
        paint(ctx, spruce.needleRims, null, '#b0e6a879', .65);
        const sway = Math.sin(phase * 2) * .65;
        lightStrand(ctx, -6, -22, -3 + sway, -17, 7, -19.5, 11, phase, 2, true);
        lightStrand(ctx, -11, -12, -2 + sway, -2, 12, -8, 19, phase, 5, true);
        lightStrand(ctx, -17, -1.5, 3 + sway, 13, 17, 2, 26, phase, 1, true);
        lightStrand(ctx, -19, 10, sway, 17, 17, 8.5, 29, phase, 9, true);
        for (const [x, y, r, color] of spruceOrnaments) glassBauble(ctx, x, y, r * 1.36, festiveLights[color], phase);
        for (const side of [-1, 1]) {
            snowflake(ctx, side * 16, 5, 2.6);
            star(ctx, side * 20, 12, 2.45 + pulse * .55, '#ffdf78');
        }
        ctx.save();
        ctx.translate(0, -34);
        ctx.rotate(Math.sin(phase * 2) * .14);
        bloom(ctx, 0, 0, 5 + pulse * 2.5, '#ffc963');
        star(ctx, 0, 0, 4 + pulse * .36, '#ffe183');
        ctx.restore();
    }

    const scout = {
        wing: path('M5-12C11-14 18-8 25-1Q29 3 28 10L27 17Q24 19 21 16L15 11 8 15Z'),
        panel: path('M8-9Q12-10 16-6L24 0 23.6 1.8 15.5-3.8 8.5-6.8Z M17 11Q21 11 24 12.8L23.5 16.3 17 13.4Z M7 3Q10 .5 14 3L15 12Q12 16 8 14Z'),
        stripe: path('M25-1Q27 .7 27.7 3L27 16.6Q25.9 18 24.5 17.3Z M9 9Q11 8 13 9L13.3 12.7 9.4 13.3Z'),
        hollyPanel: path('M19 4Q15 0 15 4L18 6Q15 7 18 9Q21 7 19 4Z'),
        hull: path('M0-29Q5-27 7-20L9-10Q11-2 8 7L5 18Q2 22 0 22-2 22-5 18L-8 7Q-11-2-9-10L-7-20Q-5-27 0-29Z'),
        deck: path('M0-26Q4-23 5-17L3-13Q0-15-3-13L-5-17Q-4-23 0-26Z M-6 4Q0 7 6 4L5 14Q0 19-5 14Z'),
        cockpit: path('M0-21Q4-19 4-12L3-5Q0-2-3-5L-4-12Q-4-19 0-21Z'),
        glass: path('M0-19Q3-17 3-12L2-7Q0-5-2-7L-3-12Q-3-17 0-19Z'),
        rim: path('M-2-15Q0-17 2-15 M-2-10Q0-8 2-10'),
        nozzle: path('M7 12Q11 10 14 12L13 19Q10 21 8 19Z'),
        vents: path('M9 8Q12 6 14 8 M9 10Q12 8 14 10'),
        hat: path('M-10-21C-8-29-4-35 2-36C8-37 12-31 14-27Q15.5-23.5 18-23Q16.2-20.5 13-23C8-26 4-26-1-25Q-6-24-10-21Z'),
        hatFold: path('M-8-26Q-2-34 3-33 M7-31Q10-28 11-25'),
        fur: path('M-10-21Q-8-24-5-22.8Q-2-25 1-22.8Q4-24 6-22.3Q8-23 10-20.7'),
        pom: path('M17-25Q19-26 20-24Q22-23 21-21Q21-19 19-19Q17-18 16-20Q14-21 15-23Q15-25 17-25Z')
    };

    function drawSantaScout(ctx, time, deployment, steering, shot) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const pulse = .5 + .5 * Math.sin(phase * 5.2);
        const white = alloy(ctx, -7, -25, 8, 19, '#fffef1', '#d8e9e5', '#78969d');
        const teal = alloy(ctx, -5, -18, 7, 16, '#b2fff1', '#4db8b4', '#1d5261');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(deployment * 1.9, 0);
            ctx.rotate(side * steering * .04 + Math.sin(phase * 2.5 + side) * .018);
            jet(ctx, 10.5, 19, 2.5 + deployment * .5, 9 + pulse * 3 + deployment * 8 + shot * 2, '#a9f3ff', '#f6ffff');
            paint(ctx, scout.wing, white, frame, 1.18);
            paint(ctx, scout.panel, teal, '#8fe6d7', .58);
            paint(ctx, scout.stripe, '#e7515a', '#ffaaa0', .5);
            paint(ctx, scout.nozzle, alloy(ctx, 8, 12, 14, 20, '#d5e3dc', '#657b7d', '#263740'), frame, .75);
            if (side < 0) paint(ctx, scout.hollyPanel, '#258357', '#b3f1cb', .45);
            if (side < 0) disc(ctx, 17, 6.1, 1.25, '#e84d55');
            paint(ctx, scout.vents, null, '#173e4f', .65);
            snowflake(ctx, 19.5, -.8, 3.5, '#eaffff');
            ctx.restore();
        }
        paint(ctx, scout.hull, white, frame, 1.32);
        paint(ctx, scout.deck, teal, '#a4f3e5', .62);
        paint(ctx, scout.cockpit, '#284d65', frame, .95);
        paint(ctx, scout.glass, alloy(ctx, -2, -18, 2, -6, '#d9ffff', '#70c9df', '#1d3954'), '#9ceaf0', .55);
        paint(ctx, scout.rim, null, '#d8ffff', .55);
        paint(ctx, scout.hat, alloy(ctx, -9, -37, 13, -21, '#ff7a78', '#d73449', '#76223d'), frame, 1);
        paint(ctx, scout.hatFold, null, '#ffb2aa', .7);
        paint(ctx, scout.fur, null, '#a6c6cb', 5.4);
        paint(ctx, scout.fur, null, '#fffdf0', 3.65);
        ctx.save();
        ctx.translate(0, -22);
        ctx.rotate(Math.sin(phase * 2.5) * .1);
        ctx.translate(0, 22);
        paint(ctx, scout.pom, '#fffaf0', '#b7d4d6', .7);
        ctx.restore();
        paint(ctx, accents.hood, '#214355', '#fff1be', .5);
        glassBauble(ctx, 0, 6, 2.5, '#e8455c', phase);
        for (let i = 0; i < 5; i++) {
            const age = (phase * .5 + i / 5) % 1;
            const x = (i % 2 ? -1 : 1) * (8 + age * 7) + Math.sin(age * 5 + i) * 2;
            ctx.save();
            ctx.globalAlpha *= Math.sin(Math.PI * age);
            ctx.translate(x, 20 + age * 14);
            if (i % 2) star(ctx, 0, 0, 1.5, i === 1 ? '#ffe27c' : '#ff8a91', .45, 4);
            else snowflake(ctx, 0, 0, 1.65);
            ctx.restore();
        }
    }
    const gift = {
        wing: path('M5-11 C11-16 18-8 26-2 Q30 1 29 9 Q29 16 26 17 C20 17 13 12 7 15Z'),
        panel: path('M9-9 C14-11 21-3 26 1 Q27 7 24 12 C19 10 15 7 10 9Z'),
        parcel: path('M-11-5 Q-13-5-13-2 L-12 13 Q-12 17-8 17 H8 Q12 17 12 13 L13-2 Q13-5 10-5Z'),
        sash: path('M-2.5-5.5 Q0-4 2.5-5.5 L2 17 H-2Z M-12.7-.5 Q0 1 12.7-.5 L12.4 3.4 Q0 4.7-12.4 3.4Z'),
        bowFold: path('M-11-6 Q-8-9-2-2 M11-6 Q8-9 2-2 M-9 8 Q-6 4-2 3 M9 8 Q6 4 2 3'),
        hull: path('M0-29 6-23 9-12 9 8 6 18 0 20-6 18-9 8-9-12-6-23Z'),
        deck: path('M0-26 5-21 5-15 0-18-5-15-5-21Z M-6 5H6L5 15 0 18-5 15Z'),
        cockpit: path('M0-20 4-15 4-6 0-2-4-6-4-15Z'),
        nozzle: path('M8 12H15L14 19H9Z'),
        bowLeft: path('M0 0C-5-12-15-13-14-5-13 2-5 4 0 0Z M0 1C-8 1-14 8-9 11-4 14-1 6 0 1Z'),
        bowRight: path('M0 0C5-12 15-13 14-5 13 2 5 4 0 0Z M0 1C8 1 14 8 9 11 4 14 1 6 0 1Z')
    };

    function drawGiftBox(ctx, time, deployment, steering, shot) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const pulse = .5 + .5 * Math.sin(phase * 4.6);
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(deployment * 2.2, 0);
            ctx.rotate(side * steering * .04);
            jet(ctx, 11.5, 18, 2.7 + deployment * .5, 10 + pulse * 3 + deployment * 8 + shot * 2, '#ffc34f', '#fff5bd');
            const bend = Math.sin(phase * 3.1 + side * .9) * 3.8;
            const ribbon = ctx.createLinearGradient(0, 18, 0, 33);
            ribbon.addColorStop(0, '#fff7cc');
            ribbon.addColorStop(.48, '#ffd265');
            ribbon.addColorStop(1, '#d9953800');
            ctx.strokeStyle = ribbon;
            ctx.lineWidth = 1.65;
            ctx.beginPath();
            ctx.moveTo(11.5, 18);
            ctx.bezierCurveTo(9 - bend, 23, 17 + bend, 27, 12 + bend, 33);
            ctx.stroke();
            paint(ctx, gift.wing, alloy(ctx, 8, -12, 25, 15, '#f26864', '#aa2f43', '#481f35'), frame, 1.3);
            paint(ctx, gift.panel, alloy(ctx, 10, -8, 23, 10, '#5ba671', '#23644f', '#183442'), '#8acb8b', .55);
            paint(ctx, path('M10-7 13-9 24 2 23 6 20 4 11-3Z'), alloy(ctx, 11, -8, 23, 5, '#fff1a0', '#d9a43e', '#81502c'), '#ffe499', .45);
            paint(ctx, gift.nozzle, alloy(ctx, 9, 12, 14, 19, '#c8b17a', '#655c53', '#28323d'), frame, .8);
            holly(ctx, 16, -1, .7);
            snowflake(ctx, 18, 7, 1.7, '#fff0b0');
            ctx.save();
            ctx.translate(20, 10);
            ctx.scale(.36, .36);
            paint(ctx, gift.bowLeft, '#f6c552', '#754624', 1.4);
            paint(ctx, gift.bowRight, '#f6c552', '#754624', 1.4);
            disc(ctx, 0, 1, 3, '#ffe48a');
            ctx.restore();
            ctx.restore();
        }
        paint(ctx, gift.hull, alloy(ctx, -7, -23, 8, 17, '#fb7769', '#b83245', '#512038'), frame, 1.35);
        paint(ctx, gift.deck, alloy(ctx, -4, -22, 5, 15, '#63a773', '#2a6a53', '#1b3c43'), '#a0d18e', .55);
        paint(ctx, path('M-2-28H2L3 18 0 20-3 18Z M-8-2H8V2H-8Z'), alloy(ctx, -3, -20, 4, 18, '#fff0a0', '#dca33c', '#80502b'), '#ffe49a', .45);
        paint(ctx, gift.cockpit, alloy(ctx, -3, -18, 4, -4, '#b7e5ef', '#46768e', '#1b324a'), frame, .9);
        paint(ctx, path('M0-17 2-13 1-7-1-5-2-12Z'), '#e2ffff77');
        paint(ctx, gift.parcel, alloy(ctx, -12, -5, 12, 18, '#fa7968', '#b8313d', '#541c31'), frame, 1.15);
        snowflake(ctx, -9, -2.5, 1.2, '#ffe5c9');
        snowflake(ctx, 9, 13, 1.65, '#ffe5c9');
        paint(ctx, gift.sash, alloy(ctx, -5, -3, 7, 15, '#fff1a0', '#dca33c', '#80502b'), '#ffe49a', .45);
        ctx.save();
        ctx.translate(0, 2);
        ctx.rotate(Math.sin(phase * 2.5) * .085);
        ctx.scale(1 + Math.sin(phase * 2.5) * .045, .84 + Math.sin(phase * 2.5 + .9) * .06);
        const bowGradient = alloy(ctx, -12, -10, 13, 11, '#fff1a0', '#dca23c', '#85512d');
        paint(ctx, gift.bowLeft, bowGradient, '#754424', .85);
        paint(ctx, gift.bowRight, bowGradient, '#754424', .85);
        paint(ctx, gift.bowFold, null, '#fff0a5a8', .72);
        paint(ctx, path('M-1 2-7 17-2 15 0 18 2 8 7 16 5 3Z'), bowGradient, '#80502d', .65);
        glassBauble(ctx, 0, 1, 3.7, '#bc2442', phase);
        star(ctx, 0, 1, 2.2, '#fffbc9', .76, 4);
        disc(ctx, -.8, .1, 1.1, '#fff0a0');
        ctx.restore();
        ctx.save();
        ctx.translate(5, 9);
        ctx.rotate(.28 + Math.sin(phase * 2.5 - .7) * .23);
        paint(ctx, path('M0 0H6L8 3 6 8H0Z'), '#f5e3bd', '#825a37', .55);
        disc(ctx, 1.4, 2, .55, '#8b623e');
        paint(ctx, path('M3 4 5 3 4 5 6 5 3 7 4 5 2 6Z'), '#bf3746');
        ctx.restore();
        for (let i = 0; i < 4; i++) {
            ctx.save();
            const age = (phase * .58 + i / 4 + .1) % 1;
            ctx.translate((i % 2 ? -1 : 1) * (10 + age * 7) + Math.sin(age * 6 + i * 2) * 5, 19 + age * 15);
            ctx.rotate(age * tau + i);
            ctx.globalAlpha *= Math.sin(age * Math.PI);
            ctx.strokeStyle = colorsForGift[i];
            ctx.lineWidth = 1.15;
            ctx.beginPath();
            ctx.moveTo(-1, -1.6);
            ctx.quadraticCurveTo(1.3, -.5, .25, 1.7);
            ctx.stroke();
            ctx.restore();
        }
    }
    const colorsForGift = ['#ff6472', '#75e6a0', '#6edff5', '#ffd86b'];

    const owl = {
        tail: path('M-9 8H9L12 23L5 20L0 26L-5 20L-12 23Z'),
        spar: path('M5-7Q16-22 33-14L28-5L13 13L6 15Z'),
        fan: path('M17-8L33-14Q33-4 22 5L23-2L17 2Z M12-4L25-7Q24 4 15 13L16 5L11 9Z M8 1L18 0Q16 11 9 17L10 10L6 13Z'),
        quills: path('M23 1Q29-6 31-11 M16 9Q22 1 23-4 M9 13L15 3'),
        mantle: path('M5-7Q17-22 33-14L26-10Q17-11 12-1L7 1Z'),
        inlay: path('M8-6Q18-17 28-14'),
        hull: path('M0-19Q8-21 12-26L13-11Q16-2 10 7L6 18L0 22L-6 18L-10 7Q-16-2-13-11L-12-26Q-8-21 0-19Z'),
        mask: path('M0-12Q6-18 11-14L12-7Q11 2 4 1L0 5L-4 1Q-11 2-12-7L-11-14Q-6-18 0-12Z'),
        brow: path('M-12-24L-8-17L0-13L8-17L12-24L11-15L3-9L0-2L-3-9L-11-15Z'),
        chest: path('M-8 3L0 7L8 3L6 10L0 14L-6 10Z M-5 13L0 16L5 13L0 20Z')
    };
    function drawPolarOwl(ctx, time, deployment, steering, shot) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const beat = Math.sin(phase * 3.4);
        const pearl = alloy(ctx, -8, -16, 9, 12, '#ffffff', '#c4ebff', '#5874ac');
        const steel = alloy(ctx, 0, -18, 0, 21, '#6aa4cd', '#293b68', '#12152d');
        bloom(ctx, 0, 4, 22 + deployment * 4, '#69aeff');
        jet(ctx, 0, 19, 3.1, 10 + beat + deployment * 8, '#80dcff');
        paint(ctx, owl.tail, steel, '#789fcd');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.rotate(.19 + beat * .072 - deployment * .35 + side * steering * .08);
            ctx.translate(deployment * 2, 0);
            jet(ctx, 11, 12, 1.65, 6 + deployment * 9, '#85c9ff');
            paint(ctx, owl.spar, steel, frame, 1.7);
            ctx.save();
            ctx.translate(12, -7);
            ctx.rotate(beat * .045 + deployment * .14);
            ctx.translate(-12, 7);
            paint(ctx, owl.fan, alloy(ctx, 20, -13, 24, 12, '#f4fdff', '#99cfff', '#445a99'), frame, 1.15);
            paint(ctx, owl.quills, null, '#def6ff', .68);
            ctx.restore();
            paint(ctx, owl.mantle, alloy(ctx, 16, -19, 18, -2, '#fff', '#b2eaff', '#45649d'), '#d4f3ff', .7);
            paint(ctx, owl.inlay, null, '#f3fdff', .8);
            star(ctx, 23, -13, 1.65 + deployment * .6, '#ffe1a0', .55, 4);
            ctx.restore();
        }
        paint(ctx, owl.hull, pearl, frame, 1.65);
        paint(ctx, owl.chest, steel, '#d3efff', .7);
        paint(ctx, owl.mask, alloy(ctx, -9, -15, 6, 4, '#304869', '#14192f', '#53618b'), '#e5f8ff', .8);
        for (const side of [-1, 1]) {
            const x = side * 6.5;
            bloom(ctx, x, -6.2, 4.3 + shot * 2.5, '#ffaf53');
            disc(ctx, x, -6.2, 3.6, '#553043');
            disc(ctx, x, -6.2, 2.8, '#ffc772');
            disc(ctx, x + steering * .62, -6.2, 1.4, frame);
            disc(ctx, x - .8, -7.25, .62, '#fff9dc');
        }
        paint(ctx, owl.brow, pearl, '#effdff', .6);
        paint(ctx, accents.beak, alloy(ctx, -2, -4, 2, 1, '#fffac1', '#ffb558', '#ae4a2d'), frame);
        paint(ctx, accents.runner, pearl, '#386791', .75);
        star(ctx, 0, 10, 2.55 + deployment * .65, '#affbff', .95, 4);
    }

    const rubyComet = {
        hull: path('M0-29L9-14L11 2L7 18L0 23L-7 18L-11 2L-9-14Z'),
        socket: path('M-7-8L0-20L7-8L8 4L0 15L-8 4Z'),
        gem: path('M0-16L5-6L6 3L0 11L-6 3L-5-6Z'),
        facet: path('M0-16L1-3L6 3L0 11L-2 2L-5-6Z'),
        brace: path('M6-7L16-8L20 5L9 13L7 9L14 3L12-2L8 0Z'),
        pod: path('M13-9L24-17L22-6L27 3L22 17L16 21L13 11L15 2Z'),
        plate: path('M17-8L22-12L20-5L25 3L21 10L17 6L18 1Z'),
        rail: path('M16-7L18 0L16 8L19 16L22 13')
    };
    function drawRubyComet(ctx, time, deployment, steering, shot) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const pulse = .5 + .5 * Math.sin(phase * 5);
        const gold = alloy(ctx, -12, -17, 19, 17, '#fff2b9', '#e6a861', '#7c3a51');
        const ruby = alloy(ctx, 0, -14, 11, 15, '#ffbac4', '#cd385f', '#480e37');
        const armor = alloy(ctx, -9, -14, 11, 16, '#613d69', '#322242', '#151429');
        bloom(ctx, 0, 3, 20 + deployment * 5 + pulse * 2, '#ff4b81');
        jet(ctx, 0, 18, 3.2, 9 + deployment * 10 + pulse * 2, '#ff5689');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            const spread = deployment * 4;
            paint(ctx, rubyComet.brace, gold, frame, 1.2);
            if (spread > .1) {
                ctx.strokeStyle = '#e1a463';
                ctx.lineWidth = 1.55;
                ctx.beginPath();
                ctx.moveTo(11, 4);
                ctx.lineTo(18 + spread, 7);
                ctx.stroke();
            }
            ctx.translate(spread, 0);
            ctx.rotate(-deployment * .13 + side * steering * .07);
            jet(ctx, 19, 16, 2.1, 6 + pulse * 2 + deployment * 9, '#ff8267');
            paint(ctx, rubyComet.pod, armor, gold, 1.25);
            paint(ctx, rubyComet.plate, ruby, frame, 1);
            paint(ctx, rubyComet.rail, null, '#ffc39d', .85);
            disc(ctx, 19, 6 + Math.sin(phase * 3) * 2, 1.05, '#fff1c5');
            ctx.restore();
        }
        paint(ctx, rubyComet.hull, armor, gold, 1.25);
        paint(ctx, rubyComet.socket, gold, frame, 1);
        paint(ctx, rubyComet.gem, ruby, '#ffdae2', .65);
        paint(ctx, rubyComet.facet, '#ff94a899', null);
        paint(ctx, accents.garnet, alloy(ctx, -4, -10, 4, 6, '#ffbaae', '#e71a52', '#630446'), '#ffccaf');
        paint(ctx, accents.diamond, '#ffc1d9a8');
        bloom(ctx, 0, -3, 5 + pulse * 1.8 + shot * 3, '#ff537f');
        star(ctx, 0, -3, 2.5 + pulse * .7 + shot, '#fff1d2', .9, 4);
        disc(ctx, 0, 17, 1.2, '#ffb991');
    }

    const chimes = {
        fin: path('M6-4L14-15L20-21L19-9L25 7L20 6L20 15L13 11L7 17Z'),
        enamel: path('M13-8L18-15L18-6L22 4L17 2L17 10L11 6Z'),
        rim: path('M12-6L19-18 M14-4L19 0 M13 5L18 11 M9 11L12 16'),
        hull: path('M0-27L7-14L11 5L7 18L0 22L-7 18L-11 5L-7-14Z'),
        ticks: path('M0-12V-9 M4-11L3.5-9.6 M7.7-9L6.7-7.7 M10.4-6L9-5 M11.5-2L10-1.8'),
        hands: path('M0-10L1 0L-1 0Z M0 1L-6-4L1-1Z')
    };
    function drawChimes(ctx, time, deployment, steering, shot) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const gold = alloy(ctx, -9, -15, 13, 14, '#fff3ae', '#e69c48', '#784129');
        const enamel = alloy(ctx, -13, -9, 9, 14, '#a78bff', '#373375', '#10142f');
        bloom(ctx, 0, 0, 24 + deployment * 5, '#ab7bff');
        jet(ctx, 0, 17, 4, 12 + Math.sin(phase * 7) + deployment * 8, '#b791ff');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.rotate(.1 * deployment + steering * .04 * side);
            jet(ctx, 16, 10, 2.4, 10 + deployment * 5, '#ffb65c');
            paint(ctx, chimes.fin, gold, frame, 1.6);
            paint(ctx, chimes.enamel, enamel, '#ffde8d');
            paint(ctx, chimes.rim, null, '#fff3b7');
            star(ctx, 17, -5, 2.3, '#ffe68f', .8, 4);
            ctx.restore();
        }
        paint(ctx, chimes.hull, enamel, '#ffdc88', 1.3);
        star(ctx, 0, -20, 4.5 + shot, '#ffe28c', 1.3, 4);
        disc(ctx, 0, 0, 15, frame);
        disc(ctx, 0, 0, 14, gold);
        disc(ctx, 0, 0, 12.5, enamel);
        disc(ctx, 0, 0, 8.6, '#171638');
        ctx.save();
        ctx.rotate(-phase * .46);
        for (let i = 0; i < 12; i++) {
            ctx.rotate(tau / 12);
            ctx.fillStyle = '#dba354';
            ctx.fillRect(-.9, 6.7, 1.8, 2.1);
        }
        disc(ctx, 0, 0, 7.1, gold);
        disc(ctx, 0, 0, 5.7, '#342854');
        ctx.restore();
        ctx.save();
        ctx.rotate(phase * .24);
        for (let i = 0; i < 4; i++) {
            paint(ctx, chimes.ticks, null, '#fff2be', 1.1);
            disc(ctx, 0, -13.6, 1.15, '#fff5db');
            ctx.rotate(tau / 4);
        }
        ctx.restore();
        ctx.save();
        ctx.rotate(Math.floor(phase * 2) * tau / 60);
        paint(ctx, chimes.hands, '#fff8d6', '#ffd776', .7);
        ctx.restore();
        bloom(ctx, 0, 0, 6 + shot * 4, '#faad59');
        disc(ctx, 0, 0, 1.6, '#ffffed');
        star(ctx, 0, 17, 2.7, '#edccff', 1, 4);
    }

    // Each skin has its own hull and wing geometry; only the lighting and hinge pass are shared.
    const winterFlightModels = [
        {
            id: 'winter_ice_crab', glow: '#55e7ef', core: '#ffd0a8',
            hullColors: ['#c2fff4', '#3c9c9b', '#173549'], wingColors: ['#a9fff3', '#278fa2', '#1a3854'],
            hull: 'M0-20 9-15 13-4 10 12 5 17H-5L-10 12-13-4-9-15Z',
            canopy: 'M-6-10-3-14H3L6-10 4-5H-4Z', coreY: -10,
            wing: 'M8 3 14-3 14-11 20-20 23-20 20-9 22-6 26-11 25-17 29-13 30-5 26 3 20 6 19 14 14 17 14 8 9 12Z',
            facet: 'M15 4 18-3 17-10 21-16 19-9 21-3 27-8 27-4 25 1 19 4 17 13 15 14Z',
            seam: 'M14-3 18-3 20 6 M9 9 14 5 M25 1 23-2', spread: 4.3, fold: -.13, sway: .05,
            lamp: [23, 0]
        },
        {
            id: 'winter_ginger_drone', glow: '#ffb566', core: '#fbfff0',
            hullColors: ['#fbd09d', '#b6623e', '#482738'], wingColors: ['#ffd2a2', '#ce7447', '#633243'],
            hull: 'M0-21Q9-21 10-11L12 4Q12 15 6 17H-6Q-12 15-12 4L-10-11Q-9-21 0-21Z',
            canopy: 'M0-15Q6-15 6-9Q6-4 0-4Q-6-4-6-9Q-6-15 0-15Z', coreY: -9,
            wing: 'M8-7Q14-8 19-13Q24-16 27-12Q30-8 27-4L23 0Q30 1 28 7Q27 12 20 13L9 12Z',
            facet: 'M11-4Q16-5 19-9Q22-13 25-10L24-8Q22-11 20-7Q17-3 11-2Z M15 8Q18 4 20 7Q24 10 26 5L26 8Q24 12 20 9Q18 7 16 10Z',
            seam: 'M12 1Q18 1 23 0 M15 11L13 7', spread: .8, fold: -.36, sway: .045,
            lamp: [24, 4]
        },
        {
            id: 'winter_frost_phoenix', glow: '#a7b8ff', core: '#ffdeed',
            hullColors: ['#fff4ff', '#877ac8', '#2f254c'], wingColors: ['#effaff', '#7a9af0', '#4d377c'],
            hull: 'M0-26 6-15 7-5 5 8 0 22-5 8-7-5-6-15Z',
            canopy: 'M0-19 3-12 3-5 0-2-3-5-3-12Z', coreY: -10,
            wing: 'M5-4Q13-19 28-19L23-12 30-13 22-4 28-5 20 5 24 5 17 14 8 18 12 7 6 10Z',
            facet: 'M7-3Q15-15 25-17L17-10 22-10 14-3 21-4 13 4 17 4 12 11 10 13 12 5 7 7Z',
            seam: 'M23-12 13-7 M22-4 12 1 M20 5 12 8', spread: 1.4, fold: -.25, sway: .18,
            lamp: [19, -8]
        },
        {
            id: 'winter_polar_prism', glow: '#87ffcc', core: '#ddc9ff',
            hullColors: ['#e6fff6', '#568d9b', '#292557'], wingColors: ['#b9ffe5', '#787bd4', '#22234f'],
            hull: 'M0-25 9-15 12-5 8 11 0 19-8 11-12-5-9-15Z',
            canopy: 'M0-18 6-8 0 5-6-8Z', coreY: -7,
            wing: 'M8-3 14-14 19-22 27-7 29 3 20 17 13 13 11 5 7 9Z',
            facet: 'M19-20 23-6 15-10Z M23-4 27 2 20 14 18 5Z M12 4 17 5 19 14 14 11Z',
            seam: 'M19-22 23-5 29 3 M14-14 18 5 20 17 M11 5 18 5 23-5', spread: 2.6, fold: .3, sway: .035,
            lamp: [23, -5]
        },
        {
            id: 'winter_ice_fang', glow: '#63ddff', core: '#ddffff',
            hullColors: ['#e4faff', '#5596ba', '#142c4f'], wingColors: ['#f0ffff', '#65c9e8', '#224c7c'],
            hull: 'M0-24 8-10 10 5 5 17H-5L-10 5-8-10Z',
            canopy: 'M0-16 4-6 2 3H-2L-4-6Z',
            wing: 'M5 0 16-6 24-19 25 0 20 13 13 19 14 8 7 11Z',
            facet: 'M9 2 21-4 23-13 22 2 17 10 18 2 12 7Z',
            seam: 'M16-6 18 2 14 8 M20 13 17 10', spread: 5, fold: 0, sway: .025,
            lamp: [22, -3]
        },
        {
            id: 'winter_tinsel', glow: '#ffcb6e', core: '#fff2c6',
            hullColors: ['#ffe3bd', '#b75073', '#35183c'], wingColors: ['#fff0ae', '#e9a03c', '#71374e'],
            hull: 'M0-22Q10-13 11-2L8 13 0 18-8 13-11-2Q-10-13 0-22Z',
            canopy: 'M0-14Q7-10 5-2L0 5-5-2Q-7-10 0-14Z',
            wing: 'M6 3Q10-11 24-12L29-6Q18-4 16 1Q27 0 28 8L24 15 21 9Q13 15 7 11Z',
            facet: 'M9 4Q13-7 24-10L26-7Q14-3 13 5Q25 1 25 7L24 10 23 6Q16 10 10 9Z',
            seam: 'M16 1Q13 2 11 6 M21 9 24 6', spread: 1.8, fold: -.32, sway: .065,
            lamp: [24, -8]
        },
        {
            id: 'winter_eclipse', glow: '#a590ff', core: '#ffcd89',
            hullColors: ['#dfcfff', '#584786', '#1d1b3c'], wingColors: ['#cfc2ff', '#7458d9', '#271e59'],
            hull: 'M0-22 8-12 11 0 7 12 0 19-7 12-11 0-8-12Z',
            canopy: 'M0-8A8 8 0 1 0 0 8A8 8 0 1 0 0-8Z', coreY: 0,
            wing: 'M7-1Q12-16 25-18Q18-11 19 0Q20 11 28 16Q11 16 7 6Z',
            facet: 'M11 0Q14-11 21-14Q15-9 16 1Q17 10 23 13Q13 11 11 4Z',
            seam: 'M9-2 16 1 M11 7 18 8', spread: 2.5, fold: .25, sway: .14,
            lamp: [17, 7]
        },
        {
            id: 'winter_glasswing', glow: '#84ffd3', core: '#ffd7fc',
            hullColors: ['#f7d8ff', '#9d77c8', '#39255b'], wingColors: ['#e0ffef', '#70dcbf', '#3a458d'],
            hull: 'M0-22 5-14 8-1 5 8 3 19H-3L-5 8-8-1-5-14Z',
            canopy: 'M0-15 4-7 0 1-4-7Z',
            wing: 'M5 0 13-14 24-19 28-12 23-1 15 5 22 10 19 17 10 15 6 9Z',
            facet: 'M7 1 15-12 24-16 17-5 23-3 13 5 18 11 17 14 10 12Z',
            seam: 'M28-12 17-5 6 3 M24-19 17-5 15 5 M22 10 13 8', spread: 1.7, fold: -.22, sway: .12,
            lamp: [20, -8]
        }
    ];
    const accents = {
        jaw: path('M17-5 18-13 22-18 20-10 23-5 21 0Z'),
        legs: path('M9 0 17 6 22 17 16 11 11 9Z M8 6 15 13 16 21 10 14 6 13Z'),
        shell: path('M0 0 10-4 9 6 4 14H-4L-9 6-10-4Z'),
        carapace: path('M-7 0 0 4 7 0 M-6 5 0 9 6 5 M0 4V13'),
        smile: path('M-5-8Q0-3 5-8 M-8-12Q0-22 8-12 M-8 9Q-4 13 0 10Q4 13 8 9'),
        icing: path('M12-1Q15-9 20-9T26-11 M13 6Q16 3 19 7T26 6'),
        bow: path('M0 0-7-3-6 4 0 2 6 4 7-3Z'),
        plume: path('M5 8Q16 9 16 24L10 17 11 25Q3 16 5 8Z'),
        quill: path('M7-1 27-16 17-5 13-4 20-6 12 3 17 2 9 11Z'),
        crown: path('M-5-10-9-23-3-18 0-27 3-18 9-23 5-10 0-6Z'),
        beak: path('M-2.7-4H2.7L0 2Z'),
        prism: path('M19-17 21-6 17 2 15-6Z M23-2 26 3 21 12 20 4Z'),
        star: path('M0-15 2-9 5-7 2-5 0 1-2-5-5-7-2-9Z'),
        split: path('M-7 1 0 8 7 1 5 10 0 16-5 10Z'),
        blade: path('M15 5 22-6 24-19 27-5 24 7 17 16 20 5Z'),
        fangs: path('M2-8 9-17 8-4 3 6Z M4 8 9 2 8 12 4 18Z'),
        visor: path('M-7-10 0-6 7-10 4-4 0-2-4-4Z'),
        streamer: path('M11 6C27 3 17 19 30 18L25 20 26 24C14 22 21 10 11 11Z'),
        foil: path('M8 3Q10-6 25-11L28-7Q13-4 14 3Z M12 7Q28-1 25 13L23 8 14 11Z'),
        crescent: path('M19-10A17 17 0 0 0 21 12Q8 5 19-10Z'),
        antenna: path('M3-10Q6-19 14-22'),
        veins: path('M8 0 13-7 24-16 M13-7 17-5 23-2 M11 7 18 12 18 15'),
        eye: path('M13-6 20-12 24-8 19-3Z M12 9 18 10 16 14Z'),
        tail: path('M2 3 5 9 1 18 0 10Z'),
        peppermint: path('M0 0Q-1-2 0-4Q2-3 0 0 M0 0Q2-1 4 0Q3 2 0 0 M0 0Q1 2 0 4Q-2 3 0 0 M0 0Q-2 1-4 0Q-3-2 0 0'),
        garnet: path('M0-12 4-3 0 9-4-3Z'),
        diamond: path('M0-10 3-3 0 6Z'),
        hood: path('M-6 3H6L4 5H-4Z M-5 7H5L3 9H-3Z'),
        runner: path('M-5 12 0 15 5 12 4 16 0 18-4 16Z')
    };
    // These parts are painted in wing space, so even fine details track the hinges.
    const winterDetails = {
        winter_ice_crab: {
            wing(ctx, t, boost) {
                ctx.save();
                ctx.translate(19, -4);
                ctx.rotate(-.16 + .14 * Math.sin(t * 3) - boost * .18);
                ctx.translate(-19, 4);
                paint(ctx, accents.jaw, alloy(ctx, 22, -15, 17, -3, '#efffff', '#73e7e2', '#12657c'), frame, .95);
                ctx.restore();
                disc(ctx, 19, 1, 2.4, '#17314c');
                disc(ctx, 19, 1, 1.4, '#ffa576');
            },
            body(ctx, t) {
                paint(ctx, accents.shell, alloy(ctx, 0, -4, 0, 14, '#7affdf', '#298e90', '#0c2751'), frame, 1);
                paint(ctx, accents.carapace, null, '#97f7ea', .8);
                for (const x of [-4, 4]) disc(ctx, x, -9, 1.2 + .24 * Math.sin(t * 3), '#ffad6f');
            }
        },
        winter_ginger_drone: {
            wing(ctx) {
                paint(ctx, accents.icing, null, '#87402b', 2.65);
                paint(ctx, accents.icing, null, '#fff3de', 1.65);
                disc(ctx, 18, 0, 1.65, '#e74559');
                disc(ctx, 22, -2, 1.4, '#7cffd0');
            },
            body(ctx, t) {
                paint(ctx, accents.smile, null, '#fff2d6', 1.5);
                for (const x of [-3.6, 3.6]) {
                    disc(ctx, x, -11.2, 1.55, '#4e2334');
                    disc(ctx, x - .35, -11.7, .55, '#fff');
                }
                paint(ctx, accents.bow, alloy(ctx, -2, -3, 3, 4, '#ffb9a2', '#e63749', '#8e2335'), '#6f2e25');
                glassBauble(ctx, 0, .5, 1.9, '#f74150', t);
                glassBauble(ctx, 0, 6, 1.6, '#52e2b3', t);
            }
        },
        winter_frost_phoenix: {
            wing(ctx, t) {
                paint(ctx, accents.quill, alloy(ctx, 16, -12, 12, 9, '#dbffff', '#4bb7ee', '#7947af'), '#434a91');
                snowflake(ctx, 16, -6, 2.6 + Math.sin(t * 4) * .5);
            },
            body(ctx) {
                paint(ctx, accents.crown, alloy(ctx, 0, -25, 0, -10, '#fff2f8', '#ffa1c7', '#66369d'), frame);
                paint(ctx, accents.beak, '#ffbc8f', frame);
                for (const x of [-2.7, 2.7]) {
                    disc(ctx, x, -8, 1.85, '#30204a');
                    disc(ctx, x, -8, 1.15, '#fffad6');
                }
                paint(ctx, accents.split, '#4ac6da', '#daffff');
            }
        },
        winter_polar_prism: {
            wing(ctx) {
                paint(ctx, accents.prism, alloy(ctx, 19, -14, 21, 14, '#75fff6', '#493ea1', '#e897e8'), '#faffff', .62);
            },
            body(ctx, t) {
                ctx.save();
                ctx.translate(0, -7);
                ctx.rotate(t * .75);
                ctx.translate(0, 7);
                paint(ctx, accents.star, '#d4fff0', '#76ccef', .6);
                ctx.restore();
                paint(ctx, accents.split, '#412776', '#aeffe3', 1.12);
            }
        },
        winter_ice_fang: {
            wing(ctx) {
                paint(ctx, accents.blade, alloy(ctx, 26, -16, 18, 14, '#f5ffff', '#76faff', '#3756be'), '#225486', .95);
            },
            body(ctx) {
                for (const side of [-1, 1]) {
                    ctx.save();
                    ctx.scale(side, 1);
                    paint(ctx, accents.fangs, alloy(ctx, 9, -10, 4, 16, '#eeffff', '#81cffe', '#335cad'), frame, .8);
                    ctx.restore();
                }
                paint(ctx, accents.visor, '#89ffff', '#142347', 1.25);
            }
        },
        winter_tinsel: {
            wing(ctx, t, boost) {
                const satin = alloy(ctx, 15, -8, 24, 19, '#fff18b', '#e07c34', '#bf294f');
                ctx.save();
                ctx.rotate(Math.sin(t * 3) * .08 - boost * .2);
                paint(ctx, accents.streamer, satin, '#ffdf86', .65);
                ctx.restore();
                paint(ctx, accents.foil, satin, '#fff0a8', .75);
                lightStrand(ctx, 10, 6, 18, 1, 23, 8, 5, t, 3, true);
            },
            body(ctx, t) {
                star(ctx, 0, -7, 4.7, '#fff4af');
                lightStrand(ctx, -10, -1, 0, 10, 10, -1, 7, t, 2);
                glassBauble(ctx, 0, 8, 2.9, '#ff507a', t);
            }
        },
        winter_eclipse: {
            wing(ctx) {
                paint(ctx, accents.crescent, alloy(ctx, 15, -9, 19, 10, '#eeceff', '#7653df', '#3b2762'), '#bf95ff');
            },
            body(ctx, t, boost) {
                disc(ctx, 0, 0, 8.6, '#ffd892');
                bloom(ctx, 0, 0, 12, '#ff993f');
                disc(ctx, Math.cos(t * 1.6) * 2.3, -1, 7.3, '#191735');
                ctx.save();
                ctx.rotate(t * .7);
                for (let i = 0; i < 10; i++) {
                    ctx.rotate(tau / 10);
                    disc(ctx, 0, 11 + boost * 1.6, i % 2 ? .6 : 1, '#fff1be');
                }
                ctx.restore();
            }
        },
        winter_glasswing: {
            wing(ctx) {
                paint(ctx, accents.eye, alloy(ctx, 13, -9, 16, 16, '#9352ad', '#5544b8', '#ed95ff'), '#f9eeff', .68);
                paint(ctx, accents.veins, null, '#e7fff8', .73);
            },
            body(ctx, t) {
                for (const side of [-1, 1]) {
                    ctx.save();
                    ctx.scale(side, 1);
                    ctx.rotate(.06 * Math.sin(t * 3));
                    paint(ctx, accents.antenna, null, '#dbd6ff', .95);
                    disc(ctx, 14, -22, 1.4, '#febbff');
                    paint(ctx, accents.tail, '#503371', '#ffe4fa');
                    ctx.restore();
                }
                star(ctx, 0, -7, 4.5, '#d3ffe9', 1.6, 4);
            }
        }
    };

    function makeWinterFlightModel(config) {
        const details = winterDetails[config.id];
        const hull = path(config.hull), wing = path(config.wing), canopy = path(config.canopy);
        const facet = path(config.facet), seam = path(config.seam);
        return (ctx, time, deployment, steering, shot) => {
            const phase = detailedShipMotion.matches ? 0 : time;
            const pulse = .65 + Math.sin(phase * 4) * .35;
            const coreY = config.coreY ?? -7;
            const metal = alloy(ctx, -8, -18, 8, 15, ...config.hullColors);
            if (config.id === 'winter_ice_crab' || config.id === 'winter_frost_phoenix') {
                const limb = config.id === 'winter_ice_crab' ? accents.legs : accents.plume;
                for (const side of [-1, 1]) {
                    ctx.save();
                    ctx.scale(side, 1);
                    ctx.rotate(Math.sin(phase * 3 + side) * .1 - deployment * .25);
                    paint(ctx, limb, metal, config.glow, .82);
                    ctx.restore();
                }
            }
            bloom(ctx, 0, 3, 17 + 5 * deployment + 2 * pulse, config.glow);
            jet(ctx, 0, 16, 3.2, 8 + 10 * deployment + 2 * pulse, config.glow, config.core);
            for (const side of [-1, 1]) {
                ctx.save();
                ctx.scale(side, 1);
                ctx.translate(deployment * config.spread, 0);
                ctx.rotate(config.fold * deployment + config.sway * Math.sin(phase * 3) + side * steering * .05);
                const plate = alloy(ctx, 18, -16, 10, 15, ...config.wingColors);
                paint(ctx, wing, plate, frame, 1.25);
                ctx.save();
                ctx.globalAlpha *= .54 + .25 * pulse;
                paint(ctx, facet, config.wingColors[0], config.glow, .65);
                paint(ctx, seam, null, config.wingColors[2], .85);
                ctx.restore();
                details.wing(ctx, phase, deployment);
                if (config.id !== 'winter_ginger_drone') star(ctx, ...config.lamp, 1.45 + pulse + shot, config.core, .78, 4);
                ctx.restore();
            }
            paint(ctx, hull, metal, frame, 1.3);
            if (config.id !== 'winter_ginger_drone') {
                paint(ctx, canopy, alloy(ctx, -4, coreY - 5, 3, coreY + 2, config.glow, '#213050', '#13152d'), config.glow, .85);
                bloom(ctx, 0, coreY, 8 + shot * 3, config.glow);
            }
            details.body(ctx, phase, deployment);
        };
    }


    // Sepia cartoon-inspired interceptor: horned canopy, bow-tie vents and glove-shaped ailerons.
    const inkGrin = {
        wing: path('M8 1C14 0 16 4 20 7L27 6Q31 6 30 9L27 11Q32 13 29 16L25 16Q27 20 23 20L20 17Q19 21 16 19L14 15Q10 15 7 11Z'),
        wingTrim: path('M11 4Q15 5 18 8L15 13Q12 13 9 10Z'),
        wingSeams: path('M20 9 18 13 M23 10 21 14 M25 12 23 15'),
        hull: path('M0-17Q10-17 15-7L12 8Q9 13 8 20H3L0 16-3 20H-8Q-9 13-12 8L-15-7Q-10-17 0-17Z'),
        cowling: path('M-12 4Q-10 11-7 16 M12 4Q10 11 7 16'),
        horns: path('M-14-10C-22-12-24-24-18-30Q-19-24-11-24C-4-28 4-28 11-24Q19-24 18-30C24-24 22-12 14-10Q12 3 0 4Q-12 3-14-10Z'),
        hornGlints: path('M-19-25Q-21-18-16-14 M19-25Q21-18 16-14'),
        face: path('M0-17C-4-24-12-22-14-15C-18-4-10 2 0 2C10 2 18-4 14-15C12-22 4-24 0-17Z'),
        eye: path('M2.6 0 0 .8 2.4 2Q1.9 4.5 0 4.5C-3.6 4.5-3.6-4.5 0-4.5Q2-4.5 2.6 0Z'),
        grin: path('M-11-10Q0-3 11-10L10-4Q7 .5 0 .5Q-7 .5-10-4Z'),
        teeth: path('M-7-8V-2 M-3.5-6.5V-.2 M0-6V.5 M3.5-6.5V-.2 M7-8V-2'),
        dimples: path('M-12-8Q-12-10-10-11 M12-8Q12-10 10-11'),
        bow: path('M-1 7-8 4-7 13-1 10H1L7 13 8 4 1 7Z'),
        knot: path('M-2 6.7H2V10.5H-2Z')
    };
    function drawInkGrin(ctx, time, deployment, steering, shot) {
        const reduced = detailedShipMotion.matches;
        const phase = reduced ? 0 : time;
        const drift = Math.sin(phase * 3.7);
        const glimmer = .5 + .5 * Math.sin(phase * 5.5);
        ctx.save();
        bloom(ctx, 0, 10, 19 + deployment * 6, '#cc863c');
        const glove = alloy(ctx, 14, 6, 28, 19, '#fff0b9', '#e9b661', '#88512b');
        const black = alloy(ctx, -11, -26, 10, 20, '#4a3226', '#211716', '#090810');
        for (const side of [-1, 1]) {
            jet(ctx, side * 5.5, 17, 2.5, 8 + 11 * deployment + 2 * glimmer, '#d48b44', '#fff1c2');
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(deployment * 3, 0);
            ctx.rotate(-deployment * .25 + drift * .07 + side * steering * .045);
            paint(ctx, inkGrin.wing, glove, '#4e2920', 1.25);
            paint(ctx, inkGrin.wingTrim, black, '#ffe099', .75);
            paint(ctx, inkGrin.wingSeams, null, '#8e5a31', .72);
            disc(ctx, 13, 8, .85, '#ffd57e');
            ctx.restore();
        }
        paint(ctx, inkGrin.hull, black, '#a7784c', .9);
        paint(ctx, inkGrin.cowling, null, '#a7784c', .9);
        paint(ctx, inkGrin.horns, black, '#d4a465', 1.15);
        paint(ctx, inkGrin.hornGlints, null, '#ffdc8d', .7);
        paint(ctx, inkGrin.face, alloy(ctx, -8, -20, 6, 2, '#fff2bd', '#f0be69', '#b17238'), '#694228', .75);
        // The crescent pupils squash to a line for a quick cartoon blink.
        const blink = !reduced && phase % 4.2 > 4.06 ? .17 : 1;
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * 5.3, -14.4);
            ctx.scale(1, blink);
            paint(ctx, inkGrin.eye, '#241713');
            ctx.restore();
        }
        paint(ctx, inkGrin.grin, '#fff0bb', '#39251a', 1.15);
        paint(ctx, inkGrin.teeth, null, '#59371f', .7);
        paint(ctx, inkGrin.dimples, null, '#704428', .7);
        paint(ctx, inkGrin.bow, glove, '#694228', .8);
        if (shot > 0) bloom(ctx, 0, 8.5, 3 + shot * 4, '#efae60');
        paint(ctx, inkGrin.knot, '#fff0ac', '#88532c', .8);
        ctx.restore();
    }
    const inkGrinSuper = {
        wing: path('M8 1C16-4 22-17 37-20C34-14 38-10 33-6Q41-8 43-13C44-4 37 1 33 3Q37 3 40 0C39 9 30 13 26 17Q27 24 23 27Q21 21 20 17Q13 19 8 12Z'),
        ribs: path('M12 6Q26 2 35-15 M17 11Q30 9 37 2 M22 14Q27 13 30 10'),
        hull: path('M0-24C10-22 19-12 19-3Q18 9 11 17L8 26 3 20 0 23-3 20-8 26-11 17Q-18 9-19-3C-19-12-10-22 0-24Z'),
        horns: path('M-20-6C-29-14-26-25-26-34Q-21-24-13-26Q0-33 13-26Q21-24 26-34C26-25 29-14 20-6Q15 3 0 5Q-15 3-20-6Z'),
        glints: path('M-24-28Q-24-17-19-12 M24-28Q24-17 19-12'),
        mask: path('M0-19C-6-26-16-21-17-12C-20-4-12 5 0 6C12 5 20-4 17-12C16-21 6-26 0-19Z'),
        eyes: path('M-13-16Q-9-17-3-11Q-10-8-13-16Z M13-16Q9-17 3-11Q10-8 13-16Z'),
        grin: path('M-14-9Q0-1 14-9Q11 4 0 4Q-11 4-14-9Z'),
        teeth: path('M-9-6-8 1 M-5-4-5 3 M0-3V4 M5-4 5 3 M9-6 8 1')
    };
    function drawInkGrinSuper(ctx, time, steering, shot) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const sway = Math.sin(phase * 4.2);
        const pulse = .5 + .5 * Math.sin(phase * 7);
        const ink = alloy(ctx, -14, -26, 13, 20, '#65404d', '#2b1828', '#0b0710');
        const gold = alloy(ctx, -12, -22, 11, 7, '#fff0bc', '#e4a054', '#683146');
        ctx.save();
        bloom(ctx, 0, 2, 42 + 3 * pulse, '#b25b42');
        for (const side of [-1, 1]) {
            jet(ctx, side * 6.5, 20, 4, 18 + 5 * pulse, '#d46349', '#fff0bd');
            ctx.save();
            ctx.scale(side, 1);
            ctx.rotate(sway * .09 + side * steering * .07);
            paint(ctx, inkGrinSuper.wing, ink, '#d68859', 1.4);
            paint(ctx, inkGrinSuper.ribs, null, '#ab6558', .9);
            disc(ctx, 30 + sway * 2, 22 - sway, 1.6, '#e2a065');
            disc(ctx, 35 + sway * 2, 16 - sway, .85, '#ffd89e');
            ctx.restore();
        }
        paint(ctx, inkGrinSuper.hull, ink, '#b97056', 1.15);
        paint(ctx, inkGrinSuper.horns, ink, '#ecac69', 1.35);
        paint(ctx, inkGrinSuper.glints, null, '#ffe2a1', .85);
        paint(ctx, inkGrinSuper.mask, gold, '#ab6b50', .9);
        bloom(ctx, 0, -13, 12 + 2 * pulse, '#ff8447');
        paint(ctx, inkGrinSuper.eyes, '#fff3ba', '#9c473c', .95);
        paint(ctx, inkGrinSuper.grin, '#ffe9b3', '#260e1b', 1.35);
        paint(ctx, inkGrinSuper.teeth, null, '#5d2f32', .8);
        ctx.translate(0, 4);
        paint(ctx, inkGrin.bow, gold, '#613141', 1);
        bloom(ctx, 0, 8.5, 5 + pulse * 2 + shot * 5, '#ff9755');
        paint(ctx, inkGrin.knot, '#fff2bb', '#9c493b', .9);
        ctx.restore();
    }

    function drawInkGrinWithSuper(ctx, time, deployment, steering, shot) {
        if (deployment <= 0) return drawInkGrin(ctx, time, 0, steering, shot);
        if (deployment >= 1) return drawInkGrinSuper(ctx, time, steering, shot);
        ctx.save();
        ctx.globalAlpha *= 1 - deployment;
        drawInkGrin(ctx, time, deployment, steering, shot);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha *= deployment;
        drawInkGrinSuper(ctx, time, steering, shot);
        ctx.restore();
    }

    const models = new Map([
        ['winter_owl', drawPolarOwl],
        ['winter_ruby_comet', drawRubyComet],
        ['winter_ink_grin', drawInkGrinWithSuper],
        ['winter_chimes', drawChimes],
        ['garland_viper', drawGarlandViper],
        ['candy_viper', drawCandyViper],
        ['winter_courier', drawFrostManta],
        ['star_sleigh', drawStarSleigh],
        ['festive_spruce', drawFestiveSpruce],
        ['santa_scout', drawSantaScout],
        ['gift_box', drawGiftBox]
    ]);
    for (const [id, draw] of models) detailedShipModels.set(id, draw);
    for (const config of winterFlightModels) detailedShipModels.set(config.id, makeWinterFlightModel(config));
})();
