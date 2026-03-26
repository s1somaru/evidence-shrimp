document.addEventListener('DOMContentLoaded', () => {
    const evidenceText = document.getElementById('evidence-text');
    const btnEvidence = document.getElementById('btn-evidence');
    const btnRefute = document.getElementById('btn-refute');
    const shrimpImage = document.querySelector('.shrimp-character');
    const noRepeatToggle = document.getElementById('no-repeat-toggle');
    const btnReset = document.getElementById('btn-reset');

    // --- Sound Effects Manager (Synthetic SE) ---
    const SoundManager = {
        ctx: null,

        init() {
            if (!this.ctx) {
                this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        },

        // ポロン！ (Evidence)
        playEvidence() {
            this.init();
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.2);
        },

        // カチッ！ (Refute - 柔らかく)
        playRefute() {
            this.init();
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, this.ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(250, this.ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.1);
        },

        // コトコト (Typewriter)
        playTypeTick() {
            this.init();
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(150 + Math.random() * 50, this.ctx.currentTime);
            gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.02);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.02);
        },

        // リセット音 (柔らかく)
        playReset() {
            this.init();
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(300, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.15);
            gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.2);
        }
    };

    let evidences = [];
    let refutations = [];
    let readEvidences = new Set();
    let readRefutations = new Set();


    // Fetch data from external JSON file
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            evidences = data.evidences;
            refutations = data.refutations;
            resetIdleTimer();
        })
        .catch(error => {
            console.error('Error loading data:', error);
            evidenceText.textContent = "データの読み込みに失敗しました。ページを再読み込みしてください。";
        });

    let isTyping = false;
    let typeTimeout;
    let idleTimer;
    const IDLE_TIME = 12000;

    const idleMessages = [
        "おや、思考停止ですか？",
        "私からエビデンスを引き出すの、怖気づきました？",
        "もっと知的な対話を期待していたのですが…退屈ですね。",
        "ぼーっとするのは「デフォルト・モード・ネットワーク」が活性化して良いことですよ。サボる言い訳には最適ですね。",
        "もしかして、論破されたのがショックで寝込んでしまいましたか？",
        "おーい、生きてますか？念のため脈拍の確認を推奨します。",
        "何かボタンを押さないと、このまま私と見つめ合うだけの時間になりますよ。",
        "……私の美しさに言葉を失っているなら、特別に許してあげましょう。",
        "まさか、次にどんな反論をするか必死にググっているわけではありませんよね？",
        "時間がもったいないですよ。「時は金なり」というエビデンスは私の存在そのものです。"
    ];

    function resetIdleTimer() {
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
            if (!isTyping) {
                const randomMsg = idleMessages[Math.floor(Math.random() * idleMessages.length)];
                typeWriter(randomMsg);
            }
        }, IDLE_TIME);
    }

    function typeWriter(text) {
        if (isTyping) return;
        isTyping = true;
        shrimpImage.classList.add('talking');

        // Clear previous timeouts
        clearTimeout(typeTimeout);
        clearTimeout(idleTimer);

        let i = 0;

        function typeChar() {
            if (i < text.length) {
                evidenceText.innerHTML = text.substring(0, i + 1) + '<span class="caret"></span>';
                if (Math.random() > 0.3) SoundManager.playTypeTick();
                i++;
                // Random typing speed for a slightly natural feel
                let typeSpeed = Math.random() * 30 + 20;
                typeTimeout = setTimeout(typeChar, typeSpeed);
            } else {
                // Done typing
                isTyping = false;
                shrimpImage.classList.remove('talking');
                evidenceText.innerHTML = text + '<span class="caret"></span>';
                resetIdleTimer();
            }
        }

        typeChar();
    }

    btnEvidence.addEventListener('click', () => {
        if (!isTyping && evidences.length > 0) {
            SoundManager.playEvidence();
            let available = evidences;
            if (noRepeatToggle.checked) {
                available = evidences.filter((_, index) => !readEvidences.has(index));
                if (available.length === 0) {
                    typeWriter("新しいエビデンスはもう空っぽです。私から学べることは全て吸収したようですね。");
                    return;
                }
            }
            const randomIndex = evidences.indexOf(available[Math.floor(Math.random() * available.length)]);
            readEvidences.add(randomIndex);
            typeWriter(evidences[randomIndex]);
        } else if (!isTyping && evidences.length === 0) {
            typeWriter("まだデータを読み込んでいますよ。少し待つということも覚えましょう。");
        }
    });

    btnRefute.addEventListener('click', () => {
        if (!isTyping && refutations.length > 0) {
            SoundManager.playRefute();
            let available = refutations;
            if (noRepeatToggle.checked) {
                available = refutations.filter((_, index) => !readRefutations.has(index));
                if (available.length === 0) {
                    typeWriter("全ての論破パターンを出し尽くしました。これ以上あなたにかける言葉はありませんよ。");
                    return;
                }
            }
            const randomIndex = refutations.indexOf(available[Math.floor(Math.random() * available.length)]);
            readRefutations.add(randomIndex);
            typeWriter(refutations[randomIndex]);
        } else if (!isTyping && refutations.length === 0) {
            typeWriter("データ準備中すら待てないとは、あなたの堪え性はミジンコ以下ですね。");
        }
    });

    btnReset.addEventListener('click', () => {
        readEvidences.clear();
        readRefutations.clear();
        SoundManager.playReset();
        if (!isTyping) {
            typeWriter("既読履歴をリセットしました。また最初から私に論破されたいんですか？相当な物好きですね。");
        }
    });
});
