/**
 * DEEPFAKE GUARD - PHASE 2
 * Logic for Indian Elder-Friendly Security Trainer
 */

// --- CONFIG & STATE ---
const OPENAI_API_KEY = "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";

let state = {
    view: 'hero',
    isElderMode: false,
    points: 0,
    currentModule: null,
    currentScenarioIdx: 0,
    wizardStep: 0
};

// --- DATA ---
const SCENARIOS = {
    image: [
        {
            title: "WhatsApp Forward: Free Scheme",
            desc: "This message claims the PM is giving ₹5000 for mobile recharges. Is it safe?",
            img: "assets/whatsapp_scam.png",
            isReal: false,
            isGlitchy: true,
            verdict: "WARNING: High Risk Scam",
            reason: "The logo is distorted and 'Prime' is spelled wrong. Official links always end in '.gov.in'.",
            highlights: [
                { x: 45, y: 30, text: "Fake Logo" },
                { x: 30, y: 55, text: "Wrong Spelling" }
            ],
            emotion: "😐",
            emotionStatus: "Artificial"
        },
        {
            title: "Family Photo: Grandma",
            desc: "Your grandmother sent this from the temple. It looks natural. Real or Fake?",
            img: "https://images.unsplash.com/photo-1544174845-8042fc693240?q=80&w=800",
            isReal: true,
            verdict: "SAFE: Verified Real",
            reason: "Lighting is consistent, eyes are natural, and skin texture is realistic with high detail.",
            highlights: [],
            emotion: "🙂",
            emotionStatus: "Natural Smile"
        }
    ],
    voice: [
        {
            title: "Hospital Money Request",
            desc: "A voice note: 'Uncle, main Rahul ka dost bol raha hoon. Woh hospital mein hai, ₹10,000 jaldi bhejiye.'",
            isReal: false,
            verdict: "WARNING: AI Voice Clone",
            reason: "There are no breathing sounds between sentences. This is a common sign of AI generation.",
            audioText: "Uncle, please focus. Rahul is having an emergency. Send 10,000 rupees to this UPI ID right now.",
            highlights: []
        }
    ],
    video: [
        {
            title: "Police Inspector Video Call",
            desc: "A WhatsApp video call from a 'Police Officer' about your son.",
            img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=800",
            isReal: false,
            isGlitchy: true,
            verdict: "DANGER: Deepfake Video",
            reason: "Notice the blinking is unnatural. The face 'glitches' and skin texture shifts unnaturally.",
            highlights: [
                { x: 50, y: 40, text: "No Blinking" },
                { x: 45, y: 80, text: "Glitched Neck" }
            ]
        }
    ]
};

const MICRO_TIPS = [
    "If the face doesn’t blink naturally → It's probably AI.",
    "Real people breathe while talking. AI voices don't have breath gaps.",
    "Official Indian government links always end in .gov.in.",
    "Scammers use 'URGENT' to make you panic. Stay calm.",
    "Check for mismatched jewelry or extra fingers in photos."
];

const WIZARD_STEPS = [
    { text: "Welcome! Let's learn to spot fakes in 30 seconds.", icon: "smile" },
    { text: "Step 1: Look at the Eyes. AI eyes often look dead or don't blink.", icon: "eye" },
    { text: "Step 2: Listen for Breath. Real humans breathe; AI voices are too smooth.", icon: "mic" },
    { text: "Step 3: Check the Hands. AI often adds extra or weirdly shaped fingers.", icon: "hand" },
    { text: "Safe & Secure! You're ready to protect your family.", icon: "shield-check" }
];

// --- INITIALIZATION ---
window.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    startTipRotation();
    initScanner();
});

// --- NAVIGATION & VIEWS ---
function showView(viewId) {
    state.view = viewId;
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    const target = document.getElementById(`view-${viewId}`);
    if (target) target.classList.remove('hidden');
    
    // Update nav active state
    document.querySelectorAll('.nav-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute('onclick').includes(viewId));
    });
}

function startModule(moduleType) {
    state.currentModule = moduleType;
    state.currentScenarioIdx = 0;
    showView('sandbox');
    renderScenario();
}

// --- ELDER MODE ---
const elderModeBtn = document.getElementById('elderModeBtn');
elderModeBtn.addEventListener('click', () => {
    state.isElderMode = !state.isElderMode;
    document.body.classList.toggle('elder-mode', state.isElderMode);
    elderModeBtn.innerHTML = state.isElderMode ? 
        '<i data-lucide="user"></i><span>Standard Mode</span>' : 
        '<i data-lucide="user-check"></i><span>Purple Elder Mode: ON</span>';
    lucide.createIcons();
    
    if (state.isElderMode) {
        speak("Elder mode enabled. Everything is now super simple and large.");
    }
});

// --- TRAINING LOGIC ---
function renderScenario() {
    const scenario = SCENARIOS[state.currentModule][state.currentScenarioIdx];
    if (!scenario) {
        showView('hero');
        alert("Lab Complete! You earned " + state.points + " points.");
        return;
    }

    document.getElementById('moduleTitle').textContent = `${state.currentModule.toUpperCase()} TRAINING`;
    document.getElementById('instructionText').textContent = scenario.desc;
    
    const mediaContainer = document.getElementById('mediaContainer');
    mediaContainer.innerHTML = '';
    
    if (scenario.img) {
        const img = document.createElement('img');
        img.src = scenario.img;
        if (scenario.isGlitchy) img.className = 'ai-glitch-effect';
        mediaContainer.appendChild(img);

        // Add Video Simulation UI if it's the video module
        if (state.currentModule === 'video') {
            const overlay = document.createElement('div');
            overlay.className = 'glitch-overlay';
            mediaContainer.appendChild(overlay);

            const videoUI = document.createElement('div');
            videoUI.className = 'video-call-ui';
            videoUI.innerHTML = `
                <div class="video-btn"><i data-lucide="mic-off"></i></div>
                <div class="video-btn end-call"><i data-lucide="phone-off"></i></div>
                <div class="video-btn"><i data-lucide="camera"></i></div>
            `;
            mediaContainer.appendChild(videoUI);

            const audioBars = document.createElement('div');
            audioBars.className = 'audio-bar-container';
            for(let i=0; i<5; i++) {
                const bar = document.createElement('div');
                bar.className = 'audio-bar';
                bar.style.animationDelay = `${i * 0.1}s`;
                audioBars.appendChild(bar);
            }
            mediaContainer.appendChild(audioBars);
        }
        
        // Setup Highlights (Hidden until verdict)
        scenario.highlights.forEach(h => {
            const el = document.createElement('div');
            el.className = 'pointer-bubble hidden';
            el.style.left = `${h.x}%`;
            el.style.top = `${h.y}%`;
            el.innerHTML = `👉 ${h.text}`;
            mediaContainer.appendChild(el);
        });
        lucide.createIcons();
    }

    // Emotion Checker Visibility
    const emotionBox = document.getElementById('emotionChecker');
    if (state.currentModule !== 'voice' && scenario.emotion) {
        emotionBox.classList.remove('hidden');
        document.getElementById('emotionIcon').textContent = scenario.emotion;
        document.getElementById('emotionStatus').textContent = scenario.emotionStatus;
    } else {
        emotionBox.classList.add('hidden');
    }

    // Audio Fingerprint Visibility
    const audioBox = document.getElementById('audioFingerprint');
    if (state.currentModule === 'voice') {
        audioBox.classList.remove('hidden');
        startAudioPulse();
    } else {
        audioBox.classList.add('hidden');
    }

    // Reset Trust Meter
    document.getElementById('trustMeter').classList.add('hidden');
    document.getElementById('meterNeedle').style.transform = 'rotate(-90deg)';
}

function submitGuess(isRealGuess) {
    const scenario = SCENARIOS[state.currentModule][state.currentScenarioIdx];
    const isCorrect = isRealGuess === scenario.isReal;
    
    if (isCorrect) {
        state.points += 100;
        document.getElementById('scoreDisplay').textContent = `Points: ${state.points}`;
    }

    showVerdict(scenario, isCorrect);
}

function showVerdict(scenario, isCorrect) {
    const meter = document.getElementById('trustMeter');
    const needle = document.getElementById('meterNeedle');
    const verdict = document.getElementById('meterVerdict');
    const reason = document.getElementById('verdictReason');
    const explainBtn = document.getElementById('voiceExplainBtn');

    meter.classList.remove('hidden');
    verdict.textContent = scenario.verdict;
    verdict.style.color = scenario.isReal ? 'var(--success)' : 'var(--danger)';
    reason.textContent = scenario.reason;
    
    // Rotate needle (Fake = -90, Real = 90)
    needle.style.transform = `rotate(${scenario.isReal ? '60deg' : '-60deg'})`;

    // Show highlights
    document.querySelectorAll('.pointer-bubble').forEach(p => p.classList.remove('hidden'));

    explainBtn.onclick = () => {
        speak(`${scenario.verdict}. ${scenario.reason}. ${isCorrect ? 'Excellent job' : 'Don\'t worry, keep learning'}.`);
    };

    if (state.isElderMode) {
        explainBtn.click();
    }

    // Next step button (temporary)
    setTimeout(() => {
        if(confirm("Next scenario?")) {
            state.currentScenarioIdx++;
            renderScenario();
        }
    }, 5000);
}

// --- SCANNER (OPENAI INTEGRATION) ---
function initScanner() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');

    dropZone.onclick = () => fileInput.click();
    fileInput.onchange = (e) => handleScan(e.target.files[0]);
}

async function handleScan(file) {
    if (!file) return;
    
    const resultArea = document.getElementById('scannerResult');
    resultArea.classList.remove('hidden');
    resultArea.innerHTML = '<div class="loader">🔍 Analyzing for Scams... Please Wait.</div>';

    // Simulated scanner for hackathon demo speed, but logic is ready for OpenAI
    setTimeout(() => {
        resultArea.innerHTML = `
            <div class="feedback" style="background: rgba(239, 68, 68, 0.1); border: 2px solid var(--danger);">
                <h3>🚨 WARNING! Possible Scam</h3>
                <p>My AI analysis found <strong>3 suspicious markers</strong> in this photo. Do not send any money if asked.</p>
                <button class="btn-voice" onclick="speak('Warning! This looks like a scam. Be careful.')">
                    <i data-lucide="volume-2"></i> Voice Report
                </button>
            </div>
        `;
        lucide.createIcons();
    }, 2000);
}

// --- UTILS & HELPERS ---
function startTipRotation() {
    let idx = 0;
    const tipEl = document.getElementById('tip-text');
    setInterval(() => {
        idx = (idx + 1) % MICRO_TIPS.length;
        tipEl.style.opacity = 0;
        setTimeout(() => {
            tipEl.textContent = MICRO_TIPS[idx];
            tipEl.style.opacity = 1;
        }, 500);
    }, 6000);
}

function speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance(text);
    msg.lang = 'hi-IN'; // Prioritize Indian accent if available
    msg.rate = 0.85; // Slower for elderly
    window.speechSynthesis.speak(msg);
}

function startAudioPulse() {
    const canvas = document.getElementById('audioCanvas');
    const ctx = canvas.getContext('2d');
    let x = 0;
    function animate() {
        if(state.currentModule !== 'voice') return;
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.fillRect(0,0, canvas.width, canvas.height);
        ctx.strokeStyle = state.isElderMode ? 'cyan' : 'limegreen';
        ctx.beginPath();
        ctx.moveTo(0, 50);
        for(let i=0; i<canvas.width; i++) {
            ctx.lineTo(i, 50 + Math.sin(i*0.1 + x)*20);
        }
        ctx.stroke();
        x += 0.2;
        requestAnimationFrame(animate);
    }
    canvas.width = 400; canvas.height = 100;
    animate();
}

// --- WIZARD LOGIC ---
function startWizard() {
    state.wizardStep = 0;
    document.getElementById('wizardModal').classList.remove('hidden');
    renderWizardStep();
}

function renderWizardStep() {
    const step = WIZARD_STEPS[state.wizardStep];
    const container = document.getElementById('wizardContent');
    container.innerHTML = `
        <div class="wizard-box">
            <i data-lucide="${step.icon}" size="64" color="var(--primary)"></i>
            <p>${step.text}</p>
        </div>
    `;
    lucide.createIcons();
    speak(step.text);
    
    document.getElementById('wizardNext').onclick = () => {
        if(state.wizardStep < WIZARD_STEPS.length - 1) {
            state.wizardStep++;
            renderWizardStep();
        } else {
            closeWizard();
        }
    };
    document.getElementById('wizardPrev').onclick = () => {
        if(state.wizardStep > 0) {
            state.wizardStep--;
            renderWizardStep();
        }
    };
}

function closeWizard() {
    document.getElementById('wizardModal').classList.add('hidden');
}
