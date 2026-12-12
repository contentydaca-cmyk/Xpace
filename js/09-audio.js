        const BGM_TRACKS = {
            MENU: './midnight_boulevard.mp3',
            SHOP: './tuesday_at_the_kiosk.mp3',
            DRIVE: './passing_the_apex (1).mp3',
            CLEARANCE: './the_seventh_orbit.mp3',
            BOSS_RUSH: './the_seventh_orbit.mp3',
            EXPEDITION: './the_seventh_orbit.mp3',
            BLACKBOX: './the_seventh_orbit.mp3'
        };
        const AUDIO_VOLUME_DEFAULTS = { musicVolume: 45, effectsVolume: 100 };
        const normalizeSoundVolume = (value, fallback) => Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : fallback;
        const BGM_GESTURES = ['pointerup', 'touchend', 'click', 'keydown'];

        class SoundEngine {
            constructor() {
                this.ctx = null;
                this.muted = false;
                this.foreground = true;
                this.bgmTimer = null;
                this.bgmOutput = null;
                this.effectsOutput = null;
                this.musicOutput = null;
                this.musicVolume = AUDIO_VOLUME_DEFAULTS.musicVolume;
                this.effectsVolume = AUDIO_VOLUME_DEFAULTS.effectsVolume;
                this.bgmMode = 'NONE';
                this.isOverdriveBgm = false;
                this.step = 0;
                this.noiseBuffer = null;

                this.music = null;
                this.musicMode = 'NONE';
                this.musicFailed = false;
                this.musicAttempt = 0;
                this.musicRetryHandler = null;
                this.initMusicPlayer();

                // Прогрессия аккордов Am -> F -> C -> G (64 шага = 4 такта по 16 шестнадцатых)
                this.bassSequence = [
                    // Am (шаги 0..15)
                    55, 110, 55, 110, 55, 110, 55, 110, 55, 110, 55, 110, 55, 110, 65.41, 73.42,
                    // F (шаги 16..31)
                    43.65, 87.31, 43.65, 87.31, 43.65, 87.31, 43.65, 87.31, 43.65, 87.31, 43.65, 87.31, 43.65, 87.31, 49.0, 55.0,
                    // C (шаги 32..47)
                    65.41, 130.81, 65.41, 130.81, 65.41, 130.81, 65.41, 130.81, 65.41, 130.81, 65.41, 130.81, 65.41, 130.81, 73.42, 82.41,
                    // G (шаги 48..63)
                    49.0, 98.0, 49.0, 98.0, 49.0, 98.0, 49.0, 98.0, 49.0, 98.0, 49.0, 98.0, 49.0, 98.0, 55.0, 65.41
                ];

                this.leadArpSequence = [
                    // Am
                    220, 261.63, 329.63, 440, 329.63, 261.63, 329.63, 440,
                    523.25, 440, 329.63, 261.63, 329.63, 392.0, 440, 329.63,
                    // F
                    174.61, 220, 261.63, 349.23, 261.63, 220, 261.63, 349.23,
                    440, 349.23, 261.63, 220, 261.63, 329.63, 349.23, 261.63,
                    // C
                    261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 392.0, 523.25,
                    659.25, 523.25, 392.0, 329.63, 392.0, 493.88, 523.25, 392.0,
                    // G
                    196.0, 246.94, 293.66, 392.0, 293.66, 246.94, 293.66, 392.0,
                    493.88, 392.0, 293.66, 246.94, 293.66, 329.63, 392.0, 293.66
                ];
            }

            initMusicPlayer() {
                try {
                    // Reuse the media element so track switches retain its playback permission.
                    const music = new Audio();
                    music.loop = true;
                    music.volume = this.musicVolume / 100;
                    this.musicNeedsGain = music.volume !== this.musicVolume / 100 && /^https?:$/.test(window.location?.protocol);
                    if (this.musicNeedsGain) music.crossOrigin = 'anonymous';
                    music.preload = 'metadata';
                    music.addEventListener('error', () => {
                        if (music.error && this.musicMode === this.bgmMode && this.canPlayBgm()) {
                            this.useSynthBgm();
                        }
                    });
                    this.music = music;
                } catch (e) {}
            }

            canPlayBgm() {
                return this.foreground && !this.muted && this.bgmMode !== 'NONE';
            }

            clearMusicRetry() {
                if (!this.musicRetryHandler) return;
                for (const type of BGM_GESTURES) {
                    document.removeEventListener(type, this.musicRetryHandler, true);
                }
                this.musicRetryHandler = null;
            }

            playMusic() {
                const attempt = ++this.musicAttempt;
                Promise.resolve(this.music.play()).then(() => {
                    if (attempt === this.musicAttempt) this.clearMusicRetry();
                }, error => {
                    if (attempt !== this.musicAttempt || !this.canPlayBgm()) return;
                    if (error?.name === 'NotAllowedError' || error?.name === 'AbortError') this.waitForMusicGesture();
                    else this.useSynthBgm();
                });
            }

            waitForMusicGesture() {
                if (this.musicRetryHandler) return;
                this.musicRetryHandler = event => {
                    if (!event.isTrusted || (event.type === 'keydown' && (event.repeat || event.key === 'Escape'))) return;
                    this.clearMusicRetry();
                    this.startBgmPlayback();
                };
                for (const type of BGM_GESTURES) {
                    document.addEventListener(type, this.musicRetryHandler, true);
                }
            }

            init(resumePendingContext = false) {
                if (!this.foreground || this.muted) return;
                try {
                    if (!this.ctx) {
                        const AudioCtx = window.AudioContext || window.webkitAudioContext;
                        if (AudioCtx) {
                            this.ctx = new AudioCtx();
                            this.effectsOutput = this.ctx.createGain();
                            this.effectsOutput.connect(this.ctx.destination);
                            this.initMusicGain();
                            this.applyVolumes();
                            this.createNoiseBuffer();
                        }
                    }
                    if (this.ctx && (resumePendingContext || this.ctx.state !== 'running')) {
                        this.ctx.resume().catch(() => {});
                    }
                } catch (e) {}
            }

            initMusicGain() {
                if (!this.musicNeedsGain || !this.ctx.createMediaElementSource) return;
                try {
                    const output = this.ctx.createGain();
                    const source = this.ctx.createMediaElementSource(this.music);
                    source.connect(output);
                    output.connect(this.ctx.destination);
                    this.musicOutput = output;
                } catch (e) {}
            }

            setVolumes(music, effects) {
                this.musicVolume = normalizeSoundVolume(music, AUDIO_VOLUME_DEFAULTS.musicVolume);
                this.effectsVolume = normalizeSoundVolume(effects, AUDIO_VOLUME_DEFAULTS.effectsVolume);
                this.applyVolumes();
            }

            applyVolumes() {
                const music = this.musicVolume / 100;
                if (this.music) {
                    this.music.muted = this.muted || music === 0;
                    if (!this.musicNeedsGain) this.music.volume = music;
                }
                if (this.musicOutput) this.musicOutput.gain.value = music;
                if (this.bgmOutput) this.bgmOutput.gain.value = music;
                if (this.effectsOutput) this.effectsOutput.gain.value = this.muted ? 0 : this.effectsVolume / 100;
            }

            createNoiseBuffer() {
                if (!this.ctx) return;
                const sampleRate = this.ctx.sampleRate;
                const length = Math.floor(sampleRate * 0.25);
                const buffer = this.ctx.createBuffer(1, length, sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < length; i++) {
                    data[i] = Math.random() * 2 - 1;
                }
                this.noiseBuffer = buffer;
            }

            toggleMute() {
                this.muted = !this.muted;
                this.applyVolumes();
                if (this.muted) {
                    this.pauseBgmPlayback();
                } else {
                    this.startBgmPlayback();
                }
                return this.muted;
            }

            startBgm(mode = 'DRIVE', isOverdrive = false) {
                const nextMode = mode || 'DRIVE';
                const overdrive = Boolean(isOverdrive);
                const sameMode = this.bgmMode === nextMode;
                const tempoChanged = this.isOverdriveBgm !== overdrive;
                this.isOverdriveBgm = overdrive;
                if (sameMode) {
                    if (tempoChanged && this.bgmTimer !== null) {
                        this._stopBgmTimer();
                        this.startSynthBgm();
                    }
                    return;
                }
                this.pauseBgmPlayback();
                this.bgmMode = nextMode;
                this.startBgmPlayback();
            }

            startBgmPlayback(resumePendingContext = false) {
                if (!this.canPlayBgm()) return;
                this.init(resumePendingContext);
                const source = BGM_TRACKS[this.bgmMode];
                if (!this.music || !source) {
                    this.startSynthBgm();
                    return;
                }
                if (this.musicMode !== this.bgmMode) {
                    this.musicMode = this.bgmMode;
                    this.musicFailed = false;
                    this.music.src = source;
                }
                if (this.musicFailed || this.music.error) this.useSynthBgm();
                else this.playMusic();
            }

            useSynthBgm() {
                this.musicFailed = true;
                this.musicAttempt++;
                this.clearMusicRetry();
                this.music.pause();
                this.startSynthBgm();
            }

            startSynthBgm() {
                if (!this.ctx) return;
                if (this.ctx.state !== 'running') this.waitForMusicGesture();
                if (this.bgmTimer !== null) return;
                this.bgmOutput = this.ctx.createGain();
                this.bgmOutput.gain.value = this.musicVolume / 100;
                this.bgmOutput.connect(this.ctx.destination);
                const sequences = {
                    MENU: [122, this.playMenuSequencerStep],
                    SHOP: [136, this.playShopSequencerStep],
                    DRIVE: [98, this.playDriveSequencerStep],
                    CLEARANCE: [114, this.playSequencerStep]
                };
                const [stepMs, playStep] = this.isOverdriveBgm ? [82, this.playOverdriveSequencerStep]
                    : sequences[this.bgmMode] || sequences.CLEARANCE;
                this.bgmTimer = setInterval(() => {
                    if (!this.foreground || this.muted || !this.ctx || this.ctx.state !== 'running') return;
                    playStep.call(this, this.step);
                    this.step = (this.step + 1) % 64;
                }, stepMs);
            }

            pauseBgm() {
                this.bgmMode = 'NONE';
                this.pauseBgmPlayback();
            }

            stopBgm() {
                this.pauseBgm();
                if (this.music) this.music.currentTime = 0;
                if (this.musicFailed) this.musicMode = 'NONE';
            }

            pauseBgmPlayback() {
                this.musicAttempt++;
                this.clearMusicRetry();
                this._stopBgmTimer();
                this.music?.pause();
            }

            _stopBgmTimer() {
                if (this.bgmTimer === null) return;
                clearInterval(this.bgmTimer);
                this.bgmTimer = null;
                this.bgmOutput.disconnect();
                this.bgmOutput = null;
            }

            setForeground(foreground) {
                if (this.foreground === foreground) return;
                this.foreground = foreground;
                if (foreground) {
                    this.startBgmPlayback(true);
                } else {
                    this.pauseBgmPlayback();
                    this.ctx?.suspend().catch(() => {});
                }
            }

            // Сверхскоростной гипер-синтвейв саундтрек во время активного Форсажа
            playOverdriveSequencerStep(s) {
                if (!this.ctx) return;
                const now = this.ctx.currentTime;
                const odBass = [
                    65.41, 130.81, 65.41, 130.81, 73.42, 146.83, 73.42, 146.83,
                    82.41, 164.81, 82.41, 164.81, 98.0, 196.0, 82.41, 73.42
                ];
                this.playFilteredNote(odBass[s % 16], 'sawtooth', 0.08, 0.06, 680);

                const odArp = [
                    523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 783.99, 1046.5,
                    587.33, 739.99, 880.0, 1174.66, 880.0, 739.99, 880.0, 1174.66
                ];
                this.playFilteredNote(odArp[s % 16], 'square', 0.08, 0.03, 3400);

                const beatPos = s % 8;
                if (beatPos % 2 === 0) this.playKick(now);
                if (beatPos === 2 || beatPos === 6) this.playSnare(now);
                this.playHiHat(now);
            }

            // Динамичный, драйвовый скоростной саундтрек для режима «ДРАЙВ»
            playDriveSequencerStep(s) {
                if (!this.ctx) return;
                const now = this.ctx.currentTime;

                // Энергичный октавный синт-бас (Am -> G -> F -> E)
                const driveBass = [
                    55, 110, 55, 110, 55, 110, 65.41, 110, 55, 110, 55, 110, 73.42, 110, 65.41, 55,
                    49, 98, 49, 98, 49, 98, 55, 98, 49, 98, 49, 98, 65.41, 98, 55, 49,
                    43.65, 87.31, 43.65, 87.31, 43.65, 87.31, 49, 87.31, 43.65, 87.31, 43.65, 87.31, 55, 87.31, 49, 43.65,
                    41.20, 82.41, 41.20, 82.41, 49, 98, 49, 98, 55, 110, 55, 110, 65.41, 73.42, 82.41, 98
                ];
                this.playFilteredNote(driveBass[s % 64], 'sawtooth', 0.09, 0.056, 520);

                // Скоростной лид-синтезатор
                const driveLead = [
                    440, 0, 523.25, 440, 659.25, 0, 587.33, 523.25, 440, 0, 392, 440, 523.25, 659.25, 783.99, 659.25,
                    392, 0, 493.88, 392, 587.33, 0, 523.25, 493.88, 392, 0, 349.23, 392, 493.88, 587.33, 659.25, 587.33,
                    349.23, 0, 440, 349.23, 523.25, 0, 493.88, 440, 349.23, 0, 329.63, 349.23, 440, 523.25, 587.33, 523.25,
                    329.63, 415.30, 493.88, 659.25, 587.33, 493.88, 415.30, 329.63, 440, 523.25, 659.25, 880, 783.99, 659.25, 587.33, 523.25
                ];
                const leadNote = driveLead[s % 64];
                if (leadNote > 0) {
                    this.playFilteredNote(leadNote, 'square', 0.095, 0.026, 2800);
                }

                // Плотный клубный бит (бочка на каждую четверть + сбивки)
                const beatPos = s % 16;
                if (beatPos % 4 === 0 || beatPos === 14) {
                    this.playKick(now);
                }
                if (beatPos === 4 || beatPos === 12) {
                    this.playSnare(now);
                }
                if (beatPos % 2 === 1) {
                    this.playHiHat(now);
                }
            }

            playSequencerStep(s) {
                if (!this.ctx) return;
                const now = this.ctx.currentTime;

                // 1. Синтвейв бас с тёплым фильтром
                const bassFreq = this.bassSequence[s % this.bassSequence.length];
                this.playFilteredNote(bassFreq, 'sawtooth', 0.11, 0.048, 340);

                // 2. Мелодическое ретро-арпеджио (на каждой шестнадцатой с разной динамикой)
                const arpFreq = this.leadArpSequence[s % this.leadArpSequence.length];
                const arpGain = (s % 4 === 0) ? 0.032 : 0.02;
                this.playFilteredNote(arpFreq, 'triangle', 0.105, arpGain, 2200);

                // 3. Электронные ретро-ударные
                const beatPos = s % 16;
                // Бочка (Kick) на 0, 4, 8, 12
                if (beatPos % 4 === 0) {
                    this.playKick(now);
                }
                // Рабочий (Snare) на 4 и 12
                if (beatPos === 4 || beatPos === 12) {
                    this.playSnare(now);
                }
                // Хэт (Hi-Hat) на слабых долях 2, 6, 10, 14
                if (beatPos % 4 === 2) {
                    this.playHiHat(now);
                }
            }

            // Новый неон-сити-поп луп для Магазина Xpace (Cm -> Ab -> Eb -> Bb):
            // мягкая подушка, фанк-бас синкопами, светящаяся мелодия и мягкий бит
            playShopSequencerStep(s) {
                if (!this.ctx) return;
                const now = this.ctx.currentTime;
                const bar = s % 16;
                const chordIdx = Math.floor((s % 64) / 16);
                const shopChords = [
                    [261.63, 311.13, 392.0],   // Cm
                    [207.65, 261.63, 311.13],  // Ab
                    [311.13, 392.0, 466.16],   // Eb
                    [233.08, 293.66, 349.23]  // Bb
                ];
                const shopBassRoots = [130.81, 103.83, 155.56, 116.54];

                // 1. Мягкая аккордовая «подушка» в начале такта + короткий стаб на бэкбите
                if (bar === 0) {
                    shopChords[chordIdx].forEach(freq => {
                        this.playFilteredNote(freq, 'sine', 1.55, 0.015, 1200);
                        this.playFilteredNote(freq * 2, 'triangle', 1.45, 0.006, 2400);
                    });
                }
                if (bar === 4 || bar === 12) {
                    shopChords[chordIdx].forEach(freq => {
                        this.playFilteredNote(freq * 2, 'square', 0.16, 0.007, 2600);
                    });
                }

                // 2. Прыгающий фанк-бас (синкопы: корень, квинта, октава, нона)
                const bassPattern = [1, 0, 1, 1.5, 0, 2, 0, 1.5, 1, 0, 1.5, 0, 2, 0, 2.25, 0];
                const bassMult = bassPattern[bar];
                if (bassMult > 0) {
                    this.playFilteredNote(shopBassRoots[chordIdx] * bassMult, 'sine', 0.42, 0.036, 360);
                }

                // 3. Светящаяся неоновая мелодия (64 шага — по 16 на аккорд)
                const shopLead = [
                    523.25, 0, 622.25, 0, 783.99, 0, 932.33, 0, 783.99, 830.61, 0, 783.99, 622.25, 0, 523.25, 0,
                    830.61, 0, 523.25, 622.25, 0, 523.25, 0, 415.30, 466.16, 0, 523.25, 0, 622.25, 0, 0, 0,
                    622.25, 0, 783.99, 0, 932.33, 0, 1046.5, 932.33, 0, 783.99, 0, 698.46, 783.99, 0, 622.25, 0,
                    698.46, 0, 587.33, 0, 466.16, 0, 587.33, 698.46, 0, 783.99, 0, 932.33, 783.99, 0, 587.33, 0
                ];
                const leadNote = shopLead[s % 64];
                if (leadNote > 0) {
                    this.playFilteredNote(leadNote, 'triangle', 0.26, 0.02, 3200);
                }

                // 4. Мягкий город-бит: бочка на четвертях, снейр на бэкбите, хэты между
                if (bar % 4 === 0) this.playKick(now);
                if (bar === 4 || bar === 12) this.playSnare(now);
                if (bar % 2 === 1) this.playHiHat(now);

                // 5. Редкие «звёздные» искры-колокольчики
                if (s % 32 === 14 || s % 32 === 30) {
                    this.playFilteredNote(1760.0, 'sine', 0.55, 0.008, 4400);
                }
            }

            // Эпичный синтвейв-гимн главного меню (F#m -> D -> A -> E): парящие подушки,
            // пульсирующий бас, героическая мелодия и мерцающие неоновые искры
            playMenuSequencerStep(s) {
                if (!this.ctx) return;
                const now = this.ctx.currentTime;
                const bar = s % 16;
                const chordIdx = Math.floor((s % 64) / 16);
                const menuChords = [
                    [369.99, 440.0, 554.37],   // F#m
                    [293.66, 369.99, 440.0],   // D
                    [220.0, 277.18, 329.63],   // A
                    [329.63, 415.30, 493.88]   // E
                ];
                const menuBassRoots = [92.5, 73.42, 110.0, 82.41];

                // 1. Парящая аккордовая «подушка» в начале такта
                if (bar === 0) {
                    menuChords[chordIdx].forEach(freq => {
                        this.playFilteredNote(freq, 'sine', 1.7, 0.015, 1100);
                        this.playFilteredNote(freq * 2, 'triangle', 1.6, 0.006, 2200);
                    });
                }

                // 2. Пульсирующий бас (корень и октава на четвертях)
                if (bar % 4 === 0) {
                    this.playFilteredNote(menuBassRoots[chordIdx], 'sawtooth', 0.5, 0.03, 300);
                } else if (bar % 4 === 2) {
                    this.playFilteredNote(menuBassRoots[chordIdx] * 2, 'sawtooth', 0.3, 0.018, 340);
                }

                // 3. Героическая мелодия (64 шага — по 16 на аккорд)
                const menuLead = [
                    554.37, 0, 0, 493.88, 0, 440.0, 0, 0, 493.88, 0, 554.37, 0, 659.26, 0, 0, 0,
                    587.33, 0, 0, 554.37, 0, 493.88, 0, 0, 440.0, 0, 493.88, 0, 554.37, 0, 0, 0,
                    554.37, 0, 659.26, 0, 739.99, 0, 659.26, 0, 554.37, 0, 493.88, 0, 440.0, 0, 0, 0,
                    493.88, 0, 415.30, 0, 493.88, 0, 554.37, 0, 659.26, 0, 739.99, 0, 830.61, 0, 0, 0
                ];
                const leadNote = menuLead[s % 64];
                if (leadNote > 0) {
                    this.playFilteredNote(leadNote, 'square', 0.3, 0.02, 2600);
                }

                // 4. Торжественный бит: бочка на четвертях, снейр на бэкбите, хэты между
                if (bar % 4 === 0) this.playKick(now);
                if (bar === 4 || bar === 12) this.playSnare(now);
                if (bar % 2 === 1) this.playHiHat(now);

                // 5. Мерцающие «неоновые» искры
                if (s % 16 === 14) {
                    this.playFilteredNote(1661.22, 'sine', 0.5, 0.007, 4200);
                }
            }

            playFilteredNote(freq, type, duration, gainVal, filterCutoff) {
                try {
                    const now = this.ctx.currentTime;
                    const osc = this.ctx.createOscillator();
                    const filter = this.ctx.createBiquadFilter();
                    const gain = this.ctx.createGain();

                    osc.type = type;
                    osc.frequency.setValueAtTime(freq, now);

                    filter.type = 'lowpass';
                    filter.frequency.setValueAtTime(filterCutoff, now);

                    gain.gain.setValueAtTime(gainVal, now);
                    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

                    osc.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.bgmOutput);

                    osc.start(now);
                    osc.stop(now + duration);
                } catch (e) {}
            }

            playKick(now) {
                try {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(135, now);
                    osc.frequency.exponentialRampToValueAtTime(36, now + 0.11);

                    gain.gain.setValueAtTime(0.11, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

                    osc.connect(gain);
                    gain.connect(this.bgmOutput);
                    osc.start(now);
                    osc.stop(now + 0.12);
                } catch (e) {}
            }

            playSnare(now) {
                if (!this.noiseBuffer) return;
                try {
                    const noise = this.ctx.createBufferSource();
                    noise.buffer = this.noiseBuffer;

                    const filter = this.ctx.createBiquadFilter();
                    filter.type = 'bandpass';
                    filter.frequency.setValueAtTime(1200, now);

                    const gain = this.ctx.createGain();
                    gain.gain.setValueAtTime(0.055, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

                    noise.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.bgmOutput);
                    noise.start(now);
                    noise.stop(now + 0.11);
                } catch (e) {}
            }

            playHiHat(now) {
                if (!this.noiseBuffer) return;
                try {
                    const noise = this.ctx.createBufferSource();
                    noise.buffer = this.noiseBuffer;

                    const filter = this.ctx.createBiquadFilter();
                    filter.type = 'highpass';
                    filter.frequency.setValueAtTime(6500, now);

                    const gain = this.ctx.createGain();
                    gain.gain.setValueAtTime(0.022, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

                    noise.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.bgmOutput);
                    noise.start(now);
                    noise.stop(now + 0.045);
                } catch (e) {}
            }

            playTone(freq, type, duration, gainVal, endFreq = null) {
                if (this.muted || !this.foreground || this.effectsVolume === 0) return;
                this.init();
                if (!this.effectsOutput) return;
                try {
                    const now = this.ctx.currentTime;
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();

                    osc.type = type;
                    osc.frequency.setValueAtTime(freq, now);
                    if (endFreq) {
                        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
                    }

                    gain.gain.setValueAtTime(gainVal, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

                    osc.connect(gain);
                    gain.connect(this.effectsOutput);

                    osc.start(now);
                    osc.stop(now + duration);
                } catch (e) {}
            }

            // Ретро-звуки нажатия кнопок интерфейса
            playUiClick() {
                this.playTone(620, 'square', 0.055, 0.055, 930);
            }

            playUiBack() {
                this.playTone(460, 'square', 0.065, 0.05, 290);
            }

            playStartGameJingle() {
                const notes = [440, 554.37, 659.25, 880];
                notes.forEach((n, idx) => {
                    setTimeout(() => this.playTone(n, 'square', 0.09, 0.07), idx * 45);
                });
            }

            playBlueSpark(combo = 1) {
                const pitch = 520 + Math.min(10, combo) * 32;
                this.playTone(pitch, 'sine', 0.11, 0.07, pitch * 1.35);
            }

            playNearMiss() {
                this.playTone(620, 'triangle', 0.09, 0.075, 940);
            }

            playOverdriveStart(shipId) {
                const notes = shipId === 'cryoray' ? [392, 587.33, 783.99, 1174.66, 1567.98]
                    : shipId === 'black_sun' ? [146.83, 220, 293.66, 440, 587.33]
                    : [330, 440, 659.25, 880, 1318.5];
                const type = shipId === 'cryoray' ? 'triangle' : 'sawtooth';
                notes.forEach((n, idx) => {
                    setTimeout(() => this.playTone(n, type, 0.16, 0.09, n * 1.05), idx * 55);
                });
            }

            playRareCoin(combo = 1) {
                const pitchBoost = Math.min(10, combo) * 30;
                this.playTone(784 + pitchBoost, 'square', 0.09, 0.09);
                setTimeout(() => {
                    this.playTone(1174 + pitchBoost, 'square', 0.16, 0.09);
                }, 60);
            }

            playShield() {
                this.playTone(320, 'sine', 0.16, 0.1, 640);
                setTimeout(() => this.playTone(640, 'triangle', 0.22, 0.09, 960), 90);
            }

            playMagnet() {
                this.playTone(380, 'triangle', 0.12, 0.09, 760);
                setTimeout(() => this.playTone(580, 'sine', 0.18, 0.09, 1080), 70);
            }

            playSlowMo() {
                this.playTone(880, 'sine', 0.28, 0.09, 260);
            }

            playEmpBlast() {
                this.playTone(220, 'sawtooth', 0.35, 0.13, 45);
                this.playTone(660, 'square', 0.22, 0.09, 1320);
            }

            playLaserWarning() {
                this.playTone(980, 'square', 0.05, 0.035, 740);
            }

            playShieldBreak() {
                this.playTone(420, 'sawtooth', 0.25, 0.12, 110);
            }

            playQuestComplete() {
                const notes = [523.25, 659.25, 783.99, 1046.5];
                notes.forEach((n, idx) => {
                    setTimeout(() => this.playTone(n, 'square', 0.14, 0.085), idx * 75);
                });
            }

            playLevelUp() {
                const notes = [440, 554.37, 659.25, 880, 1108.73];
                notes.forEach((n, idx) => {
                    setTimeout(() => this.playTone(n, 'square', 0.18, 0.095), idx * 80);
                });
            }

            playLaserShot(shipId, overdrive = false) {
                if (shipId === 'cryoray') {
                    this.playTone(740, 'triangle', 0.052, 0.032, 1420);
                    if (overdrive) this.playTone(490, 'sine', 0.08, 0.019, 990);
                } else if (shipId === 'winter_ink_grin') {
                    this.playTone(380, 'triangle', 0.068, 0.032, 115);
                    if (overdrive) this.playTone(175, 'sine', 0.084, 0.021, 68);
                } else if (shipId === 'black_sun') {
                    this.playTone(360, 'triangle', 0.105, 0.039, 102);
                    this.playTone(overdrive ? 1390 : 1090, 'sine', 0.045, 0.016, 510);
                } else {
                    this.playTone(920, 'square', 0.04, 0.024, 340);
                }
            }

            playRockHit() {
                this.playTone(280, 'triangle', 0.035, 0.03, 160);
            }

            playRockDestroy() {
                this.playTone(190, 'sawtooth', 0.14, 0.075, 55);
            }

            playDebuff() {
                this.playTone(340, 'sawtooth', 0.12, 0.08, 170);
                setTimeout(() => this.playTone(220, 'sawtooth', 0.18, 0.08, 110), 80);
            }

            playUfoSpawn() {
                this.playTone(320, 'sine', 0.16, 0.06, 640);
                setTimeout(() => this.playTone(640, 'triangle', 0.18, 0.055, 420), 90);
            }

            playUfoShot() {
                this.playTone(540, 'sawtooth', 0.11, 0.045, 190);
            }

            playExplosion() {
                this.playTone(150, 'sawtooth', 0.45, 0.16, 28);
                this.playTone(95, 'square', 0.4, 0.14, 24);
            }
        }

