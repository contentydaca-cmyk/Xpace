const bossRushEffects = (() => {
    const turn = Math.PI * 2;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const accents = {
        fan: '#c077ff',
        crossfire: '#ffb372',
        splitBeam: '#ff726d',
        focusBeam: '#ff5daa',
        collapse: '#8778ff',
        pincer: '#bf84ff',
        prismBeam: '#e292ff', tidalSweep: '#46e4ff', lockOn: '#ff9258',
        syncopation: '#ff8eca', echoMines: '#d887ff',
        solarSweep: '#ff9058', corona: '#ffd367',
        eventHorizon: '#80c6ff', voidGrid: '#8e9bff',
        refraction: '#da92ff', crystalRain: '#b2a1ff',
        undertow: '#64bcff', waveBreak: '#72fff0',
        bastion: '#ffcb70', verdict: '#ff9366'
    };

    function drawBeam(ctx, zone, height, warning, charge, release, motion) {
        const half = zone.w / 2;
        const accent = accents[zone.attack] || zone.color;
        const focus = zone.attack === 'focusBeam';
        const flash = (1 - release) ** 2;
        const edge = warning ? zone.color : zone.light;
        ctx.translate(zone.x, 0);

        const light = ctx.createLinearGradient(-half, 0, half, 0);
        light.addColorStop(0, accent + (warning ? '43' : 'bd'));
        light.addColorStop(0.13, zone.color + (warning ? '12' : '45'));
        light.addColorStop(0.5, (warning ? accent : zone.light) + (warning ? '3c' : focus ? 'd8' : 'b8'));
        light.addColorStop(0.87, zone.color + (warning ? '12' : '45'));
        light.addColorStop(1, accent + (warning ? '43' : 'bd'));
        ctx.fillStyle = light;
        ctx.fillRect(-half, 0, zone.w, height);

        // The rails stay fixed at the actual damage boundary through both phases.
        ctx.strokeStyle = '#25101f';
        ctx.lineWidth = 4;
        ctx.strokeRect(-half, -4, zone.w, height + 8);
        ctx.strokeStyle = edge;
        ctx.lineWidth = warning ? 1.6 : 2.4;
        if (warning) ctx.setLineDash([9, 6]);
        ctx.strokeRect(-half, -4, zone.w, height + 8);
        ctx.setLineDash([]);

        if (warning) {
            const reach = height * charge;
            ctx.fillStyle = zone.light + 'bd';
            const rails = focus ? [0] : [-half * 0.45, half * 0.45];
            for (const x of rails) ctx.fillRect(x - 1, 0, 2, reach);
            ctx.fillRect(-half, reach - 1, zone.w, 2);
        } else {
            ctx.fillStyle = zone.light + 'df';
            const width = (focus ? 4 : 2) + flash * 5;
            ctx.fillRect(-width / 2, 0, width, height);
        }

        const pitch = Math.max(43, height / 23);
        const offset = motion * pitch * (warning ? 0.75 : 2.6) % pitch;
        const inset = half * (warning ? 0.65 - charge * 0.23 : 0.76);
        ctx.strokeStyle = (warning ? edge : accent) + (warning ? '90' : 'c0');
        ctx.lineWidth = warning ? 1.25 : 2;
        ctx.beginPath();
        for (let y = offset - pitch; y <= height + pitch; y += pitch) {
            if (focus) {
                ctx.moveTo(-inset, y - 6);
                ctx.lineTo(0, y + 6);
                ctx.lineTo(inset, y - 6);
            } else {
                const direction = zone.side ?? 1;
                ctx.moveTo(-inset, y - 7 * direction);
                ctx.lineTo(0, y);
                ctx.lineTo(inset, y - 7 * direction);
            }
        }
        ctx.stroke();
    }

    function drawField(ctx, zone, warning, charge, release, motion) {
        const { r, inner = 0 } = zone;
        const accent = accents[zone.attack] || zone.color;
        const pincer = zone.attack === 'pincer';
        const flash = (1 - release) ** 2;
        ctx.translate(zone.x, zone.y);

        const light = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        light.addColorStop(0, warning ? accent + '34' : '#171340b5');
        light.addColorStop(0.56, (pincer ? accent : zone.color) + (warning ? '16' : '66'));
        light.addColorStop(0.9, (pincer ? zone.color : accent) + (warning ? '53' : 'ab'));
        light.addColorStop(1, zone.color + (warning ? '48' : '83'));
        ctx.fillStyle = light;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, turn);
        if (inner) {
            ctx.moveTo(inner, 0);
            ctx.arc(0, 0, inner, 0, turn);
        }
        ctx.fill('evenodd');
        ctx.strokeStyle = '#13152d';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = warning ? zone.color : zone.light;
        ctx.lineWidth = warning ? 1.7 : 2.6;
        if (warning) ctx.setLineDash([8, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        if (warning) {
            ctx.strokeStyle = zone.light + 'de';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, r - 6, -Math.PI / 2, turn * charge - Math.PI / 2);
            ctx.stroke();
        }

        if (inner) {
            // Do not tint the safe core. Animate only within the marked ring.
            const sweepR = inner + (r - inner) * (warning ? 1 - charge * 0.8 : 0.2 + release * 0.65);
            ctx.strokeStyle = accent;
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const angle = i * turn / 6 + motion * 2;
                ctx.moveTo(Math.cos(angle) * sweepR, Math.sin(angle) * sweepR);
                ctx.arc(0, 0, sweepR, angle, angle + 0.52);
            }
            ctx.stroke();
            return;
        }
        const span = pincer ? 1.03 : 0.58;
        const segments = pincer ? 2 : 5;
        const radius = r * (warning ? 0.80 - charge * 0.41 : 0.34 + release * 0.57);
        const spin = pincer ? zone.side * motion : -motion * 1.5;
        const origin = pincer && zone.side > 0 ? Math.PI : 0;
        ctx.strokeStyle = accent;
        ctx.lineWidth = warning ? 2 : 3 + flash * 2;
        ctx.beginPath();
        for (let i = 0; i < segments; i++) {
            const a = i * turn / segments + spin + origin;
            ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
            ctx.arc(0, 0, radius, a, a + span);
        }
        ctx.stroke();

        ctx.strokeStyle = warning ? zone.color + 'bf' : zone.light;
        ctx.lineWidth = 1.6;
        const aperture = warning ? 11 - 5 * charge : 4 + 8 * flash;
        ctx.rotate(pincer ? Math.PI / 4 : spin);
        ctx.beginPath();
        ctx.moveTo(0, -aperture);
        ctx.lineTo(aperture, 0);
        ctx.lineTo(0, aperture);
        ctx.lineTo(-aperture, 0);
        ctx.closePath();
        ctx.stroke();
    }

    function drawVolleyWarning(ctx, zone, charge) {
        const accent = accents[zone.attack] || zone.color;
        ctx.translate(zone.x, zone.y);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        for (const spread of zone.angles) {
            const angle = Math.max(-1.28, Math.min(1.28, spread));
            const dx = Math.sin(angle), dy = Math.cos(angle);
            const length = 28 + charge * 64;
            ctx.moveTo(dx * 9, dy * 9);
            ctx.lineTo(dx * length, dy * length);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = accent + '4a';
        ctx.beginPath();
        ctx.arc(0, 0, 6 + charge * 6, 0, turn);
        ctx.fill();
        ctx.strokeStyle = zone.light;
        ctx.beginPath();
        ctx.arc(0, 0, 10 + charge * 7, -Math.PI / 2, turn * charge - Math.PI / 2);
        ctx.stroke();
    }

    return {
        drawHazard(ctx, zone, width, height) {
            const warning = zone.warning > 0;
            const charge = 1 - zone.warning / zone.warningTime;
            const release = zone.activeDuration ? 1 - zone.activeTime / zone.activeDuration : 0;
            const elapsed = zone.warningTime - zone.warning + zone.activeDuration - zone.activeTime;
            const motion = reducedMotion.matches ? 0 : elapsed;
            ctx.save();
            if (zone.type === 'volley') {
                drawVolleyWarning(ctx, zone, charge);
            } else if (zone.type === 'beam') {
                if (zone.horizontal) {
                    ctx.transform(0, 1, 1, 0, 0, 0);
                } else if (zone.slope) {
                    ctx.transform(1, 0, zone.slope, 1, -zone.slope * height / 2, 0);
                }
                drawBeam(ctx, zone, zone.horizontal ? width : height, warning, charge, release, motion);
            } else {
                drawField(ctx, zone, warning, charge, release, motion);
            }
            ctx.restore();
        },

        drawShot(ctx, shot) {
            const { x, y, vx, vy, r, color, light, rushAttack } = shot;
            const accent = accents[rushAttack] || color;
            const fan = rushAttack === 'fan';
            const pincer = rushAttack === 'pincer';
            const trailLength = r * (fan ? 3.6 : 4.7);
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(Math.atan2(vy, vx) - Math.PI / 2);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            const trail = ctx.createLinearGradient(0, -trailLength, 0, 0);
            trail.addColorStop(0, accent + '00');
            trail.addColorStop(0.68, accent + 'a0');
            trail.addColorStop(1, color);
            ctx.strokeStyle = trail;
            ctx.lineWidth = r * (fan ? 0.38 : 0.32);
            ctx.beginPath();
            if (fan) {
                ctx.moveTo(-r * 0.9, -r * 1.9);
                ctx.quadraticCurveTo(0, -r * 0.6, r * 0.9, -r * 1.9);
                ctx.moveTo(0, -r * 0.45);
                ctx.lineTo(0, -trailLength);
            } else {
                for (const side of [-1, 1]) {
                    ctx.moveTo(side * r * 0.63, -r * 0.2);
                    ctx.quadraticCurveTo(side * r * (pincer ? 1.5 : 0.6), -trailLength * 0.45,
                        side * r * (pincer ? 0.9 : 0.1), -trailLength);
                }
            }
            ctx.stroke();

            const shell = ctx.createLinearGradient(-r, 0, r, 0);
            shell.addColorStop(0, accent);
            shell.addColorStop(0.52, light);
            shell.addColorStop(1, color);
            ctx.fillStyle = shell;
            ctx.strokeStyle = '#22102e';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            if (fan) {
                ctx.ellipse(0, 0, r, r * 0.83, 0, 0, turn);
            } else {
                ctx.moveTo(0, r);
                ctx.lineTo(r * 0.81, r * 0.07);
                ctx.lineTo(r * 0.56, -r * 0.65);
                ctx.lineTo(0, pincer ? -r * 0.3 : -r);
                ctx.lineTo(-r * 0.56, -r * 0.65);
                ctx.lineTo(-r * 0.81, r * 0.07);
                ctx.closePath();
            }
            ctx.stroke();
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            if (fan) ctx.arc(0, 0, r * 0.61, 0.16, Math.PI - 0.16);
            else {
                ctx.moveTo(0, -r * 0.13);
                ctx.lineTo(0, r * 0.57);
            }
            ctx.stroke();
            ctx.restore();
        }
    };
})();
