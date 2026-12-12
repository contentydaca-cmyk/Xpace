// Procedural hulls shared by the flight renderer and inventory previews.
const detailedShipMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const detailedShipModels = (() => {
    const tau = Math.PI * 2;
    const frame = '#070915';
    const path = data => new Path2D(data);

    const swallow = {
        wing: path('M3-10 12-8 23-20 22-8 19 2 14 9 7 13 4 9Z'),
        plating: path('M6-6 12-5 21-16 20-6 16 3 11 7 7 7Z'),
        edge: path('M12-8 23-20 22-8 19 2 17 0 20-9 12-4Z'),
        feather: path('M15 2 21-3 17 8 12 13 12 8Z M12 9 15 9 11 15 8 17Z'),
        tail: path('M5 7 11 10 13 23 8 20 4 13Z'),
        tailEdge: path('M10 12 12 21 9 18 7 13Z'),
        veins: path('M8-2 13-1 19-8 M8 5 12 5 16 1 M12 11 15 8'),
        hull: path('M0-23 5-15 8-5 7 7 5 13 0 17-5 13-7 7-8-5-5-15Z'),
        chin: path('M0-21 4-14 5-8 3-11 0-16-3-11-5-8-4-14Z M-7 1-4 5-3 12 0 15 3 12 4 5 7 1 6 10 0 16-6 10Z'),
        visor: path('M0-13 4-7 4-1 0 3-4-1-4-7Z'),
        glass: path('M0-11 2.5-6 2-3-1-1-2.5-5Z'),
        outlets: path('M-8 10H-3L-4 15-7 15Z M3 10H8L7 15H4Z')
    };

    const atlas = {
        tread: path('M11-15 17-19 22-15 23-9V14L20 20 14 20 10 15Z'),
        treadBed: path('M16-16 20-16 22-12V15L19 18H15L14 14V-12Z'),
        shoulder: path('M9-14 15-17 19-12 17-4 13 0 9-3Z M11 4 16 2 19 8 18 15 14 18 10 14Z'),
        cuts: path('M12-12 15-14 17-12 M12 12 15 10 17 12'),
        hull: path('M-8-22H8L12-17 15-8V11L9 21H-9L-15 11V-8L-12-17Z'),
        deck: path('M-8-21H8L11-17 7-12H-7L-11-17Z M-14 8-10 6-8 13-4 16H4L8 13 10 6 14 8 12 14 8 19H-8L-12 14Z'),
        ribs: path('M-11-12-13-8V0 M11-12 13-8V0 M-5 17H5 M-7 19H7'),
        socket: path('M-7-11H7L11-6V6L7 12H-7L-11 6V-6Z'),
        shutter: path('M-2-9 3-9 6-6 2-5 0-4-2-5Z')
    };

    const needle = {
        hull: path('M0-25 5-13 7-2 5 11 2 23H-2L-5 11-7-2-5-13Z'),
        struts: path('M-5-4-12 1-15 5-12 9-7 7-4 10H4L7 7 12 9 15 5 12 1 5-4Z'),
        facets: path('M0-24 4-13 2-7H-2L-4-13Z M-6 0-3-3-3 11 0 17-2 21-5 11Z M6 0 3-3 3 11 0 17 2 21 5 11Z'),
        obsidian: path('M-4-10-1-7-2-2-6 0Z M4-10 1-7 2-2 6 0Z M-3 10H3L0 19Z'),
        highlights: path('M0-23V-13 M-5 5-4 10 M5 5 4 10'),
        cradle: path('M-2-6 2-6 4.5-2 3 4 0 7-3 4-4.5-2Z')
    };

    const manta = {
        fin: path('M-2-6Q4-13 15-11L20-5 18 1Q11 9 0 12L-4 6Z'),
        finInset: path('M-1-5Q7-12 15-9L17-5 15 0Q9 5 1 8Z'),
        finVeins: path('M-1 1Q5-4 14-5 M3 4Q8 3 15 0 M6-2 8 2 8 5'),
        finRim: path('M1-8Q8-13 15-11L20-5 18 1Q11 9 4 10'),
        tip: path('M-3-6Q3-5 9-2L12 2Q6 1 3 5L-2 6Z'),
        tipVein: path('M-2-4Q2-4 9 0 M-1 4 3 2'),
        body: path('M0-21C7-17 10-9 9 0Q8 8 3 12L2 21 0 23-3 21-3 13Q-8 9-9 0C-10-9-7-17 0-21Z'),
        shell: path('M0-19Q8-13 7-3 6 5 0 10-6 5-7-3-8-13 0-19Z'),
        ionSpine: path('M0-16V8 M0-9-5-4-5 2 M0-9 5-4 5 2 M0 2-3 6-2 12 M0 2 3 6 2 12'),
        crescent: path('M-4-10Q0-17 4-10 M-5 3Q-3 8 0 9 3 8 5 3')
    };

    const jackal = {
        skeleton: path('M4-11 12-10 17-16 21-11 21 10 16 17 9 14 5 10Z'),
        nacelle: path('M12-16 17-20 21-15 22-3 20 7 16 12 10 7 9-5Z'),
        bevel: path('M12-16 17-20 21-15 19-12 17-16 13-12 11-6 9-5Z M20 0 21-6 22-3 20 7 16 12 13 10 17 7Z'),
        rails: path('M14-12H19V4L17 8H14L12 5V-7Z'),
        weapon: path('M15-22 16-25H18L19-22V-5H15Z'),
        barrel: path('M16.5-22V-12 M18-21V-16'),
        seams: path('M10 3 13 5 M13 9 16 9 M19-9V-5'),
        hull: path('M0-22 6-17 8-9 8 6 5 14 0 17-5 14-8 6-8-9-6-17Z'),
        chest: path('M0-21 5-16 6-9 3-6H-3L-6-9-5-16Z M-7 0-3 2H3L7 0 6 9 3 13H-3L-6 9Z'),
        visor: path('M-4-12-1-14H1L4-12 3-8 0-7-3-8Z'),
        exhaust: path('M11 8 16 9 19 8 18 15 16 18H13L11 15Z')
    };

    const comet = {
        tail: path('M-3-2 4 0 8 6 7 13 1 19-5 18-2 12-5 5Z'),
        tailFoil: path('M-1 0 4 2 6 6 5 12 0 16-3 17 1 10-3 4Z'),
        tailSeam: path('M1 1 3 6 2 12-1 15 M2 12 5 9'),
        hull: path('M-14 9Q-24 0-17-12-11-23 2-22 12-24 17-15 23-5 14 5 5 16-6 15Z'),
        rim: path('M-17-12Q-11-23 2-22 12-24 17-15L16-10Q13-18 6-18-9-20-15-9Z M-18 4Q-8 16 6 10L11 6Q4 17-6 15-15 14-18 4Z'),
        deck: path('M-14-11Q-9-19 2-17 12-19 14-11 17-4 10 4 3 11-8 9-17 6-17-1Z'),
        insert: path('M5-15 11-15Q16-9 13-3L10 0 9-5Z M-16-6-12-3-10 5-13 5Q-17 2-16-6Z'),
        well: path('M-10-10Q-5-16 3-13 10-10 8-3 6 4-2 5-10 5-12-2-13-6-10-10Z'),
        seams: path('M-12 7-7 10-2 10 M7 9 13 4 16-1 M-14-13-11-16-6-18')
    };

    const volcanic = {
        bridge: path('M6-10 17-6 20 5 11 11 5 7Z'),
        pod: path('M12-19H20L24-14V8L20 13 20 18H11V13L9 9V-13Z'),
        rail: path('M20-18 24-14V8L20 12V8L21 5V-11L18-15Z'),
        podCap: path('M12-17H19L21-13 19-9H11V-12Z'),
        shield: path('M12-7H19L20-4V5L17 8H11V-4Z'),
        shieldRim: path('M12-7H19L20-4 M11 5V-4L12-6'),
        shutters: path('M12 7H19L18 13H11Z'),
        fins: path('M12 8.5H18.5 M11.7 10.4H18.1 M11.4 12.3H17.7'),
        nozzle: path('M11 13H20V17.5H11Z'),
        throat: path('M12.3 14.5H18.7L18 17H13Z'),
        hull: path('M-5-24H5L10-17 11-8 8-2 9 10 5 16H-5L-9 10-8-2-11-8-10-17Z'),
        tiles: path('M-4.5-22.5H4.5L7-19H-7Z M-9-16H-6L-7-5-9-7Z M6-16H9L9-7 7-5Z'),
        roof: path('M-6.5-4H6.5L7.5 8 4.5 13H-4.5L-7.5 8Z'),
        roofRim: path('M-6-3H6 M-6 7-4.2 11H4.2L6 7'),
        cockpit: path('M-5.8-17H5.8L7.3-11 5.6-6H-5.6L-7.3-11Z'),
        glass: path('M-4.6-15.6H4.6L5.8-11 4.7-7.5H-4.7L-5.8-11Z'),
        glassGlint: path('M-4.5-15.3H2.8L-2.7-11H-5.7Z'),
        glassFrame: path('M0-15.8V-7.2 M-5.9-10.8H5.9'),
        stencil: path('M-4.5-1-2.8 4.5-1-1 M0.9-1H4.8L2.2 4.5'),
        stripes: path('M12.8-5.8H15L19 0.1V3.4Z M11.8-3.7 18 5.2 16.2 6.9 11.8 0.5Z')
    };

    const volcanicBoost = {
        mount: path('M16-9 29-4 28 9 21 16 14 11Z'),
        radiator: path('M23-9 29-15 33-12 32 5 27 14 22 11 24 4Z'),
        radiatorFace: path('M27.2-10 30-12.2 31.4-10.7 30.3 3.8 27.1 10.7 24.5 9.3 26.3 3Z'),
        radiatorSlots: path('M27.4-7H30 M27-4H29.8 M26.6-1H29.5 M26 2H29.2 M25.3 5H28'),
        rail: path('M11-17 14-23H19L22-17 21-13H12Z'),
        shield: path('M11-7 14-10H20L21-5 19 3 16 7H11Z'),
        shieldRim: path('M11-6.5 14-9H19 M12 5.8H15.5L18.8 2.1'),
        prow: path('M-4-30H4L8-26 9-20 13-15 10-7 8-12 6-22H-6L-8-12-10-7-13-15-9-20-8-26Z'),
        prowEdges: path('M-7.2-25.5-3.5-29H3.5L7.2-25.5 M-10.9-14.5-8.3-19 M10.9-14.5 8.3-19'),
        spine: path('M-7-5-4-3 0-4 4-3 7-5 7.6 8 4.5 14H-4.5L-7.6 8Z')
    };

    const boostDetails = {
        swallowFeathers: path('M13 7 20 4 18 13 12 20 13 13 9 16Z'),
        swallowVanes: path('M13 12 17 8 M12 16 15 13'),
        atlasTrackRim: path('M19-16 21-13V14L18 18'),
        mantaFinTip: path('M0 0Q5-8 15-5L13 1Q8 5 0 6Z'),
        mantaFinSpine: path('M1 4Q7 0 12-2'),
        jackalBarrel: path('M15-29H18.5L20-25V-17H14V-25Z'),
        jackalSleeve: path('M15-21H19 M15-24H19 M16.7-28V-25'),
        cometRudder: path('M1 4 6 6 9 14 7 23 3 20 4 13Z'),
        cometRudderEdge: path('M6 8 8 14 6 20')
    };

    function paint(ctx, shape, fill, edge, width = 0.8) {
        if (fill) {
            ctx.fillStyle = fill;
            ctx.fill(shape);
        }
        if (edge) {
            ctx.lineWidth = width;
            ctx.strokeStyle = edge;
            ctx.stroke(shape);
        }
    }

    function alloy(ctx, x1, y1, x2, y2, from, bevel, shade) {
        const grad = ctx.createLinearGradient(x1, y1, x2, y2);
        grad.addColorStop(0, from);
        grad.addColorStop(0.35, bevel);
        grad.addColorStop(1, shade);
        return grad;
    }

    function disc(ctx, x, y, radius, fill) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, tau);
        ctx.fill();
    }

    function bloom(ctx, x, y, radius, color) {
        const halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
        halo.addColorStop(0, color + 'a0');
        halo.addColorStop(1, color + '00');
        disc(ctx, x, y, radius, halo);
    }

    function core(ctx, x, y, radius, pulse, color, white) {
        bloom(ctx, x, y, radius * (1.6 + pulse * 0.45), color);
        const field = ctx.createRadialGradient(x - radius * 0.22, y - radius * 0.25, 0, x, y, radius);
        field.addColorStop(0, '#ffffff');
        field.addColorStop(0.22 + 0.16 * pulse, white);
        field.addColorStop(0.62, color);
        field.addColorStop(1, color + '00');
        disc(ctx, x, y, radius, field);
    }

    function jet(ctx, x, y, width, length, shade, light) {
        const flame = ctx.createLinearGradient(0, y, 0, y + length);
        flame.addColorStop(0, light);
        flame.addColorStop(0.38, shade);
        flame.addColorStop(1, shade + '00');
        ctx.fillStyle = flame;
        ctx.beginPath();
        ctx.moveTo(x - width, y);
        ctx.quadraticCurveTo(x - width * 0.78, y + length * 0.52, x, y + length);
        ctx.quadraticCurveTo(x + width * 0.85, y + length * 0.48, x + width, y);
        ctx.closePath();
        ctx.fill();
    }

    // Small accents follow the local transforms of the parts they belong to.
    const trim = {
        gills: path('M2 5 4 3 M2 8 4 6 M1 11 3 9'),
        intake: path('M11-10 14-14 14-4 11 1Z'),
        comb: path('M11-7 14-10 M11-4 14-7 M11-1 14-4'),
        comet: path('M-7-13Q5-23 13-12L7-13Q6-15-7-13Z M9-9 13-10 11-2Z'),
        vent: path('M11-4H20L18 3H12Z'),
        fins: path('M13-2H18 M13 0H17 M14 2H16'),
        diadem: path('M0-29 3-23 0-17-3-23Z'),
        crest: path('M0-11Q11-13 13-22Q14-11 0-7Z'),
        scales: path('M-5 1Q0 6 5 1L4 5 0 8-4 5Z M-4 7 0 10 4 7 0 14Z'),
        whiskers: path('M9 2 17 1 M9 4 16 6 M9 6 13 9'),
        steam: path('M0 0C-5-4 5-5 0-10'),
        wave: path('M-15 5Q-11 16 0 16Q11 16 15 5'),
        print: path('M9-5 19-12 15-6Z M9-3 15-5 10 0Z'),
        dawn: path('M8 3Q13-7 24-12L15-1 11 8Z'),
        crescent: path('M-5 2Q-8 12 3 12Q8 11 8 6Q1 14-5 2Z'),
        frost: path('M10-3 24-8 17-2 28-5 19 2 22 5 15 4Z'),
        eclipse: path('M0-26 3-20 0-16-3-20Z'),
        vinyl: path('M-5-12Q0-14 4-12L1-5H-1Z M5 12Q0 14-4 12L-1 5H1Z'),
        arcade: path('M12-16 16-12 16 8 12 14Z'),
        spoiler: path('M-13 14-10 12H10L13 14 12 17 7 16H-7L-12 17Z'),
        beacon: path('M-5 1-27-7V9Z M5 1 27-7V9Z'),
        swallow: path('M6-4 12 0 18-6 13 4 8 7Z'),
        atlas: path('M-8-16H8L6-12H-6Z'),
        needle: path('M0-18 2-9 0-5-2-9Z'),
        valkyrie: path('M0-14 9-21 6-14 0-10-6-14-9-21Z')
    };

    function drawSwallow(ctx, time, deployment) {
        const pulse = Math.sin(time * 13);
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(deployment * 3.7, -deployment * 0.7);
            ctx.rotate(-deployment * (0.18 + 0.04 * Math.sin(time * 7)));
            paint(ctx, swallow.tail, alloy(ctx, 6, 9, 12, 22, '#5282ad', '#183351', '#090e21'), frame, 1.4);
            paint(ctx, swallow.tailEdge, '#65d3ff');
            jet(ctx, 5.6, 13, 2.1 + deployment * 0.6, 9 + pulse * 1.5 + deployment * 10, '#32a8ff', '#e0fbff');
            paint(ctx, swallow.wing, '#0c172c', frame, 1.5);
            paint(ctx, swallow.plating, alloy(ctx, 16, -12, 7, 8, '#527ca5', '#2d4e7c', '#101b34'), '#5686ac', 0.65);
            paint(ctx, swallow.edge, alloy(ctx, 22, -19, 14, 3, '#9cddff', '#356a9b', '#111e3a'));
            paint(ctx, trim.swallow, alloy(ctx, 10, -5, 14, 6, '#89eeff', '#256aac', '#12274e'), '#5399c1', .65);
            ctx.save();
            ctx.translate(15, 2);
            ctx.rotate(Math.sin(time * 5) * 0.105);
            ctx.translate(-15, -2);
            paint(ctx, swallow.feather, alloy(ctx, 13, 9, 22, -3, '#123b66', '#3296d7', '#d0f7ff'), '#74d9ff', 0.72);
            if (deployment > 0) {
                ctx.translate(14, 8);
                ctx.rotate(-deployment * 0.24);
                ctx.translate(-14, -8);
                ctx.globalAlpha *= deployment;
                paint(ctx, boostDetails.swallowFeathers, '#325e88', '#83d8f7', 0.95);
                paint(ctx, boostDetails.swallowVanes, null, '#c0f4ff', 0.7);
            }
            ctx.restore();
            paint(ctx, swallow.veins, null, '#73d8ff', 0.75);
            ctx.restore();
        }
        paint(ctx, swallow.hull, alloy(ctx, -5, -21, 7, 13, '#527ca5', '#193960', '#080e24'), frame, 1.65);
        paint(ctx, swallow.chin, '#567fc1', '#89c2e5', 0.5);
        paint(ctx, swallow.outlets, '#111e32', '#79aacb');
        for (const x of [-5.6, 5.6]) {
            bloom(ctx, x, 14.6, 3.65 + pulse * 0.4, '#32baff');
            disc(ctx, x, 14.6, 1.12, '#bff7ff');
        }
        paint(ctx, swallow.visor, alloy(ctx, 0, -12, 0, 3, '#102844', '#157abc', '#102044'), '#60cbfc');
        bloom(ctx, 0, -5, 6.5 + pulse * 0.45, '#3bbaff');
        paint(ctx, swallow.glass, '#d1f8ff');
    }

    function drawAtlas(ctx, time, deployment) {
        const pulse = 0.55 + Math.sin(time * 5.2) * 0.36;
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(deployment * 4.7, deployment * 1.25);
            paint(ctx, atlas.tread, alloy(ctx, 12, -13, 23, 14, '#68777a', '#303c44', '#101822'), frame, 1.6);
            paint(ctx, atlas.treadBed, '#10151b', '#7c8b80', 0.7);
            ctx.save();
            ctx.clip(atlas.treadBed);
            const track = alloy(ctx, 15, 0, 22, 0, '#7d8f83', '#46564f', '#171f24');
            const travel = (time * 13) % 4.8;
            for (let y = -23 + travel; y < 20; y += 4.8) {
                ctx.fillStyle = track;
                ctx.fillRect(15, y, 7, 3.05);
                ctx.fillStyle = '#b8c2ad';
                ctx.fillRect(18, y, 3.6, 0.7);
            }
            ctx.restore();
            paint(ctx, atlas.shoulder, alloy(ctx, 11, -15, 19, 14, '#abb7ad', '#525e60', '#263234'), '#788c78', 0.8);
            paint(ctx, atlas.cuts, null, '#1a2426', 1.3);
            disc(ctx, 15.4, -12.5, 0.84, '#ecead3');
            disc(ctx, 15.4, 13.2, 0.84, '#c8d5ab');
            if (deployment > 0) {
                ctx.globalAlpha *= deployment * (0.78 + pulse * 0.22);
                paint(ctx, boostDetails.atlasTrackRim, null, '#dbe992', 1.1);
            }
            ctx.restore();
        }
        jet(ctx, 0, 18, 3 + deployment, 5 + pulse * 2.2 + deployment * 14, '#c4e155', '#fff5b4');
        paint(ctx, atlas.hull, alloy(ctx, -7, -20, 7, 20, '#7e9292', '#384a48', '#172025'), frame, 1.75);
        paint(ctx, atlas.deck, alloy(ctx, 0, -21, 0, 21, '#bec9b7', '#6c8078', '#394943'), '#a6bfa0', 0.7);
        paint(ctx, atlas.ribs, null, '#23352c', 1.2);
        paint(ctx, atlas.socket, '#111d1a', '#89a878', 1.15);
        paint(ctx, trim.atlas, '#1a2934', '#d2dda6', .6);
        for (let i = -1; i <= 1; i++) {
            ctx.fillStyle = '#d9ff68';
            ctx.fillRect(4 * i - 1, -14.8, 2, 1.7);
        }
        ctx.save();
        ctx.clip(atlas.socket);
        bloom(ctx, 0, 2, 15.3, '#f4d063');
        core(ctx, 0, 0, 6.6 + deployment * 2.4, pulse, '#adf331', '#f5ffb4');
        ctx.rotate(time * 1.75);
        for (let blade = 0; blade < 5; blade++) {
            ctx.save();
            ctx.translate(0, -deployment * 4.2);
            paint(ctx, atlas.shutter, '#4d5a48', '#d1c78c', 0.83);
            ctx.restore();
            ctx.rotate(tau / 5);
        }
        ctx.restore();
    }

    function gyroscopeHalf(ctx, time, front, radiusX, radiusY, tilt) {
        const start = front ? 0 : Math.PI;
        ctx.save();
        ctx.translate(0, 1.5);
        ctx.rotate(tilt);
        ctx.beginPath();
        ctx.ellipse(0, 0, radiusX, radiusY, 0, start, start + Math.PI);
        ctx.lineWidth = 4.6;
        ctx.strokeStyle = frame;
        ctx.stroke();
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = front
            ? alloy(ctx, -19, 0, 17, 9, '#fff2ab', '#b77923', '#f4b948')
            : alloy(ctx, -20, 0, 17, -9, '#725024', '#e0aa43', '#845215');
        ctx.stroke();
        ctx.lineWidth = 0.75;
        ctx.strokeStyle = front ? '#fff3bc' : '#efb850';
        ctx.beginPath();
        ctx.ellipse(0, 0, radiusX + 0.4, radiusY + 0.32, 0, start, start + Math.PI);
        ctx.stroke();
        for (const offset of [0, Math.PI]) {
            const phase = (time * 2.4 + 0.65 + offset) % tau;
            const from = Math.max(start, phase - 0.22);
            const to = Math.min(start + Math.PI, phase + 0.14);
            if (from >= to) continue;
            ctx.strokeStyle = '#fff4c4';
            ctx.lineWidth = 1.7;
            ctx.beginPath();
            ctx.ellipse(0, 0, radiusX + 0.15, radiusY, 0, from, to);
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawNeedle(ctx, time, deployment) {
        const tilt = Math.sin(time * 1.7) * 0.28 - 0.21 + deployment * (0.22 + Math.sin(time * 3.2) * 0.23);
        const radiusX = 20 + deployment * 7;
        const radiusY = 6.4 + Math.sin(time * 2.4) * 1.85 + deployment * (5 + 2 * Math.cos(time * 3.2));
        gyroscopeHalf(ctx, time, false, radiusX, radiusY, tilt);
        jet(ctx, 0, 20, 1.6 + deployment * 0.8, 5.1 + Math.sin(time * 11) + deployment * 12, '#ffbe49', '#fff7ca');
        paint(ctx, needle.struts, alloy(ctx, -11, 1, 12, 9, '#fff0a4', '#a8702b', '#56382d'), frame, 1.4);
        paint(ctx, needle.hull, alloy(ctx, -4, -20, 7, 15, '#fff4b6', '#ce922d', '#4a3230'), frame, 1.55);
        paint(ctx, needle.facets, alloy(ctx, -3, -24, 2, 22, '#fff7bf', '#d4a54f', '#986321'), '#edd699', 0.6);
        paint(ctx, needle.obsidian, '#141523', '#6e512e', 0.7);
        paint(ctx, needle.highlights, null, '#fff5cc', 0.85);
        paint(ctx, trim.needle, alloy(ctx, 0, -18, 0, -5, '#904654', '#ff8743', '#502745'), '#ffe780');
        paint(ctx, needle.cradle, '#191726', '#f4cd75', 0.85);
        core(ctx, 0, -1.3, 4.75, 0.6 + Math.sin(time * 6) * 0.34, '#ffb746', '#fff4b9');
        gyroscopeHalf(ctx, time, true, radiusX, radiusY, tilt);
        if (deployment > 0) {
            ctx.save();
            ctx.translate(0, 1.5);
            ctx.rotate(tilt);
            ctx.globalAlpha *= deployment;
            for (const offset of [0, Math.PI]) {
                const angle = time * 7 + offset;
                disc(ctx, Math.cos(angle) * radiusX, Math.sin(angle) * radiusY, 1.25, '#fff5bd');
            }
            ctx.restore();
        }
    }

    function drawManta(ctx, time, deployment) {
        const pulse = 0.5 + Math.sin(time * 4.9) * 0.42;
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(5 + deployment * 2.6, 0);
            ctx.rotate(Math.sin(time * 4.6) * (0.14 + deployment * 0.16) - deployment * 0.12);
            ctx.save();
            ctx.translate(12, -4);
            ctx.rotate(Math.sin(time * 4.6 - 0.9) * 0.21);
            if (deployment > 0) {
                ctx.save();
                ctx.rotate(-deployment * (0.24 + Math.sin(time * 4.6 - 1.6) * 0.15));
                ctx.globalAlpha *= deployment * 0.85;
                paint(ctx, boostDetails.mantaFinTip, '#195b6b', '#61dfd4', 0.95);
                paint(ctx, boostDetails.mantaFinSpine, null, '#c4fff0', 0.85);
                ctx.restore();
            }
            paint(ctx, manta.tip, alloy(ctx, -3, -4, 11, 3, '#165359', '#147a79', '#77ffd1'), frame, 1.2);
            paint(ctx, manta.tipVein, null, '#76ffe4', 0.82);
            ctx.restore();
            paint(ctx, manta.fin, alloy(ctx, 16, -12, 1, 12, '#367f92', '#115b65', '#071c31'), frame, 1.35);
            bloom(ctx, 6, -2, 8.2 + pulse, '#17f4ad');
            paint(ctx, manta.finVeins, null, '#55ffcb', 1.35);
            paint(ctx, manta.finInset, alloy(ctx, 13, -10, 4, 8, '#affbe166', '#3ea6a843', '#061f38a9'), '#84e4dc7a', 0.7);
            paint(ctx, manta.finRim, null, '#54f6da', 1.15);
            for (let i = 0; i < 4; i++) {
                const ray = .6 + .4 * Math.cos(time * 5 - i);
                disc(ctx, 4 + 2.45 * i, 5 - i * 1.65, .56 + ray * .48, '#b9fff4');
            }
            ctx.restore();
        }
        jet(ctx, 0, 18, 1.7 + deployment * 0.7, 7 + pulse + deployment * 12, '#1cf6b8', '#caffeb');
        paint(ctx, manta.body, alloy(ctx, -5, -19, 9, 15, '#7cbfca', '#185b6c', '#0b192b'), frame, 1.4);
        bloom(ctx, 0, -4, 10.4, '#1cbfc8');
        paint(ctx, manta.ionSpine, null, '#8dffe2', 1.15);
        paint(ctx, manta.shell, alloy(ctx, -5, -18, 6, 10, '#d2fff087', '#338caa37', '#00294495'), '#72e8d7', 0.83);
        core(ctx, 0, -3.7, 4.7, pulse, '#2cf5c6', '#d0fff4');
        paint(ctx, manta.crescent, null, '#a3f8f4', 0.72);
        pair(ctx, () => paint(ctx, trim.gills, null, '#70ffed', .95));
    }

    function drawJackal(ctx, time, deployment) {
        const pulse = Math.sin(time * 15);
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            jet(ctx, 14.7, 15.5, 3.5 + deployment * 0.8, 9 + pulse * 1.65 + deployment * 12, '#ff7d2a', '#fff3bf');
            paint(ctx, jackal.skeleton, '#181820', frame, 1.8);
            paint(ctx, jackal.nacelle, alloy(ctx, 14, -15, 22, 9, '#f9bd90', '#ae5b36', '#462525'), '#78442e', 1.1);
            paint(ctx, jackal.bevel, alloy(ctx, 16, -18, 18, 11, '#ffe0b2', '#bb7047', '#6e372d'), '#e3a774', 0.57);
            paint(ctx, jackal.rails, alloy(ctx, 12, -10, 19, 8, '#3c3f4b', '#24242e', '#131521'), '#a3654b', 0.73);
            paint(ctx, jackal.weapon, '#282530', '#a38b79', 0.85);
            paint(ctx, jackal.barrel, null, '#ffc477', 0.95);
            if (deployment > 0) {
                ctx.save();
                const ventCycle = 0.5 + 0.5 * Math.sin(time * 9 + (side < 0 ? 0 : Math.PI));
                ctx.translate(0, (1 - deployment) * 8 + ventCycle * deployment * 1.25);
                ctx.globalAlpha *= deployment;
                paint(ctx, boostDetails.jackalBarrel, '#522f2c', '#da925f', 1);
                ctx.globalAlpha *= 0.5 + ventCycle * 0.5;
                paint(ctx, boostDetails.jackalSleeve, null, '#ffd19a', 0.85);
                ctx.restore();
            }
            paint(ctx, jackal.seams, null, '#f4bf8f', 0.65);
            paint(ctx, trim.intake, frame, '#ffb779', .55);
            paint(ctx, trim.comb, null, '#ff9842', 1);
            bloom(ctx, 12, -6, 3.8 + pulse * .85, '#ff6914');
            paint(ctx, jackal.exhaust, alloy(ctx, 11, 8, 18, 18, '#a87655', '#482b2d', '#171620'), '#ac704d');
            bloom(ctx, 14.5, 16.4, 4.6 + 0.45 * pulse, '#ff882f');
            disc(ctx, 14.5, 16.4, 1.25, '#ffce87');
            ctx.restore();
        }
        paint(ctx, jackal.hull, alloy(ctx, -6, -17, 8, 16, '#ebb083', '#7f4a3d', '#25212c'), frame, 1.55);
        paint(ctx, jackal.chest, alloy(ctx, -7, -19, 7, 10, '#ffd5a8', '#b57153', '#703b34'), '#f2b783', 0.72);
        paint(ctx, jackal.visor, alloy(ctx, -2, -13, 3, -7, '#fcbe7f', '#62506b', '#20192c'), '#271c25', 1.1);
        disc(ctx, 0, 7, 2.9, '#37232a');
        core(ctx, 0, 7, 2.65, 0.55 + pulse * 0.28, '#fa893f', '#ffdf9c');
    }

    function drawComet(ctx, time, deployment, steering) {
        const pulse = 0.5 + Math.sin(time * 5.3) * 0.42;
        ctx.save();
        ctx.translate(0, 7);
        ctx.rotate(Math.max(-0.52, Math.min(0.52, steering * 1.22)) + Math.sin(time * 3) * 0.06);
        if (deployment > 0) {
            for (const side of [-1, 1]) {
                ctx.save();
                ctx.scale(side, 1);
                ctx.rotate(-deployment * (0.22 + Math.sin(time * 5) * 0.055 * side));
                ctx.globalAlpha *= deployment;
                paint(ctx, boostDetails.cometRudder, '#594185', '#aa81d8', 0.85);
                paint(ctx, boostDetails.cometRudderEdge, null, '#e6ccff', 0.9);
                ctx.restore();
            }
        }
        jet(ctx, 2, 11, 2 + deployment * 0.7, 5 + pulse * 2 + deployment * 12, '#9b62fb', '#ebc6ff');
        paint(ctx, comet.tail, alloy(ctx, -3, 0, 8, 15, '#765ba5', '#332355', '#11132b'), frame, 1.45);
        paint(ctx, comet.tailFoil, alloy(ctx, 2, 0, -3, 17, '#d5adf8', '#604291', '#261747'), '#b17ff4', 0.69);
        paint(ctx, comet.tailSeam, null, '#b870ff', 0.9);
        ctx.restore();

        paint(ctx, comet.hull, alloy(ctx, -11, -20, 12, 14, '#7e60a2', '#3d2a62', '#171127'), frame, 1.65);
        paint(ctx, comet.deck, alloy(ctx, -10, -19, 7, 10, '#986eb6', '#4c356d', '#201334'), '#8061a6', 0.77);
        paint(ctx, comet.rim, alloy(ctx, -12, -21, 9, 13, '#e1b2ed', '#7760af', '#352450'), '#9770c7', 0.58);
        paint(ctx, comet.insert, '#18152b', '#6f579b', 0.72);
        paint(ctx, comet.seams, null, '#b58add', 0.72);
        paint(ctx, trim.comet, alloy(ctx, -5, -14, 12, -9, '#ffe4fe', '#b185f5', '#70428c'), frame, .6);
        paint(ctx, comet.well, '#211633', '#c293f5', 1);
        for (let i = 0; i < 3; i++) {
            const a = i * tau / 3 - time * 1.35;
            ctx.save();
            ctx.translate(-1, -4);
            ctx.rotate(-.58);
            ctx.beginPath();
            ctx.ellipse(0, 0, 21, 14, 0, a, a + .52);
            ctx.strokeStyle = '#dcadff';
            ctx.lineWidth = 1.25;
            ctx.stroke();
            core(ctx, 21 * Math.cos(a), 14 * Math.sin(a), 2.2, pulse, '#ad7aff', '#ffecfa');
            ctx.restore();
        }
        ctx.save();
        ctx.clip(comet.well);
        core(ctx, -2.2, -4.6, 7.65, pulse, '#b15dff', '#f8cbff');
        ctx.translate(-2.2, -4.6);
        ctx.rotate(-time * 1.5);
        ctx.strokeStyle = '#eed1ff';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.ellipse(0, 0, 7.3, 3.35, 0, 0.14, Math.PI * 1.78);
        ctx.stroke();
        ctx.restore();
    }

    const volcanicHulls = [];
    const volcanicPlumes = [];

    function makeVolcanicHull(overdrive, radius) {
        const surface = document.createElement('canvas');
        const resolution = 3;
        surface.width = surface.height = radius * 2 * resolution;
        const ctx = surface.getContext('2d');
        ctx.scale(resolution, resolution);
        ctx.translate(radius, radius);
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            paint(ctx, volcanic.bridge, '#52555a', '#14161a', 1.5);
            paint(ctx, volcanic.pod, '#333438', '#121316', 1.6);
            paint(ctx, volcanic.rail, '#787671', '#24272b', 0.7);
            if (overdrive) {
                paint(ctx, volcanicBoost.rail, '#6b3028', '#25171b', 0.9);
                paint(ctx, volcanicBoost.shield, '#bf5437', '#5b2a24', 0.8);
                paint(ctx, volcanicBoost.shieldRim, null, '#efa474', 0.8);
            } else {
                paint(ctx, volcanic.podCap, '#a94630', '#482923', 0.7);
                paint(ctx, volcanic.shield, alloy(ctx, 12, -7, 19, 8, '#e2d9c1', '#bbb099', '#887d70'), '#514a41', 0.65);
                if (side < 0) paint(ctx, volcanic.stripes, '#3f3a34');
                paint(ctx, volcanic.shieldRim, null, '#f6e5c6', 0.65);
            }
            paint(ctx, volcanic.shutters, '#281d1c', '#594139', 0.7);
            paint(ctx, volcanic.nozzle, '#52413d', '#17161a', 0.9);
            paint(ctx, volcanic.throat, '#210f0d');
            disc(ctx, 13.6, -13.3, 0.85, '#ece4ce');
            disc(ctx, 18.4, -13.3, 0.85, '#ece4ce');
            disc(ctx, 13.1, 4.8, 0.58, '#524943');
            disc(ctx, 18.1, -4.6, 0.58, '#524943');
            ctx.restore();
        }
        paint(ctx, volcanic.hull, alloy(ctx, -9, -22, 9, 13, '#686a68', '#45484b', '#242428'), '#121316', 1.6);
        if (overdrive) {
            paint(ctx, volcanicBoost.prow, alloy(ctx, -5, -29, 5, -8, '#eb9e6b', '#b14a32', '#6f332a'), '#201619', 1.6);
            paint(ctx, volcanicBoost.prowEdges, null, '#f6bb88', 0.8);
        } else {
            paint(ctx, volcanic.tiles, '#9f4d33', '#5c3328', 0.65);
        }
        paint(ctx, overdrive ? volcanicBoost.spine : volcanic.roof,
            alloy(ctx, -6, -4, 6, 12, '#f3e8cd', '#d1c5ac', '#8d8374'), '#5e564a', 0.75);
        paint(ctx, volcanic.roofRim, null, '#e5d7bb', 0.62);
        paint(ctx, volcanic.stencil, null, '#5b3931', 1.4);
        paint(ctx, volcanic.cockpit, '#1c2428', '#777c75', 0.8);
        paint(ctx, volcanic.glass, alloy(ctx, -3, -16, 3, -7, '#8cabb2', '#496269', '#252f3a'));
        paint(ctx, volcanic.glassGlint, '#b2c1be88');
        paint(ctx, volcanic.glassFrame, null, '#26323a', 0.8);
        return surface;
    }

    function makeVolcanicPlume(overdrive) {
        const surface = document.createElement('canvas');
        surface.width = 36;
        surface.height = 72;
        const ctx = surface.getContext('2d');
        ctx.translate(18, 4);

        const exhaust = ctx.createLinearGradient(0, 0, 0, 64);
        exhaust.addColorStop(0, overdrive ? '#fff4d5' : '#ffd59b');
        exhaust.addColorStop(0.29, overdrive ? '#ffb14c' : '#dc7c42');
        exhaust.addColorStop(0.66, '#a94628a0');
        exhaust.addColorStop(1, '#6a3f3100');
        paint(ctx, path('M-10 0H10L8 10 11 20 6 33 6 43 0 64-6 45-5 34-10 20-8 10Z'), exhaust);

        // Alternating compression bands inside the twin exhausts.
        const core = ctx.createLinearGradient(0, 0, 0, 42);
        core.addColorStop(0, '#fff4da');
        core.addColorStop(0.52, '#ffd18d');
        core.addColorStop(1, '#fd883c00');
        paint(ctx, path('M-6 1H6L4 8 0 14-4 8Z M0 14 5 19 0 27-5 19Z M0 27 3 32 0 41-3 32Z'), core);
        return surface;
    }

    function drawVolcanic(ctx, time, deployment, steering) {
        const overdrive = deployment > 0;
        const variant = Number(overdrive);
        const plume = volcanicPlumes[variant] ||= makeVolcanicPlume(overdrive);
        const alpha = ctx.globalAlpha;
        for (const side of [-1, 1]) {
            const phase = time * 16 + side * 1.6;
            const length = 12 + deployment * 12 + Math.sin(phase) * 1.5;
            const plumeWidth = 12 + deployment * 4;
            ctx.save();
            ctx.translate(side * 15.5, 16);
            ctx.rotate(steering * 0.55 + side * 0.07);
            ctx.drawImage(plume, -plumeWidth / 2, -1, plumeWidth, length);

            for (let i = 0; i < (overdrive ? 3 : 2); i++) {
                const age = (time * (overdrive ? 3.8 : 2.7) + i * 0.37 + (side + 1) * 0.12) % 1;
                const spread = side * age * (5 + i * 2);
                ctx.globalAlpha = alpha * (1 - age);
                ctx.fillStyle = i === 0 ? '#ffe5b5' : '#d97543';
                ctx.fillRect(spread - 0.6, 4 + age * (length + 5), 1.2 - age * 0.6, 2.1 - age);
            }
            ctx.restore();

            if (overdrive) {
                ctx.save();
                ctx.scale(side, 1);
                ctx.translate(22, 8);
                ctx.rotate((deployment - 1) * 0.72);
                ctx.translate(-22, -8);
                ctx.globalAlpha *= Math.min(1, deployment * 2.25);
                paint(ctx, volcanicBoost.mount, '#53545a', '#18161a', 1.3);
                paint(ctx, volcanicBoost.radiator, '#813629', '#151319', 1.55);
                paint(ctx, volcanicBoost.radiatorFace, '#372623', '#c7764e', 0.65);
                ctx.globalAlpha *= 0.82 + Math.sin(phase * 0.54) * 0.18;
                paint(ctx, volcanicBoost.radiatorSlots, null, '#ffb36c', 1.05);
                ctx.restore();
            }
        }

        const armorBlend = Math.min(1, deployment * 1.6);
        if (armorBlend < 1) {
            const hull = volcanicHulls[0] ||= makeVolcanicHull(false, 27);
            ctx.drawImage(hull, -27, -27, 54, 54);
        }
        if (armorBlend > 0) {
            const hull = volcanicHulls[1] ||= makeVolcanicHull(true, 35);
            ctx.globalAlpha = alpha * armorBlend;
            ctx.drawImage(hull, -35, -35, 70, 70);
        }
        ctx.globalAlpha = alpha * (0.84 + Math.sin(time * 8) * 0.16);
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            paint(ctx, volcanic.fins, null, overdrive ? '#e88d53' : '#835544', 0.85);
            paint(ctx, volcanic.throat, overdrive ? '#ffcb84' : '#ed8c52');
            paint(ctx, trim.vent, '#2d1f24', '#bf7d56');
            paint(ctx, trim.fins, null, '#ffc363', .86);
            bloom(ctx, 15, 0, 4 + deployment, '#ff6318');
            ctx.restore();
        }
        ctx.globalAlpha = alpha;
    }

    const aurum = {
        mount: path('M5 3 C11 6 15 9 23 3 L24 11 Q15 20 6 13Z'),
        cathedral: path('M17 13 C17 7 21 2 21-6 C21-13 19-16 17-19 C23-17 28-10 28-3 C28 6 33 14 29 22 Q26 27 21 24 Q16 21 17 13Z'),
        nacelle: path('M23-13 C28-7 25 0 28 9 Q31 17 26 22 Q25 15 22 11 C24 2 25-6 23-13Z'),
        grille: path('M20 13 Q23 15 28 13 M20 16 Q23 18 28 16 M20 19 Q22 21 27 19'),
        nozzle: path('M20 21 Q24 24 28 21 L27 25 Q24 28 21 25Z'),
        crownBlade: path('M7 3 C14 2 16-5 14-14 C20-11 22-4 18 3 Q15 10 8 14 L5 9Z'),
        bladeEtching: path('M10 8 C17 4 19-3 16-9 M12 5 Q17 1 15-3'),
        fuselage: path('M0-33 C3-25 8-23 7-14 Q6-8 11-5 Q14 3 9 10 C6 15 9 20 6 24 Q0 28-6 24 C-9 20-6 15-9 10 Q-14 3-11-5 Q-6-8-7-14 C-8-23-3-25 0-33Z'),
        prow: path('M0-31 C2-24 6-22 5-16 Q3-9 0-8 Q-3-9-5-16 C-6-22-2-24 0-31Z'),
        prowSpine: path('M0-27 Q-1-21 0-13 M-6 13 Q-3 13 0 17 Q3 13 6 13 M-5 20 Q0 24 5 20'),
        fluting: path('M-8-5 Q-11 0-8 6 M8-5 Q11 0 8 6 M-6 8 Q-5 10-3 11 M6 8 Q5 10 3 11'),
        setting: path('M0-9 C3-5 7-4 7 1 Q7 6 0 11 Q-7 6-7 1 C-7-4-3-5 0-9Z'),
        ruby: path('M0-6 Q5-2 5 1 Q5 4 0 8 Q-5 4-5 1 Q-5-2 0-6Z'),
        facet: path('M0-5 Q-4-2-3.4 1 Q-3 2.5-1.8 3 Q-2 0 0-2Z'),
        gyroscope: path('M-7 1 C-7 6 7 6 7 1 C7-4-7-4-7 1Z'),
        rotorLight: path('M-5.8-0.7 Q0-3.4 5.8-0.7')
    };

    function drawAurum(ctx, time, deployment, steering) {
        const reduced = detailedShipMotion.matches;
        const pulse = reduced ? 0.5 : 0.5 + Math.sin(time * 3.2) * 0.5;
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(8, 7);
            ctx.rotate(deployment * 0.12 + side * steering * 0.075 + (reduced ? 0 : Math.sin(time * 2.6) * 0.036));
            ctx.translate(-8, -7);
            jet(ctx, 24, 24, 3 + deployment, 7 + pulse * 1.4 + deployment * 12, '#c46b23', '#fff1ab');
            paint(ctx, aurum.mount, alloy(ctx, 10, 6, 22, 13, '#95704d', '#573747', '#281b31'), frame, 1.5);
            paint(ctx, aurum.cathedral, alloy(ctx, 19, -14, 28, 19, '#f6ce77', '#9e6330', '#3c2530'), frame, 1.5);
            paint(ctx, aurum.nacelle, alloy(ctx, 24, -10, 26, 23, '#fff1bd', '#d79c46', '#866037'), '#573b3a', 0.65);
            paint(ctx, aurum.grille, null, '#382234', 1.15);
            paint(ctx, aurum.nozzle, alloy(ctx, 23, 22, 25, 27, '#fff4b0', '#e8a344', '#78322c'), '#3d2533', 0.82);
            ctx.restore();

            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(8, 6);
            ctx.rotate(deployment * 0.24 + (reduced ? 0 : Math.sin(time * 2.6 - 0.7) * 0.061));
            ctx.translate(-8, -6);
            paint(ctx, aurum.crownBlade, alloy(ctx, 16, -12, 9, 15, '#fff4bb', '#d29839', '#61322e'), '#512c2c', 1.2);
            paint(ctx, aurum.bladeEtching, null, '#ffdb80', 0.92);
            ctx.restore();
        }
        paint(ctx, aurum.fuselage, alloy(ctx, -9, -16, 9, 17, '#fff0b4', '#d4a24c', '#5a3035'), frame, 1.55);
        paint(ctx, aurum.prow, alloy(ctx, -4, -25, 5, -11, '#fff8da', '#f7c970', '#8f542d'), '#794b36', 0.7);
        paint(ctx, aurum.prowSpine, null, '#ffe6a6', 0.85);
        paint(ctx, trim.diadem, alloy(ctx, -2, -25, 3, -19, '#ffdbab', '#c62049', '#500c26'), '#ffefac', .82);
        core(ctx, 0, -23, 1.9, pulse, '#ff3b60', '#fff');
        paint(ctx, aurum.fluting, null, '#763b34', 0.85);
        paint(ctx, aurum.setting, '#441a2c', '#ffe3a0', 0.88);
        ctx.save();
        ctx.clip(aurum.ruby);
        paint(ctx, aurum.ruby, alloy(ctx, -4, -7, 5, 8, '#fd7182', '#ab224d', '#320e2d'));
        bloom(ctx, -1, -2, 5 + pulse * 1.8 + deployment, '#ff4d6a');
        paint(ctx, aurum.facet, '#ffe0d9');
        ctx.restore();

        ctx.save();
        ctx.rotate(reduced ? -0.38 : time * 1.6 + deployment * 0.55);
        paint(ctx, aurum.gyroscope, null, '#512237', 1.8);
        paint(ctx, aurum.rotorLight, null, '#fff0a8', 1);
        ctx.restore();
    }

    const valkyrie = {
        root: path('M4-13 Q13-13 16-2 Q15 8 7 13 L3 8Z'),
        feathers: [
            {
                shell: path('M5 3 C12 9 20 9 25 5 C21 15 16 20 10 19 Q6 17 5 11Z'),
                quill: path('M10 13 Q16 15 22 9'),
                light: '#fff198', metal: '#dda62e', shade: '#65452b', edge: '#fff2ad', tipY: 6
            },
            {
                shell: path('M7-2 C15 0 23-2 29-9 C27 1 20 8 13 10 Q8 10 6 6Z'),
                quill: path('M11 5 Q20 4 26-4'),
                light: '#b8dfff', metal: '#3278e6', shade: '#172d64', edge: '#aecdff', tipY: -7
            },
            {
                shell: path('M6-7 C12-16 23-11 29-25 C29-15 25-6 18-1 C12 3 8 2 6 1Z'),
                quill: path('M9-5 C14-11 22-10 27-19'),
                light: '#ffc2a1', metal: '#ee4739', shade: '#7a2334', edge: '#ffc4a6', tipY: -23
            }
        ],
        hull: path('M0-24 C6-20 9-12 8-5 C7 4 9 12 13 21 Q6 20 0 15 Q-6 20-13 21 C-9 12-7 4-8-5 C-9-12-6-20 0-24Z'),
        keel: path('M0-21 Q2-19 3-16 Q1-16 0-13 Q-1-16-3-16Z M-5 7 Q0 11 5 7 Q4 13 0 15 Q-4 13-5 7Z'),
        diadem: path('M-7-14 Q0-22 7-14 Q4-15 0-12 Q-4-15-7-14Z'),
        lens: path('M0-12 C5-10 5.8-3 3 3 Q0 6-3 3 C-5.8-3-5-10 0-12Z'),
        lensShine: path('M0-10 Q-3.8-7-3-3'),
        vents: path('M-6 10 Q-5 13-7.5 16 M6 10 Q5 13 7.5 16')
    };

    function drawValkyrie(ctx, time, deployment, steering) {
        const reduced = detailedShipMotion.matches;
        const wingBeat = 0.5 + (reduced ? 0 : Math.sin(time * 3.8) * 0.5);
        jet(ctx, 0, 16, 3 + deployment, 9 + wingBeat * 2 + deployment * 12, '#e24534', '#ffea8f');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            paint(ctx, valkyrie.root, '#34334c', frame, 1.4);
            for (const [tier, feather] of valkyrie.feathers.entries()) {
                ctx.save();
                ctx.translate(5, -3);
                const flex = reduced ? 0 : Math.sin(time * 3.8 - (2 - tier) * 0.52) * 0.088;
                ctx.rotate(flex + side * steering * 0.10 - deployment * (0.06 + tier * 0.057));
                ctx.translate(-5, 3);
                paint(ctx, feather.shell, alloy(ctx, 26, feather.tipY, 8, 12, feather.light, feather.metal, feather.shade), frame, 1.35);
                paint(ctx, feather.quill, null, feather.edge, 0.78 + deployment * 0.28);
                ctx.restore();
            }
            ctx.restore();
        }
        paint(ctx, valkyrie.hull, alloy(ctx, -5, -18, 8, 17, '#e3e5e9', '#647496', '#212e4e'), frame, 1.45);
        paint(ctx, valkyrie.keel, '#402638');
        paint(ctx, trim.valkyrie, alloy(ctx, 0, -20, 0, -11, '#fffac1', '#e6ab41', '#9c3d35'), frame);
        paint(ctx, valkyrie.diadem, alloy(ctx, 0, -19, 0, -12, '#fff4b5', '#ffcd47', '#b37a2e'), '#6c4f38', 0.8);
        paint(ctx, valkyrie.lens, alloy(ctx, -2, -10, 3, 4, '#b2e7ff', '#4d9bfa', '#1c3e82'), '#20223c', 0.9);
        paint(ctx, valkyrie.lensShine, null, '#e5f3ff', 0.95);
        paint(ctx, valkyrie.vents, null, '#fa725b', 1.1);
    }

    const ronin = {
        blade: path('M12 16 Q18 3 17-8 C16-14 18-23 25-28 C21-16 25-8 23 0 C22 8 19 13 15 18Z'),
        bladeEdge: path('M24-26 Q20-17 21-10 C23 0 20 10 15 15'),
        sheath: path('M-10-8 C-18-3-20 9-27 19 Q-25 25-19 22 C-12 20-9 13-7 6Z'),
        sheathLip: path('M-24 21 Q-16 19-13 9 M-21 15 L-17 16 M-19 11 L-15 12'),
        shoulders: path('M-5-10 C-13-10-18-4-17 7 Q-16 13-11 17 L-5 12Z M5-10 C13-10 17-5 17 6 Q17 11 11 17 L5 12Z'),
        shoulderLames: path('M-17 1 Q-12 5-7 4 M-16 7 Q-12 11-7 9 M-13 13 L-8 13 M17 1 Q12 5 7 4 M16 7 Q12 11 7 9 M13 13 L8 13'),
        helmet: path('M0-22 C8-22 12-15 11-8 Q13-1 11 7 C9 14 6 18 0 21 C-6 18-9 14-11 7 Q-13-1-11-8 C-12-15-8-22 0-22Z'),
        lacquer: path('M0-20 C7-20 10-14 9-9 Q0-5-9-9 C-10-14-7-20 0-20Z'),
        crest: path('M-15-19 C-10-14-6-16 0-21 C6-16 10-14 15-19 C12-11 6-10 0-14 C-6-10-12-11-15-19Z'),
        visor: path('M-9-6 Q-5-3 0-5 Q5-3 9-6 L7-1 Q4 2 0 0 Q-4 2-7-1Z'),
        mask: path('M-7 3 Q0 6 7 3 Q6 13 0 17 Q-6 13-7 3Z'),
        maskRibs: path('M-4 6 L-2 12 M0 7 V13 M4 6 L2 12')
    };

    function drawRonin(ctx, time, deployment, steering) {
        const reduced = detailedShipMotion.matches;
        const charge = 0.55 + (reduced ? 0 : Math.sin(time * 4.2) * 0.25) + deployment * 0.2;
        jet(ctx, 0, 19, 3.2, 6 + charge * 2.7 + deployment * 12, '#d42e46', '#ffa991');
        paint(ctx, ronin.sheath, alloy(ctx, -20, -2, -14, 23, '#8f4653', '#60293b', '#25182e'), frame, 1.55);
        paint(ctx, ronin.sheathLip, null, '#e67570', 0.95);
        ctx.save();
        ctx.translate(10, 12);
        ctx.rotate(deployment * 0.19 + steering * 0.07 + (reduced ? 0 : Math.sin(time * 3.3) * 0.045));
        ctx.translate(-10, -12);
        paint(ctx, ronin.blade, alloy(ctx, 23, -18, 17, 13, '#c4ffed', '#549d9d', '#29384d'), frame, 1.6);
        paint(ctx, ronin.bladeEdge, null, deployment > 0.5 ? '#e4fff4' : '#66edda', 1.05);
        if (!reduced) {
            ctx.setLineDash([5.5, 49]);
            ctx.lineDashOffset = -((time * 32 + 8) % 54.5);
            paint(ctx, ronin.bladeEdge, null, '#eefff9', 1.65);
        }
        ctx.restore();
        paint(ctx, ronin.shoulders, alloy(ctx, 0, -9, 13, 16, '#e47771', '#ad3f4b', '#3f223a'), frame, 1.35);
        paint(ctx, ronin.shoulderLames, null, '#492037', 1.2);
        paint(ctx, ronin.helmet, alloy(ctx, -9, -16, 9, 16, '#ae6a70', '#6c394e', '#241a30'), frame, 1.5);
        paint(ctx, ronin.lacquer, alloy(ctx, -5, -20, 4, -9, '#f18777', '#d45254', '#872d42'));
        paint(ctx, ronin.crest, alloy(ctx, -12, -20, 6, -9, '#ffd0a9', '#e96b5f', '#9b3d4e'), '#57263b', 0.8);
        paint(ctx, ronin.mask, '#311b30', '#b6555b', 0.85);
        paint(ctx, ronin.maskRibs, null, '#c97269', 0.85);
        bloom(ctx, 0, -3, 6 + charge * 3, '#12e5c6');
        paint(ctx, ronin.visor, alloy(ctx, 0, -6, 0, 2, '#e4fff5', '#4dffdc', '#159d9c'), '#163337', 0.8);
        pair(ctx, () => paint(ctx, trim.crest, alloy(ctx, 10, -20, 7, -9, '#fff8c0', '#efa646', '#8e3927'), '#4c1c29', .9));
        disc(ctx, 0, -10, 2, '#4c1620');
        core(ctx, 0, -10, 1.8, charge, '#ff6640', '#ffedb9');
    }

    const dragon = {
        wing: path('M4 6 C9 2 7-6 14-10 Q22-14 26-18 C21-7 22-2 28 5 C17 2 16 9 17 15 C11 11 8 13 6 17 Q3 12 4 6Z'),
        sail: path('M7 8 Q12 2 11-3 C14-8 20-9 24-15 Q18-3 25 3 C18 1 14 6 15 12 Q10 9 7 13Z'),
        spars: path('M6 10 C13 3 9-2 15-7 Q21-10 26-18 M10 7 Q15 0 24 3 M8 10 Q13 9 16 13'),
        horn: path('M5-13 Q10-18 7-27 Q16-22 12-15 Q10-11 7-8Z'),
        cheek: path('M7-12 C11-13 14-11 15-7 Q13-8 11-6 Q14-4 13 0 Q10-2 7 2 L5-3Z'),
        body: path('M0-6 C8-7 11 1 8 6 Q6 10 5 16 Q0 19-5 16 Q-6 10-8 6 C-11 1-8-7 0-6Z'),
        breast: path('M0-1 Q8 1 6 6 Q4 11 4 15 Q0 18-4 15 Q-4 11-6 6 Q-8 1 0-1Z'),
        scales: path('M-6 3 Q-4 7 0 5 Q4 7 6 3 M-5 8 Q-3 12 0 9 Q3 12 5 8 M-4 12 Q0 16 4 12'),
        head: path('M0-23 C3-22 4-20 5-18 Q10-16 9-10 Q12-6 8-2 Q5 0 0-3 Q-5 0-8-2 Q-12-6-9-10 Q-10-16-5-18 C-4-20-3-22 0-23Z'),
        muzzle: path('M0-21 Q4-19 4-15 Q3-12 5-8 Q3-6 0-8 Q-3-6-5-8 Q-3-12-4-15 Q-4-19 0-21Z'),
        eyes: path('M-8-12 Q-5-12-3-8 Q-7-7-8-12Z M8-12 Q5-12 3-8 Q7-7 8-12Z'),
        link: path('M-4 0 Q0-3 4 0 Q4 5 1 8 Q-1 9-3 6 Q-4 4-4 0Z'),
        linkRim: path('M-3 4 Q0 7 3 4'),
        tailFin: path('M0-2 Q5 0 7 6 Q4 5 3 6 Q2 10-2 11 Q-1 7-5 6 Q-3 2 0-2Z')
    };

    function drawNeoDragon(ctx, time, deployment, steering) {
        const motion = detailedShipMotion.matches ? 0 : 1;
        const beat = Math.sin(time * 4.7) * motion;
        ctx.save();
        ctx.translate(0, 14);
        for (let joint = 0; joint < 3; joint++) {
            ctx.rotate(Math.sin(time * 4.7 - joint * 0.85) * motion * (0.23 + deployment * 0.07));
            paint(ctx, dragon.link, '#8c3034', '#37212c', 1);
            paint(ctx, dragon.linkRim, null, '#df915a', 0.85);
            ctx.translate(0, 5.1);
            ctx.scale(0.84, 0.84);
        }
        paint(ctx, dragon.tailFin, alloy(ctx, -3, 0, 3, 10, '#fcb36d', '#b64c3e', '#670f27'), '#48242c', 1.1);
        ctx.restore();

        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(5, 4);
            ctx.scale(0.82 + beat * 0.07 + deployment * 0.21, 1);
            ctx.rotate(beat * (0.15 + deployment * 0.05) + side * steering * 0.08 - deployment * 0.17);
            ctx.translate(-5, -4);
            paint(ctx, dragon.wing, '#722d32', '#291c2b', 1.45);
            paint(ctx, dragon.sail, alloy(ctx, 18, -13, 10, 14, '#f3b271', '#c96149', '#6d2b3d'));
            paint(ctx, dragon.spars, null, deployment > 0.5 ? '#ffe0a2' : '#e19768', 0.9);
            ctx.restore();
            jet(ctx, side * 6, 10, 1.45 + deployment * 0.65, 10 + beat * 1.4 + deployment * 9, '#e46832', '#fff1aa');
        }
        paint(ctx, dragon.body, alloy(ctx, -7, -4, 5, 16, '#be5543', '#8b3337', '#50253a'), '#321e2b', 1.4);
        paint(ctx, dragon.breast, alloy(ctx, -4, 1, 5, 14, '#f6bb78', '#c36a46', '#6c2d34'));
        paint(ctx, dragon.scales, null, '#6b3037', 0.95);
        paint(ctx, trim.scales, alloy(ctx, -3, 0, 4, 12, '#ffc877', '#e2793c', '#9c393b'), '#68202a');
        core(ctx, 0, 5, 2.2, .5 + .4 * Math.sin(time * 4), '#ff6329', '#ffefa4');
        ctx.save();
        ctx.rotate((Math.sin(time * 4.7 - 0.48) * 0.06 + steering * 0.045) * motion);
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            paint(ctx, dragon.horn, alloy(ctx, 9, -25, 8, -11, '#fff0bd', '#d18b59', '#743941'), '#4c2d3b', 0.95);
            paint(ctx, dragon.cheek, alloy(ctx, 13, -10, 7, 1, '#f19464', '#ad473d', '#58253a'), '#452631', 0.95);
            ctx.restore();
        }
        paint(ctx, dragon.head, alloy(ctx, -6, -19, 7, 0, '#ed925b', '#b5433e', '#552139'), '#381e29', 1.4);
        paint(ctx, dragon.muzzle, alloy(ctx, -3, -20, 4, -9, '#ffca8a', '#da774d', '#87393a'), '#6b3236', 0.72);
        disc(ctx, -1.9, -17.5, 0.62, '#673239');
        disc(ctx, 1.9, -17.5, 0.62, '#673239');
        const blink = Math.max(0, 1 - Math.abs(time % 3.7 - 2.85) / 0.13) * motion;
        ctx.translate(0, -9.5);
        ctx.scale(1, 1 - blink * 0.87);
        ctx.translate(0, 9.5);
        paint(ctx, dragon.eyes, deployment > 0.5 ? '#ecffd7' : '#a5f5ba', '#371e2d', 0.9);
        ctx.restore();
    }

    const neko = {
        tail: path('M5 13Q8 25 16 24Q21 23 21 18Q20 14 17 17'),
        pack: path('M-9 1H9L12 7 9 17 5 21H-5L-9 17-12 7Z'),
        helmet: path('M-15-6-16-20Q-16-24-12-21L-5-15Q0-17 5-15L12-21Q16-24 16-20L15-6Q19 0 15 7Q11 14 0 14Q-11 14-15 7Q-19 0-15-6Z'),
        ear: path('M8-14 13-19 13-10Z'),
        patch: path('M-15-8-16-20Q-16-23-13-21L-5-15Q-3-10-6-7Z'),
        visor: path('M-12-8Q0-17 12-8Q17-3 13 4Q9 10 0 10Q-9 10-13 4Q-17-3-12-8Z'),
        glint: path('M-11-6Q-6-10-1-10 M8 6 11 3'),
        eyes: path('M-8-1Q-6-5-4-1 M4-1Q6-5 8-1'),
        face: path('M0 2V4Q-2 6-4 3 M0 4Q2 6 4 3 M-9 2-12 1 M-9 4-12 5 M9 2 12 1 M9 4 12 5'),
        paw: path('M-3-5Q0-7 3-5L4 2Q2 6-2 5L-4 1Z')
    };

    function drawNekoCapsule(ctx, time, deployment) {
        ctx.save();
        ctx.translate(5, 13);
        ctx.rotate(Math.sin(time * 4) * (0.16 + deployment * 0.11) - deployment * 0.45);
        ctx.translate(-5, -13);
        paint(ctx, neko.tail, null, '#29283a', 6);
        paint(ctx, neko.tail, null, '#d78457', 3.4);
        ctx.restore();
        jet(ctx, 0, 18, 3 + deployment, 7 + deployment * 12, '#73c8dc', '#e9fffb');
        paint(ctx, neko.pack, '#445369', '#202237', 1.4);
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * (12 + deployment * 6), 8 - deployment * 6);
            ctx.rotate(side * (-0.35 - deployment * 0.66) + Math.sin(time * 5 + side) * 0.11);
            paint(ctx, neko.paw, '#e5d7bb', '#353043', 1.2);
            disc(ctx, 0, 0.7, 1.8, '#ce8871');
            ctx.restore();
        }
        paint(ctx, neko.helmet, alloy(ctx, -12, -18, 12, 12, '#fff3d5', '#e7dbc5', '#a4a2a1'), '#2d293a', 1.55);
        paint(ctx, neko.patch, '#c8754c', '#713b3e', 0.6);
        paint(ctx, neko.ear, '#d89882');
        ctx.save();
        ctx.scale(-1, 1);
        paint(ctx, neko.ear, '#624455');
        ctx.restore();
        paint(ctx, neko.visor, alloy(ctx, -10, -10, 10, 9, '#41586f', '#25394f', '#172438'), '#807a83', 0.85);
        paint(ctx, neko.glint, null, '#accbce', 0.8);
        paint(ctx, neko.eyes, null, '#fff0aa', 1.65);
        paint(ctx, neko.face, null, '#edb7ab', 0.85);
        pair(ctx, () => paint(ctx, trim.whiskers, null, '#ffdfbf', .75));
        disc(ctx, 0, 15, 3.35, '#5e3241');
        disc(ctx, 0, 15, 2.65, alloy(ctx, -2, 13, 1, 18, '#fff5bf', '#ffc444', '#ad5b2b'));
        ctx.fillStyle = '#7e4320';
        ctx.fillRect(-1.9, 15, 3.8, .8);
        disc(ctx, 0, 1.8, 0.88, '#efae9c');
    }

    const toaster = {
        body: path('M-12-14H12Q19-14 20-7L22 10Q22 16 16 18H-16Q-22 16-22 10L-20-7Q-19-14-12-14Z'),
        top: path('M-13-13H13Q17-13 19-7H-19Q-17-13-13-13Z'),
        slots: path('M-13-12H-2L-1-8H-15Z M2-12H13L15-8H1Z'),
        fascia: path('M-20 6H20L20 11Q20 14 16 15H-16Q-20 14-20 11Z'),
        vents: path('M-16-3V2 M-13-3V2 M-10-3V2 M10-3V2 M13-3V2 M16-3V2'),
        lever: path('M19-5H23L25-2 23 1H20Z'),
        bread: path('M-5 2V-8Q-7-10-5-13Q0-17 5-13Q7-10 5-8V2Z'),
        butter: path('M-2-10-0.4-11.6 2.2-10 0.5-8Z'),
        dial: path('M0-4V-1')
    };

    function drawApocalypseToaster(ctx, time, deployment) {
        const cycle = 0.5 + 0.5 * Math.sin(time * 9);
        for (const side of [-1, 1]) {
            jet(ctx, side * 11.5, 16, 3 + deployment, 8 + deployment * 12, '#e4814f', '#ffe6a1');
        }
        paint(ctx, toaster.body, alloy(ctx, -16, -10, 16, 16, '#d8ead5', '#81b5a3', '#37636b'), '#21343b', 1.55);
        paint(ctx, toaster.top, '#e1e3cc', '#4e7069', 0.85);
        paint(ctx, toaster.slots, '#27343c', '#6d7b72', 0.65);
        for (const side of [-1, 1]) {
            const lift = 0.5 + 0.5 * Math.sin(time * 7 + side * 1.5);
            ctx.save();
            ctx.translate(side * 7.25, -10 - deployment * (4.1 + lift * 3.8) - lift * 1.3);
            ctx.rotate(side * (0.05 + deployment * 0.19));
            paint(ctx, toaster.bread, alloy(ctx, -4, -13, 4, 2, '#ffe3a2', '#d79753', '#91543b'), '#603d36', 0.8);
            paint(ctx, toaster.butter, '#fff0af');
            ctx.translate(0, -12);
            ctx.scale(.7, .52 + .16 * Math.sin(time * 4 + side));
            paint(ctx, trim.steam, null, '#ffedcdac', 1.55);
            ctx.restore();
        }
        paint(ctx, toaster.fascia, '#ddd9bc', '#54756f', 0.78);
        paint(ctx, toaster.vents, null, '#47766e', 0.98);
        ctx.save();
        ctx.translate(0, deployment * 5.5);
        paint(ctx, toaster.lever, '#b95847', '#613c3c', 0.85);
        ctx.restore();
        disc(ctx, 0, 9.5, 4.5, '#35444c');
        disc(ctx, 0, 9.5, 3.1, '#ae5744');
        ctx.save();
        ctx.translate(0, 9.5);
        ctx.rotate(-0.64 + deployment * 1.9);
        paint(ctx, toaster.dial, null, '#ffdfa2', 0.85);
        ctx.restore();
        disc(ctx, -9, 9.4, 1.05, '#546757');
        disc(ctx, 9, 9.4, 1.05 + deployment * cycle * 0.35, deployment > 0.1 ? '#ff9a62' : '#ab6e45');
    }

    const liman = {
        strut: path('M11-8 Q18-10 22-5 L21-1 Q16-4 12-3Z M12 6 Q18 7 21 4 L22 8 Q19 13 10 12Z'),
        float: path('M21-13 C25-13 27-8 27 0 C27 10 25 15 21 15 C17 15 16 9 16 0 C16-8 17-13 21-13Z'),
        bands: path('M17-6 Q21-3 26-6 M16.7 6 Q21.5 8 26.4 6'),
        floatGlint: path('M21-11 Q18-9 18-4 M18 1 V4'),
        chassis: path('M-12-10 Q-18-7-17 4 C-16 15-9 22-5 23 H5 C9 22 16 15 17 4 Q18-7 12-10Z'),
        hull: path('M0-24 C12-24 16-15 16-5 C16 6 10 12 4 13 H-4 C-10 12-16 6-16-5 C-16-15-12-24 0-24Z'),
        hullSeam: path('M-12-14 Q0-24 12-14 M-13 4 Q-10 10-5 11 M13 4 Q10 10 5 11'),
        hatch: path('M-7 12 Q0 15 7 12 L5 20 Q0 22-5 20Z'),
        vents: path('M-3 16 H3 M-2.4 18.4 H2.4'),
        glassGlint: path('M-6.5-8 Q-4.5-13 1-12.4 Q-1-10.7-3.4-10 Q-4.6-9.4-6.5-8Z'),
        glassRim: path('M2 2.4 Q5.4 1.8 6.7-1.3'),
        arm: path('M12 10 Q16 7 16 2 L14-1 Q13-4 15-6'),
        claw: path('M15-6 Q14-8 13-8 M15-6 Q16-8 18-7.5'),
        sonar: path('M-12-20 Q0-32 12-20')
    };

    function drawLiman(ctx, time, deployment, steering) {
        const reduced = detailedShipMotion.matches;
        const ballast = reduced ? 0 : Math.sin(time * 2.1);
        jet(ctx, 0, 22, 4 + deployment * 0.7, 5 + ballast * 0.8 + deployment * 11, '#348aa5', '#e1fff5');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.scale(1 + deployment * 0.14, 1);
            ctx.translate(0, ballast * 0.9 + side * steering * 1.35);
            paint(ctx, liman.strut, '#63888a', '#253647', 1.1);
            paint(ctx, liman.float, alloy(ctx, 17, -7, 27, 7, '#ecce87', '#a6824f', '#343546'), frame, 1.35);
            paint(ctx, liman.bands, null, '#554c48', 1.35);
            paint(ctx, liman.floatGlint, null, '#f2d69a', 0.85);
            disc(ctx, 22, 0.5, 1.1, '#a8f5d6');
            ctx.restore();
        }
        paint(ctx, liman.chassis, alloy(ctx, -12, 0, 8, 23, '#759797', '#3a5760', '#1c2537'), frame, 1.4);
        paint(ctx, liman.hull, alloy(ctx, -10, -20, 14, 9, '#ffdea0', '#b7894c', '#514a48'), '#2b2937', 1.45);
        paint(ctx, liman.hullSeam, null, '#edd09a', 0.78);
        paint(ctx, trim.wave, null, '#493d37', 2.1);
        paint(ctx, trim.wave, null, '#79e5ca', .83);
        paint(ctx, liman.hatch, alloy(ctx, -5, 12, 6, 21, '#c5ad78', '#8c744f', '#464548'), '#203743', 0.95);
        paint(ctx, liman.vents, null, '#242f39', 1.3);
        disc(ctx, 0, -5, 11.7, '#263340');
        disc(ctx, 0, -5, 10.8, alloy(ctx, -6, -14, 7, 4, '#f1dba7', '#997647', '#4e4541'));
        disc(ctx, 0, -5, 8.65, '#182e3e');
        const glass = ctx.createRadialGradient(-3, -9, 0.5, 0, -5, 8);
        glass.addColorStop(0, '#c4ffe9');
        glass.addColorStop(0.41, '#4eaeb3');
        glass.addColorStop(0.76, '#286076');
        glass.addColorStop(1, '#1c3249');
        disc(ctx, 0, -5, 7.95, glass);
        const sweep = reduced ? -.6 : time * 1.85;
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.arc(0, -5, 7.65, sweep - 1.15, sweep);
        ctx.closePath();
        ctx.fillStyle = '#78ffe683';
        ctx.fill();
        disc(ctx, 0, -5, 1.25, '#d7fff1');
        disc(ctx, 4, -3, 1.1, '#ffdc87');
        for (let i = 0; i < 8; i++) {
            const tick = i * tau / 8;
            disc(ctx, Math.cos(tick) * 9.8, -5 + Math.sin(tick) * 9.8, 0.58, '#4b413e');
        }
        paint(ctx, liman.glassGlint, '#d1f9e8');
        paint(ctx, liman.glassRim, null, '#71ccc4', 0.7);
        ctx.save();
        ctx.translate(14.3, 8.1);
        ctx.rotate(-deployment * 0.27 + (reduced ? 0 : Math.sin(time * 2.1 - 0.7) * 0.17));
        ctx.translate(-14.3, -8.1);
        paint(ctx, liman.arm, null, '#1b2838', 2.8);
        paint(ctx, liman.arm, null, '#d6b474', 1.3);
        paint(ctx, liman.claw, null, '#efcf92', 0.92);
        disc(ctx, 14.3, 8.1, 1.25, '#748e87');
        ctx.restore();
        if (deployment > 0) {
            ctx.save();
            const wave = (time * 1.65) % 1;
            const travel = reduced ? 0.35 : wave;
            ctx.translate(0, -3 - deployment * travel * 7);
            ctx.scale(1 + deployment * travel * 0.3, 1);
            ctx.globalAlpha *= deployment * (1 - wave) * 0.7;
            paint(ctx, liman.sonar, null, '#a7efdb', 0.9);
            ctx.restore();
        }
    }

    const origami = {
        wing: path('M2-5 25-17 24-9 18-1 27 3 13 9 7 7 2 12Z'),
        fold: path('M3-4 25-17 18-1 27 3 13 9 13 4Z'),
        backing: path('M3-5 16-3 22-8 18-1 27 3 22 5 13 4Z'),
        print: path('M17-10 21-12 17-5 M18 2 23 3 19 5'),
        body: path('M0-18 5-12 6-1 4 8 10 21 0 16-10 21-4 8-6-1-5-12Z'),
        crease: path('M0-15V15 M-6-1 0 3 6-1 M-4 8 0 12 4 8'),
        crown: path('M-4-14 0-23 6-22 11-17 4-18 0-14Z'),
        innerWing: path('M7 4 19 7 15 16 7 12Z')
    };

    function drawOrigami(ctx, time, deployment) {
        jet(ctx, 0, 17, 1.6 + deployment * 0.7, 8 + deployment * 11, '#8081bd', '#f7ece1');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(deployment * 2.7, 0);
            ctx.rotate(Math.sin(time * 4.2) * 0.08 - deployment * 0.25);
            if (deployment > 0) {
                ctx.save();
                ctx.translate(0, deployment * 2.8);
                ctx.rotate(deployment * 0.19);
                ctx.globalAlpha *= deployment;
                paint(ctx, origami.innerWing, '#d67c72', '#714b60', 0.8);
                ctx.restore();
            }
            paint(ctx, origami.wing, '#eadcc7', '#4e485a', 1.2);
            paint(ctx, origami.fold, alloy(ctx, 5, -9, 20, 7, '#fff0d8', '#d4cad0', '#9185a1'));
            paint(ctx, origami.backing, '#54547d', '#6f6386', 0.55);
            paint(ctx, origami.print, null, '#fae4cb', 0.82);
            paint(ctx, trim.print, alloy(ctx, 8, -9, 17, -4, '#a84557', '#e49280', '#fac18f'));
            disc(ctx, 11, -5, .76, '#fff3c6');
            ctx.restore();
        }
        paint(ctx, origami.body, alloy(ctx, -4, -14, 6, 17, '#fff3d9', '#e4d6c5', '#a691a9'), '#5c4b64', 1.05);
        paint(ctx, origami.crease, null, '#a18da7', 0.92);
        paint(ctx, origami.crown, '#b45155', '#6c3d50', 0.85);
    }

    // Sculpted amber ceramic over a dark, swept organic airframe.
    const prism = {
        root: path('M4-12C11-14 17-8 19 1Q20 12 9 18L4 13Z'),
        wing: path('M5-7C11-9 19-16 26-20Q30-22 29-17C28-7 24 5 17 13Q13 19 8 19C11 10 8 3 5-7Z'),
        enamel: path('M9-7C15-10 22-15 26-17C25-6 21 5 15 11Q12 14 12 15C14 6 12-1 9-7Z'),
        lip: path('M26-18Q28-20 27-14C25-1 20 10 13 16Q20 5 22-4Z'),
        inlay: path('M12-5C18-7 22-12 24-14Q20-3 15 4'),
        vent: path('M12 7Q16 5 19 1L17 9Q14 13 12 14Z'),
        nacelle: path('M8 7C11 3 14 5 15 10L14 17Q11 21 8 17Z'),
        hull: path('M0-27C4-25 8-17 9-9C10-2 6 4 9 12Q10 18 5 21Q0 24-5 21Q-10 18-9 12C-6 4-10-2-9-9C-8-17-4-25 0-27Z'),
        shoulder: path('M0-25C6-19 8-10 7-5Q5 1 5 7L2 15Q4 3 1-3Q-3-12 0-25Z'),
        glass: path('M0-20C4-18 5-13 4-9Q3-5 0-4Q-3-5-4-9C-5-13-4-18 0-20Z'),
        glassLight: path('M-1-18Q-4-14-2-10'),
        seat: path('M0-2C5-2 7 3 6 8Q5 15 0 17Q-5 15-6 8C-7 3-5-2 0-2Z'),
        core: path('M0 0C4 1 5 6 3 10Q2 13 0 14Q-2 13-3 10C-5 6-4 1 0 0Z'),
        trim: path('M-7 10Q-8 17-4 19 M7 10Q8 17 4 19')
    };
    function drawPrismFlame(ctx, phase, pulse, deployment) {
        const lean = Math.sin(phase * 5.2) * .75 + Math.sin(phase * 8.3) * .33;
        const tip = -4.4 - pulse * 1.5 - deployment * .8;
        const width = 1.65 + pulse * .5;
        bloom(ctx, 0, 7, 5.8 + pulse * 2.8 + deployment * 1.6, '#ff994f');
        ctx.save();
        ctx.translate(0, 7);
        const flame = ctx.createLinearGradient(0, tip, 0, 3);
        flame.addColorStop(0, '#ff6597');
        flame.addColorStop(.48, '#ffa64e');
        flame.addColorStop(.78, '#ffe883');
        flame.addColorStop(1, '#fffbed');
        ctx.fillStyle = flame;
        ctx.beginPath();
        ctx.moveTo(lean, tip);
        ctx.bezierCurveTo(lean + .8, tip * .48, width + .5, -1, width, 1);
        ctx.bezierCurveTo(width * .58, 3.8, -width * .8, 3.6, -width, 1.1);
        ctx.bezierCurveTo(-width * 1.4, -.9, lean - .3, tip * .58, lean, tip);
        ctx.closePath();
        ctx.fill();
        disc(ctx, lean * .18, 1, .62 + pulse * .32, '#fffbed');
        ctx.restore();
    }

    function drawDawnPrism(ctx, time, deployment) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const pulse = .5 + .5 * Math.sin(phase * 3.8);
        const flex = Math.sin(phase * 2.4) * .037;
        const crest = .5 + .31 * Math.cos(phase * 1.7);
        bloom(ctx, 0, 7, 15 + deployment * 6, '#e75788');
        for (const side of [-1, 1]) {
            ctx.save(); ctx.scale(side, 1);
            paint(ctx, prism.root, '#39273b', frame, 1.1);
            ctx.translate(deployment * 4, -deployment * 1.5); ctx.rotate(deployment * .14 + flex);
            jet(ctx, 11, 17, 2.1, 7 + pulse * 4 + deployment * 12, '#d74c83', '#ffdfa0');
            paint(ctx, prism.wing, alloy(ctx, 8,-19,27,19,'#fff0cc','#b9855a','#43263e'), frame, 1.15);
            paint(ctx, prism.enamel, alloy(ctx, 9,-15,25,15,'#fff6dc','#e3ae77','#9d5260'), '#b67d69', 0.45);
            paint(ctx, prism.lip, alloy(ctx, 26,-19,13,16,'#fff9e5','#ffca78','#c96376'));
            paint(ctx, trim.dawn, alloy(ctx, 18, -12, 14, 5, '#ffedc5', '#f98168', '#8e355a'), '#ffda9d', .56);
            paint(ctx, prism.vent, '#4f3045', '#a26b65', 0.5);
            const glint = ctx.createLinearGradient(10, 6, 26, -16);
            glint.addColorStop(0, '#e48d9e');
            glint.addColorStop(crest - .17, '#f9b16f');
            glint.addColorStop(crest, '#fff9db');
            glint.addColorStop(crest + .17, '#ffac72');
            glint.addColorStop(1, '#f7a9c3');
            paint(ctx, prism.inlay, null, glint, .85 + pulse * .28);
            paint(ctx, prism.nacelle, alloy(ctx,8,6,15,19,'#e9ba89','#8d5659','#35253b'), frame, 0.85);
            ctx.restore();
        }
        paint(ctx, prism.hull, alloy(ctx,-9,-23,10,21,'#fff7df','#cf9b72','#553044'), frame, 1.2);
        paint(ctx, prism.shoulder, alloy(ctx,0,-24,8,16,'#fff9e8','#f4c998','#a45d65'));
        paint(ctx, prism.glass, alloy(ctx,-4,-20,5,-4,'#ffe3d5','#a34b77','#302641'), '#634257', 0.85);
        paint(ctx, prism.glassLight, null, '#fff0db', 0.7);
        paint(ctx, prism.seat, '#43283c', '#b57c75', 0.7);
        paint(ctx, prism.core, alloy(ctx, -4, 0, 5, 14, '#70334c', '#4e263b', '#271929'), '#d59677', .65);
        drawPrismFlame(ctx, phase, pulse, deployment);
        paint(ctx, prism.trim, null, '#f6c48e', 0.8);
    }

    const selene = {
        spar: path('M4-7 13-5 15 5 8 13 4 9Z'),
        wing: path('M7 10Q15 7 17-3L14-13 19-20 24-12Q27 1 18 11L11 18 8 15Z'),
        plating: path('M12 9Q19 4 20-4L17-12 19-16 22-11Q24 1 17 9L12 15Z'),
        bevel: path('M19-19 24-12Q27 1 18 11L11 18 12 15 17 10Q24 0 22-11Z'),
        seams: path('M18-9 21-11 M20-5 23-7 M20 2 23 1 M17 7 20 7'),
        nozzle: path('M9 13 14 12 13 18 9 20 7 17Z'),
        body: path('M0-24 5-17 7-8 6 0 8 10 5 18H-5L-8 10-6 0-7-8-5-17Z'),
        trim: path('M0-22 4-16 5-11 2-13 0-17-2-13-5-11-4-16Z M-7 9-4 12-3 17H-5Z M7 9 4 12 3 17H5Z'),
        cockpit: path('M0-17 3-12 4-8 0-5-4-8-3-12Z'),
        reactorSeat: path('M0-4 5-1 6 6 3 11H-3L-6 6-5-1Z')
    };

    function drawSelene(ctx, time, deployment) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const pulse = 0.5 + 0.5 * Math.sin(phase * 3.1);
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            paint(ctx, selene.spar, '#2b254c', frame, 1.1);
            ctx.translate(deployment * 3, 0);
            ctx.rotate(deployment * 0.09);
            const ceramic = alloy(ctx, 10, -18, 25, 12, '#edf7ff', '#a7b6e1', '#4b427e');
            paint(ctx, selene.wing, ceramic, frame, 1.35);
            paint(ctx, selene.plating, alloy(ctx, 15, -14, 19, 13, '#9daddb', '#585489', '#2a254e'), '#292449');
            paint(ctx, selene.bevel, '#a394ec', '#dcdaff', 0.45);
            paint(ctx, selene.seams, null, '#17142f', 0.7);
            paint(ctx, selene.nozzle, '#343059', '#111326', 1.05);
            ctx.strokeStyle = '#9ae8ff';
            ctx.lineWidth = 1.05;
            ctx.beginPath();
            ctx.moveTo(9.5, 17.5);
            ctx.lineTo(12, 16.2);
            ctx.stroke();
            ctx.restore();
        }

        paint(ctx, selene.body, alloy(ctx, -6, -21, 8, 16, '#eef6ff', '#8e9cc6', '#343155'), frame, 1.25);
        paint(ctx, selene.trim, '#cbcdf5');
        paint(ctx, selene.cockpit, alloy(ctx, -3, -15, 4, -7, '#edfbff', '#7cceff', '#3b448a'), '#34335b', 0.85);
        paint(ctx, selene.reactorSeat, '#171631', '#625c90', 0.8);
        bloom(ctx, 0, 4, 8 + 2 * pulse + 2 * deployment, '#9786f4');
        disc(ctx, 0, 4, 3.05, '#151430');
        paint(ctx, trim.crescent, alloy(ctx, -6, 2, 4, 11, '#ffe1fc', '#9cfdff', '#9979fa'), '#bcb1ff', .62);
        core(ctx, 0, 4, 2, pulse, '#7485fa', '#ccfaff');
        ctx.strokeStyle = '#cfc5ff';
        ctx.lineWidth = 0.85 + 0.3 * deployment;
        ctx.beginPath();
        const angle = phase * 0.8 - Math.PI * 0.75;
        ctx.arc(0, 4, 3.6, angle, angle + Math.PI * 1.42);
        ctx.stroke();
    }

    // Cryoray: prismatic ice over a translucent, manta-like silhouette.
    const cryoray = {
        wing: path('M3-10C15-12 24-24 33-20C30-15 30-8 24-3Q20 2 23 10Q17 10 15 6Q13 11 14 16C8 13 5 9 3 4Z'),
        crown: path('M5-9C15-13 24-22 31-20L23-9 13-5Z'),
        ice: path('M5-9 13-5 18 0 13 6 7 3Z M23-9 29-14Q28-7 24-3L21 2 18 0Z M18 0 21 2 22 9 15 6Z'),
        veins: path('M7-8 13-5 23-9 31-20 M13-5 18 0 13 6 13 12 M18 0 21 2 M23-9 21 2 22 9'),
        rim: path('M5-10C15-12 24-24 33-20Q29-16 29-12 M24-3Q20 2 23 10'),
        body: path('M0-26Q5-24 6-17C7-12 11-6 8 2L5 13 0 21-5 13-8 2C-11-6-7-12-6-17Q-5-24 0-26Z'),
        lens: path('M0-22 3.5-14 2-8 0-6-2-8-3.5-14Z'),
        spine: path('M-5-7-3-2 M5-7 3-2 M-4 8 0 16 4 8'),
        shard: path('M0-7 3.5-2 2 4-1 7-3.5 1Z'),
        shardFace: path('M0-7 .5-1-1 7-3.5 1Z')
    };

    function drawCryoray(ctx, time, deployment, steering, shotPulse) {
        const phase = detailedShipMotion.matches ? 0 : time;
        const beat = .5 + .5 * Math.sin(phase * 3.1);
        const crest = .5 + .31 * Math.sin(phase * 1.85);
        bloom(ctx, 0, 4, 18 + 5 * deployment, '#57bbd7');
        for (const side of [-1, 1]) {
            ctx.save(); ctx.scale(side, 1);
            ctx.translate(deployment * 2, -deployment * 1.5);
            ctx.rotate(Math.sin(phase * 2.85) * .095 - deployment * .13 + side * steering * .1);
            jet(ctx, 9, 11, 2, 8 + 4 * beat + 11 * deployment, '#7d84df', '#e4fcff');
            paint(ctx, cryoray.wing, alloy(ctx, 16, -19, 18, 15, '#f1ffff', '#72b8cf', '#332854'), '#30466b', 1.1);
            paint(ctx, cryoray.ice, alloy(ctx, 13, -10, 22, 9, '#defcff', '#92a4e2', '#504581'));
            paint(ctx, cryoray.crown, alloy(ctx, 13, -9, 27, -19, '#a4deee', '#fbffff', '#aae7e5'));
            paint(ctx, cryoray.veins, null, '#e6f8ff99', .67);
            const spectral = ctx.createLinearGradient(5, 7, 32, -18);
            spectral.addColorStop(0, '#a2aaf4'); spectral.addColorStop(crest - .16, '#9cf5e5');
            spectral.addColorStop(crest, '#fff9ff'); spectral.addColorStop(crest + .16, '#dcc7ff'); spectral.addColorStop(1, '#86cfe5');
            paint(ctx, cryoray.rim, null, spectral, 1.45);
            paint(ctx, trim.frost, alloy(ctx, 12, -6, 22, 6, '#2b4576', '#51abc8', '#6156a4'), '#d4ffff', .7);
            for (let i = 0; i < 3; i++) {
                ctx.save();
                const swing = Math.sin(phase * 2.7 + i) * 1.3;
                ctx.translate(14 + i * 6.25 + deployment * (1 + i * .75), 17 - i * 2.3 + swing);
                ctx.rotate(.45 + i * .24 + deployment * .38 + swing * .08);
                const size = .86 - i * .15 + deployment * .36;
                ctx.scale(size, size);
                paint(ctx, cryoray.shard, alloy(ctx, -3, -5, 3, 6, '#eaffff', '#9eebf0', '#5c4ca6'), '#5076a5', .8);
                paint(ctx, cryoray.shardFace, '#f6ffffa8');
                ctx.restore();
            }
            ctx.restore();
        }
        paint(ctx, cryoray.body, alloy(ctx, -7, -19, 6, 17, '#efffff', '#8fb8d5', '#32325b'), '#27314e', 1.15);
        paint(ctx, cryoray.lens, alloy(ctx, -3, -21, 3, -7, '#fdefff', '#a6bbee', '#483466'), '#4a6081', .7);
        paint(ctx, cryoray.spine, null, '#e2fdff', .85);
        disc(ctx, 0, 3, 4.2, '#24395d');
        core(ctx, 0, 3, 2.5 + deployment * .65, beat, '#8fe6f1', '#fff5ff');
        if (shotPulse > 0) {
            ctx.save(); ctx.globalAlpha *= shotPulse;
            bloom(ctx, 0, -25, 5 + shotPulse * 3, '#adf8ef');
            disc(ctx, 0, -25, 1.25, '#f0ffff');
            ctx.restore();
        }
    }

    // Black Sun: an eclipse held in a gilded ceremonial frame.
    const blackSun = {
        anchor: path('M0-28 5-21 4-15 0-9-4-15-5-21Z M0 9 5 17 4 22 0 26-4 22-5 17Z'),
        bridge: path('M3-9Q8-14 13-16L18-11Q13-10 10-6L8 7Q13 10 17 11L14 15Q8 13 3 9Z'),
        sickle: path('M10-24C22-20 27-11 26 1Q25 15 10 22L14 14Q22 5 18-5Q15-12 10-14L13-18Z'),
        ivory: path('M11-22C22-17 25-9 24 2Q24 11 14 18L16 13Q22 5 20-3Q18-12 13-15L15-18Z'),
        gilding: path('M11-23C22-18 26-9 25 0 M16 13Q22 5 20-3 M12-21 15-19 14-16 M20 9 22 6'),
        engraving: path('M18-14 20-12 19-11 M20-10 22-8 21-7 M22-6 23-4 22-3 M22 1 23 3 22 4'),
        jewel: path('M0-3 1.55 0 0 3-1.55 0Z')
    };

    function drawEclipseOrbit(ctx, phase, tilt, radius, aspect, front) {
        ctx.save(); ctx.rotate(tilt);
        const start = front ? 0 : Math.PI;
        ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * aspect, 0, start + .04, start + Math.PI - .04);
        ctx.strokeStyle = front ? '#da995c' : '#8b6279'; ctx.lineWidth = front ? 1.05 : .75;
        ctx.stroke();
        const angle = (phase % tau + tau) % tau;
        if (angle >= start && angle < start + Math.PI) {
            ctx.translate(Math.cos(angle) * radius, Math.sin(angle) * radius * aspect);
            ctx.rotate(angle);
            paint(ctx, blackSun.jewel, '#fff0c7', '#a56176', .55);
        }
        ctx.restore();
    }

    function drawBlackSun(ctx, time, deployment, steering, shotPulse) {
        const reduced = detailedShipMotion.matches;
        const phase = reduced ? 0 : time;
        const pulse = .5 + .5 * Math.sin(phase * 2.5);
        const tilt = -.54 + Math.sin(phase * .72) * .15 + steering * .085;
        const orbit = 28 + deployment * 7;
        const radius = 10.8 + deployment * 1.7;
        const angle = phase * 1.7 + .75;
        const counter = -phase * 1.32 + 2;
        bloom(ctx, 0, 0, 22 + deployment * 8, '#ca674c');
        if (deployment > 0) {
            ctx.save(); ctx.globalAlpha *= deployment * .72;
            drawEclipseOrbit(ctx, counter, -tilt, orbit - 1, .56, false);
            ctx.restore();
        }
        drawEclipseOrbit(ctx, angle, tilt, orbit, .44, false);
        jet(ctx, 0, 22, 2.5 + deployment, 6 + 3 * pulse + 13 * deployment, '#a74c68', '#ffdfae');
        paint(ctx, blackSun.anchor, alloy(ctx, -4, -25, 5, 22, '#fff3cb', '#ae7662', '#342539'), '#3c263b', .95);
        paint(ctx, trim.eclipse, alloy(ctx, -2, -24, 2, -16, '#fff0c7', '#d96345', '#4b1f38'), '#ffdb92', .8);
        for (let i = 0; i < 14; i++) {
            ctx.save();
            ctx.rotate(i * tau / 14 + phase * .24);
            ctx.fillStyle = i % 2 ? '#f89068' : '#ffc98d';
            ctx.fillRect(-.54, radius, 1.08, 3.75 + 1.85 * Math.sin(i * 3 + phase * 3));
            ctx.restore();
        }
        for (const side of [-1, 1]) {
            ctx.save(); ctx.scale(side, 1);
            paint(ctx, blackSun.bridge, alloy(ctx, 6, -12, 16, 13, '#7c5a67', '#4d3347', '#151323'), '#372439', .85);
            ctx.translate(deployment * 4 + (reduced ? 0 : Math.sin(phase * 2 + side) * .65), 0);
            ctx.rotate(-deployment * .13 + side * steering * .09);
            paint(ctx, blackSun.sickle, alloy(ctx, 13, -22, 23, 19, '#825f72', '#3f2e45', '#171322'), '#8a5b6c', .9);
            paint(ctx, blackSun.ivory, alloy(ctx, 16, -21, 22, 17, '#fff9e2', '#d5b9a8', '#664450'), '#624355', .55);
            paint(ctx, blackSun.gilding, null, '#f3be77', 1);
            paint(ctx, blackSun.engraving, null, '#725060', .75);
            ctx.restore();
        }
        const edge = ctx.createLinearGradient(-radius, -radius, radius, radius);
        edge.addColorStop(0, '#fff4bf'); edge.addColorStop(.33, '#efc083');
        edge.addColorStop(.68, '#995269'); edge.addColorStop(1, '#ffad66');
        disc(ctx, 0, 0, radius + 1.2 + pulse * .5, edge);
        disc(ctx, 0, 0, radius, alloy(ctx, -7, -8, 5, 8, '#25192b', '#100c17', '#04040a'));
        for (let i = 0; i < 3; i++) {
            const p = phase * (.74 + i * .38) + i * tau / 3;
            ctx.beginPath(); ctx.arc(0, 0, radius + .85, p, p + .33 + deployment * .36);
            ctx.strokeStyle = i === 1 ? '#f7a487' : '#fff6dc'; ctx.lineWidth = .75 + pulse * .45;
            ctx.stroke();
        }
        drawEclipseOrbit(ctx, angle, tilt, orbit, .44, true);
        if (deployment > 0) {
            ctx.save(); ctx.globalAlpha *= deployment * .72;
            drawEclipseOrbit(ctx, counter, -tilt, orbit - 1, .56, true);
            ctx.restore();
        }
        if (shotPulse > 0) {
            ctx.save(); ctx.globalAlpha *= shotPulse;
            bloom(ctx, 0, -25, 5 + shotPulse * 3, '#ff9d52');
            disc(ctx, 0, -25, 1.5, '#fff2bb');
            ctx.restore();
        }
    }

    // The super hulls replace the cruise silhouettes instead of decorating them.
    const cryoAscended = {
        arm: path('M3-4 9-9 16-12 26-26 34-29 31-19 24-8 17-4 30-6 38 0 29 6 17 4 25 11 29 23 21 19 13 9 5 7Z'),
        face: path('M9-5 17-10 32-27 24-12 18-6Z M17 0 30-4 36 0 29 3Z M13 5 22 11 27 20 20 15Z'),
        seams: path('M8-3 17-8 32-27 M12 0H36 M9 4 19 10 27 20 M18-6 22-2 M18 4 21 7'),
        keel: path('M0-34 5-24 5-14 12 0 6 12 4 24 0 31-4 24-6 12-12 0-5-14-5-24Z'),
        bevel: path('M0-32 4-22 3-13 9-1 0-5-8 0-3-13-4-22Z M0 6 5 11 3 23 0 29-3 23-5 11Z'),
        iris: path('M0-10 7-5 8 4 0 10-8 4-7-5Z')
    };

    function drawCryoAscended(ctx, time, steering, shotPulse) {
        const breath = .5 + .5 * Math.sin(time * 3.8);
        bloom(ctx, 0, 0, 23 + breath * 4, '#759bf1');
        for (const side of [-1, 1]) {
            ctx.save(); ctx.scale(side, 1);
            ctx.rotate(steering * side * .08 + Math.sin(time * 2.7) * .038);
            paint(ctx, cryoAscended.arm, alloy(ctx, 14, -22, 25, 20, '#deffff', '#6dcfdf', '#514881'), '#354477', 1.15);
            paint(ctx, cryoAscended.face, alloy(ctx, 17, -22, 27, 15, '#fffaff', '#adffec', '#8c8fe0'));
            paint(ctx, cryoAscended.seams, null, '#dbfaff', .9);
            const drift = (Math.sin(time * 2.1) + 1) * .5;
            disc(ctx, 13 + 16 * drift, -4 - 18 * drift, 1.1, '#ffffff');
            ctx.restore();
        }
        paint(ctx, cryoAscended.keel, alloy(ctx, -7, -23, 7, 20, '#e5feff', '#628daf', '#342451'), '#2c315a', 1.2);
        paint(ctx, cryoAscended.bevel, alloy(ctx, -4, -22, 5, 18, '#f4ffff', '#bac4fb', '#6672b1'));
        paint(ctx, cryoAscended.iris, '#242857', '#a2f9ef', 1.1);
        core(ctx, 0, 0, 5 + shotPulse, breath, '#65d7e9', '#fcfff8');
        if (shotPulse > 0) {
            ctx.save(); ctx.globalAlpha *= shotPulse;
            bloom(ctx, 0, -29, 5 + shotPulse * 3, '#adf8ef');
            disc(ctx, 0, -29, 1.4, '#f0ffff'); ctx.restore();
        }
    }

    const eclipseAscended = {
        obelisk: path('M0-36C7-29 8-19 15-11Q20-6 18 4C15 15 6 25 0 35-6 25-15 15-18 4Q-20-6-15-11C-8-19-7-29 0-36Z'),
        ribs: path('M0-34Q3-22 12-14L15-10Q7-12 0-22Q-7-12-15-10L-12-14Q-3-22 0-34Z M-16 5Q-12 18 0 32 12 18 16 5 9 13 0 24-9 13-16 5Z'),
        blade: path('M13-8Q21-10 30-29Q36-22 33-12Q30-2 21 1Q30 6 28 15Q25 12 17 10L13 5Z'),
        gold: path('M15-7Q25-12 30-27Q34-18 30-12Q26-4 19-1 M17 5Q23 5 27 12'),
        seal: path('M0-13 10-5 10 5 0 13-10 5-10-5Z'),
        engraving: path('M0-29V-24 M0 24V29 M-13-8-15-4 M13-8 15-4 M-14 7-11 11 M14 7 11 11')
    };

    function drawEclipseAscended(ctx, time, steering, shotPulse) {
        const pulse = .5 + .5 * Math.sin(time * 2.8);
        const angle = time * 1.9;
        bloom(ctx, 0, 1, 23 + pulse * 3, '#ee7c4b');
        drawEclipseOrbit(ctx, angle, .86, 25, .32, false);
        drawEclipseOrbit(ctx, -angle + 2.1, -.86, 25, .32, false);
        for (const side of [-1, 1]) {
            ctx.save(); ctx.scale(side, 1);
            ctx.translate(Math.sin(time * 2.1) * 1.35, 0);
            ctx.rotate(steering * side * .08);
            paint(ctx, eclipseAscended.blade, alloy(ctx, 18, -23, 29, 14, '#dcaa8b', '#6a4058', '#1b101e'), '#995a59', .95);
            paint(ctx, eclipseAscended.gold, null, '#ffc987', 1.15);
            ctx.restore();
        }
        paint(ctx, eclipseAscended.obelisk, alloy(ctx, -9, -20, 9, 18, '#61465c', '#221922', '#080710'), '#edab65', 1.25);
        paint(ctx, eclipseAscended.ribs, alloy(ctx, -7, -28, 9, 27, '#fff0be', '#b27250', '#583250'), '#5e3948', .65);
        paint(ctx, eclipseAscended.engraving, null, '#ffc978', .85);
        bloom(ctx, 0, 0, 15 + pulse * 2, '#ff8b4e');
        paint(ctx, eclipseAscended.seal, '#0a0712', '#ffcd91', .85 + pulse * .45);
        // A thin accretion flare crosses the dark seal without filling it in.
        ctx.save(); ctx.rotate(-.42);
        const flame = ctx.createLinearGradient(-14, 0, 14, 0);
        flame.addColorStop(0, '#bc504800'); flame.addColorStop(.28, '#d97051');
        flame.addColorStop(.5, '#fff2b9'); flame.addColorStop(.72, '#e28059'); flame.addColorStop(1, '#bc504800');
        ctx.strokeStyle = flame; ctx.lineWidth = 1.3 + pulse * .5;
        ctx.beginPath(); ctx.moveTo(-14, 1); ctx.quadraticCurveTo(0, 5, 14, 1); ctx.stroke();
        ctx.restore();
        drawEclipseOrbit(ctx, angle, .86, 25, .32, true);
        drawEclipseOrbit(ctx, -angle + 2.1, -.86, 25, .32, true);
        if (shotPulse > 0) {
            ctx.save(); ctx.globalAlpha *= shotPulse;
            bloom(ctx, 0, -31, 5 + shotPulse * 3, '#ff9d52');
            disc(ctx, 0, -31, 1.55, '#fff2bb'); ctx.restore();
        }
    }

    function shiftSuperHull(cruise, ascended) {
        return (ctx, time, deployment, steering, shotPulse) => {
            if (deployment <= 0) return cruise(ctx, time, 0, steering, shotPulse);
            const phase = detailedShipMotion.matches ? 0 : time;
            if (deployment >= 1) return ascended(ctx, phase, steering, shotPulse);
            ctx.save(); ctx.globalAlpha *= 1 - deployment;
            cruise(ctx, time, 0, steering, shotPulse);
            ctx.restore();
            ctx.save(); ctx.globalAlpha *= deployment;
            ascended(ctx, phase, steering, shotPulse);
            ctx.restore();
        };
    }

    const capsuleCourier = {
        wing: path('M5-10 12-9 18-16 25-11 24 3 19 12 11 16 6 9Z'),
        bevel: path('M10-7 13-6 18-13 22-10 22-3 18 0 12 3 9 9Z'),
        trims: path('M12-7 18-13 22-10 M12 4 16 2 21 2 M15 10 19 8 21 4'),
        vent: path('M11 11 15 10 18 11 15 15 13 17Z'),
        hull: path('M0-25 6-18 9-9 8 7 5 14 0 19-5 14-8 7-9-9-6-18Z'),
        deck: path('M0-22 5-17 6-11 0-7-6-11-5-17Z M-6 2-3 6H3L6 2 5 11 0 16-5 11Z'),
        lens: path('M0-15 4-9 3-5 0-2-3-5-4-9Z'),
        core: path('M0 0 3 4 0 8-3 4Z'),
        etch: path('M0-23V-17 M-7-8-5-4 M7-8 5-4 M-5 12 0 16 5 12')
    };

    function drawCapsuleCourier(ctx, time, deployment, steering, shotPulse) {
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(3.4 * deployment, 0);
            ctx.rotate(0.035 * steering * side - 0.09 * deployment);
            paint(ctx, capsuleCourier.wing, alloy(ctx, 10, -16, 23, 16, '#b2adc9', '#4c3057', '#151321'), frame, 1.2);
            paint(ctx, capsuleCourier.bevel, alloy(ctx, 12, -13, 23, 7, '#d8cbdd', '#685075', '#211d34'), '#26192e', 0.6);
            paint(ctx, capsuleCourier.trims, null, '#f99cdd', 0.8);
            bloom(ctx, 15, 13, 4 + deployment * 3, '#7cfbd2');
            paint(ctx, capsuleCourier.vent, '#9effe6', '#213e45', 0.85);
            ctx.restore();
        }
        paint(ctx, capsuleCourier.hull, alloy(ctx, -7, -22, 9, 18, '#a2a2bc', '#423447', '#131421'), frame, 1.15);
        paint(ctx, capsuleCourier.deck, alloy(ctx, -4, -16, 5, 13, '#e5d7e8', '#7c5c83', '#312038'), '#432849', 0.7);
        paint(ctx, capsuleCourier.lens, alloy(ctx, -3, -13, 3, -4, '#e6fff7', '#56d2bb', '#23465d'), '#122830', 0.85);
        paint(ctx, capsuleCourier.etch, null, '#e9a4d8', 0.76);
        bloom(ctx, 0, 4, 6 + deployment * 5 + shotPulse * 3 + Math.sin(time * 5) * 0.9, '#7cfbd2');
        paint(ctx, capsuleCourier.core, '#d6ffee', '#3da990', 0.85);
    }

    const vinylDeck = {
        plinth: path('M-16-15H16L19-11V16L15 20H-15L-19 16V-11Z'),
        deck: path('M-14-13H14L16.5-10V14L13.5 17H-13.5L-16.5 14V-10Z'),
        seams: path('M-16.5 6H-13 M13 6H16.5 M-14 17V14 M14 17V14'),
        armBase: path('M11-13.5H15L16.2-9.5 13-8.2Z'),
        arm: path('M13.5-10.5 8-2 5 3 3.4 2.2 6.4-3.4 12-11.6Z'),
        head: path('M3 1.6 6 3.4 4.6 6 1.8 4.2Z'),
        counter: path('M14.6-13.4 17-11 15.6-8.6 13.2-11Z'),
        strobe: path('M-16 8H-13V13H-16Z'),
        pitch: path('M13 8H16V15H13Z')
    };

    function drawVinyl(ctx, time, deployment, steering, shotPulse) {
        const reduced = detailedShipMotion.matches;
        const phase = reduced ? 0 : time;
        const spin = phase * (2.4 + deployment * 5.2);
        const beat = 0.5 + 0.5 * Math.sin(phase * 4.2);
        ctx.translate(0, Math.sin(phase * 1.9) * 0.8);
        bloom(ctx, 0, 4, 22 + deployment * 8, '#c26ef0');
        jet(ctx, -10, 19, 2 + deployment * 0.7, 6 + beat * 2 + deployment * 11, '#a44fd0', '#ffd9fb');
        jet(ctx, 10, 19, 2 + deployment * 0.7, 6 + beat * 2 + deployment * 11, '#3fb9d8', '#d9fbff');
        paint(ctx, vinylDeck.plinth, alloy(ctx, -17, -14, 17, 19, '#8f7fb8', '#3c2f5e', '#141026'), frame, 1.5);
        paint(ctx, vinylDeck.deck, alloy(ctx, -14, -12, 14, 16, '#2c2347', '#1b1533', '#0d0a1e'), '#6f5a9e', 0.7);
        paint(ctx, vinylDeck.seams, null, '#0a0818', 1.1);

        ctx.save();
        ctx.translate(-2, -1);
        const vinyl = ctx.createRadialGradient(-4, -5, 1, 0, 0, 14);
        vinyl.addColorStop(0, '#3a3352');
        vinyl.addColorStop(0.55, '#171226');
        vinyl.addColorStop(1, '#0a0816');
        disc(ctx, 0, 0, 13.6, vinyl);
        ctx.strokeStyle = '#4e4370';
        ctx.lineWidth = 0.5;
        for (const radius of [12.4, 10.6, 8.8, 7]) {
            ctx.beginPath();
            ctx.arc(0, 0, radius, 0, tau);
            ctx.stroke();
        }
        ctx.save();
        ctx.rotate(spin);
        paint(ctx, trim.vinyl, alloy(ctx, -5, -12, 4, 12, '#7beaff70', '#a379fc18', '#ff7aba65'));
        ctx.globalAlpha *= 0.55;
        ctx.strokeStyle = '#b9a6e6';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(0, 0, 11.4, -0.5, 0.6);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 9.6, Math.PI - 0.4, Math.PI + 0.7);
        ctx.stroke();
        ctx.restore();
        bloom(ctx, 0, 0, 7 + deployment * 4 + shotPulse * 3, '#f0abfc');
        disc(ctx, 0, 0, 4.6, alloy(ctx, -3, -4, 3, 4, '#ffd9fb', '#e879d9', '#8b3d9e'));
        disc(ctx, 0, 0, 1.1, '#1b1030');
        ctx.restore();

        if (deployment > 0) {
            ctx.save();
            ctx.globalAlpha *= deployment * (0.5 + beat * 0.3);
            ctx.lineWidth = 1.2;
            const ring = 15 + ((phase * 26) % 12);
            ctx.strokeStyle = '#67e8f9';
            ctx.beginPath();
            ctx.arc(-2, -1, ring, 0, tau);
            ctx.stroke();
            ctx.strokeStyle = '#f0abfc';
            ctx.beginPath();
            ctx.arc(-2, -1, ring + 5, 0, tau);
            ctx.stroke();
            ctx.restore();
        }

        ctx.save();
        ctx.translate(13.5, -10.5);
        ctx.rotate(Math.sin(phase * 1.3) * 0.05 + steering * 0.1 - deployment * 0.16);
        ctx.translate(-13.5, 10.5);
        paint(ctx, vinylDeck.counter, alloy(ctx, 13, -13, 17, -9, '#c9bede', '#6a5f8a', '#241d3d'), '#171230', 0.7);
        paint(ctx, vinylDeck.arm, alloy(ctx, 12, -11, 4, 4, '#d8cfe8', '#7a6f96', '#2c2447'), '#171230', 0.8);
        paint(ctx, vinylDeck.head, '#67e8f9', '#123a4a', 0.7);
        ctx.restore();
        paint(ctx, vinylDeck.armBase, alloy(ctx, 11, -13, 16, -8, '#a99cc4', '#4a3f6e', '#191330'), frame, 0.9);

        paint(ctx, vinylDeck.strobe, '#120d24', '#5c4d85', 0.7);
        disc(ctx, -14.5, 10.5, 0.9, beat > 0.5 ? '#ff5fb0' : '#58254a');
        paint(ctx, vinylDeck.pitch, '#120d24', '#5c4d85', 0.7);
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(13.6, 12.6 - deployment * 3.4, 1.8, 1.2);
    }

    const arcadeCab = {
        body: path('M-13-25H13L15-20V18L11 22H-11L-15 18V-20Z'),
        strips: path('M-13.4-18V16 M13.4-18V16'),
        marquee: path('M-12-24H12L13.5-19.5H-13.5Z'),
        bezel: path('M-11-17H11V-1H-11Z'),
        screen: path('M-9.5-15.5H9.5V-2.5H-9.5Z'),
        panel: path('M-11 1H11L13 9H-13Z'),
        panelEdge: path('M-12.4 7H12.4'),
        kick: path('M-11 11H11V19H-11Z'),
        vents: path('M-8 13H-2 M-8 15.5H-2 M2 13H8 M2 15.5H8'),
        stick: path('M-4.5 5-3.2 1.2-1.8 1.6-3.1 5.4Z'),
        coin: path('M-2 16H2V18H-2Z')
    };
    const invaderCells = [
        [-2, -3], [2, -3],
        [-3, -2], [-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2], [3, -2],
        [-4, -1], [-3, -1], [-1, -1], [0, -1], [1, -1], [3, -1], [4, -1],
        [-4, 0], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [4, 0]
    ];
    const invaderLegsA = [[-3, 1], [-1, 1], [1, 1], [3, 1], [-4, 2], [4, 2]];
    const invaderLegsB = [[-4, 1], [-2, 1], [0, 1], [2, 1], [4, 1], [-3, 2], [3, 2]];

    function drawArcade(ctx, time, deployment, steering, shotPulse) {
        const reduced = detailedShipMotion.matches;
        const phase = reduced ? 0 : time;
        const beat = 0.5 + 0.5 * Math.sin(phase * 5.4);
        ctx.translate(0, Math.sin(phase * 2.1) * 0.7);
        bloom(ctx, 0, -6, 20 + deployment * 9, '#8b5cf6');
        jet(ctx, -8, 21, 2 + deployment * 0.7, 6 + beat * 2 + deployment * 11, '#7c3aed', '#f3e8ff');
        jet(ctx, 8, 21, 2 + deployment * 0.7, 6 + beat * 2 + deployment * 11, '#b45309', '#fff3c4');
        paint(ctx, arcadeCab.body, alloy(ctx, -14, -24, 14, 21, '#6d5a9e', '#322659', '#120d26'), frame, 1.6);
        pair(ctx, () => {
            paint(ctx, trim.arcade, alloy(ctx, 12, -9, 17, 7, '#ec87fd', '#7837c8', '#332353'), frame, .9);
            for (let i = 0; i < 5; i++) {
                ctx.fillStyle = (i + Math.floor(phase * 5)) % 5 < 2 ? '#ffe678' : '#6cfdf6';
                ctx.fillRect(13.2, -9 + i * 3.5, 1.6, 2);
            }
        });
        paint(ctx, arcadeCab.strips, null, deployment > 0 ? '#ffd60a' : '#c084fc', 1.1);

        paint(ctx, arcadeCab.marquee, alloy(ctx, -12, -24, 12, -19, '#fff3c4', '#f0b956', '#8a5a17'), '#3a2a10', 0.8);
        const chase = Math.floor(phase * 7);
        for (let lamp = 0; lamp < 5; lamp++) {
            const lit = deployment > 0 || (chase + lamp) % 5 === 0;
            disc(ctx, -9 + lamp * 4.5, -21.7, 1, lit ? '#fffbe8' : '#7a5a20');
            if (lit) bloom(ctx, -9 + lamp * 4.5, -21.7, 3, '#ffd60a');
        }

        paint(ctx, arcadeCab.bezel, '#0c081c', '#5c4d85', 0.8);
        paint(ctx, arcadeCab.screen, '#0a0618');
        ctx.save();
        ctx.clip(arcadeCab.screen);
        bloom(ctx, 0, -9, 12 + deployment * 6 + shotPulse * 3, '#c084fc');
        ctx.globalAlpha *= 0.16;
        ctx.fillStyle = '#67e8f9';
        for (let scan = -15; scan < -2; scan += 2.2) ctx.fillRect(-9.5, scan, 19, 0.7);
        ctx.globalAlpha /= 0.16;
        const invX = Math.sin(phase * 1.6) * 4.2;
        const legs = Math.floor(phase * 3) % 2 ? invaderLegsB : invaderLegsA;
        ctx.fillStyle = deployment > 0 ? '#ffd60a' : '#c084fc';
        for (const [cx, cy] of invaderCells.concat(legs)) ctx.fillRect(invX + cx * 1.15 - 0.5, -11.4 + cy * 1.15, 1.05, 1.05);
        ctx.fillStyle = '#0a0618';
        ctx.fillRect(invX - 2.6, -12.4, 1.1, 1.1);
        ctx.fillRect(invX + 1.5, -12.4, 1.1, 1.1);
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(-1.4, -4.6, 2.8, 1.4);
        ctx.fillRect(-0.5, -5.6, 1, 1);
        const bulletY = -5.8 - ((phase * 14) % 6);
        ctx.fillStyle = '#fff3c4';
        ctx.fillRect(-0.4, bulletY, 0.8, 2);
        ctx.restore();
        paint(ctx, arcadeCab.screen, null, '#7a68b8', 0.6);

        paint(ctx, arcadeCab.panel, alloy(ctx, -11, 1, 12, 9, '#8f7fb8', '#4a3f6e', '#1c1533'), frame, 0.9);
        paint(ctx, arcadeCab.panelEdge, null, '#0a0818', 1);
        ctx.save();
        ctx.translate(-3.8, 5);
        ctx.rotate(steering * 0.35);
        paint(ctx, arcadeCab.stick, alloy(ctx, -4, 1, -2, 5, '#d8cfe8', '#6a5f8a', '#241d3d'), '#171230', 0.6);
        disc(ctx, -2.5, 1.2, 1.6, alloy(ctx, -4, 0, -1, 3, '#ff8fc6', '#ff2a85', '#7a1250'));
        ctx.restore();
        disc(ctx, 4, 4, 1.5, shotPulse > 0.4 ? '#fffbe8' : '#ffd60a');
        disc(ctx, 7.2, 5.6, 1.5, shotPulse > 0.4 ? '#d9fbff' : '#67e8f9');

        paint(ctx, arcadeCab.kick, alloy(ctx, -11, 11, 11, 19, '#3c2f5e', '#241d3d', '#0d0a1e'), '#5c4d85', 0.7);
        paint(ctx, arcadeCab.vents, null, '#0a0818', 1.1);
        paint(ctx, arcadeCab.coin, '#120d24', '#f0b956', 0.7);
        if (deployment > 0) {
            ctx.save();
            ctx.globalAlpha *= deployment * (0.55 + beat * 0.35);
            ctx.strokeStyle = '#ffd60a';
            ctx.lineWidth = 1.1;
            for (const side of [-1, 1]) {
                ctx.beginPath();
                ctx.arc(side * 6.5, 15, 3.4 + beat * 1.6, 0, tau);
                ctx.stroke();
            }
            ctx.restore();
        }
    }

    const retroCoupe = {
        wheel: path('M-12.5-16H-9.5V-9H-12.5Z M9.5-16H12.5V-9H9.5Z M-13.5 9H-10.5V17H-13.5Z M10.5 9H13.5V17H10.5Z'),
        body: path('M0-26 6-23 9-16 10-6 11 8 9 18 5 21H-5L-9 18-11 8-10-6-9-16-6-23Z'),
        hood: path('M0-25 5-22 7-16 6-12H-6L-7-16-5-22Z'),
        glass: path('M-6-11H6L7-5H-7Z'),
        roof: path('M-7-4H7L8 6H-8Z'),
        stripes: path('M-1.6-24V-12 M1.6-24V-12 M-1.6-3V5 M1.6-3V5 M-1.6 8V17 M1.6 8V17'),
        rearGlass: path('M-7 7H7L6 12H-6Z'),
        door: path('M-9-5-10.5 8-8.5 16-5 17-4.5 6-5.5-4Z'),
        doorGlass: path('M-8-3-9 7-7 12-5.5 12-5 6-5.8-2Z'),
        doorTrim: path('M-9.6 9-8.4 14.6 M-5.2 7-5 15'),
        grille: path('M-6 14H6V16.5H-6Z'),
        tail: path('M-8 19H8V21H-8Z'),
        vents: path('M-4-19H-1 M1-19H4 M-4-17H-1 M1-17H4')
    };

    function drawRetroCoupe(ctx, time, deployment, steering, shotPulse) {
        const reduced = detailedShipMotion.matches;
        const phase = reduced ? 0 : time;
        const beat = 0.5 + 0.5 * Math.sin(phase * 6.2);
        ctx.translate(0, Math.sin(phase * 2.3) * 0.7);
        bloom(ctx, steering * 2, 6, 24 + deployment * 7, '#ff2a85');
        bloom(ctx, steering * 2, 10, 15 + deployment * 5, '#00f3ff');
        paint(ctx, retroCoupe.wheel, alloy(ctx, -13, -16, 13, 17, '#3a3f52', '#1c2030', '#0a0c16'), frame, 1);
        for (const [hx, hy] of [[-11, -12.5], [11, -12.5], [-12, 13], [12, 13]]) {
            bloom(ctx, hx, hy, 2.6 + deployment * 1.4, '#00f3ff');
            disc(ctx, hx, hy, 1, '#d9fbff');
        }
        jet(ctx, -5, 21, 2 + deployment * 0.8, 7 + beat * 2.5 + deployment * 13, '#c2186b', '#ffd9ec');
        jet(ctx, 5, 21, 2 + deployment * 0.8, 7 + beat * 2.5 + deployment * 13, '#0891b2', '#d9fbff');
        paint(ctx, retroCoupe.body, alloy(ctx, -10, -24, 10, 20, '#d8dbe6', '#6a7188', '#1c2030'), frame, 1.5);
        paint(ctx, retroCoupe.hood, alloy(ctx, -6, -24, 6, -12, '#eef0f6', '#8b93aa', '#2a3044'), '#3a4157', 0.6);
        paint(ctx, retroCoupe.vents, null, '#12151f', 1);
        paint(ctx, retroCoupe.glass, alloy(ctx, -6, -11, 6, -5, '#d9fbff', '#38bdf8', '#0c4a6e'), '#0a2540', 0.8);
        paint(ctx, retroCoupe.roof, alloy(ctx, -7, -4, 7, 6, '#9aa2b8', '#4a5169', '#161a28'), '#2a3044', 0.7);
        paint(ctx, retroCoupe.rearGlass, alloy(ctx, -6, 7, 6, 12, '#a5e8f8', '#2286b3', '#0c3a52'), '#0a2540', 0.7);
        paint(ctx, retroCoupe.stripes, null, '#ff2a85', 1.15);

        if (deployment > 0) {
            ctx.save();
            ctx.globalAlpha *= deployment;
            bloom(ctx, 0, 6, 12 + beat * 3, '#00f3ff');
            ctx.fillStyle = '#0e2a3a';
            ctx.fillRect(-8, -3, 16, 12);
            ctx.strokeStyle = '#67e8f9';
            ctx.lineWidth = 0.7;
            ctx.strokeRect(-8, -3, 16, 12);
            ctx.restore();
        }
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            ctx.translate(-5, -4);
            ctx.rotate(-deployment * 0.5 + side * steering * 0.05);
            ctx.translate(5 + deployment * 6.5, 4 - deployment * 1.5);
            paint(ctx, retroCoupe.door, alloy(ctx, -10, -5, -5, 17, '#c9cdd9', '#5c6379', '#181c2a'), frame, 1.1);
            paint(ctx, retroCoupe.doorGlass, alloy(ctx, -8, -3, -6, 12, '#d9fbff', '#38bdf8', '#0c4a6e'), '#0a2540', 0.6);
            paint(ctx, retroCoupe.doorTrim, null, '#ff8fc6', 0.7);
            ctx.restore();
        }

        paint(ctx, retroCoupe.grille, '#0c0f1a', '#3a4157', 0.7);
        for (const flux of [-2.5, 0, 2.5]) {
            bloom(ctx, flux, 15.2, 2.4 + deployment * 2.2 + shotPulse * 1.6, '#00f3ff');
            disc(ctx, flux, 15.2, 0.8, deployment > 0 || beat > 0.6 ? '#d9fbff' : '#38bdf8');
        }
        paint(ctx, retroCoupe.tail, '#ff2a85', '#7a1250', 0.6);
        bloom(ctx, 0, 20, 6 + deployment * 4, '#ff2a85');
        ctx.save();
        ctx.translate(0, -deployment * 2);
        paint(ctx, trim.spoiler, alloy(ctx, 0, 12, 0, 17, '#e3edff', '#55527a', '#160f28'), frame, .85);
        ctx.fillStyle = '#ff3980';
        ctx.fillRect(-10, 14.3, 20, 1);
        ctx.restore();
        for (const side of [-1, 1]) {
            disc(ctx, side * 4.5, -23.5, 1.1, '#fffbe8');
            if (shotPulse > 0) bloom(ctx, side * 4.5, -23.5, 4 + shotPulse * 3, '#d9fbff');
        }
    }

    // Each seasonal ship has its own silhouette and the same render path in flight and previews.
    const winterHulls = {
        courier: {
            armor: ['#f4fdff', '#78aec9', '#142944'], lamp: '#ffc674', engine: '#82ddff',
            pod: path('M7 -7 C11 -10 13 -14 15 -17 C18 -18 23 -17 26 -13 C29 -7 29 5 25 12 C22 17 16 18 12 13 C9 9 7 2 7 -7 Z'),
            panel: path('M14 -8 C16 -13 18 -15 21 -14 C24 -10 24 0 22 5 C20 8 16 8 14 5 C12 1 12 -4 14 -8 Z'),
            seams: path('M17 -13 H21 M15 9 L18 11 H23 M13 -4 V3'),
            lights: path('M17 3 H21 M17 6 H21'),
            hull: path('M0 -29 C5 -27 8 -20 9 -13 C11 -4 10 7 7 14 C5 19 2 22 0 22 C-3 22 -6 19 -8 14 C-11 6 -11 -4 -9 -13 C-8 -20 -5 -27 0 -29 Z'),
            deck: path('M0 -26 C3 -24 5 -20 6 -15 C3 -16 1 -17 0 -17 C-2 -17 -4 -16 -6 -15 C-5 -20 -3 -24 0 -26 Z M-7 4 C-4 5 -2 7 0 7 C2 7 5 5 7 4 C6 10 4 15 0 18 C-4 15 -6 10 -7 4 Z'),
            glass: path('M0 -19 C3 -17 5 -13 5 -9 C5 -6 2 -4 0 -4 C-3 -4 -5 -6 -5 -9 C-5 -13 -3 -17 0 -19 Z'),
            exhaust: [19, 14, 3.4], nav: [22, -10], reactor: [0, 11, 3], swing: .065
        },
        aurora: {
            armor: ['#e4fdfc', '#7d75be', '#211a43'], lamp: '#9bffe5', engine: '#b58bff',
            pod: path('M6 -7 C14 -10 24 -18 31 -26 C33 -17 31 -7 25 1 C23 4 25 6 30 8 C25 14 17 16 10 12 C7 9 6 3 6 -7 Z'),
            panel: path('M10 -5 C18 -10 25 -16 29 -21 C28 -13 24 -6 18 -1 C15 2 13 5 10 7 C10 3 10 -1 10 -5 Z'),
            seams: path('M13 8 Q21 10 26 8 M16 5 L20 2'),
            lights: path('M12 0 Q23 -7 28 -17 M12 5 Q17 3 20 0'),
            hull: path('M0 -30 C5 -24 8 -17 9 -9 C11 1 9 9 6 15 C4 19 2 22 0 22 C-2 22 -4 19 -6 15 C-9 9 -11 1 -9 -9 C-8 -17 -5 -24 0 -30 Z'),
            deck: path('M0 -26 C2 -23 4 -20 4 -17 C2 -18 1 -19 0 -19 C-1 -19 -2 -18 -4 -17 C-4 -20 -2 -23 0 -26 Z M-7 1 C-6 8 -4 14 0 18 C4 14 6 8 7 1 C8 9 5 16 0 20 C-5 16 -8 9 -7 1 Z'),
            glass: path('M0 -19 C4 -15 6 -10 4 -6 C3 -3 1 -2 0 -2 C-2 -2 -4 -3 -4 -6 C-6 -10 -4 -15 0 -19 Z'),
            exhaust: [16, 11, 2.8], nav: [26, -13], reactor: [0, 8, 3.6], swing: .15
        },
        beacon: {
            // Rounded icebreaker silhouette with a warm rotating lighthouse core.
            armor: ['#d9f4ff', '#547da8', '#0c1831'], lamp: '#ffc56f', engine: '#79d8ff',
            pod: path('M8 -7 C11 -10 14 -14 18 -15 C22 -16 26 -13 28 -8 C30 -3 30 5 27 10 C24 15 19 16 15 13 C12 11 10 7 8 4 C7 1 7 -3 8 -7 Z'),
            panel: path('M17 -7 C19 -11 22 -13 24 -11 C27 -7 27 1 25 6 C23 9 20 10 17 7 C15 4 15 -2 17 -7 Z'),
            seams: path('M18 -10 Q21 -12 24 -10 M17 8 Q21 11 24 8 M13 -2 Q15 2 14 5'),
            lights: path('M19 -4 Q22 -6 25 -4 M19 0 Q22 -2 25 0 M20 4 H24'),
            hull: path('M0 -29 C5 -28 8 -23 9 -17 C11 -10 10 -4 10 1 C11 7 10 13 7 18 C5 22 2 24 0 24 C-3 24 -6 22 -8 18 C-11 13 -12 7 -10 1 C-10 -4 -11 -10 -9 -17 C-8 -23 -5 -28 0 -29 Z'),
            deck: path('M0 -26 C4 -24 6 -21 6 -17 C4 -18 2 -19 0 -19 C-2 -19 -4 -18 -6 -17 C-6 -21 -4 -24 0 -26 Z M-8 4 C-5 6 -3 8 0 8 C3 8 5 6 8 4 C7 11 4 17 0 20 C-4 17 -7 11 -8 4 Z'),
            glass: path('M0 -19 C4 -17 6 -13 5 -9 C5 -5 2 -3 0 -3 C-3 -3 -5 -5 -5 -9 C-6 -13 -4 -17 0 -19 Z'),
            exhaust: [21, 14, 3.2], nav: [25, -8], reactor: [0, 2, 4.6], swing: .075,
            mount: path('M-4 -8 C-1 -10 3 -10 6 -7 C9 -4 10 1 8 5 C6 9 3 11 -1 10 C-5 10 -8 7 -9 3 C-10 -1 -8 -5 -4 -8 Z')
        }
    };

    function winterShip(model) {
        const { armor: [shine, plate, shade], lamp, engine, exhaust: [ex, ey, ew],
            nav: [nx, ny], reactor: [rx, ry, rr] } = model;
        return (ctx, time, deployment = 0, steering = 0, shot = 0) => {
            const phase = detailedShipMotion.matches ? 0 : time;
            const pulse = .5 + .5 * Math.sin(phase * 4);
            bloom(ctx, 0, 8, 14 + deployment * 6, engine);
            for (const side of [-1, 1]) {
                ctx.save();
                ctx.scale(side, 1);
                ctx.translate(deployment * 3.4, 0);
                ctx.rotate(deployment * model.swing + steering * side * .06 + Math.sin(phase * 2.4) * model.swing * .33);
                jet(ctx, ex, ey, ew, 8 + pulse * 3 + deployment * 7 + shot * 3, engine, '#edfcff');
                paint(ctx, model.pod, alloy(ctx, 25, -20, 9, 17, shine, plate, shade), frame, 1.18);
                paint(ctx, model.panel, alloy(ctx, 19, -15, 24, 12, shine, plate, shade), shade);
                paint(ctx, model.seams, null, shade, 1.05);
                ctx.save();
                const glow = .5 + .5 * Math.sin(phase * 4 - side * .6);
                ctx.globalAlpha *= .43 + .57 * glow;
                paint(ctx, model.lights, null, lamp, .85 + deployment * .35);
                if (model === winterHulls.aurora) {
                    ctx.setLineDash([4, 14]);
                    ctx.lineDashOffset = phase * 12 % 18;
                    paint(ctx, model.lights, null, '#ecfff9', 1.65);
                }
                ctx.restore();
                bloom(ctx, nx, ny, 3.2 + pulse * 1.5, lamp);
                disc(ctx, nx, ny, 1.05, '#fff5d4');
                ctx.restore();
            }
            paint(ctx, model.hull, alloy(ctx, -6, -25, 9, 18, shine, plate, shade), frame, 1.2);
            paint(ctx, model.deck, alloy(ctx, -4, -23, 6, 17, shine, plate, shade), shade, .68);
            paint(ctx, model.glass, alloy(ctx, -2, -19, 4, -5, '#e7ffff', engine, '#101a37'), frame, .95);
            if (model.mount) {
                paint(ctx, model.mount, shade, plate, .85);
                ctx.beginPath();
                const sweep = phase * 2.4 - Math.PI * .75;
                ctx.save();
                ctx.rotate(Math.sin(phase * 2.4) * .44);
                paint(ctx, trim.beacon, alloy(ctx, 0, 0, 0, 9, '#ffe9a7a8', '#ffb85058', '#ff993300'));
                ctx.restore();
                ctx.arc(rx, ry, rr + 1.8, sweep, sweep + Math.PI * .8);
                ctx.strokeStyle = lamp;
                ctx.lineWidth = .95;
                ctx.stroke();
                const lightX = rx + Math.cos(sweep) * (rr + 1.8);
                const lightY = ry + Math.sin(sweep) * (rr + 1.8);
                bloom(ctx, lightX, lightY, 4.2, lamp);
                disc(ctx, lightX, lightY, .85, '#fff4bc');
            }
            core(ctx, rx, ry, rr + shot * .55, pulse, lamp, '#fff9e9');
        };
    }

    // The starter fleet has five distinct airframes. Coordinates describe the right
    // half in local flight space. Only the outer panels pivot during acceleration.
    const fleet = {
        viper: {
            colors: ['#dbfbff', '#32dbe5', '#19668d', '#12243c'],
            wing: 'M4-10 10-5 20 13 19 18 10 12 4 14Z',
            bevel: 'M7-5 10-2 18 13 12 9Z M6 1 11 10 6 8Z',
            rail: 'M11 3 16 12 12 10 M6-4 9 2',
            hull: 'M0-23 6-7 7 11 4 16H-4L-7 11-6-7Z',
            glass: 'M0-14Q4-8 3 1L0 5-3 1Q-4-8 0-14Z',
            trim: 'M0-22 0-14 M4-4 5 7 2 11 M1 7 3 5',
            hinge: -.24, nozzle: 12, y: 12
        },
        phantom: {
            colors: ['#ffe2ef', '#ff227a', '#ad124f', '#270f30'],
            wing: 'M4-13 12-6 23 8 25 19 14 10 16 19 6 12Z',
            bevel: 'M6-9 12-4 22 9 23 14 15 6Z M8 0 14 14 9 11Z',
            rail: 'M9-7 20 7 23 14 M12 9 15 15',
            hull: 'M0-25 5-8 8-2 6 5 9 14 0 10-9 14-6 5-8-2-5-8Z',
            glass: 'M0-13 4-2 0 3-4-2Z', trim: 'M0-23 2-9 M6-2 2 4 4 8 M1 6 2 8',
            hinge: -.31, nozzle: 8, y: 12
        },
        solar: {
            colors: ['#fff8c4', '#ffbe25', '#b55618', '#331732'],
            wing: 'M5-6Q16-9 16-21Q29-7 20 9L11 19 14 9 6 11Z',
            bevel: 'M17-17Q25-5 17 7L10 9Q18-3 17-17Z M20 4 17 10 14 13Z',
            rail: 'M18-13Q22-6 17 2 M12-5 15-8 13-2',
            hull: 'M0-24 5-14 6-9Q17-2 8 9L4 16H-4L-8 9Q-17-2-6-9L-5-14Z',
            glass: 'M0-8A7 7 0 1 1 0 6A7 7 0 1 1 0-8Z',
            trim: 'M0-21 3-12 0-10 M9 2 7 7 2 10 M2 13 4 11',
            hinge: -.18, nozzle: 4, y: 15
        },
        spectre: {
            colors: ['#c5ffde', '#49fa99', '#167362', '#0b1528'],
            wing: 'M4-12 10-12 25 3 25 12 19 9 14 16 6 8Z',
            bevel: 'M7-10 10-10 23 4 17 2Z M11 0 19 5 14 12Z',
            rail: 'M9-7 13-3H16L22 4 M17 6 14 9V6 M21 6 23 7',
            hull: 'M0-22 9-10 7-5 10 2 5 12 0 17-5 12-10 2-7-5-9-10Z',
            glass: 'M0-13 5-7 3-2 0 1-3-2-5-7Z',
            trim: 'M0-19 6-11 M5-2 3 3 5 5 M1 5V11L3 9',
            hinge: .26, nozzle: 14, y: 13
        },
        baroque18: {
            colors: ['#fff0c1', '#ffca50', '#8946cf', '#241137'],
            wing: 'M5-7Q13-10 12-22Q23-14 17-5Q28-6 24 6Q22 12 16 10L10 20 5 9Z',
            bevel: 'M8-4Q16-9 14-17Q20-9 13-3L9 7Z M12 7Q20-9 22 1Q24 8 17 7L12 14Z',
            rail: 'M13-19Q19-8 11-4L9 5 M12 7C24-14 27 15 17 7Q14 2 20 3 M16 9 11 16',
            hull: 'M0-26Q9-17 6-10Q15-2 7 8Q6 16 0 20Q-6 16-7 8Q-15-2-6-10Q-9-17 0-26Z',
            glass: 'M0-15Q13-6 0 4Q-13-6 0-15Z',
            trim: 'M0-23Q6-19 4-14 M8 0Q1 3 3 11L0 16 M4 8Q10 1 5-4',
            hinge: -.17, nozzle: 10, y: 16
        }
    };

    function pair(ctx, render) {
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            render(side);
            ctx.restore();
        }
    }

    function buildInterceptor(id) {
        const { colors, wing, bevel, rail, hull, glass, trim, hinge, nozzle, y } = fleet[id];
        const [shell, panel, trace, body, canopy, inlay] = [wing, bevel, rail, hull, glass, trim].map(path);
        const [light, accent, mid, dark] = colors;
        const solar = id === 'solar', royal = id === 'baroque18', stealth = id === 'spectre';
        return (ctx, t, boost, steer, shot) => {
            const beat = .5 + .5 * Math.sin(t * 4);
            const armor = alloy(ctx, -8, -15, 8, 11, light, stealth ? '#37566a' : mid, dark);
            pair(ctx, side => {
                ctx.translate(4, -2);
                ctx.rotate(hinge * boost + side * steer * .045);
                ctx.translate(-4, 2);
                jet(ctx, nozzle, y - 2, 2 + boost, 9 + beat * 2 + boost * 12, accent, light);
                paint(ctx, shell, alloy(ctx, 10, -14, 21, 12, mid, dark, frame), frame, 1.4);
                paint(ctx, panel, alloy(ctx, 15, -12, 12, 12, light, stealth ? '#2d5264' : mid, dark), mid, .6);
                paint(ctx, trace, null, accent, 1);
                core(ctx, nozzle, y - 1, 2.1, beat, accent, light);
                if (stealth) {
                    ctx.fillStyle = accent;
                    const opacity = ctx.globalAlpha;
                    for (let i = 0; i < 3; i++) {
                        ctx.globalAlpha = opacity * (.6 + .4 * Math.sin(i * 2 + t * 5));
                        ctx.fillRect(18 + i * 2, 10 + i * 1.7, 1.3, 1.3);
                    }
                }
            });
            paint(ctx, body, armor, frame, 1.45);
            pair(ctx, () => paint(ctx, inlay, null, royal ? accent : light, .84));
            paint(ctx, canopy, alloy(ctx, -4, -13, 3, 4, light, dark, frame), accent, 1);
            if (solar) {
                ctx.translate(0, -1);
                ctx.rotate(t * .55);
                for (let i = 0; i < 12; i++) {
                    ctx.rotate(tau / 12);
                    ctx.fillStyle = light;
                    ctx.fillRect(-.46, 7.6, .92, i % 2 ? .9 : 2);
                }
                core(ctx, 0, 0, 6 + shot, beat, '#ff890b', '#ffffae');
            } else {
                core(ctx, steer * .8, royal ? -5 : -4, (royal ? 4 : 2.65) + shot, beat, accent, light);
                disc(ctx, -1.2, -7, .75, '#fff');
            }
        };
    }

    const saucer = {
        dome: path('M-15-3C-14-26 14-26 15-3Q0 5-15-3Z'),
        band: path('M-26 1Q-24-5-14-7Q0-1 14-7Q24-5 26 1C26 14-26 14-26 1Z'),
        lens: path('M-19 6Q0 10 19 6Q15 16 0 16Q-15 16-19 6Z'),
        ray: path('M-6 11H6L15 27H-15Z'),
        glint: path('M-11-8Q-9-15-3-16 M-10-6-9-6')
    };
    function drawSaucer(ctx, t, boost, steer, shot) {
        const mint = '#66ffc0', pulse = .5 + .5 * Math.sin(t * 5);
        ctx.save();
        ctx.scale(1, .84 + boost * .45);
        paint(ctx, saucer.ray, alloy(ctx, 0, 11, 0, 27, '#dcffef', '#32f4ab83', '#5bffab00'));
        ctx.restore();
        paint(ctx, saucer.lens, alloy(ctx, 0, 7, 0, 17, '#101430', '#23516c', '#30dc93'), frame, 1.3);
        paint(ctx, saucer.band, alloy(ctx, 0, -7, 0, 10, '#fffdeb', '#7688ae', '#18213e'), frame, 1.5);
        paint(ctx, saucer.dome, alloy(ctx, -5, -19, 3, 0, '#d6fffa', '#43d9a1', '#072039'), frame, 1.2);
        paint(ctx, saucer.glint, null, '#edffff', 1.5);
        disc(ctx, steer * 2, -7, 4.1, '#112342');
        core(ctx, steer * 2, -7, 3.2, pulse, mint, '#fff');
        ctx.beginPath();
        ctx.ellipse(0, .3, 24, 5.4, 0, 0, Math.PI);
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = '#0c162b';
        ctx.stroke();
        for (let i = 0; i < 12; i++) {
            const a = i * tau / 12 + t * 1.25;
            if (Math.sin(a) < 0) continue;
            const x = Math.cos(a) * 23, y = Math.sin(a) * 5.4;
            disc(ctx, x, y, 1.5, i % 3 ? mint : '#ffda67');
        }
        core(ctx, 0, 13, 3.6 + shot, pulse, mint, '#fff');
    }

    const spirit = {
        mantle: path('M-16 5C-21-26 21-26 16 5L19 15Q13 11 10 19Q5 13 0 22Q-5 13-10 19Q-13 11-19 15Z'),
        mask: path('M-12-3C-12-15 12-15 12-3C12 10-12 10-12-3Z'),
        fold: path('M12 2Q17 4 17 12L12 10 10 14 7 8Z'),
        wisp: path('M11 2Q23-4 24 10Q19 7 15 14Z'),
        eye: path('M3-6Q6-8 7-4L6 0Q3 2 3-6Z')
    };
    function drawGhost(ctx, t, boost, steer) {
        const ice = '#98faff';
        ctx.translate(0, Math.sin(t * 3) * .9);
        pair(ctx, side => {
            ctx.rotate(.14 * Math.sin(t * 4 + side) - boost * .64);
            paint(ctx, spirit.wisp, alloy(ctx, 11, 2, 23, 12, '#55bbb4', '#97ffff', '#4b7cf566'), '#bffaff');
        });
        paint(ctx, spirit.mantle, alloy(ctx, -5, -17, 1, 22, '#e3ffff', '#61dfef', '#5f5cff66'), '#92fffb', .9);
        pair(ctx, () => paint(ctx, spirit.fold, '#625aea88', '#abfcff', .6));
        ctx.translate(steer * 1.3, 0);
        paint(ctx, spirit.mask, alloy(ctx, -10, -9, 6, 8, '#387f9d', '#162349', '#322770'), '#e1ffff', 1);
        pair(ctx, () => paint(ctx, spirit.eye, ice));
        disc(ctx, 0, 2, 1.4, '#aaffff');
        ctx.beginPath();
        ctx.ellipse(0, -20, 12, 3, Math.sin(t * 2) * .13, 0, tau);
        ctx.lineWidth = 1.75;
        ctx.strokeStyle = '#ff70b4';
        ctx.stroke();
        core(ctx, 11, -20 + Math.sin(t * 2) * 1.5, 2.4, .65, '#ff67aa', '#fff');
    }

    const tape = {
        case: path('M-18-16H18Q22-16 22-12V12Q22 16 18 16H-18Q-22 16-22 12V-12Q-22-16-18-16Z'),
        face: path('M-18-12H18V8H-18Z'),
        belt: path('M-10-6H10A6 6 0 0 1 10 6H-10A6 6 0 0 1-10-6Z'),
        door: path('M-14 16-11 9H11L14 16Z'),
        stripes: path('M-17-11H-4L-7-8H-17Z M-2-11H2L-1-8H-5Z M4-11H8L5-8H1Z')
    };
    function drawMixTape(ctx, t, boost) {
        const pink = '#ff408c', teal = '#5cf9ec';
        for (const x of [-11, 11]) jet(ctx, x, 14, 2.6, 8 + boost * 13, pink, '#fff');
        paint(ctx, tape.case, alloy(ctx, -16, -14, 18, 12, '#fad1ea', '#952664', '#331431'), frame, 1.6);
        paint(ctx, tape.face, alloy(ctx, 0, -12, 0, 8, '#fff5dd', '#fead63', pink), frame, .85);
        paint(ctx, tape.stripes, '#9d275c');
        paint(ctx, tape.belt, '#160f24', '#ffe8c8', .75);
        paint(ctx, tape.door, '#291c43', '#ff96cd');
        ctx.fillStyle = teal;
        ctx.fillRect(-3.7, -2, 7.4, 4);
        for (const x of [-10, 10]) {
            disc(ctx, x * 1.95, 13, .92, '#ffcdcb');
            disc(ctx, x, 12.6, 1.16, '#050719');
            ctx.save();
            ctx.translate(x, 0);
            ctx.rotate(-t * 3);
            disc(ctx, 0, 0, 4.6, '#fbedd7');
            disc(ctx, 0, 0, 2.3, frame);
            for (let i = 0; i < 6; i++) {
                ctx.rotate(tau / 6);
                ctx.fillStyle = '#33254c';
                ctx.fillRect(-.65, 1.7, 1.3, 2);
            }
            ctx.restore();
        }
    }

    const lightcraft = {
        aurora: {
            colors: ['#e5ffff', '#4df3da', '#7562ed'],
            wing: 'M3-12C12-9 12 4 25 8Q18 20 8 11L4 18Z',
            face: 'M6-7Q13 7 22 9Q13 15 7 7Z',
            rib: 'M6 1Q13 12 21 10 M8 8Q14 15 18 13',
            keel: 'M0-25Q16-2 0 17Q-16-2 0-25Z',
            crest: 'M0-17Q7-4 0 6Q-7-4 0-17Z',
            angle: -.36, sway: .12
        },
        lotus: {
            colors: ['#fff0fd', '#ff77d6', '#7138c5'],
            wing: 'M1 11Q-2-9 9-16Q20 5 1 11Z',
            face: 'M2 9Q9-2 9-13Q15 4 2 9Z',
            rib: 'M1 10Q7 0 9-13',
            keel: 'M0-23Q20-1 0 22Q-20-1 0-23Z',
            crest: 'M0-16 6-1 0 12-6-1Z',
            angle: .23, sway: .09
        },
        prism: {
            colors: ['#fbfcff', '#7feaff', '#db72ff'],
            wing: 'M4 3 10-10 26-14 21 4 15 10 12 6 8 18Z',
            face: 'M7 2 12-8 24-12 17 0Z M13 4 20 2 15 9Z',
            rib: 'M26-14 17 0 4 3 M10-10 17 0 15 10 M17 0 21 4',
            keel: 'M0-27 9-2 0 22-9-2Z', crest: 'M0-21 5 1 0 15-5 1Z',
            angle: -.29, sway: .06
        },
        astral: {
            colors: ['#e0f6ff', '#739dff', '#8e66ec'],
            wing: 'M3-4 13-13 12-3 21 9 10 6 6 17Z',
            face: 'M6-4 11-9 10-2 18 7 8 3Z',
            rib: 'M6 1 10-2 18 7 M8 4 10 6',
            keel: 'M0-25 8-2 5 10 0 22-5 10-8-2Z', crest: 'M0-15 5-2 0 5-5-2Z',
            angle: .24, sway: .045
        }
    };
    function buildLightcraft(id) {
        const { colors, wing, face, rib, keel, crest, angle, sway } = lightcraft[id];
        const [foil, facet, spine, body, gem] = [wing, face, rib, keel, crest].map(path);
        const [white, light, tint] = colors;
        const flower = id === 'lotus', aurora = id === 'aurora', astral = id === 'astral';
        return (ctx, t, boost, steer, shot) => {
            const pulse = .5 + .5 * Math.sin(t * 3);
            const glass = alloy(ctx, -5, -12, 4, 17, white, light, tint);
            bloom(ctx, 0, 0, 22 + 4 * pulse, tint);
            jet(ctx, 0, 12, 3.2, 14 + boost * 12, tint, light);
            pair(ctx, side => {
                for (let i = flower ? 2 : 0; i >= 0; i--) {
                    ctx.save();
                    ctx.rotate(i * .49 + angle * boost + sway * Math.sin(t * 3 - i) + .05 * side * steer);
                    if (flower) {
                        ctx.translate(3 + 2 * boost, i - 1);
                        ctx.scale(1.13, 1 + .18 * i);
                    }
                    if (aurora) {
                        ctx.beginPath();
                        ctx.moveTo(20, 10);
                        ctx.bezierCurveTo(13, 16, 23 + Math.sin(t * 5) * 4, 17, 15, 25);
                        ctx.lineWidth = 2.4;
                        ctx.strokeStyle = alloy(ctx, 17, 10, 17, 25, white, light, tint + '00');
                        ctx.stroke();
                    }
                    paint(ctx, foil, alloy(ctx, 14, -14, 8, 14, light, tint, '#201638'), frame, 1.15);
                    paint(ctx, facet, alloy(ctx, 6, 8, 22, -9, tint, light, white));
                    paint(ctx, spine, null, white, .7);
                    ctx.restore();
                }
            });
            paint(ctx, body, glass, frame, 1.3);
            paint(ctx, gem, alloy(ctx, -3, -9, 5, 9, '#1e2954', '#070e29', tint), white, .78);
            core(ctx, 0, -2, 4.5 + shot, pulse, light, white);
            if (astral || id === 'prism') {
                ctx.rotate(astral ? .42 * Math.sin(t) : -.36);
                ctx.beginPath();
                ctx.ellipse(0, 0, 25, 7, 0, -.45, Math.PI + .45);
                ctx.strokeStyle = white + 'b0';
                ctx.lineWidth = .85;
                ctx.stroke();
                for (let i = 0; i < 4; i++) {
                    const a = i * tau / 4 + t;
                    if (Math.sin(a) < -.3) continue;
                    core(ctx, 25 * Math.cos(a), 7 * Math.sin(a), 2.3, pulse, i % 2 ? light : tint, white);
                }
            }
        };
    }

    return new Map([
        ...Object.keys(fleet).map(id => [id, buildInterceptor(id)]),
        ...Object.keys(lightcraft).map(id => [id, buildLightcraft(id)]),
        ['cassette', drawMixTape],
        ['ghost', drawGhost],
        ['ufo', drawSaucer],
        ['night_swallow', drawSwallow],
        ['iron_atlas', drawAtlas],
        ['sun_needle', drawNeedle],
        ['ion_manta', drawManta],
        ['copper_jackal', drawJackal],
        ['violet_comet', drawComet],
        ['volcanic', drawVolcanic],
        ['aurum', drawAurum],
        ['valkyrie_x', drawValkyrie],
        ['ronin', drawRonin],
        ['dragon', drawNeoDragon],
        ['neko', drawNekoCapsule],
        ['toaster', drawApocalypseToaster],
        ['bathyscaphe_liman', drawLiman],
        ['origami_crane', drawOrigami],
        ['dawn_prism', drawDawnPrism],
        ['selene_9', drawSelene],
        ['cryoray', shiftSuperHull(drawCryoray, drawCryoAscended)],
        ['winter_courier', winterShip(winterHulls.courier)],
        ['winter_aurora', winterShip(winterHulls.aurora)],
        ['winter_beacon', winterShip(winterHulls.beacon)],
        ['capsule_horizon', drawCapsuleCourier],
        ['black_sun', shiftSuperHull(drawBlackSun, drawEclipseAscended)],
        ['vinyl_33', drawVinyl],
        ['arcade_cab', drawArcade],
        ['retro_cruiser', drawRetroCoupe]
    ]);
})();

const drawVolcanicShot = (() => {
    const casing = new Path2D('M0-10 3.5-5 3.6 4 1.8 7H-1.8L-3.6 4-3.5-5Z');
    const fins = new Path2D('M-2.5-3-5 1-5 6-2.5 4Z M2.5-3 5 1 5 6 2.5 4Z');
    const insert = new Path2D('M0-8 2-4 1.5 3 0 4.5-1.5 3-2-4Z');
    const wake = new Path2D('M-2.4 5H2.4L0 12Z');
    return (ctx, shot) => {
        const scale = shot.r / 4;
        ctx.save();
        ctx.translate(shot.x, shot.y);
        ctx.rotate(Math.atan2(shot.vx, -shot.vy));
        ctx.scale(scale, scale);

        ctx.fillStyle = shot.ascended ? '#f48b4abc' : '#ad4c2dce';
        ctx.fill(wake);
        ctx.fillStyle = '#272329';
        ctx.fill(casing);
        ctx.strokeStyle = shot.plasma ? '#ffcf66' : shot.ascended ? '#ffb47a' : '#d5764c';
        ctx.lineWidth = 1;
        ctx.stroke(casing);
        if (shot.ascended) {
            ctx.fillStyle = '#d86b41';
            ctx.fill(fins);
        }
        ctx.fillStyle = shot.plasma ? '#fff4ae' : shot.ascended ? '#fff3da' : '#ffc08b';
        ctx.fill(insert);
        ctx.restore();
    };
})();

const customShipShots = (() => {
    const iceCase = new Path2D('M0-10 3.7-3 2.6 6 0 9-2.6 6-3.7-3Z');
    const iceFacet = new Path2D('M0-9 2.1-3 0 6-1.4 2Z');
    const iceRunners = new Path2D('M-2.5-2-5 5-3 10-1.5 4Z M2.5-2 5 5 3 10 1.5 4Z');
    const iceWake = new Path2D('M-3 2H3L1 14 0 18-1 14Z');
    const eclipseWake = new Path2D('M-4 0Q-6 9 0 20Q6 9 4 0Z');
    const inkAxeHandle = new Path2D('M-2 -8H1L2 10Q2 13 0 13L-2 12Z');
    const inkAxeHead = new Path2D('M-5 -9H2L8 -12Q13 -8 13 -2Q8 0 2 -3H-5Z');
    const inkAxeEdge = new Path2D('M8 -12Q13 -8 13 -2L10 -2Q10 -7 6 -11Z');
    const inkAxeBinding = new Path2D('M-1.5 6L1.4 5M-1.4 9L1.6 8');
    const inkAxeWake = new Path2D('M-3 2Q-6 10 -1 17L1 20Q0 15 4 9L3 2Z');
    const fullCircle = Math.PI * 2;

    function paintWake(ctx, shape, extent, color) {
        const gradient = ctx.createLinearGradient(0, 2, 0, extent);
        gradient.addColorStop(0, color + 'cc');
        gradient.addColorStop(1, color + '00');
        ctx.fillStyle = gradient;
        ctx.fill(shape);
    }

    function drawCryoShot(ctx, shot) {
        paintWake(ctx, iceWake, 18, shot.ascended ? '#76fff6' : '#4a8fe6');
        if (shot.ascended) {
            ctx.fillStyle = '#61dcfd';
            ctx.fill(iceRunners);
        }
        ctx.fillStyle = '#186594';
        ctx.fill(iceCase);
        ctx.strokeStyle = shot.color;
        ctx.lineWidth = 1.1;
        ctx.stroke(iceCase);
        ctx.fillStyle = '#eaffff';
        ctx.fill(iceFacet);
    }

    function drawEclipseShot(ctx, shot, phase) {
        paintWake(ctx, eclipseWake, 20, shot.ascended ? '#ff9a59' : '#c14578');
        const radius = shot.ascended ? 4.9 : 4.1;
        ctx.beginPath();
        ctx.arc(0, -1, radius, 0, fullCircle);
        ctx.fillStyle = '#25142b';
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = shot.color;
        ctx.stroke();
        ctx.strokeStyle = '#fff3be';
        ctx.beginPath();
        ctx.arc(0, -1, radius + 0.2, phase, phase + 1.65);
        ctx.stroke();
        if (shot.ascended) {
            ctx.lineWidth = 0.8;
            ctx.strokeStyle = '#ff769c';
            ctx.beginPath();
            ctx.ellipse(0, -1, 6.6, 2.4, -0.52, 0, fullCircle);
            ctx.stroke();
        }
    }

    function drawCryoImpact(ctx, age) {
        const radius = 4 + 14 * age;
        ctx.strokeStyle = '#c5ffff';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = i * fullCircle / 6;
            const x = Math.cos(angle);
            const y = Math.sin(angle);
            ctx.moveTo(x * radius * 0.45, y * radius * 0.45);
            ctx.lineTo(x * radius, y * radius);
        }
        ctx.stroke();
    }

    function drawEclipseImpact(ctx, age) {
        const radius = 4 + 17 * age;
        ctx.strokeStyle = '#ffb171';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0.3, 4.8);
        ctx.stroke();
        ctx.strokeStyle = '#ff7ca2';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.66, 3.6, 7.8);
        ctx.stroke();
    }

    function drawInkAxeShot(ctx, shot, phase) {
        paintWake(ctx, inkAxeWake, 20, shot.ascended ? '#d8843e' : '#4f2830');
        ctx.fillStyle = shot.ascended ? '#ffbf6c' : '#b67b54';
        ctx.beginPath();
        ctx.arc(-2 + Math.sin(phase) * 2, 14, 1.1, 0, fullCircle);
        ctx.moveTo(2.65, 19);
        ctx.arc(2, 19, 0.65, 0, fullCircle);
        ctx.fill();

        ctx.rotate(-0.4 + phase * 1.25);
        ctx.translate(-2, 1);
        ctx.fillStyle = '#8a5037';
        ctx.strokeStyle = '#211019';
        ctx.lineWidth = 1.4;
        ctx.fill(inkAxeHandle);
        ctx.stroke(inkAxeHandle);
        ctx.strokeStyle = '#f5c584';
        ctx.lineWidth = 0.9;
        ctx.stroke(inkAxeBinding);

        const steel = ctx.createLinearGradient(0, -10, 3, -2);
        steel.addColorStop(0, '#a87d58');
        steel.addColorStop(1, '#291823');
        ctx.fillStyle = steel;
        ctx.fill(inkAxeHead);
        ctx.strokeStyle = '#26131b';
        ctx.lineWidth = 1.5;
        ctx.stroke(inkAxeHead);
        ctx.fillStyle = shot.ascended ? '#fff1b2' : '#efc58b';
        if (shot.ascended) {
            ctx.shadowColor = '#ff984d';
            ctx.shadowBlur = 7;
        }
        ctx.fill(inkAxeEdge);
    }

    function drawInkAxeImpact(ctx, age) {
        const radius = 4 + age * 12;
        ctx.strokeStyle = '#fcc781';
        ctx.lineWidth = 1.5 * (1 - age);
        ctx.beginPath();
        ctx.arc(0, 0, radius, -2.4, 0.4);
        ctx.stroke();
        ctx.fillStyle = '#5b2b35';
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            const angle = -2.8 + i * 1.2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            ctx.moveTo(x + Math.cos(angle) * 1.6, y + Math.sin(angle) * 1.6);
            ctx.ellipse(x, y, 1.6, 1, angle, 0, fullCircle);
        }
        ctx.fill();
    }

    return new Map([
        ['cryoray', { draw: drawCryoShot, impact: drawCryoImpact }],
        ['black_sun', { draw: drawEclipseShot, impact: drawEclipseImpact }],
        ['winter_ink_grin', { draw: drawInkAxeShot, impact: drawInkAxeImpact }]
    ]);
})();

function drawCustomShipShot(ctx, shot, time) {
    const scale = shot.r / 4;
    ctx.save();
    ctx.translate(shot.x, shot.y);
    ctx.rotate(Math.atan2(shot.vx, -shot.vy));
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    const phase = detailedShipMotion.matches ? 0 : (time - shot.born) * 19;
    shot.customStyle.draw(ctx, shot, phase);
    ctx.restore();
}
