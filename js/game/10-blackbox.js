const BLACKBOX_LEGS = [
    { name: 'Пояс обломков', seconds: 16, multiplier: 1, threat: 1, lanes: [.5, .32, .54, .68] },
    { name: 'Теневая орбита', seconds: 18, multiplier: 1.35, threat: 1.04, lanes: [.28, .72, .36, .64] },
    { name: 'Кольцо антенн', seconds: 18, multiplier: 1.7, threat: 1.08, lanes: [.24, .4, .6, .76, .6, .4] },
    { name: 'Мёртвый док', seconds: 20, multiplier: 2.1, threat: 1.12, lanes: [.25, .3, .5, .75, .7, .5] },
    { name: 'Разлом связи', seconds: 20, multiplier: 2.6, threat: 1.16, lanes: [.2, .8, .5, .32, .68, .5] },
    { name: 'Последний маяк', seconds: 22, multiplier: 3.2, threat: 1.20, lanes: [.75, .25, .66, .34, .56, .44, .5] }
];
const BLACKBOX_RED_THREAT = 1.12;

function setBlackboxText(id, value) {
    const field = document.getElementById(id);
    const text = String(value);
    if (field.textContent !== text) field.textContent = text;
}

defineNeonDriftGameMethods({
    resetBlackbox(active = false) {
        const dialog = document.getElementById('blackboxCheckpoint');
        if (dialog.open) dialog.close();
        document.getElementById('blackboxHud').hidden = !active;
        this.blackbox = active ? { leg: 0, packets: 0, extracted: false } : null;
        if (active) this.startBlackboxLeg(false);
    },

    startBlackboxLeg(red) {
        const run = this.blackbox;
        Object.assign(run, {
            red,
            checkpointAt: this.runTime + BLACKBOX_LEGS[run.leg].seconds,
            nextPacketAt: this.runTime + .65,
            nextScannerAt: red ? this.runTime + 5.5 : Infinity,
            wave: 0,
            mirror: Math.random() < .5
        });
        const hud = document.getElementById('blackboxHud');
        hud.dataset.route = red ? 'red' : 'standard';
        hud.dataset.leg = String(run.leg + 1);
        setBlackboxText('blackboxSector', BLACKBOX_LEGS[run.leg].name);
        setBlackboxText('blackboxRoute', red ? 'Красный коридор' : 'Обычный маршрут');
        this.renderBlackboxHud();
    },

    blackboxThreat() {
        const run = this.blackbox;
        return BLACKBOX_LEGS[run.leg].threat * (run.red ? BLACKBOX_RED_THREAT : 1);
    },

    spawnBlackboxSignals() {
        const run = this.blackbox;
        const leg = BLACKBOX_LEGS[run.leg];
        const remaining = run.checkpointAt - this.runTime;
        const speed = Math.max(250 + this.difficulty * 28, (this.height + 24) / 3.5);
        const packetX = fraction => this.width / 2 + (fraction - .5) * Math.max(0, this.width - 64);
        if (this.runTime >= run.nextPacketAt && remaining > (this.height + 24) / speed + .35) {
            const lane = leg.lanes[run.wave % leg.lanes.length];
            const fraction = run.mirror ? 1 - lane : lane;
            const paired = run.red && run.wave % 2 === 0;
            this.blueSparks.push({ x: packetX(fraction), y: -24, r: 12, vy: speed, pulse: 0, dataPacket: 1 });
            if (paired && remaining > (this.height + 24) / speed + 1.05) {
                // Stagger the optional pickup so switching lanes is possible.
                const redFraction = fraction < .5 ? .78 : .22;
                this.blueSparks.push({ x: packetX(redFraction), y: -24 - speed * .7, r: 12, vy: speed, pulse: 1, dataPacket: 2 });
            }
            run.wave++;
            run.nextPacketAt = this.runTime + (paired ? 2.5 : 1.95);
        }
        if (this.runTime >= run.nextScannerAt && remaining > 3 && !this.obstacles.some(o => o.type === 'warning_laser')) {
            this.obstacles.push({
                type: 'warning_laser', x: packetX(.5), w: 22,
                phase: 'warning', timer: 1.65 * this.blackboxThreat(), grazed: false, blackboxScanner: true
            });
            this.sound.playLaserWarning();
            run.nextScannerAt = this.runTime + 7.5;
        }
    },

    blackboxPayout() {
        const run = this.blackbox;
        const data = Math.round(run.packets * 100 * BLACKBOX_LEGS[run.leg].multiplier);
        return { data, baseSparks: Math.floor(data / 35) };
    },

    renderBlackboxHud() {
        const run = this.blackbox;
        const { seconds, multiplier } = BLACKBOX_LEGS[run.leg];
        const remaining = Math.max(0, run.checkpointAt - this.runTime);
        const hud = document.getElementById('blackboxHud');
        const finalSeconds = String(remaining <= 4);
        if (hud.dataset.finalSeconds !== finalSeconds) hud.dataset.finalSeconds = finalSeconds;
        setBlackboxText('blackboxLeg', `${run.leg + 1} / ${BLACKBOX_LEGS.length}`);
        setBlackboxText('blackboxPacketCount', `${run.packets} ×${multiplier}`);
        setBlackboxText('blackboxTime', Math.ceil(remaining));
        document.getElementById('blackboxMeter').style.transform = `scaleX(${Math.min(1, remaining / seconds)})`;
    },

    updateBlackbox() {
        const run = this.blackbox;
        this.renderBlackboxHud();
        if (this.runTime < run.checkpointAt) return;

        this.state = 'REFIT';
        this.keys = {};
        this.pointerActive = false;
        this.activePointerId = null;
        if (run.leg === BLACKBOX_LEGS.length - 1) {
            this.extractBlackbox();
            return;
        }

        const { data, baseSparks } = this.blackboxPayout();
        const next = BLACKBOX_LEGS[run.leg + 1];
        setBlackboxText('blackboxExitData', data);
        // Keep the icon and amount separate, so updates never recreate the icon.
        setBlackboxText('blackboxExitSparks', `+${this.pass.previewSparkReward(baseSparks)}`);
        setBlackboxText('blackboxNextSector', next.name);
        setBlackboxText('blackboxNextMultiplier', `×${next.multiplier}`);
        this.sound.pauseBgm();
        this.sound.playQuestComplete();
        document.getElementById('blackboxCheckpoint').showModal();
    },

    continueBlackbox(red = false) {
        const dialog = document.getElementById('blackboxCheckpoint');
        if (this.state !== 'REFIT' || !this.blackbox || !dialog.open) return;
        this.blackbox.leg++;
        // A new sector cannot inherit pickups (especially red packets) from the previous route.
        this.blueSparks = this.blueSparks.filter(pickup => !pickup.dataPacket);
        this.winterSnowflakePickup = null;
        // Clear the field before the first active frame, independently of the visual effect.
        this.obstacles.length = 0;
        this.spawnTimer = 1.25;
        this.startBlackboxLeg(red);
        this.playEmpShockwave();
        this.spawnExplosion(this.player.x, this.player.y, '#ffb967', 18);
        dialog.close();
        this.keys = {};
        this.state = 'PLAYING';
        this.lastFrameTime = performance.now();
        this.sound.startBgm(this.gameMode, this.overdriveActive);
    },

    extractBlackbox() {
        if (this.state !== 'REFIT' || !this.blackbox || this.blackbox.extracted) return;
        this.blackbox.extracted = true;
        this.gameOver();
    }
});
