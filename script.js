(function startGame() {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const dirtCanvas = document.createElement('canvas');
    dirtCanvas.width = canvas.width;
    dirtCanvas.height = canvas.height;
    const dirtCtx = dirtCanvas.getContext('2d');

    // ระบบสร้างเสียงเอฟเฟกต์ในตัว (Web Audio API)
    let audioCtx = null;
    function playTone(freq, type, duration) {
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch (e) {}
    }

    const state = {
        level: 1,
        money: 0,
        phase: 'worms',
        tool: 'tweezers',
        worms: [],
        pimples: [],
        dirtCleared: false,
        creamGlow: 0,
        scrubStrokes: 0,
        faceProfile: null,
        outfit: { hat: null, beard: null, glasses: 'none', suit: null },
        unlocked: {
            hats: [{ id: 'red', name: 'หมวกแดง' }],
            beards: [{ id: 'classic', name: 'หนวดยาวฟู' }],
            glasses: [{ id: 'none', name: 'ไม่ใส่' }, { id: 'round', name: 'แว่นกลมทอง' }],
            suits: [{ id: 'red', name: 'ชุดแดงกำมะหยี่' }],
            gifts: ['🧸', '🚗', '🎮', '⚽']
        },
        selectedGift: null
    };

    const faceProfiles = [
        { name: 'คุณลุงสมชาย', avatar: '🧔‍♂️', skinLight: '#ffe0bd', skinMid: '#f1c27d', skinShadow: '#c68642', jawWidth: 88, eyeColor: '#2b5876', hairColor: '#6c757d' },
        { name: 'คุณตาวิชัย', avatar: '👴', skinLight: '#f3d2b3', skinMid: '#dba174', skinShadow: '#9e6240', jawWidth: 96, eyeColor: '#4a3525', hairColor: '#495057' },
        { name: 'พี่ก้อง', avatar: '👨', skinLight: '#ffdbac', skinMid: '#e0ac69', skinShadow: '#8d5524', jawWidth: 82, eyeColor: '#3a5a40', hairColor: '#adb5bd' },
        { name: 'คุณอาสมบัติ', avatar: '👨‍🦱', skinLight: '#fce1c8', skinMid: '#e5a97c', skinShadow: '#b06c49', jawWidth: 92, eyeColor: '#1d3557', hairColor: '#8d99ae' },
        { name: 'ลุงจอห์น', avatar: '👱‍♂️', skinLight: '#ffe5d9', skinMid: '#f4acb7', skinShadow: '#9d8189', jawWidth: 90, eyeColor: '#1d3557', hairColor: '#adb5bd' }
    ];

    const shopCatalog = [
        { id: 'green', category: 'hats', icon: '🧝‍♂️', name: 'หมวกเอลฟ์เขียว', price: 80, desc: 'หมวกเขียวขอบทองสไตล์เอลฟ์' },
        { id: 'gold', category: 'hats', icon: '👑', name: 'หมวกซานต้าทองคำ', price: 180, desc: 'หมวกทองหรูหรา + โบนัส 50 บ./ด่าน' },
        { id: 'curly', category: 'beards', icon: '☁️', name: 'หนวดปุยเมฆ', price: 90, desc: 'หนวดเคราหนานุ่มเป็นลอน' },
        { id: 'hipster', category: 'beards', icon: '🧔', name: 'หนวดทรงโมเดิร์น', price: 110, desc: 'หนวดเคราตัดแต่งเรียบเท่' },
        { id: 'cool', category: 'glasses', icon: '🕶️', name: 'แว่นกันแดดซิ่ง', price: 120, desc: 'แว่นดำสุดเท่สำหรับซานต้า' },
        { id: 'green', category: 'suits', icon: '🌲', name: 'ชุดซานต้าสีเขียว', price: 150, desc: 'ชุดกำมะหยี่สีเขียวคริสต์มาส' },
        { id: 'gold', category: 'suits', icon: '✨', name: 'ชุดซานต้าทองคำ', price: 280, desc: 'ชุดทองคำเปล่งประกาย + โบนัส 100 บ./ด่าน' },
        { id: '🤖', category: 'gifts', icon: '🤖', name: 'ของขวัญหุ่นยนต์', price: 130, desc: 'เพิ่มหุ่นยนต์ในกระเป๋า + โบนัส 40 บ./ด่าน' },
        { id: '🚲', category: 'gifts', icon: '🚲', name: 'ของขวัญจักรยาน', price: 220, desc: 'เพิ่มจักรยานในกระเป๋า + โบนัส 60 บ./ด่าน' }
    ];

    function drawRoundedBox(context, x, y, width, height, radius) {
        context.beginPath();
        context.moveTo(x + radius, y);
        context.lineTo(x + width - radius, y);
        context.quadraticCurveTo(x + width, y, x + width, y + radius);
        context.lineTo(x + width, y + height - radius);
        context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        context.lineTo(x + radius, y + height);
        context.quadraticCurveTo(x, y + height, x, y + height - radius);
        context.lineTo(x, y + radius);
        context.quadraticCurveTo(x, y, x + radius, y);
        context.closePath();
    }

    function renderCustomerQueue() {
        const queueContainer = document.getElementById('customer-queue');
        if (!queueContainer) return;
        queueContainer.innerHTML = '';

        for (let i = 0; i < 5; i++) {
            const targetLevel = state.level + i;
            const profile = faceProfiles[(targetLevel - 1) % faceProfiles.length];
            const pill = document.createElement('div');
            pill.className = i === 0 ? 'queue-person active-customer' : 'queue-person';
            pill.innerHTML = i === 0
                ? `<span>🪑 กำลังทำหน้า: ${profile.avatar} ${profile.name}</span>`
                : `<span>${profile.avatar} คิวที่ #${targetLevel}</span>`;
            queueContainer.appendChild(pill);
        }
    }

    function showInstruction(text, isWarn = false) {
        const box = document.getElementById('instruction-text');
        if (!box) return;
        box.textContent = text;
        if (isWarn) {
            box.classList.add('warn');
            setTimeout(() => box.classList.remove('warn'), 600);
        } else {
            box.classList.remove('warn');
        }
    }

    function initLevel() {
        state.phase = 'worms';
        state.tool = 'tweezers';
        state.dirtCleared = false;
        state.creamGlow = 0;
        state.scrubStrokes = 0;
        state.outfit = { hat: null, beard: null, glasses: 'none', suit: null };
        state.selectedGift = null;
        state.faceProfile = faceProfiles[(state.level - 1) % faceProfiles.length];

        document.getElementById('spa-dressup-view').classList.remove('hidden');
        document.getElementById('delivery-view').classList.add('hidden');
        document.getElementById('spa-tools').classList.remove('hidden');
        document.getElementById('dressup-tools').classList.add('hidden');
        document.getElementById('go-deliver-btn').classList.add('hidden');
        document.getElementById('auto-clean-btn').classList.add('hidden');

        renderCustomerQueue();
        selectTool('tweezers');
        generateDirtAndParasites();
        updateCounters();
        updateInstruction();
    }

    function generateDirtAndParasites() {
        const cx = canvas.width / 2;
        const cy = 195;

        dirtCtx.globalCompositeOperation = 'source-over';
        dirtCtx.clearRect(0, 0, dirtCanvas.width, dirtCanvas.height);

        dirtCtx.save();
        dirtCtx.beginPath();
        dirtCtx.ellipse(cx, cy, 94, 122, 0, 0, Math.PI * 2);
        dirtCtx.clip();

        const spotCount = 38 + state.level * 5;
        for (let i = 0; i < spotCount; i++) {
            const x = cx - 85 + Math.random() * 170;
            const y = cy - 105 + Math.random() * 210;
            const r = 14 + Math.random() * 22;
            const mudColors = [
                'rgba(78, 52, 46, 0.85)',
                'rgba(62, 39, 35, 0.82)',
                'rgba(109, 76, 65, 0.75)',
                'rgba(51, 105, 30, 0.65)'
            ];
            dirtCtx.fillStyle = mudColors[i % mudColors.length];
            dirtCtx.beginPath();
            dirtCtx.arc(x, y, r, 0, Math.PI * 2);
            dirtCtx.fill();
        }

        for (let i = 0; i < 45; i++) {
            const x = cx - 80 + Math.random() * 160;
            const y = cy - 95 + Math.random() * 190;
            dirtCtx.fillStyle = 'rgba(25, 25, 25, 0.75)';
            dirtCtx.beginPath();
            dirtCtx.arc(x, y, 2 + Math.random() * 4, 0, Math.PI * 2);
            dirtCtx.fill();
        }
        dirtCtx.restore();

        state.worms = [];
        const wormTotal = Math.min(3 + state.level, 7);
        for (let i = 0; i < wormTotal; i++) {
            state.worms.push({
                x: cx - 60 + Math.random() * 120,
                y: cy - 65 + Math.random() * 140,
                angle: Math.random() * Math.PI * 2,
                phase: Math.random() * 10
            });
        }

        state.pimples = [];
        const pimpleTotal = Math.min(4 + state.level, 9);
        for (let i = 0; i < pimpleTotal; i++) {
            state.pimples.push({
                x: cx - 65 + Math.random() * 130,
                y: cy - 70 + Math.random() * 150,
                radius: 10 + Math.random() * 3
            });
        }
    }

    function renderLoop(time) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        drawSalonBackground();
        drawRealisticBodyAndHead();
        ctx.drawImage(dirtCanvas, 0, 0);
        drawPimples();
        drawWorms((time || 0) * 0.008);
        drawSantaOutfit();

        requestAnimationFrame(renderLoop);
    }

    function drawSalonBackground() {
        const cx = canvas.width / 2;

        ctx.fillStyle = '#780000';
        drawRoundedBox(ctx, cx - 115, 110, 230, 240, 40);
        ctx.fill();
        ctx.strokeStyle = '#ffb703';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(cx, 315, 78, 22, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    function drawRealisticBodyAndHead() {
        const cx = canvas.width / 2;
        const cy = 195;
        const p = state.faceProfile || faceProfiles[0];

        const neckGrad = ctx.createLinearGradient(cx - 50, 290, cx + 50, 290);
        neckGrad.addColorStop(0, p.skinShadow);
        neckGrad.addColorStop(0.5, p.skinMid);
        neckGrad.addColorStop(1, p.skinShadow);
        ctx.fillStyle = neckGrad;
        ctx.fillRect(cx - 42, 285, 84, 65);

        ctx.fillStyle = '#e9edc9';
        ctx.beginPath();
        ctx.ellipse(cx, 390, 128, 66, 0, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = p.skinMid;
        ctx.beginPath();
        ctx.ellipse(cx - 96, cy + 5, 16, 28, -0.1, 0, Math.PI * 2);
        ctx.ellipse(cx + 96, cy + 5, 16, 28, 0.1, 0, Math.PI * 2);
        ctx.fill();

        const faceGrad = ctx.createRadialGradient(cx - 25, cy - 35, 15, cx, cy, 135);
        faceGrad.addColorStop(0, p.skinLight);
        faceGrad.addColorStop(0.65, p.skinMid);
        faceGrad.addColorStop(1, p.skinShadow);

        ctx.fillStyle = faceGrad;
        ctx.beginPath();
        ctx.moveTo(cx - 95, cy - 30);
        ctx.bezierCurveTo(cx - 98, cy - 135, cx + 98, cy - 135, cx + 95, cy - 30);
        ctx.bezierCurveTo(cx + p.jawWidth, cy + 75, cx + 45, cy + 128, cx, cy + 130);
        ctx.bezierCurveTo(cx - 45, cy + 128, cx - p.jawWidth, cy + 75, cx - 95, cy - 30);
        ctx.fill();

        if (state.creamGlow > 0) {
            ctx.save();
            ctx.shadowColor = '#ffd166';
            ctx.shadowBlur = 25;
            ctx.strokeStyle = 'rgba(255, 243, 176, 0.9)';
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.restore();
        }

        [-52, 52].forEach(ox => {
            const cheek = ctx.createRadialGradient(cx + ox, cy + 25, 2, cx + ox, cy + 25, 26);
            cheek.addColorStop(0, 'rgba(230, 57, 70, 0.25)');
            cheek.addColorStop(1, 'rgba(230, 57, 70, 0)');
            ctx.fillStyle = cheek;
            ctx.beginPath();
            ctx.arc(cx + ox, cy + 25, 26, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.strokeStyle = p.hairColor;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 64, cy - 32);
        ctx.quadraticCurveTo(cx - 42, cy - 42, cx - 22, cy - 30);
        ctx.moveTo(cx + 22, cy - 30);
        ctx.quadraticCurveTo(cx + 42, cy - 42, cx + 64, cy - 32);
        ctx.stroke();

        [-42, 42].forEach(offsetX => {
            const ex = cx + offsetX;
            const ey = cy - 12;

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(ex, ey, 17, 11, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.3)';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.fillStyle = p.eyeColor;
            ctx.beginPath();
            ctx.arc(ex, ey, 8, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#0b090a';
            ctx.beginPath();
            ctx.arc(ex, ey, 4, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(ex - 2.5, ey - 2.5, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.fillStyle = p.skinShadow;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 26, 15, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = p.skinLight;
        ctx.beginPath();
        ctx.ellipse(cx - 2, cy + 23, 10, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(60, 20, 10, 0.5)';
        ctx.beginPath();
        ctx.ellipse(cx - 7, cy + 29, 3.5, 2, 0.2, 0, Math.PI * 2);
        ctx.ellipse(cx + 7, cy + 29, 3.5, 2, -0.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#c97b63';
        ctx.beginPath();
        ctx.moveTo(cx - 26, cy + 62);
        ctx.quadraticCurveTo(cx, cy + 54, cx + 26, cy + 62);
        ctx.quadraticCurveTo(cx, cy + 66, cx - 26, cy + 62);
        ctx.fill();

        ctx.fillStyle = '#e08e79';
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy + 63);
        ctx.quadraticCurveTo(cx, cy + 78, cx + 24, cy + 63);
        ctx.fill();
    }

    function drawPimples() {
        state.pimples.forEach(pm => {
            const grad = ctx.createRadialGradient(pm.x, pm.y, 1, pm.x, pm.y, pm.radius);
            grad.addColorStop(0, '#fff3b0');
            grad.addColorStop(0.4, '#e63946');
            grad.addColorStop(1, 'rgba(158, 42, 43, 0)');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(pm.x, pm.y, pm.radius, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function drawWorms(t) {
        state.worms.forEach(w => {
            ctx.save();
            ctx.translate(w.x, w.y);
            ctx.rotate(w.angle);

            for (let seg = 0; seg < 5; seg++) {
                const offsetX = (seg - 2) * 5.5;
                const offsetY = Math.sin(t + w.phase + seg * 0.9) * 3.5;
                ctx.fillStyle = seg % 2 === 0 ? '#8ac926' : '#6a994e';
                ctx.beginPath();
                ctx.arc(offsetX, offsetY, 5 - seg * 0.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#386641';
                ctx.lineWidth = 1.2;
                ctx.stroke();
            }
            ctx.restore();
        });
    }

    function drawSantaOutfit() {
        const cx = canvas.width / 2;
        const cy = 195;

        if (state.outfit.suit) {
            let suitMain = '#c1121f';
            let suitDark = '#780000';
            if (state.outfit.suit === 'green') { suitMain = '#2b9348'; suitDark = '#004b23'; }
            if (state.outfit.suit === 'gold') { suitMain = '#ffb703'; suitDark = '#fb8500'; }

            const suitGrad = ctx.createLinearGradient(cx - 130, 320, cx + 130, 400);
            suitGrad.addColorStop(0, suitDark);
            suitGrad.addColorStop(0.5, suitMain);
            suitGrad.addColorStop(1, suitDark);

            ctx.fillStyle = suitGrad;
            ctx.beginPath();
            ctx.ellipse(cx, 395, 138, 78, 0, Math.PI, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(cx - 14, 320, 28, 80);
        }

        if (state.outfit.beard) {
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = 'rgba(0,0,0,0.18)';
            ctx.shadowBlur = 8;

            if (state.outfit.beard === 'classic') {
                const puffs = [
                    [-65, 35, 28], [-45, 70, 32], [-20, 95, 35],
                    [0, 105, 38], [20, 95, 35], [45, 70, 32], [65, 35, 28]
                ];
                puffs.forEach(([ox, oy, r]) => {
                    ctx.beginPath();
                    ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
                    ctx.fill();
                });
            } else if (state.outfit.beard === 'curly') {
                for (let a = 0.15; a <= Math.PI - 0.15; a += 0.25) {
                    const bx = cx + Math.cos(a) * 82;
                    const by = cy + 25 + Math.sin(a) * 85;
                    ctx.beginPath();
                    ctx.arc(bx, by, 26, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (state.outfit.beard === 'hipster') {
                ctx.beginPath();
                ctx.moveTo(cx - 75, cy + 20);
                ctx.quadraticCurveTo(cx, cy + 125, cx + 75, cy + 20);
                ctx.quadraticCurveTo(cx, cy + 65, cx - 75, cy + 20);
                ctx.fill();
            }
            ctx.shadowBlur = 0;

            ctx.fillStyle = '#f8f9fa';
            ctx.beginPath();
            ctx.ellipse(cx - 24, cy + 48, 26, 11, -0.2, 0, Math.PI * 2);
            ctx.ellipse(cx + 24, cy + 48, 26, 11, 0.2, 0, Math.PI * 2);
            ctx.fill();
        }

        if (state.outfit.glasses && state.outfit.glasses !== 'none') {
            if (state.outfit.glasses === 'round') {
                ctx.strokeStyle = '#ffb703';
                ctx.lineWidth = 3.5;
                ctx.beginPath();
                ctx.arc(cx - 42, cy - 12, 20, 0, Math.PI * 2);
                ctx.arc(cx + 42, cy - 12, 20, 0, Math.PI * 2);
                ctx.moveTo(cx - 22, cy - 12);
                ctx.lineTo(cx + 22, cy - 12);
                ctx.stroke();
            } else if (state.outfit.glasses === 'cool') {
                ctx.fillStyle = 'rgba(15, 15, 15, 0.88)';
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.fillRect(cx - 66, cy - 25, 48, 24);
                ctx.strokeRect(cx - 66, cy - 25, 48, 24);
                ctx.fillRect(cx + 18, cy - 25, 48, 24);
                ctx.strokeRect(cx + 18, cy - 25, 48, 24);
                ctx.fillRect(cx - 18, cy - 16, 36, 5);
            }
        }

        if (state.outfit.hat) {
            let hatColor = '#c1121f';
            let trimColor = '#ffffff';
            if (state.outfit.hat === 'green') { hatColor = '#2b9348'; trimColor = '#ffb703'; }
            if (state.outfit.hat === 'gold') { hatColor = '#ffb703'; trimColor = '#ffffff'; }

            ctx.fillStyle = hatColor;
            ctx.beginPath();
            ctx.moveTo(cx - 98, cy - 65);
            ctx.quadraticCurveTo(cx, cy - 185, cx + 118, cy - 45);
            ctx.quadraticCurveTo(cx + 50, cy - 85, cx - 98, cy - 65);
            ctx.fill();

            ctx.fillStyle = trimColor;
            ctx.beginPath();
            ctx.arc(cx + 122, cy - 40, 18, 0, Math.PI * 2);
            ctx.fill();

            for (let hx = cx - 95; hx <= cx + 95; hx += 22) {
                ctx.beginPath();
                ctx.arc(hx, cy - 65, 18, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    let isPointerDown = false;

    function getPointerPos(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: (clientX - rect.left) * (canvas.width / rect.width),
            y: (clientY - rect.top) * (canvas.height / rect.height)
        };
    }

    function handlePointerDown(e) {
        isPointerDown = true;
        const pos = getPointerPos(e);

        if (state.tool === 'tweezers') {
            for (let i = state.worms.length - 1; i >= 0; i--) {
                const w = state.worms[i];
                if (Math.hypot(pos.x - w.x, pos.y - w.y) < 30) {
                    state.worms.splice(i, 1);
                    playTone(520, 'triangle', 0.12);
                    updateCounters();
                    checkPhaseProgression();
                    return;
                }
            }
        }

        if (state.tool === 'popper') {
            if (state.worms.length > 0) {
                showInstruction('ต้องคีบหนอนออกให้หมดก่อนกดสิวครับ!', true);
                return;
            }
            for (let i = state.pimples.length - 1; i >= 0; i--) {
                const pm = state.pimples[i];
                if (Math.hypot(pos.x - pm.x, pos.y - pm.y) < 28) {
                    state.pimples.splice(i, 1);
                    playTone(320, 'sine', 0.1);
                    updateCounters();
                    checkPhaseProgression();
                    return;
                }
            }
        }
    }

    function handlePointerMove(e) {
        if (!isPointerDown) return;
        const pos = getPointerPos(e);

        if (state.tool === 'sponge' && !state.dirtCleared) {
            if (state.worms.length > 0 || state.pimples.length > 0) {
                showInstruction('ต้องคีบหนอนและกดสิวให้หมดก่อนขัดหน้าครับ!', true);
                return;
            }
            dirtCtx.globalCompositeOperation = 'destination-out';
            dirtCtx.beginPath();
            dirtCtx.arc(pos.x, pos.y, 28, 0, Math.PI * 2);
            dirtCtx.fill();

            state.scrubStrokes++;
            if (state.scrubStrokes > 15) {
                document.getElementById('auto-clean-btn').classList.remove('hidden');
            }
            checkDirtStatus();
        }

        if (state.tool === 'cream' && state.worms.length === 0 && state.pimples.length === 0 && state.dirtCleared) {
            state.creamGlow = 1;
            playTone(680, 'sine', 0.25);
            startDressupPhase();
        }
    }

    canvas.addEventListener('mousedown', handlePointerDown);
    canvas.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', () => isPointerDown = false);

    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); handlePointerDown(e); }, { passive: false });
    canvas.addEventListener('touchmove', (e) => { e.preventDefault(); handlePointerMove(e); }, { passive: false });
    window.addEventListener('touchend', () => isPointerDown = false);

    document.getElementById('auto-clean-btn').addEventListener('click', () => {
        dirtCtx.clearRect(0, 0, dirtCanvas.width, dirtCanvas.height);
        state.dirtCleared = true;
        document.getElementById('auto-clean-btn').classList.add('hidden');
        playTone(600, 'triangle', 0.18);
        checkPhaseProgression();
    });

    function checkDirtStatus() {
        const data = dirtCtx.getImageData(0, 0, dirtCanvas.width, dirtCanvas.height).data;
        let alphaPixels = 0;
        for (let i = 3; i < data.length; i += 16) {
            if (data[i] > 50) alphaPixels++;
        }
        if (alphaPixels < 90) {
            dirtCtx.clearRect(0, 0, dirtCanvas.width, dirtCanvas.height);
            state.dirtCleared = true;
            document.getElementById('auto-clean-btn').classList.add('hidden');
            playTone(600, 'triangle', 0.18);
            checkPhaseProgression();
        }
    }

    function checkPhaseProgression() {
        if (state.worms.length > 0) {
            state.phase = 'worms';
        } else if (state.pimples.length > 0) {
            state.phase = 'pimples';
            selectTool('popper');
        } else if (!state.dirtCleared) {
            state.phase = 'dirt';
            selectTool('sponge');
        } else {
            state.phase = 'cream';
            selectTool('cream');
        }
        updateInstruction();
    }

    function updateInstruction() {
        const customerName = state.faceProfile ? state.faceProfile.name : 'ลูกค้า';
        if (state.phase === 'worms') {
            showInstruction(`คิวที่ ${state.level} (${customerName}): แตะคีบหนอนออกจากหน้าให้หมด! (เหลือ ${state.worms.length} ตัว)`);
        } else if (state.phase === 'pimples') {
            showInstruction(`ขั้นตอนที่ 2: แตะกดสิวหัวหนองให้เกลี้ยง! (เหลือ ${state.pimples.length} เม็ด)`);
        } else if (state.phase === 'dirt') {
            showInstruction('ขั้นตอนที่ 3: ลากถูบนใบหน้าเพื่อขัดคราบโคลนและเขม่าออกให้สะอาด!');
        } else if (state.phase === 'cream') {
            showInstruction('ขั้นตอนที่ 4: ลากถูบนใบหน้าเพื่อทา [🧴 ครีมหน้าใส] ให้ลูกค้า!');
        } else if (state.phase === 'dressup') {
            showInstruction(`ขั้นตอนที่ 5: แต่งตัวให้ ${customerName} เป็นซานต้าคลอสสุดเท่!`);
        }
    }

    function updateCounters() {
        document.getElementById('worm-count').textContent = state.worms.length;
        document.getElementById('pimple-count').textContent = state.pimples.length;
        document.getElementById('level-num').textContent = state.level;
        document.getElementById('money-num').textContent = state.money;
    }

    document.querySelectorAll('.tool-btn').forEach(btn => {
        btn.addEventListener('click', () => selectTool(btn.dataset.tool));
    });

    function selectTool(toolName) {
        state.tool = toolName;
        document.querySelectorAll('.tool-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.tool === toolName);
        });
    }

    function startDressupPhase() {
        if (state.phase === 'dressup') return;
        state.phase = 'dressup';
        document.getElementById('spa-tools').classList.add('hidden');
        document.getElementById('dressup-tools').classList.remove('hidden');
        updateInstruction();
        renderDressupOptions();
    }

    function renderDressupOptions() {
        buildSelector('hat-options', state.unlocked.hats, 'hat');
        buildSelector('beard-options', state.unlocked.beards, 'beard');
        buildSelector('glasses-options', state.unlocked.glasses, 'glasses');
        buildSelector('suit-options', state.unlocked.suits, 'suit');
    }

    function buildSelector(containerId, items, key) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        items.forEach(item => {
            const btn = document.createElement('button');
            btn.className = 'opt-btn';
            btn.textContent = item.name;
            if (state.outfit[key] === item.id) btn.classList.add('selected');

            btn.addEventListener('click', () => {
                state.outfit[key] = item.id;
                playTone(440, 'sine', 0.08);
                container.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');

                if (state.outfit.hat && state.outfit.beard && state.outfit.suit) {
                    document.getElementById('go-deliver-btn').classList.remove('hidden');
                }
            });
            container.appendChild(btn);
        });
    }

    document.getElementById('go-deliver-btn').addEventListener('click', () => {
        document.getElementById('spa-dressup-view').classList.add('hidden');
        document.getElementById('delivery-view').classList.remove('hidden');

        const kidsArea = document.getElementById('kids-area');
        const giftBag = document.getElementById('gift-bag');
        const kidsLeftEl = document.getElementById('kids-left');
        const deliveryBox = document.getElementById('delivery-instruction');
        kidsArea.innerHTML = '';
        giftBag.innerHTML = '';

        const kidCount = Math.min(4 + state.level, 10);
        const avatars = ['👦', '👧', '🧒', '👶', '👦🏻', '👧🏻', '🧒🏽', '👧🏽'];
        let remaining = kidCount;
        kidsLeftEl.textContent = remaining;

        for (let i = 0; i < kidCount; i++) {
            const wanted = state.unlocked.gifts[Math.floor(Math.random() * state.unlocked.gifts.length)];
            const card = document.createElement('div');
            card.className = 'kid-card';
            card.innerHTML = `
                <div class="thought-bubble">${wanted}</div>
                <div class="kid-avatar">${avatars[i % avatars.length]}</div>
                <p class="status-text">แตะเพื่อส่งของขวัญ</p>
            `;

            card.addEventListener('click', () => {
                if (card.classList.contains('satisfied')) return;
                if (!state.selectedGift) {
                    deliveryBox.classList.add('warn');
                    setTimeout(() => deliveryBox.classList.remove('warn'), 500);
                    return;
                }
                if (state.selectedGift === wanted) {
                    card.classList.add('satisfied');
                    card.querySelector('.thought-bubble').textContent = 'เย้! ❤️';
                    card.querySelector('.status-text').textContent = 'ได้รับแล้ว!';
                    playTone(660, 'triangle', 0.14);
                    remaining--;
                    kidsLeftEl.textContent = remaining;
                    if (remaining === 0) setTimeout(completeLevel, 400);
                } else {
                    playTone(180, 'sawtooth', 0.15);
                    card.style.borderColor = '#c1121f';
                    setTimeout(() => card.style.borderColor = '#a8dadc', 400);
                }
            });
            kidsArea.appendChild(card);
        }

        state.unlocked.gifts.forEach(gift => {
            const btn = document.createElement('button');
            btn.className = 'gift-item';
            btn.textContent = gift;
            btn.addEventListener('click', () => {
                state.selectedGift = gift;
                playTone(500, 'sine', 0.08);
                document.querySelectorAll('.gift-item').forEach(g => g.classList.remove('selected'));
                btn.classList.add('selected');
            });
            giftBag.appendChild(btn);
        });
    });

    function completeLevel() {
        let reward = 120 + (state.level * 30);
        if (state.outfit.hat === 'gold') reward += 50;
        if (state.outfit.suit === 'gold') reward += 100;
        if (state.unlocked.gifts.includes('🤖')) reward += 40;
        if (state.unlocked.gifts.includes('🚲')) reward += 60;

        state.money += reward;
        updateCounters();
        playTone(880, 'triangle', 0.3);

        document.getElementById('reward-summary').textContent =
            `ให้บริการ ${state.faceProfile.name} และแจกของขวัญสำเร็จ! รับรายได้เข้าร้าน +${reward} บาท`;
        document.getElementById('level-complete-modal').classList.remove('hidden');
    }

    document.getElementById('next-level-btn').addEventListener('click', () => {
        document.getElementById('level-complete-modal').classList.add('hidden');
        state.level++;
        initLevel();
    });

    const shopModal = document.getElementById('shop-modal');
    document.getElementById('open-shop-btn').addEventListener('click', () => {
        renderShop();
        shopModal.classList.remove('hidden');
    });
    document.getElementById('close-shop-btn').addEventListener('click', () => {
        shopModal.classList.add('hidden');
    });

    function isOwned(item) {
        if (item.category === 'gifts') return state.unlocked.gifts.includes(item.id);
        return state.unlocked[item.category].some(x => x.id === item.id);
    }

    function renderShop() {
        const container = document.getElementById('shop-items-container');
        container.innerHTML = '';

        shopCatalog.forEach(item => {
            const owned = isOwned(item);
            const card = document.createElement('div');
            card.className = 'shop-card';
            card.innerHTML = `
                <div style="font-size: 2.2rem;">${item.icon}</div>
                <h4>${item.name}</h4>
                <p style="font-size: 0.8rem; color: #555; margin: 5px 0;">${item.desc}</p>
                <button ${owned || state.money < item.price ? 'disabled' : ''}>
                    ${owned ? 'มีในร้านแล้ว ✔' : `สั่งซื้อ (${item.price} บาท)`}
                </button>
            `;

            card.querySelector('button').addEventListener('click', () => {
                if (state.money >= item.price && !owned) {
                    state.money -= item.price;
                    playTone(750, 'triangle', 0.2);
                    if (item.category === 'gifts') {
                        state.unlocked.gifts.push(item.id);
                    } else {
                        state.unlocked[item.category].push({ id: item.id, name: item.name });
                    }
                    updateCounters();
                    renderShop();
                    if (state.phase === 'dressup') renderDressupOptions();
                }
            });
            container.appendChild(card);
        });
    }

    initLevel();
    requestAnimationFrame(renderLoop);
})();
