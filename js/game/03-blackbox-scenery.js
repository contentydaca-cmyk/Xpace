/* Flight above the fog. The distant skyline is baked once per sector.
   Cloud banks approach the camera at different depths on the simulation clock. */
(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const colors = ['#7eafbc', '#a69aca', '#74b6b1', '#b69ba8', '#b68eb7', '#8eb8cf'];
    const noise = n => {
        const value = Math.sin(n * 78.17 + 3.28) * 43758.54;
        return value - Math.floor(value);
    };

    function cloudSprite(seed, hue) {
        const sprite = document.createElement('canvas');
        sprite.width = 320;
        sprite.height = 112;
        const ctx = sprite.getContext('2d');
        // Offset billows with pale upper rims and shaded, dissolving undersides.
        ctx.scale(1.75, 1);
        for (let i = 0; i < 53; i++) {
            const n = seed + i * 5;
            const x = 25 + noise(n) * 132;
            const envelope = Math.sin((x - 25) / 132 * Math.PI);
            const y = 55 + (noise(n + 1) - .5) * 29 * envelope;
            const r = 9 + (8 + 19 * envelope) * noise(n + 2);
            const g = ctx.createRadialGradient(x, y, 0, x, y, r);
            const light = i % 4 ? 61 : 32;
            g.addColorStop(0, 'hsla(' + hue + ',21%,' + light + '%,.34)');
            g.addColorStop(.52, 'hsla(' + hue + ',22%,' + (light - 8) + '%,.18)');
            g.addColorStop(1, 'hsla(' + hue + ',22%,35%,0)');
            ctx.fillStyle = g;
            ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
        }
        return sprite;
    }

    function build(game, scene, w, h, leg, red, mobile) {
        Object.assign(scene, { w, h, leg, red, mobile, tick: -1 });
        const scale = Math.min(1, (mobile ? 800 : 1550) / Math.max(w, h));
        scene.sky.width = Math.max(1, Math.round(w * scale));
        scene.sky.height = Math.max(1, Math.round(h * scale));
        const ctx = scene.sky.getContext('2d', { alpha: false });
        ctx.setTransform(scene.sky.width / w, 0, 0, scene.sky.height / h, 0, 0);
        game.bakeBlackboxCity(ctx, scene, red ? '#cd667f' : colors[leg]);
        const fog = ctx.createLinearGradient(0, h * .37, 0, h);
        fog.addColorStop(0, 'rgba(107,106,131,0)');
        fog.addColorStop(.13, red ? '#585061' : '#505469');
        fog.addColorStop(.32, red ? '#393044' : '#333749');
        fog.addColorStop(.68, '#242739');
        fog.addColorStop(1, '#161b2b');
        // Save the atmospheric veil separately so its fringe also covers window fires.
        scene.mist = fog;
        scene.banks = Array.from({ length: mobile ? 35 : 52 }, (_, i) => ({
            lane: (i % 7 - 3 + noise(i + leg * 89) * .85 - .425) / 3,
            phase: (Math.floor(i / 7) + noise(i + 37)) / Math.ceil((mobile ? 35 : 52) / 7),
            size: .8 + noise(i + 57) * .65,
            image: scene.clouds[i % scene.clouds.length]
        }));
        scene.frame.width = mobile ? scene.sky.width : 1;
        scene.frame.height = mobile ? scene.sky.height : 1;
        if (mobile) scene.frameCtx.setTransform(scene.frame.width / w, 0, 0, scene.frame.height / h, 0, 0);
    }

    function paint(game, ctx, scene, t) {
        const { w, h } = scene;
        ctx.save();
        ctx.drawImage(scene.sky, 0, 0, w, h);
        game.animateBlackboxCity(ctx, scene, t);
        ctx.fillStyle = scene.mist;
        ctx.fillRect(0, h * .37, w, h * .63);
        for (const bank of scene.banks) {
            const p = (bank.phase + t * (scene.red ? .085 : .066)) % 1;
            const depth = p * p;
            const x = w * (.5 + bank.lane * (.44 + .34 * depth)) + w * .019 * Math.sin(t * .21 + bank.phase * 17);
            const y = h * (.437 + .69 * depth);
            const width = w * (.24 + depth * .49) * bank.size;
            const height = h * (.047 + depth * .34) * bank.size;
            const left = x - width / 2, top = y - height / 2;
            const opacity = Math.min(1, p * 13, (1 - p) * 9) * (.44 + depth * .29);
            if (top >= h || left >= w || left + width <= 0 || opacity < 1 / 255) continue;
            ctx.globalAlpha = opacity;
            ctx.drawImage(bank.image, left, top, width, height);
        }
        ctx.restore();
    }

    defineNeonDriftGameMethods({
        drawBlackboxBackground(ctx) {
            const { width: w, height: h, blackbox: { leg, red } } = this;
            if (w <= 0 || h <= 0) return;
            const mobile = Boolean(this.isCoarseDevice);
            const scene = this.blackboxBackdrop || (this.blackboxBackdrop = {
                sky: document.createElement('canvas'),
                frame: document.createElement('canvas'),
                clouds: [cloudSprite(79, 224), cloudSprite(231, 251), cloudSprite(416, 215)]
            });
            scene.frameCtx ??= scene.frame.getContext('2d', { alpha: false });
            if (scene.w !== w || scene.h !== h || scene.leg !== leg || scene.red !== red || scene.mobile !== mobile) {
                build(this, scene, w, h, leg, red, mobile);
            }
            const t = reducedMotion.matches ? 0 : this.runTime;
            if (!mobile) return paint(this, ctx, scene, t);
            const tick = Math.floor(t * 30);
            if (scene.tick !== tick) {
                paint(this, scene.frameCtx, scene, t);
                scene.tick = tick;
            }
            ctx.drawImage(scene.frame, 0, 0, w, h);
        }
    });
})();
