// Three.js Bola Runner - Vanilla JS

// Procedural Music Player using Web Audio API
class ProceduralMusic {
    constructor() {
        this.ctx = null;
        this.isPlaying = false;
        this.currentTrack = 'fnaf_06';
        this.volume = 0.3;
        this.gainNode = null;
        this.loopInterval = null;
        this.step = 0;

        // Load local MP3 file
        this.mp3Audio = new Audio('Arash Buana Stars.mp3');
        this.mp3Audio.loop = true;
    }

    init() {
        if (this.ctx) return;
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContextClass();
            this.gainNode = this.ctx.createGain();
            this.gainNode.gain.setValueAtTime(this.volume, this.ctx.currentTime);
            this.gainNode.connect(this.ctx.destination);
        } catch (e) {
            console.warn("Web Audio API not supported", e);
        }
    }

    setVolume(val) {
        this.volume = val;
        if (this.gainNode && this.ctx) {
            this.gainNode.gain.setValueAtTime(val, this.ctx.currentTime);
        }
        if (this.mp3Audio) {
            this.mp3Audio.volume = val;
        }
    }

    setTrack(trackId) {
        this.currentTrack = trackId;
        if (trackId === 'none') {
            this.stop();
        } else {
            if (!this.isPlaying) {
                this.play();
            } else {
                this.stop();
                this.play();
            }
        }
    }

    play() {
        this.init();
        if (this.currentTrack === 'none') return;
        if (this.isPlaying) return;

        this.isPlaying = true;

        const mp3Tracks = ['juicy_luicy', 'arash_buana', 'fnaf_05', 'fnaf_06'];
        if (mp3Tracks.includes(this.currentTrack)) {
            if (this.mp3Audio) {
                // Set src dynamic based on the currentTrack
                if (this.currentTrack === 'juicy_luicy') {
                    this.mp3Audio.src = 'Tak Di Tanganku - Release - Topic (320k).mp3';
                } else if (this.currentTrack === 'arash_buana') {
                    this.mp3Audio.src = 'Arash Buana Stars.mp3';
                } else if (this.currentTrack === 'fnaf_05') {
                    this.mp3Audio.src = 'FNAF Pizzeria Simulator OST 05 - Just Add Water - dmich9 (128k).mp3';
                } else if (this.currentTrack === 'fnaf_06') {
                    this.mp3Audio.src = 'FNAF Pizzeria Simulator OST 06 - A Slice and A Scoop - dmich9 (128k).mp3';
                }
                this.mp3Audio.volume = this.volume;
                this.mp3Audio.play().catch(e => console.warn("Failed to play MP3 audio", e));
            }
            return;
        }

        if (!this.ctx) return;

        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        this.step = 0;

        let bpm = 120;
        if (this.currentTrack === 'track2') bpm = 135; // Fast techno
        if (this.currentTrack === 'track3') bpm = 95; // Calm surf

        const intervalTime = (60 / bpm / 4) * 1000; // 16th notes

        this.loopInterval = setInterval(() => {
            this.playStep();
        }, intervalTime);
    }

    stop() {
        this.isPlaying = false;
        if (this.loopInterval) {
            clearInterval(this.loopInterval);
            this.loopInterval = null;
        }
        if (this.mp3Audio) {
            this.mp3Audio.pause();
        }
    }

    playNote(frequency, type, duration, volumeFactor = 1) {
        if (!this.ctx || this.ctx.state === 'suspended' || !this.isPlaying) return;

        try {
            const osc = this.ctx.createOscillator();
            const noteGain = this.ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);

            noteGain.gain.setValueAtTime(this.volume * volumeFactor, this.ctx.currentTime);
            noteGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

            osc.connect(noteGain);
            noteGain.connect(this.gainNode);

            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {
            // ignore
        }
    }

    playStep() {
        if (!this.isPlaying) return;
        const step = this.step;
        this.step = (this.step + 1) % 16;

        if (this.currentTrack === 'track1') {
            // Track 1: Retro Bounce (Upbeat)
            const notes = [440, 493.88, 523.25, 587.33, 659.25, 783.99, 880];
            const bassNotes = [110, 130.81, 146.83, 164.81];

            if (step % 4 === 0) {
                const bassFreq = bassNotes[Math.floor(step / 4) % bassNotes.length];
                this.playNote(bassFreq, 'triangle', 0.3, 0.7);
            }

            const melodyPattern = [
                440, 0, 523.25, 587.33, 659.25, 0, 783.99, 0,
                880, 783.99, 659.25, 587.33, 523.25, 0, 440, 0
            ];
            const melNote = melodyPattern[step];
            if (melNote > 0) {
                this.playNote(melNote, 'square', 0.12, 0.25);
            }

            if (step === 4 || step === 12) {
                this.playNote(150, 'sawtooth', 0.06, 0.15);
            }
        } else if (this.currentTrack === 'track2') {
            // Track 2: Techno Runner (Fast & Intense)
            const bassArpeggio = [55, 55, 82.41, 55, 65.41, 65.41, 98, 65.41, 73.42, 73.42, 110, 73.42, 82.41, 82.41, 123.47, 82.41];
            const bassFreq = bassArpeggio[step];
            this.playNote(bassFreq, 'sawtooth', 0.1, 0.45);

            const leadPattern = [
                0, 440, 0, 523.25, 0, 587.33, 0, 659.25,
                0, 880, 0, 783.99, 0, 659.25, 0, 587.33
            ];
            const leadFreq = leadPattern[step];
            if (leadFreq > 0) {
                this.playNote(leadFreq, 'square', 0.08, 0.2);
            }
        } else if (this.currentTrack === 'track3') {
            // Track 3: Chill Surf (Groovy & Calm)
            const chords = [
                [130.81, 261.63, 329.63, 392.00], // C
                [98.00, 196.00, 246.94, 293.66], // G
                [110.00, 220.00, 261.63, 329.63], // Am
                [87.31, 174.61, 220.00, 261.63] // F
            ];

            const chordIndex = Math.floor(step / 4);
            const chord = chords[chordIndex];

            if (step % 4 === 0) {
                this.playNote(chord[0], 'sine', 0.6, 0.9);
            }

            if (step % 2 === 0) {
                const noteIdx = (step % 4);
                this.playNote(chord[noteIdx], 'triangle', 0.25, 0.35);
            }
        }
    }
}
const proMusic = new ProceduralMusic();
// Load saved settings
const savedVolume = localStorage.getItem('bola_volume') !== null ? Number(localStorage.getItem('bola_volume')) : 30;
const savedTrack = localStorage.getItem('bola_track') !== null ? localStorage.getItem('bola_track') : 'fnaf_06';
proMusic.volume = savedVolume / 100;
proMusic.currentTrack = savedTrack;

const canvas = document.getElementById('gameCanvas');
// Simple sound effects using Web Audio API (falls back to creating its own AudioContext)
class SoundEffects {
    constructor() {
        this.ctx = null;
        this.useFiles = false;
        this.assets = {};
        // If user provided asset paths via window.SFX_ASSETS, use HTMLAudio elements
        try {
            if (window && window.SFX_ASSETS && typeof window.SFX_ASSETS === 'object') {
                this.useFiles = true;
                for (const k of['coin', 'shield', 'shieldBreak', 'gameOver', 'victory']) {
                    const path = window.SFX_ASSETS[k];
                    if (path) {
                        try {
                            const a = new Audio(path);
                            a.preload = 'auto';
                            this.assets[k] = a;
                        } catch (e) {
                            // ignore per-asset load failure
                        }
                    }
                }
            }
        } catch (e) {
            this.useFiles = false;
        }
        this.currentlyPlaying = {}; // track clones so we can stop them

        // create audio context for synthesized fallback (or to share with proMusic)
        try {
            if (proMusic && proMusic.ctx) this.ctx = proMusic.ctx;
            else {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                this.ctx = new AudioContextClass();
            }
        } catch (e) {
            this.ctx = null;
        }
    }

    _ensureResume() {
        if (!this.ctx) return;
        if (this.ctx.state === 'suspended') {
            try { this.ctx.resume(); } catch (e) {}
        }
    }

    playTone(freq, type = 'sine', duration = 0.12, vol = 0.6, when = 0) {
        if (!this.ctx) return;
        this._ensureResume();
        const now = this.ctx.currentTime + when;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + duration);
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(now);
        o.stop(now + duration + 0.02);
    }

    playCoin() {
        if (this.useFiles && this.assets.coin) {
            try {
                const a = this.assets.coin.cloneNode();
                a.volume = proMusic ? proMusic.volume : 0.6;
                this.currentlyPlaying.coin = a;
                a.addEventListener('ended', () => { if (this.currentlyPlaying.coin === a) this.currentlyPlaying.coin = null; });
                a.play().catch(() => {});
                return;
            } catch (e) { /* fallback to synth */ }
        }
        // coin: quick bright arpeggio (synth fallback)
        if (!this.ctx) return;
        this._ensureResume();
        this.playTone(880, 'triangle', 0.09, 0.45, 0);
        this.playTone(1100, 'triangle', 0.10, 0.35, 0.05);
    }

    playShield() {
        if (this.useFiles && this.assets.shield) {
            try {
                const a = this.assets.shield.cloneNode();
                a.volume = proMusic ? proMusic.volume : 0.35;
                this.currentlyPlaying.shield = a;
                a.addEventListener('ended', () => { if (this.currentlyPlaying.shield === a) this.currentlyPlaying.shield = null; });
                a.play().catch(() => {});
                return;
            } catch (e) {}
        }
        // shield pickup: a small rising tone (synth fallback)
        if (!this.ctx) return;
        this._ensureResume();
        this.playTone(440, 'sine', 0.16, 0.35, 0);
        this.playTone(660, 'sine', 0.18, 0.28, 0.06);
    }

    playShieldBreak() {
        if (this.useFiles && this.assets.shieldBreak) {
            try {
                const a = this.assets.shieldBreak.cloneNode();
                a.volume = proMusic ? proMusic.volume : 0.6;
                this.currentlyPlaying.shieldBreak = a;
                a.addEventListener('ended', () => { if (this.currentlyPlaying.shieldBreak === a) this.currentlyPlaying.shieldBreak = null; });
                a.play().catch(() => {});
                return;
            } catch (e) {}
        }
        // short percussive click for shield break (synth fallback)
        if (!this.ctx) return;
        this._ensureResume();
        const now = this.ctx.currentTime;
        const b = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        b.type = 'square';
        b.frequency.setValueAtTime(220, now);
        g.gain.setValueAtTime(0.6, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        b.connect(g);
        g.connect(this.ctx.destination);
        b.start(now);
        b.stop(now + 0.18);
    }

    playGameOver() {
        if (this.useFiles && this.assets.gameOver) {
            try {
                const a = this.assets.gameOver.cloneNode();
                a.volume = proMusic ? proMusic.volume : 0.5;
                this.currentlyPlaying.gameOver = a;
                a.loop = false;
                a.addEventListener('ended', () => { if (this.currentlyPlaying.gameOver === a) this.currentlyPlaying.gameOver = null; });
                a.play().catch(() => {});
                return;
            } catch (e) {}
        }
        // game over: descending buzzer (synth fallback)
        if (!this.ctx) return;
        this._ensureResume();
        const now = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(220, now);
        o.frequency.exponentialRampToValueAtTime(55, now + 0.6);
        g.gain.setValueAtTime(0.5, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(now);
        o.stop(now + 0.62);
    }

    playVictory() {
        if (this.useFiles && this.assets.victory) {
            try {
                const a = this.assets.victory.cloneNode();
                a.volume = proMusic ? proMusic.volume : 0.6;
                this.currentlyPlaying.victory = a;
                a.loop = false;
                a.addEventListener('ended', () => { if (this.currentlyPlaying.victory === a) this.currentlyPlaying.victory = null; });
                a.play().catch(() => {});
                return;
            } catch (e) {}
        }
        // fallback short fanfare (synth)
        if (!this.ctx) return;
        this._ensureResume();
        this.playTone(880, 'triangle', 0.12, 0.5, 0);
        this.playTone(1100, 'triangle', 0.12, 0.45, 0.08);
        this.playTone(1320, 'square', 0.18, 0.35, 0.18);
    }

    stop(key) {
        try {
            const cur = this.currentlyPlaying[key];
            if (cur && typeof cur.pause === 'function') {
                try { cur.pause(); } catch (e) {}
                try { cur.currentTime = 0; } catch (e) {}
            }
            this.currentlyPlaying[key] = null;
        } catch (e) {}
    }
}

const sfx = new SoundEffects();
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
if (THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
}

const scene = new THREE.Scene();

let activeMap = 'stadium';
const textureLoader = new THREE.TextureLoader();
let activeBackgroundTexture = null;
let activeBackgroundAspect = 1;

function fitBackgroundTexture(texture, imageAspect) {
    if (!texture || !imageAspect) return;
    const viewportAspect = innerWidth / innerHeight;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;

    if (viewportAspect > imageAspect) {
        texture.repeat.set(1, imageAspect / viewportAspect);
        texture.offset.set(0, (1 - texture.repeat.y) / 2);
    } else {
        texture.repeat.set(viewportAspect / imageAspect, 1);
        texture.offset.set((1 - texture.repeat.x) / 2, 0);
    }
    texture.needsUpdate = true;
}

function setResponsiveCamera() {
    const aspect = innerWidth / innerHeight;
    if (aspect < 0.75) {
        camera.fov = 68;
        camera.position.set(0, 7.4, 13.8);
    } else if (aspect < 1.15) {
        camera.fov = 64;
        camera.position.set(0, 6.8, 13.0);
    } else {
        camera.fov = 60;
        camera.position.set(0, 6, 12);
    }
    camera.lookAt(0, 0.9, -10);
}

function setGroundWidth(width) {
    const currentMap = ground.material ? ground.material.map : null;
    if (ground.geometry) ground.geometry.dispose();
    ground.geometry = new THREE.BoxGeometry(width, 0.1, 220);
    ground.position.z = -100;
    if (currentMap) currentMap.needsUpdate = true;
}

function createStadiumBackgroundTexture() {
    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = 1024;
    bgCanvas.height = 576;
    const ctx = bgCanvas.getContext('2d');

    const skyGrad = ctx.createLinearGradient(0, 0, 0, 280);
    skyGrad.addColorStop(0, '#3a86c8');
    skyGrad.addColorStop(1, '#9bd8f0');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);

    ctx.fillStyle = 'rgba(255,255,255,0.72)';

    function drawCloud(cx, cy, r) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.arc(cx - r * 0.7, cy + r * 0.2, r * 0.75, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.75, cy + r * 0.18, r * 0.8, 0, Math.PI * 2);
        ctx.fill();
    }
    drawCloud(170, 110, 34);
    drawCloud(520, 74, 28);
    drawCloud(820, 132, 42);

    ctx.fillStyle = '#39495c';
    ctx.fillRect(0, 242, bgCanvas.width, 92);
    ctx.fillStyle = '#f0f4f7';
    for (let x = 0; x < bgCanvas.width; x += 52) {
        ctx.fillRect(x, 258, 28, 12);
        ctx.fillRect(x + 20, 292, 30, 12);
    }
    ctx.fillStyle = '#253241';
    ctx.fillRect(0, 324, bgCanvas.width, 22);

    const fieldGrad = ctx.createLinearGradient(0, 300, 0, bgCanvas.height);
    fieldGrad.addColorStop(0, '#4bb653');
    fieldGrad.addColorStop(1, '#166f32');
    ctx.fillStyle = fieldGrad;
    ctx.fillRect(0, 346, bgCanvas.width, 230);

    for (let x = -40; x < bgCanvas.width; x += 110) {
        ctx.fillStyle = x % 220 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)';
        ctx.beginPath();
        ctx.moveTo(x, 346);
        ctx.lineTo(x + 100, 346);
        ctx.lineTo(x + 190, bgCanvas.height);
        ctx.lineTo(x - 70, bgCanvas.height);
        ctx.closePath();
        ctx.fill();
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(512, 352);
    ctx.lineTo(512, 576);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(512, 430, 108, 34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(310, 488, 404, 84);

    const tex = new THREE.CanvasTexture(bgCanvas);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1000);
camera.position.set(0, 6, 12);

const ambient = new THREE.HemisphereLight(0xffffff, 0x444444, 0.9);
scene.add(ambient);
const dir = new THREE.DirectionalLight(0xffffff, 0.6);
dir.position.set(5, 10, 7);
scene.add(dir);

const lanes = [-2.5, 0, 2.5];
const CITY_ROAD_WIDTH = 12.6;
const CITY_POLE_X = 5.35;
let currentLane = 1;

let isJumping = false;
let jumpVelocity = 0;
const gravity = -50;
const jumpStrength = 17;

// Skins shop configuration
let rainbowTextureGlobal = null;
function createRainbowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grad.addColorStop(0, '#ff0000');
    grad.addColorStop(0.17, '#ff7f00');
    grad.addColorStop(0.33, '#ffff00');
    grad.addColorStop(0.5, '#00ff00');
    grad.addColorStop(0.67, '#0000ff');
    grad.addColorStop(0.83, '#4b0082');
    grad.addColorStop(1, '#9400d3');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
}

const skins = {
    classic: { name: 'Classic White', color: 0xffffff, metalness: 0.6, roughness: 0.2, emissive: 0x000000, price: 0 },
    neon: { name: 'Cyber Neon', color: 0x00ffff, metalness: 0.2, roughness: 0.1, emissive: 0x004444, price: 15 },
    lava: { name: 'Molten Lava', color: 0xff4500, metalness: 0.4, roughness: 0.3, emissive: 0x660000, price: 30 },
    gold: { name: 'Royal Gold', color: 0xffd700, metalness: 0.9, roughness: 0.1, emissive: 0x443300, price: 50 },
    matrix: { name: 'Dark Matrix', color: 0x00ff00, metalness: 0.8, roughness: 0.2, emissive: 0x003300, price: 100 },
    rainbow: { name: 'Rainbow Surf', color: 0xffffff, metalness: 0.5, roughness: 0.1, emissive: 0x222222, price: 75, isRainbow: true }
};

let totalCoins = localStorage.getItem('bola_coins') ? Number(localStorage.getItem('bola_coins')) : 0;
let unlockedSkins = localStorage.getItem('bola_unlocked_skins') ? JSON.parse(localStorage.getItem('bola_unlocked_skins')) : ['classic'];
let activeSkin = localStorage.getItem('bola_active_skin') ? localStorage.getItem('bola_active_skin') : 'classic';

// Bola (player)
const ballGeo = new THREE.SphereGeometry(0.8, 32, 32);
const activeSkinConfig = skins[activeSkin] || skins.classic;
const ballMat = new THREE.MeshStandardMaterial({
    color: activeSkinConfig.color,
    metalness: activeSkinConfig.metalness,
    roughness: activeSkinConfig.roughness,
    emissive: activeSkinConfig.emissive
});
if (activeSkinConfig.isRainbow) {
    if (!rainbowTextureGlobal) {
        rainbowTextureGlobal = createRainbowTexture();
    }
    ballMat.map = rainbowTextureGlobal;
}
// add wireframe pattern via second mesh
const ball = new THREE.Mesh(ballGeo, ballMat);
const wire = new THREE.Mesh(ballGeo, new THREE.MeshBasicMaterial({ color: 0x222222, wireframe: true, transparent: true, opacity: 0.45 }));
ball.add(wire);
ball.position.set(lanes[currentLane], 0.9, 0);
scene.add(ball);

// Shield visual
let shieldMesh = null;

// Ground / tracks
const ground = new THREE.Mesh(new THREE.BoxGeometry(8, 0.1, 200), new THREE.MeshStandardMaterial({ color: 0x333333 }));
ground.position.z = -90;
ground.position.y = 0;
scene.add(ground);

let mapDecorations = [];
let environmentObjects = [];

function applyMapTheme(mapName) {
    activeMap = mapName;

    const desertBg = document.querySelector('.desert-bg');
    const cityBg = document.querySelector('.city-menu-bg');
    if (mapName === 'city') {
        if (desertBg) desertBg.classList.add('hidden');
        if (cityBg) cityBg.classList.remove('hidden');
        document.body.style.background = '#0a0518';
    } else {
        if (desertBg) desertBg.classList.remove('hidden');
        if (cityBg) cityBg.classList.add('hidden');
        document.body.style.background = '#76cce0';
    }

    // 1. Clear existing map-specific objects
    mapDecorations.forEach(obj => scene.remove(obj));
    mapDecorations = [];
    environmentObjects.forEach(obj => scene.remove(obj));
    environmentObjects = [];

    // 2. Set theme parameters
    if (mapName === 'city') {
        setGroundWidth(CITY_ROAD_WIDTH);

        const cityBgTex = textureLoader.load('city_bg.png', (texture) => {
            activeBackgroundTexture = texture;
            activeBackgroundAspect = texture.image.width / texture.image.height;
            if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
            fitBackgroundTexture(texture, activeBackgroundAspect);
        });
        if (THREE.SRGBColorSpace) cityBgTex.colorSpace = THREE.SRGBColorSpace;
        scene.background = cityBgTex;
        activeBackgroundTexture = cityBgTex;
        activeBackgroundAspect = 1.0;
        fitBackgroundTexture(cityBgTex, activeBackgroundAspect);

        // Ambient light - purple/pink tint
        ambient.color.setHex(0xb6d8ff);
        ambient.groundColor.setHex(0x1c2330);
        ambient.intensity = 0.8;

        // Directional light - clean city daylight highlights
        dir.color.setHex(0xffffff);
        dir.intensity = 0.75;

        // Ground - neon grid texture
        const gridCanvas = document.createElement('canvas');
        gridCanvas.width = 128;
        gridCanvas.height = 128;
        const ctx = gridCanvas.getContext('2d');
        ctx.fillStyle = '#0a0518';
        ctx.fillRect(0, 0, 128, 128);
        // Grid border
        ctx.strokeStyle = '#ff007f';
        ctx.lineWidth = 4;
        ctx.strokeRect(0, 0, 128, 128);

        const gridTex = new THREE.CanvasTexture(gridCanvas);
        gridTex.wrapS = THREE.RepeatWrapping;
        gridTex.wrapT = THREE.RepeatWrapping;
        gridTex.repeat.set(6, 100);

        ground.material = new THREE.MeshStandardMaterial({
            map: gridTex,
            roughness: 0.1,
            metalness: 0.1
        });

        // Spawn Neon Light Poles
        for (let z = 0; z >= -180; z -= 30) {
            createNeonPole(-CITY_POLE_X, z, 0x00ffff); // Left: cyan
            createNeonPole(CITY_POLE_X, z, 0xff00ff); // Right: pink
        }

    } else {
        // Stadium / Soccer theme
        setGroundWidth(13.5);

        // Ambient light - warm white
        ambient.color.setHex(0xffffff);
        ambient.groundColor.setHex(0x444444);
        ambient.intensity = 0.9;

        // Directional light - bright sun
        dir.color.setHex(0xffffff);
        dir.intensity = 0.6;

        // Ground - Grass soccer field
        const grassCanvas = document.createElement('canvas');
        grassCanvas.width = 128;
        grassCanvas.height = 256;
        const ctx = grassCanvas.getContext('2d');
        ctx.fillStyle = '#2b8a3e';
        ctx.fillRect(0, 0, 128, 256);
        ctx.fillStyle = '#227030';
        for (let y = 0; y < 256; y += 64) {
            ctx.fillRect(0, y, 128, 32);
        }
        // Lines
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 0, 120, 256);
        ctx.beginPath();
        ctx.moveTo(64, 0);
        ctx.lineTo(64, 256);
        ctx.stroke();

        const grassTex = new THREE.CanvasTexture(grassCanvas);
        grassTex.wrapS = THREE.RepeatWrapping;
        grassTex.wrapT = THREE.RepeatWrapping;
        grassTex.repeat.set(1, 15);

        ground.material = new THREE.MeshStandardMaterial({
            map: grassTex,
            roughness: 0.8,
            metalness: 0.1
        });

        const stadiumBgTex = createStadiumBackgroundTexture();
        activeBackgroundTexture = stadiumBgTex;
        activeBackgroundAspect = 1024 / 576;
        scene.background = stadiumBgTex;
        fitBackgroundTexture(stadiumBgTex, activeBackgroundAspect);

        // Spawn Stadium Light Towers
        for (let z = 0; z >= -180; z -= 50) {
            const side = (z / 50) % 2 === 0 ? -6.5 : 6.5;
            createStadiumTower(side, z);
        }
    }
}

function createNeonPole(x, z, glowColor) {
    const poleGroup = new THREE.Group();

    const baseGeom = new THREE.CylinderGeometry(0.3, 0.4, 0.4, 8);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5 });
    const base = new THREE.Mesh(baseGeom, baseMat);
    base.position.y = 0.2;
    poleGroup.add(base);

    const poleGeom = new THREE.CylinderGeometry(0.08, 0.12, 7.0, 8);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.8 });
    const pole = new THREE.Mesh(poleGeom, poleMat);
    pole.position.y = 3.5;
    poleGroup.add(pole);

    const armGeom = new THREE.BoxGeometry(1.2, 0.1, 0.1);
    const arm = new THREE.Mesh(armGeom, poleMat);
    const dirSign = x < 0 ? 1 : -1;
    arm.position.set(dirSign * 0.5, 7.0, 0);
    poleGroup.add(arm);

    const lightGeom = new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8);
    const lightMat = new THREE.MeshBasicMaterial({ color: glowColor });
    const light = new THREE.Mesh(lightGeom, lightMat);
    light.rotation.x = Math.PI / 2;
    light.position.set(dirSign * 1.0, 6.8, 0);
    poleGroup.add(light);

    poleGroup.position.set(x, 0, z);
    scene.add(poleGroup);
    environmentObjects.push(poleGroup);
}

function createStadiumTower(x, z) {
    const tower = new THREE.Group();

    const poleGeom = new THREE.CylinderGeometry(0.18, 0.3, 11, 8);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.7 });
    const pole = new THREE.Mesh(poleGeom, poleMat);
    pole.position.y = 5.5;
    tower.add(pole);

    const headGeom = new THREE.BoxGeometry(2.4, 1.4, 0.3);
    const headMat = new THREE.MeshStandardMaterial({ color: 0x1c2833 });
    const head = new THREE.Mesh(headGeom, headMat);
    head.position.set(0, 11, 0);
    tower.add(head);

    const bulbGeom = new THREE.SphereGeometry(0.22, 8, 8);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let r = -0.35; r <= 0.35; r += 0.7) {
        for (let c = -0.8; c <= 0.8; c += 0.5) {
            const bulb = new THREE.Mesh(bulbGeom, bulbMat);
            bulb.position.set(c, 11 + r, 0.2);
            tower.add(bulb);
        }
    }

    tower.position.set(x, 0, z);
    scene.add(tower);
    environmentObjects.push(tower);
}

// Apply initial map theme
applyMapTheme(activeMap);

// Obstacles and items
let obstacles = [];
let items = [];

// Difficulty levels config
const difficultySettings = {
    '1': {
        startSpeed: 0.10,
        maxSpeed: 0.25,
        speedFactor: 0.003,
        spawnRate: 1.4,
        name: 'Level 1 - Easy',
        desc: 'Cocok untuk pemula. Rintangan lambat dan jarang.'
    },
    '2': {
        startSpeed: 0.15,
        maxSpeed: 0.40,
        speedFactor: 0.005,
        spawnRate: 1.0,
        name: 'Level 2 - Normal',
        desc: 'Tantangan seimbang. Kecepatan standar.'
    },
    '3': {
        startSpeed: 0.20,
        maxSpeed: 0.55,
        speedFactor: 0.008,
        spawnRate: 0.75,
        name: 'Level 3 - Hard',
        desc: 'Kecepatan awal lebih cepat dan rintangan lebih sering!'
    },
    '4': {
        startSpeed: 0.25,
        maxSpeed: 0.70,
        speedFactor: 0.012,
        spawnRate: 0.6,
        name: 'Level 4 - Expert',
        desc: 'Sangat cepat! Refleks kilat sangat dibutuhkan.'
    },
    '5': {
        startSpeed: 0.30,
        maxSpeed: 0.90,
        speedFactor: 0.018,
        spawnRate: 0.45,
        name: 'Level 5 - Nightmare',
        desc: 'Kecepatan ekstrem! Mimpi buruk bagi pemain kasual.'
    }
};
let currentLevel = '2';

// Gameplay params
let speed = 0.15; // base speed (world moves toward player)
let baseSpeed = 0.15;
let maxSpeed = 0.45;
let distance = 0;
let score = 0;
let playTime = 0;
let runCoins = 0;
let highscore = localStorage.getItem('bola_high') ? Number(localStorage.getItem('bola_high')) : 0;

// Finish line variables
let finishLineMesh = null;
let finishSpawned = false;

// Powerup state
let powerState = { speedBoost: false, doubleScore: false, shield: false };
let speedBoostTimer = null;
let doubleScoreTimer = null;
let doubleScoreBlink = null;
let shieldTimer = null;
let shieldExpiresAt = 0;
let speedExpiresAt = 0;
const SPEED_DURATION_MS = 5000;
const SHIELD_DURATION_MS = 6000;

// UI refs
const menu = document.getElementById('menu');
const mainMenuScreen = document.getElementById('mainMenuScreen');
const gameMenuScreen = document.getElementById('gameMenuScreen');
const optionsMenuScreen = document.getElementById('optionsMenuScreen');

const playMenuBtn = document.getElementById('playMenuBtn');
const optionsMenuBtn = document.getElementById('optionsMenuBtn');
const shopMenuBtn = document.getElementById('shopMenuBtn');

const backToMainFromGameBtn = document.getElementById('backToMainFromGameBtn');
const backToMainFromOptionsBtn = document.getElementById('backToMainFromOptionsBtn');

const soundtrackSelect = document.getElementById('soundtrackSelect');
const volumeSlider = document.getElementById('volumeSlider');
const volumeVal = document.getElementById('volumeVal');

const hud = document.getElementById('hud');
const powerupsDiv = document.getElementById('powerups');
const startBtn = document.getElementById('startBtn');
const mapSelect = document.getElementById('mapSelect');
const scoreEl = document.getElementById('score');
const highEl = document.getElementById('highscore');
const speedLevelEl = document.getElementById('speedLevel');
const tutorialEl = document.getElementById('tutorial');
const tutorialText = document.getElementById('tutorialText');
const skipTutorial = document.getElementById('skipTutorial');
const gameoverEl = document.getElementById('gameover');
const finalScore = document.getElementById('finalScore');
const gameoverTitle = document.getElementById('gameoverTitle');
const restartBtn = document.getElementById('restartBtn');
const levelSelect = document.getElementById('levelSelect');
const levelDesc = document.getElementById('levelDesc');
const coinCountEl = document.getElementById('coinCount');
const shieldTimerEl = document.getElementById('shieldTimer');
const shieldTimeLeftEl = document.getElementById('shieldTimeLeft');
const shopBtn = document.getElementById('shopMenuBtn') || document.getElementById('shopBtn');
const shopPanel = document.getElementById('shopPanel');
const closeShopBtn = document.getElementById('closeShopBtn');
const shopCoinCountEl = document.getElementById('shopCoinCount');
const skinListEl = document.getElementById('skinList');
const menuBtn = document.getElementById('menuBtn');
const exitGameBtn = document.getElementById('exitGameBtn');
const exitConfirmModal = document.getElementById('exitConfirmModal');
const exitConfirmYesBtn = document.getElementById('exitConfirmYesBtn');
const exitConfirmNoBtn = document.getElementById('exitConfirmNoBtn');

// Power bars DOM refs (bottom-left)
const powerBarsEl = document.getElementById('powerBars');
const shieldBarEl = document.getElementById('shieldBar');
const speedBarEl = document.getElementById('speedBar');

// Helper to switch screens
function showMenuScreen(screenId) {
    if (mainMenuScreen) mainMenuScreen.classList.add('hidden');
    if (gameMenuScreen) gameMenuScreen.classList.add('hidden');
    if (optionsMenuScreen) optionsMenuScreen.classList.add('hidden');

    const target = document.getElementById(screenId);
    if (target) target.classList.remove('hidden');
}

// Wire up screen toggles
if (playMenuBtn) {
    playMenuBtn.addEventListener('click', () => {
        showMenuScreen('gameMenuScreen');
    });
}
if (optionsMenuBtn) {
    optionsMenuBtn.addEventListener('click', () => {
        showMenuScreen('optionsMenuScreen');
    });
}
if (backToMainFromGameBtn) {
    backToMainFromGameBtn.addEventListener('click', () => {
        showMenuScreen('mainMenuScreen');
    });
}
if (backToMainFromOptionsBtn) {
    backToMainFromOptionsBtn.addEventListener('click', () => {
        showMenuScreen('mainMenuScreen');
    });
}

// Soundtrack event listeners
if (soundtrackSelect) {
    soundtrackSelect.value = savedTrack;
    soundtrackSelect.addEventListener('change', () => {
        const val = soundtrackSelect.value;
        proMusic.setTrack(val);
        localStorage.setItem('bola_track', val);
    });
}
if (volumeSlider) {
    volumeSlider.value = savedVolume;
    if (volumeVal) volumeVal.innerText = savedVolume + '%';
    volumeSlider.addEventListener('input', () => {
        const val = Number(volumeSlider.value);
        proMusic.setVolume(val / 100);
        if (volumeVal) volumeVal.innerText = val + '%';
        localStorage.setItem('bola_volume', val);
    });
}

// Interaction auto-start soundtrack
window.addEventListener('click', () => {
    proMusic.init();
    if (proMusic.currentTrack !== 'none' && !proMusic.isPlaying) {
        proMusic.play();
    }
}, { once: true });

window.addEventListener('keydown', () => {
    proMusic.init();
    if (proMusic.currentTrack !== 'none' && !proMusic.isPlaying) {
        proMusic.play();
    }
}, { once: true });

highEl.innerText = 'High: ' + highscore;

let running = false;
let tutorialMode = false;

// Shop & Skin logic
let previewScene = null;
let previewCamera = null;
let previewRenderer = null;
let previewBall = null;
let previewWire = null;
let previewedSkinKey = activeSkin;
let previewAnimId = null;

function initShopPreview() {
    const canvas = document.getElementById('shopPreviewCanvas');
    if (!canvas) return;

    previewScene = new THREE.Scene();
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    previewScene.add(ambientLight);
    
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.75);
    dirLight.position.set(2, 4, 3);
    previewScene.add(dirLight);

    previewCamera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    previewCamera.position.set(0, 0, 3.2);

    previewRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    previewRenderer.setSize(canvas.clientWidth, canvas.clientHeight);
    previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const ballGeo = new THREE.SphereGeometry(0.8, 32, 32);
    const skinConfig = skins[previewedSkinKey];
    const ballMat = new THREE.MeshStandardMaterial({
        color: skinConfig.color !== undefined ? skinConfig.color : 0xffffff,
        metalness: skinConfig.metalness,
        roughness: skinConfig.roughness,
        emissive: skinConfig.emissive !== undefined ? skinConfig.emissive : 0x000000
    });
    if (skinConfig.isRainbow) {
        if (!rainbowTextureGlobal) {
            rainbowTextureGlobal = createRainbowTexture();
        }
        ballMat.map = rainbowTextureGlobal;
    }
    previewBall = new THREE.Mesh(ballGeo, ballMat);
    
    previewWire = new THREE.Mesh(ballGeo, new THREE.MeshBasicMaterial({ 
        color: 0x222222, 
        wireframe: true, 
        transparent: true, 
        opacity: 0.45 
    }));
    previewBall.add(previewWire);
    previewScene.add(previewBall);

    function animatePreview() {
        previewAnimId = requestAnimationFrame(animatePreview);
        if (previewBall) {
            previewBall.rotation.y += 0.012;
            previewBall.rotation.x += 0.004;
        }
        previewRenderer.render(previewScene, previewCamera);
    }
    
    animatePreview();

    // Update label
    const label = document.getElementById('shopPreviewLabel');
    if (label) {
        label.innerText = skinConfig.name;
    }
}

function updatePreviewBallMaterial() {
    if (!previewBall) return;
    const skinConfig = skins[previewedSkinKey];
    previewBall.material.color.setHex(skinConfig.color !== undefined ? skinConfig.color : 0xffffff);
    previewBall.material.metalness = skinConfig.metalness;
    previewBall.material.roughness = skinConfig.roughness;
    if (previewBall.material.emissive) {
        previewBall.material.emissive.setHex(skinConfig.emissive !== undefined ? skinConfig.emissive : 0x000000);
    }
    if (skinConfig.isRainbow) {
        if (!rainbowTextureGlobal) {
            rainbowTextureGlobal = createRainbowTexture();
        }
        previewBall.material.map = rainbowTextureGlobal;
    } else {
        previewBall.material.map = null;
    }
    previewBall.material.needsUpdate = true;
    
    const label = document.getElementById('shopPreviewLabel');
    if (label) {
        label.innerText = skinConfig.name;
    }
}

function updateShopUI() {
    if (shopCoinCountEl) {
        shopCoinCountEl.innerText = totalCoins;
    }
    if (skinListEl) {
        skinListEl.innerHTML = '';
        for (const key in skins) {
            const skin = skins[key];
            const isUnlocked = unlockedSkins.includes(key);
            const isActive = activeSkin === key;
            const isPreviewed = previewedSkinKey === key;

            const card = document.createElement('div');
            card.className = 'skin-card' + (isActive ? ' selected' : '') + (isPreviewed ? ' previewed' : '');
            card.style.cursor = 'pointer';

            card.addEventListener('click', (e) => {
                if (e.target.tagName !== 'BUTTON') {
                    previewedSkinKey = key;
                    updatePreviewBallMaterial();
                    updateShopUI();
                }
            });

            const info = document.createElement('div');
            info.className = 'skin-info';

            const preview = document.createElement('span');
            preview.className = 'skin-preview';
            if (skin.isRainbow) {
                preview.style.background = 'linear-gradient(45deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #9400d3)';
                preview.style.boxShadow = '0 0 8px rgba(255, 0, 0, 0.6)';
            } else {
                preview.style.color = '#' + skin.color.toString(16).padStart(6, '0');
            }

            const name = document.createElement('span');
            name.innerText = skin.name;

            info.appendChild(preview);
            info.appendChild(name);
            card.appendChild(info);

            const actionBtn = document.createElement('button');
            if (isActive) {
                actionBtn.className = 'skin-btn active';
                actionBtn.innerText = 'Aktif';
            } else if (isUnlocked) {
                actionBtn.className = 'skin-btn select';
                actionBtn.innerText = 'Pilih';
                actionBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    activeSkin = key;
                    previewedSkinKey = key;
                    localStorage.setItem('bola_active_skin', key);
                    applyActiveSkin();
                    updatePreviewBallMaterial();
                    updateShopUI();
                });
            } else {
                actionBtn.className = 'skin-btn buy';
                actionBtn.innerText = 'Beli: ' + skin.price;
                if (totalCoins < skin.price) {
                    actionBtn.style.opacity = '0.5';
                    actionBtn.style.cursor = 'not-allowed';
                    actionBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                    });
                } else {
                    actionBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        totalCoins -= skin.price;
                        unlockedSkins.push(key);
                        activeSkin = key;
                        previewedSkinKey = key;
                        localStorage.setItem('bola_coins', totalCoins);
                        localStorage.setItem('bola_unlocked_skins', JSON.stringify(unlockedSkins));
                        localStorage.setItem('bola_active_skin', key);
                        applyActiveSkin();
                        updatePreviewBallMaterial();
                        updateShopUI();
                    });
                }
            }
            card.appendChild(actionBtn);
            skinListEl.appendChild(card);
        }
    }
}

function applyActiveSkin() {
    const skin = skins[activeSkin] || skins.classic;
    if (ball && ball.material) {
        ball.material.color.setHex(skin.color !== undefined ? skin.color : 0xffffff);
        ball.material.metalness = skin.metalness;
        ball.material.roughness = skin.roughness;
        if (ball.material.emissive) {
            ball.material.emissive.setHex(skin.emissive !== undefined ? skin.emissive : 0x000000);
        }
        if (skin.isRainbow) {
            if (!rainbowTextureGlobal) {
                rainbowTextureGlobal = createRainbowTexture();
            }
            ball.material.map = rainbowTextureGlobal;
        } else {
            ball.material.map = null;
        }
        ball.material.needsUpdate = true;
    }
}

// Toggle Shop Panel
if (shopBtn) {
    shopBtn.addEventListener('click', () => {
        menu.classList.add('hidden');
        shopPanel.classList.remove('hidden');
        previewedSkinKey = activeSkin;
        updateShopUI();

        // Start or update preview
        if (!previewRenderer) {
            initShopPreview();
        } else {
            updatePreviewBallMaterial();
            if (!previewAnimId) {
                function animatePreview() {
                    previewAnimId = requestAnimationFrame(animatePreview);
                    if (previewBall) {
                        previewBall.rotation.y += 0.012;
                        previewBall.rotation.x += 0.004;
                    }
                    previewRenderer.render(previewScene, previewCamera);
                }
                animatePreview();
            }
        }
    });
}
if (closeShopBtn) {
    closeShopBtn.addEventListener('click', () => {
        shopPanel.classList.add('hidden');
        menu.classList.remove('hidden');

        if (previewAnimId) {
            cancelAnimationFrame(previewAnimId);
            previewAnimId = null;
        }
    });
}

// Initialize Shop UI
updateShopUI();

function onResize() {
    renderer.setSize(innerWidth, innerHeight);
    setResponsiveCamera();
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    fitBackgroundTexture(activeBackgroundTexture, activeBackgroundAspect);

    // Update shop preview sizes if initialized
    if (previewRenderer && previewCamera) {
        const canvas = document.getElementById('shopPreviewCanvas');
        if (canvas) {
            previewRenderer.setSize(canvas.clientWidth, canvas.clientHeight);
            previewCamera.aspect = canvas.clientWidth / canvas.clientHeight;
            previewCamera.updateProjectionMatrix();
        }
    }
}
window.addEventListener('resize', onResize);
onResize();
// prepare power bars segments
initPowerBars();

// Input
window.addEventListener('keydown', (e) => {
    if (!running) return;
    const key = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' ', 'a', 'd', 'w', 's'].includes(key)) e.preventDefault();
    if (key === 'arrowleft' || key === 'a') moveLeft();
    if (key === 'arrowright' || key === 'd') moveRight();
    if (key === 'arrowup' || key === 'w' || key === ' ') jump();
    if (key === 'arrowdown' || key === 's') slamDown();
});

function moveLeft() {
    currentLane = Math.max(0, currentLane - 1);
    gsMoveBallToLane();
    if (tutorialMode) endTutorial();
}

function moveRight() {
    currentLane = Math.min(2, currentLane + 1);
    gsMoveBallToLane();
    if (tutorialMode) endTutorial();
}

function jump() {
    if (!running) return;
    if (!isJumping) {
        isJumping = true;
        jumpVelocity = jumpStrength;
    }
    if (tutorialMode) endTutorial();
}

function slamDown() {
    if (running && isJumping) {
        jumpVelocity = -35;
    }
}

function gsMoveBallToLane() {
    const targetX = lanes[currentLane];
    // simple smooth
    ball.position.x += (targetX - ball.position.x) * 0.4;
}

// Procedural generation
function spawnObstacle() {
    const laneIdx = Math.floor(Math.random() * 3);
    const geom = new THREE.ConeGeometry(0.8, 1.6, 16);
    let mat;
    if (activeMap === 'city') {
        mat = new THREE.MeshStandardMaterial({
            color: 0xff00ff,
            emissive: 0xff00ff,
            roughness: 0.1,
            metalness: 0.5
        });
    } else {
        mat = new THREE.MeshStandardMaterial({ color: 0x8b0000 });
    }
    const obs = new THREE.Mesh(geom, mat);
    obs.position.set(lanes[laneIdx], 0.8, -80);
    obs.userData = { lane: laneIdx };
    scene.add(obs);
    obstacles.push(obs);
}

function spawnBarrier() {
    const laneIdx = Math.floor(Math.random() * 3);
    const group = new THREE.Group();

    // Horizontal bar
    const barGeom = new THREE.BoxGeometry(2.4, 0.3, 0.3);
    let barMat, stripeMat;
    if (activeMap === 'city') {
        barMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 });
        stripeMat = new THREE.MeshBasicMaterial({ color: 0x00ffff }); // glowing cyan
    } else {
        barMat = new THREE.MeshStandardMaterial({ color: 0xd35400, roughness: 0.4 }); // Dark Orange
        stripeMat = new THREE.MeshBasicMaterial({ color: 0x111111 }); // black stripes
    }
    const bar = new THREE.Mesh(barGeom, barMat);
    bar.position.y = 0.8;
    group.add(bar);

    // Add stripe meshes for warning visual
    const stripeGeom = new THREE.BoxGeometry(0.3, 0.32, 0.32);
    for (let i = -0.8; i <= 0.8; i += 0.8) {
        const stripe = new THREE.Mesh(stripeGeom, stripeMat);
        stripe.position.set(i, 0.8, 0);
        group.add(stripe);
    }

    // Metal legs
    const legGeom = new THREE.CylinderGeometry(0.06, 0.06, 0.8, 8);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x7f8c8d, metalness: 0.8 });

    const leftLeg = new THREE.Mesh(legGeom, legMat);
    leftLeg.position.set(-1.1, 0.4, 0);
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeom, legMat);
    rightLeg.position.set(1.1, 0.4, 0);
    group.add(rightLeg);

    group.position.set(lanes[laneIdx], 0, -80);
    group.userData = { lane: laneIdx, type: 'barrier' };
    scene.add(group);
    obstacles.push(group);
}

function createOverheadSignTexture() {
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 256;
    signCanvas.height = 256;
    const ctx = signCanvas.getContext('2d');

    ctx.fillStyle = '#f6e6bf';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#d71920';
    for (let x = 0; x < 256; x += 42) {
        ctx.fillRect(x, 0, 22, 56);
        ctx.fillRect(x + 20, 200, 22, 56);
    }

    ctx.strokeStyle = '#c8131a';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(36, 82);
    ctx.lineTo(128, 156);
    ctx.lineTo(220, 82);
    ctx.stroke();

    ctx.strokeStyle = '#d71920';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(44, 154);
    ctx.lineTo(128, 218);
    ctx.lineTo(212, 154);
    ctx.stroke();

    ctx.fillStyle = '#82b7d8';
    ctx.strokeStyle = '#5c8fb0';
    ctx.lineWidth = 5;
    [
        [42, 42],
        [214, 42],
        [42, 214],
        [214, 214]
    ].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    });

    const texture = new THREE.CanvasTexture(signCanvas);
    if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function spawnOverheadSign() {
    const laneIdx = Math.floor(Math.random() * 3);
    const group = new THREE.Group();

    const signTex = createOverheadSignTexture();
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45, metalness: 0.05 });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(2.25, 2.25, 0.22), signMat);
    sign.position.y = 2.85;
    group.add(sign);

    const frameMat = new THREE.MeshStandardMaterial({ color: activeMap === 'city' ? 0x161616 : 0xe74c3c, roughness: 0.45 });
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.14, 0.32), frameMat);
    topRail.position.y = 4.05;
    group.add(topRail);

    const bottomRail = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.14, 0.32), frameMat);
    bottomRail.position.y = 1.65;
    group.add(bottomRail);

    const legGeom = new THREE.BoxGeometry(0.22, 1.55, 0.22);
    const legMat = new THREE.MeshStandardMaterial({ color: activeMap === 'city' ? 0xffcc33 : 0xd9983d, roughness: 0.6 });
    const leftLeg = new THREE.Mesh(legGeom, legMat);
    leftLeg.position.set(-0.78, 0.8, 0);
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeom, legMat);
    rightLeg.position.set(0.78, 0.8, 0);
    group.add(rightLeg);

    const baseMat = new THREE.MeshStandardMaterial({ color: activeMap === 'city' ? 0x00c8ff : 0x8fd1f4, roughness: 0.35 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 1.1), baseMat);
    base.position.y = 0.08;
    group.add(base);

    group.position.set(lanes[laneIdx], 0, -80);
    group.userData = { lane: laneIdx, type: 'overhead' };
    scene.add(group);
    obstacles.push(group);
}

function spawnTripleSpikes() {
    const geom = new THREE.ConeGeometry(0.7, 1.8, 4); // 4-sided cone is a pyramid spike!
    let mat;
    if (activeMap === 'city') {
        mat = new THREE.MeshStandardMaterial({
            color: 0xff0055,
            emissive: 0x660022,
            metalness: 0.8,
            roughness: 0.2
        });
    } else {
        mat = new THREE.MeshStandardMaterial({ color: 0xcd3c3c, metalness: 0.8, roughness: 0.3 }); // metallic shiny red
    }

    for (let i = 0; i < 3; i++) {
        const spike = new THREE.Mesh(geom, mat);
        spike.position.set(lanes[i], 0.9, -80);
        spike.userData = { lane: i, type: 'spike' };
        scene.add(spike);
        obstacles.push(spike);
    }
}

function spawnItem() {
    const laneIdx = Math.floor(Math.random() * 3);
    const kind = Math.random() < 0.5 ? 'double' : 'shield';
    const color = kind === 'double' ? 0x9b59b6 : 0x3498db;
    const geom = new THREE.SphereGeometry(0.5, 16, 16);
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, transparent: true, opacity: 0.95 });
    const item = new THREE.Mesh(geom, mat);
    item.position.set(lanes[laneIdx], 0.7, -80);
    item.userData = { kind };
    scene.add(item);
    items.push(item);
}

function spawnCoin() {
    const laneIdx = Math.floor(Math.random() * 3);
    const count = Math.random() < 0.4 ? 1 : 3;
    const geom = new THREE.TorusGeometry(0.3, 0.08, 8, 24);
    let mat;
    if (activeMap === 'city') {
        mat = new THREE.MeshStandardMaterial({
            color: 0x00ffff,
            metalness: 0.5,
            roughness: 0.1,
            emissive: 0x008888
        });
    } else {
        mat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.1, emissive: 0x554400 });
    }

    for (let i = 0; i < count; i++) {
        const coin = new THREE.Mesh(geom, mat);
        coin.rotation.y = Math.PI / 2;
        coin.position.set(lanes[laneIdx], 0.6, -80 - (i * 3));
        coin.userData = { kind: 'coin' };
        scene.add(coin);
        items.push(coin);
    }
}

function spawnFinishLine() {
    if (finishLineMesh) return;

    const group = new THREE.Group();

    // 1. Checkered Ground Line
    const finishCanvas = document.createElement('canvas');
    finishCanvas.width = 256;
    finishCanvas.height = 64;
    const ctx = finishCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#000000';
    for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 32; x++) {
            if ((x + y) % 2 === 0) {
                ctx.fillRect(x * 8, y * 8, 8, 8);
            }
        }
    }
    const finishTex = new THREE.CanvasTexture(finishCanvas);
    const finishGeom = new THREE.PlaneGeometry(8.0, 3.0);
    const finishMat = new THREE.MeshBasicMaterial({ map: finishTex, side: THREE.DoubleSide });
    const checker = new THREE.Mesh(finishGeom, finishMat);
    checker.rotation.x = -Math.PI / 2;
    checker.position.y = 0.02;
    group.add(checker);

    // 2. Arch Posts
    const postGeom = new THREE.CylinderGeometry(0.12, 0.12, 5.0, 16);
    const postMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.8, roughness: 0.2 });

    const leftPost = new THREE.Mesh(postGeom, postMat);
    leftPost.position.set(-4.0, 2.5, 0);
    group.add(leftPost);

    const rightPost = new THREE.Mesh(postGeom, postMat);
    rightPost.position.set(4.0, 2.5, 0);
    group.add(rightPost);

    // 3. Banner Board
    const bannerCanvas = document.createElement('canvas');
    bannerCanvas.width = 512;
    bannerCanvas.height = 128;
    const bCtx = bannerCanvas.getContext('2d');

    // Yellow background with black borders
    bCtx.fillStyle = '#ffcc00';
    bCtx.fillRect(0, 0, 512, 128);
    bCtx.strokeStyle = '#000000';
    bCtx.lineWidth = 12;
    bCtx.strokeRect(6, 6, 500, 116);

    // Text
    bCtx.fillStyle = '#000000';
    bCtx.font = 'bold 72px Impact, Arial, sans-serif';
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';
    bCtx.fillText('FINISH', 256, 64);

    const bannerTex = new THREE.CanvasTexture(bannerCanvas);
    const bannerGeom = new THREE.BoxGeometry(8.0, 1.4, 0.1);
    const bannerMat = new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.5 });
    const banner = new THREE.Mesh(bannerGeom, bannerMat);
    banner.position.set(0, 4.3, 0);
    group.add(banner);

    group.position.set(0, 0, -120); // Spawn in the far distance
    scene.add(group);
    finishLineMesh = group;
}

let spawnTimer = 0;

function updateSpawn(dt) {
    if (finishSpawned) return; // Stop spawning obstacles in victory lap

    spawnTimer += dt;
    const currentSpawnRate = difficultySettings[currentLevel].spawnRate;
    if (spawnTimer > currentSpawnRate) {
        spawnTimer = 0;
        const rand = Math.random();
        if (rand < 0.65) {
            const obstacleRand = Math.random();
            const isHardOrAbove = Number(currentLevel) >= 3;
            if (isHardOrAbove) {
                if (obstacleRand < 0.25) {
                    spawnOverheadSign();
                } else if (obstacleRand < 0.5) {
                    spawnBarrier();
                } else if (obstacleRand < 0.75) {
                    spawnTripleSpikes();
                } else {
                    spawnObstacle();
                }
            } else {
                // Below Level 3 (Easy/Normal): No triple spikes
                if (obstacleRand < 0.3) {
                    spawnOverheadSign();
                } else if (obstacleRand < 0.55) {
                    spawnBarrier();
                } else {
                    spawnObstacle();
                }
            }
        } else if (rand < 0.85) {
            spawnCoin();
        } else {
            spawnItem();
        }
    }
}

function checkCollision() {
    const p = new THREE.Vector3();
    ball.getWorldPosition(p);
    const remove = [];
    for (const obs of obstacles) {
        const isBarrier = obs.userData && obs.userData.type === 'barrier';
        const isSpike = obs.userData && obs.userData.type === 'spike';
        const isOverhead = obs.userData && obs.userData.type === 'overhead';
        if (isBarrier) {
            if (obs.userData.lane === currentLane) {
                const distZ = Math.abs(p.z - obs.position.z);
                if (distZ < 1.5) {
                    if (p.y < 1.9) {
                        if (powerState.shield) {
                            deactivateShield(true, obs);
                            remove.push(obs);
                        } else {
                            gameOver();
                        }
                    }
                }
            }
        } else if (isOverhead) {
            if (obs.userData.lane === currentLane) {
                const distZ = Math.abs(p.z - obs.position.z);
                if (distZ < 1.35 && p.y > 1.45) {
                    if (powerState.shield) {
                        deactivateShield(true, obs);
                        remove.push(obs);
                    } else {
                        gameOver();
                    }
                }
            }
        } else if (isSpike) {
            if (obs.userData.lane === currentLane) {
                const distZ = Math.abs(p.z - obs.position.z);
                if (distZ < 1.2) {
                    if (p.y < 2.0) {
                        if (powerState.shield) {
                            deactivateShield(true, obs);
                            // Clean up all three spikes in this row so the player doesn't trigger multiple hits
                            const zVal = obs.position.z;
                            obstacles.filter(o => o.userData && o.userData.type === 'spike' && Math.abs(o.position.z - zVal) < 0.5)
                                .forEach(o => remove.push(o));
                        } else {
                            gameOver();
                        }
                    }
                }
            }
        } else {
            // Normal cone collision
            const d = obs.position.distanceTo(p);
            if (d < 1.4) {
                if (powerState.shield) {
                    deactivateShield(true, obs);
                    remove.push(obs);
                } else {
                    gameOver();
                }
            }
        }
    }
    for (const r of remove) removeObstacle(r);
}

function removeObstacle(o) {
    scene.remove(o);
    obstacles = obstacles.filter(x => x !== o);
}

function removeItem(it) {
    scene.remove(it);
    items = items.filter(x => x !== it);
}

function updateShieldTimerDisplay() {
    if (!shieldTimerEl || !shieldTimeLeftEl) return;

    if (!powerState.shield) {
        shieldTimerEl.classList.add('hidden');
        shieldTimeLeftEl.innerText = '0.0s';
        return;
    }

    const remainingMs = Math.max(0, shieldExpiresAt - performance.now());
    shieldTimeLeftEl.innerText = (remainingMs / 1000).toFixed(1) + 's';
    shieldTimerEl.classList.remove('hidden');
}

// Initialize segmented power bars DOM (create segments)
function initPowerBars() {
    try {
        const setup = (barEl, type) => {
            if (!barEl) return;
            const container = barEl.querySelector('.power-segments');
            if (!container) return;
            const count = Number(container.getAttribute('data-segments')) || 8;
            container.innerHTML = '';
            for (let i = 0; i < count; i++) {
                const seg = document.createElement('div');
                seg.className = 'segment';
                container.appendChild(seg);
            }
        };
        setup(shieldBarEl, 'shield');
        setup(speedBarEl, 'speed');
    } catch (e) { /* ignore */ }
}

function updatePowerBars() {
    try {
        const now = performance.now();
        // Shield
        if (powerState.shield && shieldExpiresAt > now) {
            shieldBarEl.classList.remove('hidden');
            powerBarsEl.classList.remove('hidden');
            const rem = Math.max(0, shieldExpiresAt - now);
            const frac = rem / SHIELD_DURATION_MS;
            const segs = shieldBarEl.querySelectorAll('.power-segments .segment');
            const fill = Math.round(frac * segs.length);
            segs.forEach((s, i) => {
                s.classList.toggle('filled', i < fill);
                s.classList.toggle('shield', i < fill);
                s.classList.toggle('speed', false);
            });
        } else {
            shieldBarEl.classList.add('hidden');
        }

        // Speed (also show for double-score as visual indicator)
        if ((powerState.speedBoost || powerState.doubleScore) && speedExpiresAt > now) {
            speedBarEl.classList.remove('hidden');
            powerBarsEl.classList.remove('hidden');
            const rem = Math.max(0, speedExpiresAt - now);
            const frac = rem / SPEED_DURATION_MS;
            const segs = speedBarEl.querySelectorAll('.power-segments .segment');
            const fill = Math.round(frac * segs.length);
            segs.forEach((s, i) => {
                s.classList.toggle('filled', i < fill);
                s.classList.toggle('speed', i < fill);
                s.classList.toggle('shield', false);
            });
        } else {
            speedBarEl.classList.add('hidden');
        }

        // Hide container if none active
        if ((!powerState.shield || shieldExpiresAt <= now) && (!(powerState.speedBoost || powerState.doubleScore) || speedExpiresAt <= now)) {
            powerBarsEl.classList.add('hidden');
        }
    } catch (e) { /* ignore */ }
}

function activateShield() {
    powerState.shield = true;
    shieldExpiresAt = performance.now() + SHIELD_DURATION_MS;
    // visual
    if (!shieldMesh) {
        const g = new THREE.SphereGeometry(1.2, 32, 32);
        const m = new THREE.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: 0.18 });
        shieldMesh = new THREE.Mesh(g, m);
        ball.add(shieldMesh);
    }
    showPowerText('SHIELD ACTIVE');
    updateShieldTimerDisplay();

    if (shieldTimer) clearTimeout(shieldTimer);
    shieldTimer = setTimeout(() => {
        deactivateShield(false);
    }, SHIELD_DURATION_MS);
}

function deactivateShield(clearObs, obs) {
    powerState.shield = false;
    shieldExpiresAt = 0;
    if (shieldMesh) {
        ball.remove(shieldMesh);
        shieldMesh = null;
    }
    if (shieldTimer) {
        clearTimeout(shieldTimer);
        shieldTimer = null;
    }
    updateShieldTimerDisplay();
    if (clearObs && obs) {
        try { sfx.playShieldBreak(); } catch (e) {}
        removeObstacle(obs);
        // brief invulnerability visual
        let t = 0;
        const dur = 1.2;
        const id = setInterval(() => {
            t += 0.1;
            ball.visible = !ball.visible;
            if (t > dur) {
                clearInterval(id);
                ball.visible = true;
            }
        }, 100);
    }
}

function showPowerText(txt) {
    powerupsDiv.innerHTML = `<div class='power-tag'>${txt}</div>`;
    powerupsDiv.classList.remove('hidden');
    setTimeout(() => {
        powerupsDiv.classList.add('hidden');
        powerupsDiv.innerHTML = '';
    }, 1500);
}

function applyItem(kind, it) {
    if (kind === 'coin') {
        runCoins += 1;
        totalCoins += 1;
        localStorage.setItem('bola_coins', totalCoins);
        if (coinCountEl) {
            coinCountEl.innerText = '🪙: ' + runCoins + ' 🪙';
            coinCountEl.style.transform = 'scale(1.2)';
            setTimeout(() => { coinCountEl.style.transform = 'scale(1)'; }, 100);
        }
        try { sfx.playCoin(); } catch (e) {}
    } else if (kind === 'speed') {
        powerState.speedBoost = true;
        speed = baseSpeed * 2;
        showPowerText('SPEED BOOST');
        // set expiration timestamp for UI bar
        speedExpiresAt = performance.now() + SPEED_DURATION_MS;
        if (speedBoostTimer) clearTimeout(speedBoostTimer);
        speedBoostTimer = setTimeout(() => {
            powerState.speedBoost = false;
            speed = baseSpeed;
            speedBoostTimer = null;
            speedExpiresAt = 0;
        }, SPEED_DURATION_MS);
    } else if (kind === 'double') {
        powerState.doubleScore = true;
        showPowerText('2X SCORE');
        if (doubleScoreBlink) clearInterval(doubleScoreBlink);
        doubleScoreBlink = setInterval(() => { scoreEl.style.visibility = scoreEl.style.visibility === 'hidden' ? 'visible' : 'hidden'; }, 300);
        if (doubleScoreTimer) clearTimeout(doubleScoreTimer);
        // also use the speed bar to visualize this (same duration)
        speedExpiresAt = performance.now() + SPEED_DURATION_MS;
        doubleScoreTimer = setTimeout(() => {
            powerState.doubleScore = false;
            clearInterval(doubleScoreBlink);
            doubleScoreBlink = null;
            scoreEl.style.visibility = 'visible';
            doubleScoreTimer = null;
            speedExpiresAt = 0;
        }, SPEED_DURATION_MS);
    } else if (kind === 'shield') {
        try { sfx.playShield(); } catch (e) {}
        activateShield();
    }
    removeItem(it);
}

function update(dt) {
    if (!running) return;
    updateShieldTimerDisplay();
    updatePowerBars();

    const settings = difficultySettings[currentLevel];
    // Increment play time and gradually increase baseSpeed based on playTime (the longer you play, the faster the speed)
    if (!tutorialMode) {
        playTime += dt;
        baseSpeed = Math.min(settings.startSpeed + playTime * settings.speedFactor, settings.maxSpeed);
        speed = powerState.speedBoost ? baseSpeed * 1.8 : baseSpeed;
    } else {
        speed = baseSpeed * 0.15;
    }

    // Update speed level display in HUD
    const speedMultiplier = (speed / settings.startSpeed).toFixed(1);
    if (speedLevelEl) {
        speedLevelEl.innerText = 'Speed: ' + speedMultiplier + 'x';
        if (powerState.speedBoost) {
            speedLevelEl.style.color = '#ffd700'; // Gold
        } else {
            speedLevelEl.style.color = '#00d2ff'; // Cyan
        }
    }

    // move world toward player
    const move = speed * dt * 60;
    distance += move;

    // Move environment objects
    for (const env of environmentObjects) {
        env.position.z += move;
        if (env.position.z > 20) {
            env.position.z -= 200; // loop back to the far distance
        }
    }

    // Scroll ground texture
    if (ground.material && ground.material.map) {
        const repeatY = activeMap === 'city' ? 100 : 15;
        ground.material.map.offset.y += (move / 200) * repeatY;
        ground.material.map.offset.y %= 1;
    }

    if (finishSpawned) {
        score = 7000;
    } else {
        score = Math.floor(distance);
        if (powerState.doubleScore) score *= 2;
        if (score >= 7000) {
            score = 7000;
            finishSpawned = true;
            spawnFinishLine();
        }
    }
    scoreEl.innerText = 'Score: ' + score;
    if (score > highscore) {
        highscore = score;
        localStorage.setItem('bola_high', highscore);
        highEl.innerText = 'High: ' + highscore
    }

    for (const obs of obstacles) {
        obs.position.z += move;
    }
    for (const it of items) {
        it.position.z += move;
        if (it.userData && it.userData.kind === 'coin') {
            it.rotation.z += 0.05; // Spin the coin torus!
        }
    }
    // remove past obstacles
    obstacles.filter(o => o.position.z > 20).forEach(o => removeObstacle(o));
    items.filter(i => i.position.z > 20).forEach(i => removeItem(i));

    // collision checks
    checkCollision();

    // pickup items
    for (const it of[...items]) {
        if (it.position.distanceTo(ball.position) < 1.2) {
            applyItem(it.userData.kind, it);
        }
    }

    updateSpawn(dt);

    // subtle ball rotation
    ball.rotation.x += 0.12 + (powerState.speedBoost ? 0.14 : 0);
    gsMoveBallToLane();

    if (isJumping) {
        jumpVelocity += gravity * dt;
        ball.position.y += jumpVelocity * dt;
        if (ball.position.y <= 0.9) {
            ball.position.y = 0.9;
            isJumping = false;
            jumpVelocity = 0;
        }
    }
    if (finishLineMesh) {
        finishLineMesh.position.z += move;
        if (finishLineMesh.position.z >= ball.position.z) {
            triggerWin();
        }
    }
}

let lastTime = performance.now();

function animate() {
    requestAnimationFrame(animate);
    const now = performance.now();
    let dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt > 0.1) dt = 0.1; // cap dt to avoid huge jumps on lag
    update(dt);
    renderer.render(scene, camera);
}

// Simple start/stop
startBtn.addEventListener('click', () => { startGame(false); });
mapSelect.addEventListener('change', () => { applyMapTheme(mapSelect.value); });
restartBtn.addEventListener('click', () => {
    resetGame();
    startGame(false);
});
if (skipTutorial) {
    skipTutorial.addEventListener('click', () => { endTutorial(true); });
}
if (menuBtn) {
    menuBtn.addEventListener('click', () => { resetGame(); });
}
if (exitGameBtn) {
    exitGameBtn.addEventListener('click', () => {
        if (running) {
            running = false;
            if (exitConfirmModal) {
                exitConfirmModal.classList.remove('hidden');
            }
        } else {
            resetGame();
        }
    });
}

if (exitConfirmYesBtn) {
    exitConfirmYesBtn.addEventListener('click', () => {
        if (exitConfirmModal) {
            exitConfirmModal.classList.add('hidden');
        }
        resetGame();
    });
}

if (exitConfirmNoBtn) {
    exitConfirmNoBtn.addEventListener('click', () => {
        if (exitConfirmModal) {
            exitConfirmModal.classList.add('hidden');
        }
        running = true;
        lastTime = performance.now();
    });
}

// Handle level change to update description
if (levelSelect) {
    levelSelect.addEventListener('change', () => {
        currentLevel = levelSelect.value;
        if (levelDesc) {
            levelDesc.innerText = difficultySettings[currentLevel].desc;
        }
    });
}

function startGame(isTutorial) {
    // stop any lingering end-game sounds
    try {
        sfx.stop('victory');
        sfx.stop('gameOver');
    } catch (e) {}
    menu.classList.add('hidden');
    hud.classList.remove('hidden');

    // Set initial speed based on level settings
    const settings = difficultySettings[currentLevel];
    baseSpeed = settings.startSpeed;
    maxSpeed = settings.maxSpeed;

    running = true;
    tutorialMode = !!isTutorial;
    if (tutorialMode) {
        if (tutorialEl) tutorialEl.classList.remove('hidden');
        // slow motion
        speed = baseSpeed * 0.15;
        if (tutorialText) tutorialText.innerText = 'Tekan ArrowRight/ArrowLeft atau A/D pindah jalur. ArrowUp, W, atau Space untuk lompat.';
    } else {
        if (tutorialEl) tutorialEl.classList.add('hidden');
        speed = baseSpeed;
    }
    // Reset lastTime to prevent lag spike jump on start
    lastTime = performance.now();
}

function endTutorial(skip = false) {
    tutorialMode = false;
    if (tutorialEl) tutorialEl.classList.add('hidden');
    speed = baseSpeed; // resume normal
}

function gameOver() {
    running = false;
    try { sfx.playGameOver(); } catch (e) {}
    if (gameoverTitle) {
        gameoverTitle.innerText = 'Game Over';
        gameoverTitle.style.color = '#ff4a4a';
        gameoverTitle.style.textShadow = '0 0 10px #ff4a4a';
    }
    if (finalScore) {
        finalScore.innerHTML = `Score Akhir: <strong>${score}</strong>`;
    }
    gameoverEl.classList.remove('hidden');
}

function triggerWin() {
    running = false;
    if (gameoverTitle) {
        gameoverTitle.innerText = 'VICTORY!';
        gameoverTitle.style.color = '#ffd700';
        gameoverTitle.style.textShadow = '0 0 15px #ffd700';
    }
    if (finalScore) {
        finalScore.innerHTML = `Selamat! Anda berhasil mencapai garis FINISH!<br>Score Akhir: <strong>${score}</strong>`;
    }
    if (score > highscore) {
        highscore = score;
        localStorage.setItem('bola_high', highscore);
        if (highEl) highEl.innerText = 'High: ' + highscore;
    }
    try { sfx.playVictory(); } catch (e) {}
    gameoverEl.classList.remove('hidden');
}

function resetGame() {
    running = false;
    try {
        sfx.stop('victory');
        sfx.stop('gameOver');
    } catch (e) {}
    // cleanup
    obstacles.forEach(o => scene.remove(o));
    obstacles = [];
    items.forEach(i => scene.remove(i));
    items = [];
    if (finishLineMesh) {
        scene.remove(finishLineMesh);
        finishLineMesh = null;
    }
    finishSpawned = false;

    distance = 0;
    score = 0;
    highscore = Number(localStorage.getItem('bola_high') || 0);
    scoreEl.innerText = 'Score: 0';
    highEl.innerText = 'High: ' + highscore;
    ball.position.set(0, 0.9, 0);
    currentLane = 1;
    applyActiveSkin();
    if (shieldMesh) {
        ball.remove(shieldMesh);
        shieldMesh = null;
    }

    // Reset power states, speed, coins and play time
    powerState = { speedBoost: false, doubleScore: false, shield: false };
    const settings = difficultySettings[currentLevel];
    baseSpeed = settings.startSpeed;
    maxSpeed = settings.maxSpeed;
    speed = settings.startSpeed;
    playTime = 0;
    runCoins = 0;
    if (coinCountEl) {
        coinCountEl.innerText = '🪙: 0 🪙';
    }
    if (speedLevelEl) {
        speedLevelEl.innerText = 'Speed: 1.0x';
        speedLevelEl.style.color = '#fff';
    }

    // Clear any active powerup timers
    if (speedBoostTimer) {
        clearTimeout(speedBoostTimer);
        speedBoostTimer = null;
    }
    if (doubleScoreTimer) {
        clearTimeout(doubleScoreTimer);
        doubleScoreTimer = null;
    }
    if (doubleScoreBlink) {
        clearInterval(doubleScoreBlink);
        doubleScoreBlink = null;
    }
    if (shieldTimer) {
        clearTimeout(shieldTimer);
        shieldTimer = null;
    }
    shieldExpiresAt = 0;
    speedExpiresAt = 0;
    updateShieldTimerDisplay();
    if (powerBarsEl) powerBarsEl.classList.add('hidden');
    scoreEl.style.visibility = 'visible';

    // Reset environment elements to starting positions
    applyMapTheme(activeMap);

    gameoverEl.classList.add('hidden');
    if (exitConfirmModal) exitConfirmModal.classList.add('hidden');
    menu.classList.remove('hidden');
    hud.classList.add('hidden');
    showMenuScreen('mainMenuScreen');
}

animate();

// touch / click for mobile: left/right halves
window.addEventListener('touchstart', (e) => {
    if (!running) return;
    const x = e.touches[0].clientX;
    const y = e.touches[0].clientY;
    if (y < innerHeight / 2) jump();
    else if (x < innerWidth / 2) moveLeft();
    else moveRight();
});

// simple pointer controls for desktops
window.addEventListener('mousedown', (e) => {
    if (!running) return;
    if (e.clientY < innerHeight / 2) jump();
    else if (e.clientX < innerWidth / 2) moveLeft();
    else moveRight();
});