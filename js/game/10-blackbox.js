const BLACKBOX_LEGS = [
    { seconds: 16, multiplier: 1, threat: 1 },
    { seconds: 18, multiplier: 1.35, threat: 1.07 },
    { seconds: 18, multiplier: 1.7, threat: 1.14 },
    { seconds: 20, multiplier: 2.1, threat: 1.21 },
    { seconds: 20, multiplier: 2.6, threat: 1.28 },
    { seconds: 22, multiplier: 3.2, threat: 1.35 }
];

defineNeonDriftGameMethods({
    resetBlackbox(active = false) {
        const dialog = document.getElementById('blackboxCheckpoint');
        if (dialog.open) dialog.close();
        this.blackbox = active ? { leg: 0, packets: 0, checkpointAt: BLACKBOX_LEGS[0].seconds, extracted: false } : null;
        document.getElementById('blackboxHud').hidden = !active;
        if (active) this.renderBlackboxHud();
    },

    blackboxPayout() {
        const run = this.blackbox;
        const data = Math.round(run.packets * 100 * BLACKBOX_LEGS[run.leg].multiplier);
        return { data, baseSparks: Math.min(160, Math.floor(data / 35)) };
    },

    renderBlackboxHud() {
        const run = this.blackbox;
        const { seconds, multiplier } = BLACKBOX_LEGS[run.leg];
        const remaining = Math.max(0, run.checkpointAt - this.runTime);
        const hud = document.getElementById('blackboxHud');
        const finalSeconds = String(remaining <= 4);
        if (hud.dataset.finalSeconds !== finalSeconds) hud.dataset.finalSeconds = finalSeconds;
        for (const [id, value] of [
            ['blackboxLeg', `${run.leg + 1} / ${BLACKBOX_LEGS.length}`],
            ['blackboxPacketCount', `${run.packets} ×${multiplier}`],
            ['blackboxTime', `${Math.ceil(remaining)}s`]
        ]) {
            const field = document.getElementById(id);
            if (field.textContent !== value) field.textContent = value;
        }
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
        document.getElementById('blackboxExitData').textContent = data;
        document.getElementById('blackboxExitSparks').textContent = `+${this.pass.previewSparkReward(baseSparks)} [[xp:spark]]`;
        document.getElementById('blackboxNextMultiplier').textContent = `×${BLACKBOX_LEGS[run.leg + 1].multiplier}`;
        this.sound.pauseBgm();
        this.sound.playQuestComplete();
        document.getElementById('blackboxCheckpoint').showModal();
    },

    continueBlackbox() {
        const dialog = document.getElementById('blackboxCheckpoint');
        if (this.state !== 'REFIT' || !this.blackbox || !dialog.open) return;
        const run = this.blackbox;
        run.leg++;
        run.checkpointAt = this.runTime + BLACKBOX_LEGS[run.leg].seconds;
        dialog.close();
        this.keys = {};
        this.state = 'PLAYING';
        this.lastFrameTime = performance.now();
        this.renderBlackboxHud();
        this.sound.startBgm(this.gameMode, this.overdriveActive);
    },

    extractBlackbox() {
        if (this.state !== 'REFIT' || !this.blackbox || this.blackbox.extracted) return;
        this.blackbox.extracted = true;
        this.gameOver();
    }
});
