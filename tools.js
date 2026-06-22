/* -------------------------------------------------------------
   GABUTSPHERE INTERACTIVE TOOLS IMPLEMENTATION - tools.js
   ------------------------------------------------------------- */

// Global reference variables for cleanup
let activeAnimationFrames = {
    particles: null,
    wheel: null
};

let activeIntervals = {
    quizTimer: null
};

let listeners = []; // Store temporary listeners to clean up

function addCleanListener(element, event, handler) {
    if (element) {
        element.addEventListener(event, handler);
        listeners.push({ element, event, handler });
    }
}

function clearAllListeners() {
    listeners.forEach(({ element, event, handler }) => {
        if (element) element.removeEventListener(event, handler);
    });
    listeners = [];
}

/* -------------------------------------------------------------
   TOOL 1: NEON PARTICLES DRAWING CANVAS
   ------------------------------------------------------------- */
window.initParticlesTool = function() {
    const canvas = document.getElementById('particle-drawing-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const container = canvas.parentElement;
    
    // Fit canvas to glass-card container
    const fitCanvas = () => {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight || 450;
    };
    fitCanvas();
    window.addEventListener('resize', fitCanvas);

    // Particle Configuration State
    const controls = {
        color: document.getElementById('particle-color'),
        size: document.getElementById('particle-size'),
        decay: document.getElementById('particle-decay'),
        effect: document.getElementById('particle-effect'),
        clearBtn: document.getElementById('clear-canvas'),
        valSize: document.getElementById('val-size'),
        valDecay: document.getElementById('val-decay')
    };

    let colorSelection = controls.color ? controls.color.value : 'neon-blue';
    let baseSize = controls.size ? parseInt(controls.size.value) : 8;
    let fadeRate = controls.decay ? parseFloat(controls.decay.value) : 0.03;
    let effectStyle = controls.effect ? controls.effect.value : 'sparkle';

    // UI Feedback for ranges
    if (controls.size && controls.valSize) {
        addCleanListener(controls.size, 'input', () => {
            baseSize = parseInt(controls.size.value);
            controls.valSize.textContent = baseSize;
        });
    }
    if (controls.decay && controls.valDecay) {
        addCleanListener(controls.decay, 'input', () => {
            fadeRate = parseFloat(controls.decay.value);
            controls.valDecay.textContent = fadeRate;
        });
    }
    if (controls.color) {
        addCleanListener(controls.color, 'change', () => {
            colorSelection = controls.color.value;
        });
    }
    if (controls.effect) {
        addCleanListener(controls.effect, 'change', () => {
            effectStyle = controls.effect.value;
        });
    }

    // Clear Canvas Action
    if (controls.clearBtn) {
        addCleanListener(controls.clearBtn, 'click', () => {
            particles = [];
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (window.showToast) window.showToast("Kanvas dibersihkan!");
        });
    }

    let particles = [];
    let isDrawing = false;
    let mouse = { x: 0, y: 0 };
    let colorHue = 0; // For rainbow effect

    class Particle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * baseSize + 2;
            
            // Set speed based on style
            if (effectStyle === 'sparkle') {
                this.vx = (Math.random() - 0.5) * 6;
                this.vy = (Math.random() - 0.5) * 6;
            } else if (effectStyle === 'bubble') {
                this.vx = (Math.random() - 0.5) * 2;
                this.vy = -Math.random() * 3 - 0.5;
            } else if (effectStyle === 'orbit') {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 3 + 1;
                this.vx = Math.cos(angle) * speed;
                this.vy = Math.sin(angle) * speed;
                this.centerX = mouse.x;
                this.centerY = mouse.y;
                this.radius = Math.hypot(this.x - this.centerX, this.y - this.centerY) || 10;
                this.angle = angle;
            }

            this.alpha = 1;
            this.color = this.assignColor();
        }

        assignColor() {
            switch (colorSelection) {
                case 'neon-blue':
                    return `hsla(190, 95%, 50%, ${this.alpha})`;
                case 'neon-green':
                    return `hsla(145, 90%, 50%, ${this.alpha})`;
                case 'neon-magenta':
                    return `hsla(325, 95%, 55%, ${this.alpha})`;
                case 'neon-yellow':
                    return `hsla(45, 100%, 50%, ${this.alpha})`;
                case 'rainbow':
                    return `hsla(${colorHue}, 90%, 60%, ${this.alpha})`;
                default:
                    return `hsla(190, 95%, 50%, ${this.alpha})`;
            }
        }

        update() {
            if (effectStyle === 'orbit') {
                this.angle += 0.04;
                this.radius += (Math.random() - 0.5) * 2;
                this.x = this.centerX + Math.cos(this.angle) * this.radius;
                this.y = this.centerY + Math.sin(this.angle) * this.radius;
                this.centerX += (mouse.x - this.centerX) * 0.1;
                this.centerY += (mouse.y - this.centerY) * 0.1;
            } else {
                this.x += this.vx;
                this.y += this.vy;
                if (effectStyle === 'sparkle') {
                    this.vy += 0.05;
                }
            }
            
            this.alpha -= fadeRate;
            this.color = this.assignColor();
        }

        draw() {
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.shadowBlur = this.size * 1.5;
            ctx.shadowColor = this.color;
            ctx.fillStyle = this.color;
            ctx.fill();
            ctx.restore();
        }
    }

    const createParticles = (x, y, count = 2) => {
        for (let i = 0; i < count; i++) {
            particles.push(new Particle(x, y));
        }
    };

    const startDrawing = (e) => {
        isDrawing = true;
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        createParticles(mouse.x, mouse.y, 8);
    };

    const draw = (e) => {
        if (!isDrawing && e.type !== 'pointermove') return;
        const rect = canvas.getBoundingClientRect();
        mouse.x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
        mouse.y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
        
        if (isDrawing || e.type === 'pointermove') {
            createParticles(mouse.x, mouse.y, isDrawing ? 3 : 1);
        }
    };

    const stopDrawing = () => {
        isDrawing = false;
    };

    addCleanListener(canvas, 'pointerdown', startDrawing);
    addCleanListener(canvas, 'pointermove', draw);
    addCleanListener(window, 'pointerup', stopDrawing);
    
    addCleanListener(canvas, 'touchstart', (e) => {
        isDrawing = true;
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.touches[0].clientX - rect.left;
        mouse.y = e.touches[0].clientY - rect.top;
        createParticles(mouse.x, mouse.y, 8);
    });
    addCleanListener(canvas, 'touchmove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.touches[0].clientX - rect.left;
        mouse.y = e.touches[0].clientY - rect.top;
        createParticles(mouse.x, mouse.y, 2);
    });
    addCleanListener(canvas, 'touchend', () => { isDrawing = false; });

    const renderLoop = () => {
        ctx.fillStyle = document.body.classList.contains('dark-theme') 
            ? 'rgba(15, 23, 42, 0.15)' 
            : 'rgba(241, 245, 249, 0.2)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        colorHue = (colorHue + 1) % 360;

        particles = particles.filter(p => p.alpha > 0);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        activeAnimationFrames.particles = requestAnimationFrame(renderLoop);
    };
    renderLoop();
};

/* -------------------------------------------------------------
   TOOL 2: INTERACTIVE BIO QUIZ
   ------------------------------------------------------------- */
const quizQuestions = [
    {
        q: "Di ajang kompetisi apa Kafha berhasil meraih Juara 1 Tingkat Wilayah & Juara 2 Tingkat Provinsi di tahun 2024 & 2025?",
        o: [
            "LKS Web Technologies",
            "LKS Mobile Robotik",
            "Olimpiade Fisika Terapan",
            "Lomba Debat Teknologi Nasional"
        ],
        a: 1
    },
    {
        q: "Kafha merupakan alumni lulusan dari sekolah menengah kejuruan mana?",
        o: [
            "SMKN 26 Jakarta",
            "SMKN 1 Purwakarta",
            "SMKN 39 Jakarta Pusat",
            "SMK Telkom Jakarta"
        ],
        a: 2
    },
    {
        q: "Saat ini, di kampus mana Kafha sedang menjadi Mahasiswa Baru (Maba) S1 Pendidikan Teknik Elektronika?",
        o: [
            "Universitas Indonesia (UI)",
            "Universitas Negeri Jakarta (UNJ)",
            "Institut Teknologi Bandung (ITB)",
            "Universitas Negeri Yogyakarta (UNY)"
        ],
        a: 1
    },
    {
        q: "Kafha berasal asli dari daerah mana?",
        o: [
            "Purwakarta",
            "Jakarta Pusat",
            "Bandung",
            "Tangerang Selatan"
        ],
        a: 0
    },
    {
        q: "Kafha lahir di bawah rasi bintang Pisces. Apa Shio (zodiak Tionghoa) dari Kafha?",
        o: [
            "Shio Macan",
            "Shio Kelinci",
            "Shio Tikus",
            "Shio Naga"
        ],
        a: 2
    }
];

window.initQuizTool = function() {
    const states = {
        start: document.getElementById('quiz-start-state'),
        question: document.getElementById('quiz-question-state'),
        result: document.getElementById('quiz-result-state')
    };

    const elements = {
        startBtn: document.getElementById('start-quiz-btn'),
        retryBtn: document.getElementById('retry-quiz-btn'),
        shareBtn: document.getElementById('share-quiz-btn'),
        questionText: document.getElementById('question-text'),
        optionsContainer: document.getElementById('quiz-options-list'),
        questionNum: document.getElementById('question-number'),
        progressFill: document.getElementById('quiz-progress-fill'),
        timerSec: document.getElementById('timer-sec'),
        finalScore: document.getElementById('quiz-final-score'),
        resultTitle: document.getElementById('quiz-result-title'),
        resultDesc: document.getElementById('quiz-result-desc'),
        scoreBadge: document.getElementById('quiz-badge')
    };

    let quizState = {
        currentIdx: 0,
        score: 0,
        timeLeft: 15,
        timerActive: false,
        canAnswer: true
    };

    const switchQuizState = (targetState) => {
        Object.keys(states).forEach(key => {
            if (states[key]) {
                states[key].classList.remove('active-state');
            }
        });
        if (states[targetState]) {
            states[targetState].classList.add('active-state');
        }
    };

    const startQuestionTimer = () => {
        clearInterval(activeIntervals.quizTimer);
        quizState.timeLeft = 15;
        if (elements.timerSec) elements.timerSec.textContent = quizState.timeLeft;

        activeIntervals.quizTimer = setInterval(() => {
            quizState.timeLeft--;
            if (elements.timerSec) elements.timerSec.textContent = quizState.timeLeft;

            if (quizState.timeLeft <= 0) {
                clearInterval(activeIntervals.quizTimer);
                handleTimeOut();
            }
        }, 1000);
    };

    const stopQuestionTimer = () => {
        clearInterval(activeIntervals.quizTimer);
    };

    if (elements.startBtn) {
        addCleanListener(elements.startBtn, 'click', () => {
            quizState.currentIdx = 0;
            quizState.score = 0;
            switchQuizState('question');
            showQuestion();
        });
    }

    const showQuestion = () => {
        quizState.canAnswer = true;
        const currentQ = quizQuestions[quizState.currentIdx];
        
        const progressPercent = ((quizState.currentIdx + 1) / quizQuestions.length) * 100;
        if (elements.progressFill) elements.progressFill.style.width = `${progressPercent}%`;
        if (elements.questionNum) elements.questionNum.textContent = `Pertanyaan ${quizState.currentIdx + 1} dari ${quizQuestions.length}`;
        
        if (elements.questionText) elements.questionText.textContent = currentQ.q;
        
        if (elements.optionsContainer) {
            elements.optionsContainer.innerHTML = '';
            currentQ.o.forEach((optText, index) => {
                const btn = document.createElement('button');
                btn.className = 'quiz-opt-btn';
                btn.innerHTML = `<span class="opt-letter">${String.fromCharCode(65 + index)}.</span> ${optText}`;
                
                btn.addEventListener('click', () => {
                    if (quizState.canAnswer) {
                        selectAnswer(index, btn);
                    }
                });
                
                elements.optionsContainer.appendChild(btn);
            });
        }

        startQuestionTimer();
    };

    const selectAnswer = (selectedIndex, optionButton) => {
        quizState.canAnswer = false;
        stopQuestionTimer();

        const currentQ = quizQuestions[quizState.currentIdx];
        const correctIndex = currentQ.a;
        const optionButtons = elements.optionsContainer.querySelectorAll('.quiz-opt-btn');

        if (selectedIndex === correctIndex) {
            optionButton.classList.add('correct');
            quizState.score += 20;
            createQuizConfetti(optionButton);
            if (window.showToast) window.showToast("Benar! +20 Poin");
        } else {
            optionButton.classList.add('incorrect');
            optionButtons[correctIndex].classList.add('correct');
            const container = document.querySelector('.quiz-container');
            if (container) {
                container.classList.add('shake-error');
                setTimeout(() => container.classList.remove('shake-error'), 400);
            }
            if (window.showToast) window.showToast("Jawaban Kurang Tepat!");
        }

        setTimeout(nextQuestion, 1500);
    };

    const handleTimeOut = () => {
        quizState.canAnswer = false;
        const currentQ = quizQuestions[quizState.currentIdx];
        const correctIndex = currentQ.a;
        const optionButtons = elements.optionsContainer.querySelectorAll('.quiz-opt-btn');
        
        if (optionButtons && optionButtons[correctIndex]) {
            optionButtons[correctIndex].classList.add('correct');
        }
        if (window.showToast) window.showToast("Waktu habis!");

        setTimeout(nextQuestion, 1500);
    };

    const nextQuestion = () => {
        quizState.currentIdx++;
        if (quizState.currentIdx < quizQuestions.length) {
            showQuestion();
        } else {
            showQuizResults();
        }
    };

    const showQuizResults = () => {
        switchQuizState('result');
        if (elements.finalScore) elements.finalScore.textContent = quizState.score;

        let title = '';
        let desc = '';
        let badgeColor = '';

        if (quizState.score === 100) {
            title = "Dewa Gabut Kafha! 🏆";
            desc = "Luar biasa! Kamu sangat mengenal Kafha! Mungkin kamu adalah Kafha sendiri atau sahabat terdekatnya.";
            badgeColor = 'var(--accent-w)';
        } else if (quizState.score >= 80) {
            title = "Sangat Kenal! 😊";
            desc = "Hebat! Kamu tahu banyak fakta menarik seputar Kafha. Hubungan pertemanan kalian terjalin erat.";
            badgeColor = 'var(--accent-p)';
        } else if (quizState.score >= 60) {
            title = "Cukup Kenal! 👍";
            desc = "Bagus! Kamu tahu dasar-dasar tentang Kafha. Ingin tahu lebih banyak? Silakan jelajahi web ini lagi!";
            badgeColor = 'var(--accent-c)';
        } else {
            title = "Belum Terlalu Kenal 😅";
            desc = "Wah, sepertinya kamu baru pertama kali mengenal Kafha. Tidak masalah, mari terhubung lewat form di bawah atau media sosial!";
            badgeColor = 'var(--accent-q)';
        }

        if (elements.resultTitle) elements.resultTitle.textContent = title;
        if (elements.resultDesc) elements.resultDesc.textContent = desc;
        if (elements.scoreBadge) {
            elements.scoreBadge.style.borderColor = badgeColor;
            const scoreNum = elements.scoreBadge.querySelector('.score-number');
            if (scoreNum) scoreNum.style.color = badgeColor;
        }
    };

    if (elements.retryBtn) {
        addCleanListener(elements.retryBtn, 'click', () => {
            quizState.currentIdx = 0;
            quizState.score = 0;
            switchQuizState('question');
            showQuestion();
        });
    }

    if (elements.shareBtn) {
        addCleanListener(elements.shareBtn, 'click', () => {
            const shareText = `Saya baru saja menyelesaikan Kuis 'Seberapa Kenal Kamu dengan Kafha' di GabutSphere dan mendapatkan skor ${quizState.score}/100! Uji kenalanmu dengannya di sini!`;
            navigator.clipboard.writeText(shareText).then(() => {
                if (window.showToast) window.showToast("Hasil disalin ke clipboard! Bagikan ke temanmu.");
            }).catch(() => {
                if (window.showToast) window.showToast("Gagal menyalin otomatis.");
            });
        });
    }
};

/* -------------------------------------------------------------
   TOOL 3: GABUT DECISION WHEEL
   ------------------------------------------------------------- */
window.initWheelTool = function() {
    const canvas = document.getElementById('decision-wheel-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const elements = {
        spinBtn: document.getElementById('spin-wheel-btn'),
        form: document.getElementById('add-option-form'),
        input: document.getElementById('new-option-input'),
        list: document.getElementById('wheel-options-list'),
        resetBtn: document.getElementById('reset-wheel-options'),
        winModal: document.getElementById('modal-wheel-win'),
        winResult: document.getElementById('wheel-win-result'),
        closeModalBtn: document.getElementById('close-wheel-modal')
    };

    let options = ["Tidur Siang", "Belajar Coding", "Main Game", "Nonton Anime", "Makan Bakso", "Scroll Medsos"];

    const colors = [
        "hsl(190, 80%, 45%)",
        "hsl(325, 80%, 50%)",
        "hsl(145, 75%, 40%)",
        "hsl(45, 90%, 45%)",
        "hsl(263, 80%, 55%)",
        "hsl(15, 90%, 45%)"
    ];

    let startAngle = 0;
    let spinVelocity = 0;
    let isSpinning = false;

    const renderOptionsList = () => {
        if (!elements.list) return;
        elements.list.innerHTML = '';
        options.forEach((opt, index) => {
            const li = document.createElement('li');
            li.className = 'wheel-opt-item';
            li.innerHTML = `
                <span>${opt}</span>
                ${options.length > 2 ? `<button class="delete-opt-btn" data-index="${index}" aria-label="Hapus Opsi"><i class="fa-solid fa-trash-can"></i></button>` : ''}
            `;
            elements.list.appendChild(li);
        });

        const delBtns = elements.list.querySelectorAll('.delete-opt-btn');
        delBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-index'));
                options.splice(idx, 1);
                renderOptionsList();
                drawWheel();
                if (window.showToast) window.showToast("Opsi dihapus!");
            });
        });
    };

    if (elements.form && elements.input) {
        addCleanListener(elements.form, 'submit', (e) => {
            e.preventDefault();
            const text = elements.input.value.trim();
            if (text && options.length < 12) {
                options.push(text);
                elements.input.value = '';
                renderOptionsList();
                drawWheel();
                if (window.showToast) window.showToast("Opsi ditambahkan!");
            } else if (options.length >= 12) {
                if (window.showToast) window.showToast("Maksimal 12 opsi!");
            }
        });
    }

    if (elements.resetBtn) {
        addCleanListener(elements.resetBtn, 'click', () => {
            options = ["Tidur Siang", "Belajar Coding", "Main Game", "Nonton Anime", "Makan Bakso", "Scroll Medsos"];
            renderOptionsList();
            drawWheel();
            if (window.showToast) window.showToast("Daftar direset ke default!");
        });
    }

    if (elements.closeModalBtn && elements.winModal) {
        addCleanListener(elements.closeModalBtn, 'click', () => {
            elements.winModal.classList.remove('active-modal');
        });
    }

    const drawWheel = () => {
        const size = canvas.width;
        const center = size / 2;
        const radius = center - 10;
        const slicesCount = options.length;
        const sliceAngle = (Math.PI * 2) / slicesCount;

        ctx.clearRect(0, 0, size, size);

        for (let i = 0; i < slicesCount; i++) {
            const angle = startAngle + i * sliceAngle;
            ctx.fillStyle = colors[i % colors.length];

            ctx.beginPath();
            ctx.moveTo(center, center);
            ctx.arc(center, center, radius, angle, angle + sliceAngle);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = document.body.classList.contains('dark-theme') ? '#1e293b' : '#ffffff';
            ctx.lineWidth = 2.5;
            ctx.stroke();

            ctx.save();
            ctx.translate(center, center);
            ctx.rotate(angle + sliceAngle / 2);
            ctx.textAlign = "right";
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 13px Inter";
            ctx.fillText(options[i], radius - 20, 5);
            ctx.restore();
        }

        ctx.strokeStyle = document.body.classList.contains('dark-theme') ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(center, center, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = document.body.classList.contains('dark-theme') ? '#0f172a' : '#f8fafc';
        ctx.beginPath();
        ctx.arc(center, center, 24, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = colors[2 % colors.length];
        ctx.lineWidth = 3;
        ctx.stroke();
    };

    const spinWheelAnimate = () => {
        if (!isSpinning) return;

        startAngle += spinVelocity;
        spinVelocity *= 0.982;

        drawWheel();

        if (spinVelocity < 0.002) {
            isSpinning = false;
            spinVelocity = 0;
            cancelAnimationFrame(activeAnimationFrames.wheel);
            announceWinner();
        } else {
            activeAnimationFrames.wheel = requestAnimationFrame(spinWheelAnimate);
        }
    };

    const announceWinner = () => {
        const slicesCount = options.length;
        const sliceAngle = (Math.PI * 2) / slicesCount;
        
        const pointerAngle = (3 * Math.PI) / 2;
        let relativeAngle = (pointerAngle - startAngle) % (Math.PI * 2);
        if (relativeAngle < 0) {
            relativeAngle += Math.PI * 2;
        }
        
        const winningIndex = Math.floor(relativeAngle / sliceAngle);

        const winnerText = options[winningIndex];

        if (elements.winResult && elements.winModal) {
            elements.winResult.textContent = winnerText;
            elements.winModal.classList.add('active-modal');
            createGlobalConfetti();
        }
        if (window.showToast) window.showToast(`Terpilih: ${winnerText}!`);
    };

    if (elements.spinBtn) {
        addCleanListener(elements.spinBtn, 'click', () => {
            if (isSpinning) return;
            isSpinning = true;
            spinVelocity = Math.random() * 0.25 + 0.38;
            spinWheelAnimate();
        });
    }

    renderOptionsList();
    drawWheel();
};

/* -------------------------------------------------------------
   TOOL 4: CYBERPUNK CIPHER PORTAL
   ------------------------------------------------------------- */
window.initCipherTool = function() {
    const tabs = {
        enc: document.getElementById('cipher-tab-encrypt'),
        dec: document.getElementById('cipher-tab-decrypt')
    };

    const elements = {
        input: document.getElementById('cipher-input'),
        key: document.getElementById('cipher-key'),
        algo: document.getElementById('cipher-algo'),
        processBtn: document.getElementById('process-cipher-btn'),
        output: document.getElementById('cipher-output'),
        copyBtn: document.getElementById('copy-cipher-output'),
        status: document.getElementById('cipher-status')
    };

    let mode = 'encrypt';

    const switchMode = (newMode) => {
        mode = newMode;
        if (newMode === 'encrypt') {
            tabs.enc.classList.add('active');
            tabs.dec.classList.remove('active');
            elements.processBtn.innerHTML = `<i class="fa-solid fa-lock"></i> Jalankan Enkripsi`;
            elements.status.textContent = "TERENKRIPSI";
        } else {
            tabs.dec.classList.add('active');
            tabs.enc.classList.remove('active');
            elements.processBtn.innerHTML = `<i class="fa-solid fa-lock-open"></i> Jalankan Dekripsi`;
            elements.status.textContent = "TERDEKRIPSI";
        }
        elements.output.value = '';
    };

    if (tabs.enc) {
        addCleanListener(tabs.enc, 'click', () => switchMode('encrypt'));
    }
    if (tabs.dec) {
        addCleanListener(tabs.dec, 'click', () => switchMode('decrypt'));
    }

    const algorithms = {
        caesar: {
            encrypt: (text, key) => {
                const shift = (key.length || 3) % 26;
                return text.split('').map(char => {
                    const code = char.charCodeAt(0);
                    if (code >= 65 && code <= 90) {
                        return String.fromCharCode(((code - 65 + shift) % 26) + 65);
                    } else if (code >= 97 && code <= 122) {
                        return String.fromCharCode(((code - 97 + shift) % 26) + 97);
                    }
                    return char;
                }).join('');
            },
            decrypt: (text, key) => {
                const shift = (key.length || 3) % 26;
                return text.split('').map(char => {
                    const code = char.charCodeAt(0);
                    if (code >= 65 && code <= 90) {
                        return String.fromCharCode(((code - 65 - shift + 26) % 26) + 65);
                    } else if (code >= 97 && code <= 122) {
                        return String.fromCharCode(((code - 97 - shift + 26) % 26) + 97);
                    }
                    return char;
                }).join('');
            }
        },
        vigenere: {
            encrypt: (text, key) => {
                let out = "";
                key = key.toUpperCase().replace(/[^A-Z]/g, '') || "KEY";
                let keyIdx = 0;
                for (let i = 0; i < text.length; i++) {
                    const char = text[i];
                    const code = char.charCodeAt(0);
                    if (code >= 65 && code <= 90) {
                        const shift = key.charCodeAt(keyIdx % key.length) - 65;
                        out += String.fromCharCode(((code - 65 + shift) % 26) + 65);
                        keyIdx++;
                    } else if (code >= 97 && code <= 122) {
                        const shift = key.charCodeAt(keyIdx % key.length) - 65;
                        out += String.fromCharCode(((code - 97 + shift) % 26) + 97);
                        keyIdx++;
                    } else {
                        out += char;
                    }
                }
                return out;
            },
            decrypt: (text, key) => {
                let out = "";
                key = key.toUpperCase().replace(/[^A-Z]/g, '') || "KEY";
                let keyIdx = 0;
                for (let i = 0; i < text.length; i++) {
                    const char = text[i];
                    const code = char.charCodeAt(0);
                    if (code >= 65 && code <= 90) {
                        const shift = key.charCodeAt(keyIdx % key.length) - 65;
                        out += String.fromCharCode(((code - 65 - shift + 26) % 26) + 65);
                        keyIdx++;
                    } else if (code >= 97 && code <= 122) {
                        const shift = key.charCodeAt(keyIdx % key.length) - 65;
                        out += String.fromCharCode(((code - 97 - shift + 26) % 26) + 97);
                        keyIdx++;
                    } else {
                        out += char;
                    }
                }
                return out;
            }
        },
        base64: {
            encrypt: (text) => {
                try {
                    return btoa(unescape(encodeURIComponent(text)));
                } catch (e) {
                    return "ERROR: Gagal enkripsi Base64";
                }
            },
            decrypt: (text) => {
                try {
                    return decodeURIComponent(escape(atob(text)));
                } catch (e) {
                    return "ERROR: Karakter cipher Base64 tidak valid!";
                }
            }
        }
    };

    if (elements.processBtn) {
        addCleanListener(elements.processBtn, 'click', () => {
            const rawText = elements.input.value;
            const keyValue = elements.key.value.trim();
            const algoName = elements.algo.value;

            if (!rawText) {
                if (window.showToast) window.showToast("Tulis pesan input terlebih dahulu!");
                return;
            }

            const activeAlgo = algorithms[algoName];
            if (!activeAlgo) return;

            let result = "";
            if (mode === 'encrypt') {
                result = activeAlgo.encrypt(rawText, keyValue);
            } else {
                result = activeAlgo.decrypt(rawText, keyValue);
            }

            animateTextOutput(result);
        });
    }

    const animateTextOutput = (finalText) => {
        elements.output.value = '';
        const matrixChars = "01$#@%&?*+=![]{}()";
        let length = finalText.length;
        let progress = 0;
        
        const scanInterval = setInterval(() => {
            let temp = "";
            for (let i = 0; i < length; i++) {
                if (i < progress) {
                    temp += finalText[i];
                } else {
                    temp += matrixChars[Math.floor(Math.random() * matrixChars.length)];
                }
            }
            elements.output.value = temp;
            progress += Math.ceil(length / 10);
            
            if (progress >= length) {
                clearInterval(scanInterval);
                elements.output.value = finalText;
                if (window.showToast) window.showToast(`Pesan berhasil di${mode === 'encrypt' ? 'enkripsi' : 'dekripsi'}!`);
            }
        }, 40);
    };

    if (elements.copyBtn) {
        addCleanListener(elements.copyBtn, 'click', () => {
            const text = elements.output.value;
            if (!text) return;
            navigator.clipboard.writeText(text).then(() => {
                if (window.showToast) window.showToast("Hasil disalin ke clipboard!");
            }).catch(() => {
                if (window.showToast) window.showToast("Gagal menyalin.");
            });
        });
    }
};

/* -------------------------------------------------------------
   RESOURCES CLEANUP ON CLOSE TOOL
   ------------------------------------------------------------- */
window.destroyActiveTool = function(name) {
    if (name === 'particles') {
        cancelAnimationFrame(activeAnimationFrames.particles);
        activeAnimationFrames.particles = null;
    } else if (name === 'quiz') {
        clearInterval(activeIntervals.quizTimer);
        activeIntervals.quizTimer = null;
    } else if (name === 'wheel') {
        cancelAnimationFrame(activeAnimationFrames.wheel);
        activeAnimationFrames.wheel = null;
    }
    
    clearAllListeners();
};

/* -------------------------------------------------------------
   INTERACTIVE REWARDS & CONFETTI HELPERS
   ------------------------------------------------------------- */
function createQuizConfetti(targetElement) {
    const rect = targetElement.getBoundingClientRect();
    const colors = ['#38bdf8', '#f43f5e', '#4ade80', '#fbbf24', '#c084fc'];
    
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.style.position = 'fixed';
        p.style.left = `${rect.left + rect.width / 2}px`;
        p.style.top = `${rect.top + rect.height / 2}px`;
        p.style.width = `${Math.random() * 8 + 6}px`;
        p.style.height = `${Math.random() * 8 + 6}px`;
        p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        p.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        p.style.pointerEvents = 'none';
        p.style.zIndex = '999999';
        
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 3;
        let vx = Math.cos(angle) * speed;
        let vy = Math.sin(angle) * speed - 1.5;
        
        document.body.appendChild(p);
        
        let opacity = 1;
        const tick = () => {
            const curLeft = parseFloat(p.style.left);
            const curTop = parseFloat(p.style.top);
            
            p.style.left = `${curLeft + vx}px`;
            p.style.top = `${curTop + vy}px`;
            
            vy += 0.2; // Gravity
            vx *= 0.98; // Friction
            opacity -= 0.02;
            p.style.opacity = opacity;
            
            if (opacity > 0) {
                requestAnimationFrame(tick);
            } else {
                p.remove();
            }
        };
        requestAnimationFrame(tick);
    }
}

function createGlobalConfetti() {
    const colors = ['#38bdf8', '#f43f5e', '#4ade80', '#fbbf24', '#c084fc'];
    const count = 100;
    
    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.style.position = 'fixed';
        p.style.left = `${Math.random() * 100}vw`;
        p.style.top = `-20px`;
        p.style.width = `${Math.random() * 10 + 6}px`;
        p.style.height = `${Math.random() * 12 + 6}px`;
        p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        p.style.borderRadius = Math.random() > 0.5 ? '50%' : '3px';
        p.style.pointerEvents = 'none';
        p.style.zIndex = '999999';
        
        let vx = (Math.random() - 0.5) * 4;
        let vy = Math.random() * 4 + 3;
        let rotation = Math.random() * 360;
        let rotSpeed = (Math.random() - 0.5) * 10;
        
        document.body.appendChild(p);
        
        let opacity = 1;
        const tick = () => {
            const curLeft = parseFloat(p.style.left) || 0;
            const curTop = parseFloat(p.style.top) || 0;
            
            p.style.left = `${curLeft + vx}px`;
            p.style.top = `${curTop + vy}px`;
            
            rotation += rotSpeed;
            p.style.transform = `rotate(${rotation}deg)`;
            
            vy += 0.05; // Gravity
            opacity -= 0.008; // Fade out slowly
            p.style.opacity = opacity;
            
            if (opacity > 0 && curTop < window.innerHeight) {
                requestAnimationFrame(tick);
            } else {
                p.remove();
            }
        };
        requestAnimationFrame(tick);
    }
}
