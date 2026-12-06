// Rush hulls keep their armor over the existing core and wing collision zones.
const bossRushArt = (() => {
    const turn = Math.PI * 2;
    const impactDuration = 0.34;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function path(ctx, points) {
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
        ctx.closePath();
    }

    function armor(ctx, boss, points, tone = boss.dark) {
        const metal = ctx.createLinearGradient(-18, -38, 22, 39);
        metal.addColorStop(0, boss.light);
        metal.addColorStop(0.13, boss.trim);
        metal.addColorStop(0.43, tone);
        metal.addColorStop(0.56, '#101322');
        metal.addColorStop(1, '#222136');
        path(ctx, points);
        ctx.fillStyle = metal;
        ctx.strokeStyle = '#090b16';
        ctx.lineWidth = 2.8;
        ctx.fill();
        ctx.stroke();
        if (boss.armorFlash) {
            ctx.fillStyle = boss.armorFlash;
            ctx.fill();
        }
        ctx.strokeStyle = boss.trim;
        ctx.lineWidth = 0.75;
        ctx.stroke();
    }

    function trace(ctx, color, points, weight = 1.6) {
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
        ctx.strokeStyle = color;
        ctx.lineWidth = weight;
        ctx.stroke();
    }

    function lens(ctx, boss, x, y, rx, ry, spin = 0, power = 1) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(spin);
        ctx.scale(1, ry / rx);
        const glow = ctx.createRadialGradient(-rx * 0.18, -rx * 0.24, 0, 0, 0, rx);
        glow.addColorStop(0, '#fff');
        glow.addColorStop(0.3, boss.light);
        glow.addColorStop(0.68, boss.color);
        glow.addColorStop(1, boss.dark);
        ctx.shadowColor = boss.color;
        ctx.shadowBlur = 9 * power;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function mirrored(ctx, drawSide) {
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            drawSide();
            ctx.restore();
        }
    }

    function resonator(ctx, boss, { power, charge, motion, attack }) {
        const split = attack === 'crossfire' ? charge : 0;
        armor(ctx, boss, [[-49,-8],[-25,-24],[25,-24],[49,-8],[43,12],[17,22],[-17,22],[-43,12]], '#302145');
        mirrored(ctx, () => {
            const spread = Math.sin(motion * 2.8) * 0.045 + split * 0.13;
            ctx.translate(29, -7);
            ctx.rotate(spread);
            ctx.translate(-29, 7);
            armor(ctx, boss, [[23,-9],[43,-23],[69,-26],[81,-14],[79,9],[66,24],[53,24],[43,36],[35,33],[36,19],[49,7],[47,-4],[34,2]], '#552957');
            armor(ctx, boss, [[43,-17],[66,-20],[76,-12],[72,-5],[59,-9],[48,-5],[39,-1]], '#b14d83');
            armor(ctx, boss, [[55,3],[72,0],[69,12],[59,21],[48,21]], '#352748');
            trace(ctx, boss.light, [[45,-15],[66,-17],[73,-11]], 1.2);
            trace(ctx, boss.color, [[71,6],[65,14],[56,19]], 2.4);
            for (let i = 0; i < 3; i++) {
                trace(ctx, i === Math.floor(motion * 5) % 3 ? boss.light : boss.trim,
                    [[53 + i * 5, 6],[50 + i * 5, 12]], 1.5);
            }
            lens(ctx, boss, 41, 26, 3.6 + split * 2, 7, 0.52, power);
        });
        armor(ctx, boss, [[0,-38],[11,-32],[25,-12],[22,12],[10,32],[0,38],[-10,32],[-22,12],[-25,-12],[-11,-32]], '#682750');
        armor(ctx, boss, [[0,-25],[16,-11],[12,6],[0,19],[-12,6],[-16,-11]], '#301b37');
        lens(ctx, boss, 0, -5, 7 + charge * 2, 11, 0, power);
        trace(ctx, boss.light, [[-7,24],[0,29],[7,24]], 1.5);
    }

    function helios(ctx, boss, { power, motion, charge, attack }) {
        const split = attack === 'splitBeam' ? charge : 0;
        mirrored(ctx, () => {
            const deploy = split * 4 + Math.sin(motion * 2.5) * 1.8;
            armor(ctx, boss, [[22,-15],[59,-21],[68,-9],[62,12],[21,15]], '#482d2c');
            ctx.translate(deploy, 0);
            armor(ctx, boss, [[39,-29],[66,-35],[79,-21],[78,11],[63,33],[43,29],[51,15],[61,6],[64,-8],[52,-14],[41,-13]], '#8b5440');
            armor(ctx, boss, [[54,-26],[65,-29],[73,-19],[72,-5],[65,-10],[63,-17],[51,-19]], '#b66e42');
            armor(ctx, boss, [[65,9],[73,0],[69,17],[61,27],[49,25],[55,19]], '#56362e');
            trace(ctx, boss.light, [[55,-24],[65,-26],[70,-20]], 1.4);
            trace(ctx, boss.color, [[68,10],[63,19],[56,23]], 2.3);
            lens(ctx, boss, 53, 14, 5 + split * 2, 4, -0.4, power + split);
        });
        ctx.save();
        ctx.rotate(motion * 0.55);
        for (let i = 0; i < 6; i++) {
            ctx.save();
            ctx.rotate(i * turn / 6);
            armor(ctx, boss, [[-14,-27],[-10,-37],[8,-37],[16,-29],[12,-23],[-9,-23]], '#a05c37');
            trace(ctx, boss.color, [[-8,-32],[7,-32],[11,-28]], 1.5);
            ctx.restore();
        }
        ctx.restore();
        ctx.strokeStyle = boss.trim;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, turn);
        ctx.stroke();
        armor(ctx, boss, [[0,-24],[18,-12],[21,8],[10,24],[0,33],[-10,24],[-21,8],[-18,-12]], '#583532');
        lens(ctx, boss, 0, 1, 10 + (charge - split) * 4, 12, 0, power);
        trace(ctx, boss.light, [[-8,17],[0,24],[8,17]], 1.7);
    }

    function nullHull(ctx, boss, { power, motion, charge, attack }) {
        const pincer = attack === 'pincer' ? charge : 0;
        mirrored(ctx, () => {
            ctx.translate(2 + Math.sin(motion * 2.6) * 2 + pincer * 4, -3 * pincer);
            armor(ctx, boss, [[21,-10],[42,-29],[65,-41],[78,-44],[84,-35],[77,-20],[61,-12],[56,2],[62,12],[50,24],[38,20],[29,8],[37,-6],[44,-16]], '#214d63');
            armor(ctx, boss, [[47,-24],[67,-37],[76,-38],[72,-29],[56,-20],[49,-10],[41,-9]], '#326b7d');
            armor(ctx, boss, [[45,-1],[53,-7],[55,4],[57,12],[49,18],[42,14],[38,7]], '#423069');
            trace(ctx, boss.light, [[43,-16],[55,-26],[70,-34]], 1.4);
            trace(ctx, boss.color, [[75,-26],[62,-16],[58,-8]], 2.3);
            lens(ctx, boss, 49, 8, 3.6 + pincer * 2, 7, 0.62, power);
        });
        armor(ctx, boss, [[0,-47],[14,-28],[24,-9],[17,13],[10,18],[7,34],[0,47],[-7,34],[-10,18],[-17,13],[-24,-9],[-14,-28]], '#254357');
        armor(ctx, boss, [[0,-33],[13,-14],[12,4],[0,24],[-12,4],[-13,-14]], '#332857');
        trace(ctx, '#b9a6ff', [[-8,-19],[0,-29],[8,-19]], 1.5);
        lens(ctx, boss, 0, -3, 5 + charge * 3, 15, 0, power);
        trace(ctx, boss.color, [[-7,15],[0,26],[7,15]], 1.8);
    }

    function prism(ctx, boss, { power, motion, charge, attack }) {
        const spin = motion * 0.72;
        const split = attack === 'prismBeam' ? charge : 0;
        ctx.save(); ctx.rotate(Math.sin(motion * 0.43) * 0.06);
        ctx.strokeStyle = boss.color + '55'; ctx.lineWidth = 5; ctx.shadowColor = boss.color; ctx.shadowBlur = 18;
        ctx.beginPath(); ctx.arc(0, 0, 47 + charge * 7, spin, spin + 4.8); ctx.stroke();
        ctx.shadowBlur = 0; ctx.restore();
        mirrored(ctx, () => {
            armor(ctx, boss, [[18,-10],[42,-31],[67,-26],[78,-8],[72,13],[55,28],[35,25],[27,10]], '#5d2a70');
            armor(ctx, boss, [[39,-20],[58,-19],[68,-9],[62,2],[49,7],[40,-2]], '#2e274c');
            trace(ctx, boss.light, [[43,-24],[58,-19],[68,-9]], 1.5);
            trace(ctx, boss.color, [[37,19],[51,22],[64,12]], 2.2);
            lens(ctx, boss, 55, 9, 4 + split * 3, 10, -0.25, power + split);
        });
        armor(ctx, boss, [[0,-39],[18,-20],[22,4],[13,28],[0,40],[-13,28],[-22,4],[-18,-20]], '#241b42');
        lens(ctx, boss, 0, -9, 9 + charge * 4, 16, 0, power);
        ctx.save(); ctx.rotate(-spin); trace(ctx, boss.light, [[-12,-25],[0,-34],[12,-25]], 1.4); ctx.restore();
        lens(ctx, boss, 0, 25, 4 + split * 3, 6, 0, power);
    }

    function leviathan(ctx, boss, { power, motion, charge, attack }) {
        const swell = Math.sin(motion * 1.1) * 3;
        const sweep = attack === 'tidalSweep' ? charge : 0;
        armor(ctx, boss, [[0,-31],[28,-25],[54,-12],[71,4],[56,22],[26,28],[0,35],[-26,28],[-56,22],[-71,4],[-54,-12],[-28,-25]], '#173b55');
        mirrored(ctx, () => {
            armor(ctx, boss, [[24,-8],[48,-23],[73,-19],[87,-4],[81,15],[63,27],[44,22],[35,8]], '#24566d');
            armor(ctx, boss, [[48,-16],[67,-14],[79,-4],[70,5],[53,3]], '#102633');
            trace(ctx, boss.color, [[45,-15],[62,-18],[79,-4],[70,7]], 2.4);
            lens(ctx, boss, 61, 15 + swell, 5 + sweep * 2, 3.5 + sweep * 3, 0.2, power + sweep);
        });
        armor(ctx, boss, [[0,-35],[15,-22],[20,-2],[13,20],[0,34],[-13,20],[-20,-2],[-15,-22]], '#0d283b');
        lens(ctx, boss, 0, -7, 10 + charge * 3, 8, motion * 0.2, power);
        ctx.strokeStyle = boss.light; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 7, 16 + charge * 5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
        for (let i = -1; i <= 1; i++) { lens(ctx, boss, i * 12, 24 + Math.abs(i) * 2, 3.2 + charge, 4.5, 0, power); }
    }

    function warden(ctx, boss, { power, motion, charge, attack }) {
        const lock = attack === 'lockOn' ? charge : 0;
        ctx.save(); ctx.rotate(Math.sin(motion * 0.55) * 0.035);
        armor(ctx, boss, [[0,-43],[22,-30],[34,-8],[28,17],[15,39],[0,48],[-15,39],[-28,17],[-34,-8],[-22,-30]], '#3b2e21');
        armor(ctx, boss, [[0,-34],[15,-21],[22,-2],[15,19],[0,31],[-15,19],[-22,-2],[-15,-21]], '#6b4a28');
        ctx.restore();
        mirrored(ctx, () => {
            armor(ctx, boss, [[22,-17],[48,-30],[69,-22],[79,-4],[70,11],[47,17],[31,5]], '#5b3a25');
            armor(ctx, boss, [[47,-20],[65,-15],[73,-4],[61,2],[48,-4]], '#2d2421');
            trace(ctx, boss.light, [[47,-21],[65,-15],[73,-4]], 1.5);
            lens(ctx, boss, 58, 2, 4 + lock * 3, 9 + lock * 2, -0.6, power + lock);
        });
        lens(ctx, boss, 0, -4, 8 + charge * 3, 13 + lock * 4, 0, power);
        ctx.strokeStyle = boss.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -4, 19 + lock * 7, -Math.PI * 0.82, Math.PI * 0.82); ctx.stroke();
        trace(ctx, boss.light, [[-9,24],[0,30],[9,24]], 1.7);
    }
    const hulls = { resonator, helios, prism, leviathan, warden, null: nullHull };
    const cracks = {
        resonator: [[[67,-18],[61,-14],[64,-9],[57,-5]], [[-58,9],[-54,12],[-57,17],[-62,19]], [[8,22],[4,17],[6,12],[2,7]]],
        helios: [[[67,-22],[62,-19],[63,-15],[56,-12]], [[-66,12],[-62,15],[-64,20],[-58,24]], [[14,7],[9,12],[12,17],[6,22]]],
        null: [[[72,-34],[66,-29],[61,-29],[57,-24]], [[-49,0],[-46,6],[-50,10],[-48,16]], [[8,-22],[5,-17],[8,-12],[4,-8]]],
        prism: [[[66,-19],[60,-16],[61,-11],[55,-7]], [[-55,14],[-49,12],[-45,17],[-41,17]], [[12,-10],[8,-5],[12,0],[7,8]]],
        leviathan: [[[76,-10],[70,-7],[71,-3],[65,1]], [[-65,13],[-62,17],[-56,16],[-51,19]], [[10,7],[5,11],[7,17],[2,22]]],
        warden: [[[65,-16],[61,-12],[63,-8],[57,-4]], [[-61,3],[-57,7],[-52,6],[-48,9]], [[12,15],[7,18],[8,23],[3,29]]]
    };
    const damageThresholds = [0.75, 0.45, 0.20];

    function drawCracks(ctx, boss) {
        const remaining = boss.hp / boss.maxHp;
        if (!(remaining <= damageThresholds[0])) return;

        ctx.save();
        ctx.lineJoin = 'round';
        for (const [stage, threshold] of damageThresholds.entries()) {
            if (remaining > threshold) break;
            const fracture = cracks[boss.id]?.[stage];
            if (!fracture) continue;
            trace(ctx, boss.color + 'b8', fracture, 2.8);
            trace(ctx, '#100b18', fracture, 1.4);
        }
        ctx.restore();
    }

    function drawImpact(ctx, boss, impact, still) {
        const { x, y, age } = impact;
        const progress = Math.min(1, age / impactDuration);
        const energy = (1 - progress) ** 1.65;
        const vent = still ? 0 : 1 - (1 - progress) ** 2;
        ctx.save();
        ctx.translate(x, y);
        ctx.globalCompositeOperation = 'lighter';
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 14 + 14 * vent);
        glow.addColorStop(0, '#fff6da');
        glow.addColorStop(0.22, '#ff9877');
        glow.addColorStop(1, '#ff355400');
        ctx.globalAlpha *= energy * 0.85;
        ctx.fillStyle = glow;
        ctx.fillRect(-28, -28, 56, 56);
        if (!still) {
            ctx.lineCap = 'round';
            ctx.strokeStyle = boss.light;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(0, 0, 4 + 31 * vent, 3 + 20 * vent, x * 0.011, 0, turn);
            ctx.stroke();
            const direction = Math.atan2(y, x) || Math.PI / 2;
            for (let i = 0; i < 10; i++) {
                const angle = direction + (i - 4.5) * 0.29;
                const distance = 3 + vent * (15 + (i * 13) % 28);
                const tail = 3 + (i % 4) * 2;
                const dx = Math.cos(angle), dy = Math.sin(angle);
                trace(ctx, i % 3 ? '#ff9e77' : boss.light,
                    [[dx * distance, dy * distance], [dx * (distance + tail), dy * (distance + tail)]],
                    i % 3 ? 1.35 : 2);
            }
        }
        ctx.restore();
    }

    return {
        hit(boss, x, y) {
            const dx = x - boss.x, dy = y - boss.y;
            const c = Math.cos(boss.tilt || 0), s = Math.sin(boss.tilt || 0);
            const impacts = boss.rushImpacts ??= [];
            impacts.push({ x: dx * c + dy * s, y: dy * c - dx * s, age: 0 });
            if (impacts.length > 5) impacts.shift();
        },
        update(boss, dt) {
            const impacts = boss.rushImpacts;
            if (!impacts) return;
            for (const impact of impacts) impact.age += dt;
            while (impacts.length && impacts[0].age >= impactDuration) impacts.shift();
        },
        draw(ctx, boss) {
            const still = reducedMotion.matches;
            const motion = still ? 0 : boss.age;
            const charge = Math.max(0, 1 - boss.attackTimer / 0.46);
            const recoil = (boss.volleyTimer || 0) / 0.24;
            const impacts = boss.rushImpacts || [];
            const impact = impacts[impacts.length - 1];
            const hit = impact ? Math.max(0, 1 - impact.age / 0.18) : 0;
            const kick = still ? 0 : hit ** 2;
            const power = 0.9 + Math.sin(motion * 5) * 0.12 + charge * 0.38 + recoil * 0.22;
            ctx.save();
            ctx.translate(boss.x, boss.y);
            ctx.rotate(still ? 0 : (boss.tilt || 0));
            if (!still) {
                ctx.translate(-Math.sign(impact?.x || 0) * 3 * kick, -4 * recoil - 5 * kick);
                ctx.rotate((impact?.x || 0) * 0.0013 * kick);
            }

            const halo = ctx.createRadialGradient(0, 0, 8, 0, 4, 105);
            halo.addColorStop(0, boss.color + '4d');
            halo.addColorStop(1, boss.color + '00');
            ctx.fillStyle = halo;
            ctx.fillRect(-105, -105, 210, 210);

            let armorFlash;
            if (hit > 0) {
                armorFlash = ctx.createRadialGradient(impact.x, impact.y, 0, impact.x, impact.y, 44);
                armorFlash.addColorStop(0, `rgba(255,223,185,${0.82 * hit})`);
                armorFlash.addColorStop(0.42, `rgba(255,68,92,${0.56 * hit})`);
                armorFlash.addColorStop(1, '#ff355400');
            }
            hulls[boss.id](ctx, armorFlash ? { ...boss, armorFlash } : boss, {
                power, charge, motion, attack: boss.attacks[boss.attackIndex % boss.attacks.length]
            });
            drawCracks(ctx, boss);
            for (const effect of impacts) drawImpact(ctx, boss, effect, still);
            ctx.restore();
        }
    };
})();
