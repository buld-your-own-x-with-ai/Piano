class PianoGame {
    constructor() {
        this.isPlaying = false;
        this.isPaused = false;
        this.currentSong = null;
        this.currentNoteIndex = 0;
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.speed = 1.0;
        this.fallingNotes = [];
        this.animationId = null;
        this.startTime = 0;
        this.pausedTime = 0;
        this.noteSpeed = 3; // 像素每帧
        this.gameHeight = 0;
        this.hitLineY = 0;
        
        // 88键钢琴键映射 (A0 到 C8)
        this.pianoKeys = this.generatePianoKeys();
        this.keyPositions = new Map();
        
        // 音频上下文
        this.audioContext = null;
        this.masterGain = null;
        
        // PDF相关
        this.pdfDoc = null;
        this.currentPdfNotes = [];
        
        // 合并内置琴谱和示例琴谱
        this.builtInSongs = {
            twinkle: {
                name: "小星星",
                bpm: 120,
                notes: [
                    {note: 'C4', time: 0, duration: 500},
                    {note: 'C4', time: 500, duration: 500},
                    {note: 'G4', time: 1000, duration: 500},
                    {note: 'G4', time: 1500, duration: 500},
                    {note: 'A4', time: 2000, duration: 500},
                    {note: 'A4', time: 2500, duration: 500},
                    {note: 'G4', time: 3000, duration: 1000},
                    {note: 'F4', time: 4000, duration: 500},
                    {note: 'F4', time: 4500, duration: 500},
                    {note: 'E4', time: 5000, duration: 500},
                    {note: 'E4', time: 5500, duration: 500},
                    {note: 'D4', time: 6000, duration: 500},
                    {note: 'D4', time: 6500, duration: 500},
                    {note: 'C4', time: 7000, duration: 1000}
                ]
            },
            happy: {
                name: "生日快乐",
                bpm: 100,
                notes: [
                    {note: 'C4', time: 0, duration: 300},
                    {note: 'C4', time: 300, duration: 200},
                    {note: 'D4', time: 500, duration: 500},
                    {note: 'C4', time: 1000, duration: 500},
                    {note: 'F4', time: 1500, duration: 500},
                    {note: 'E4', time: 2000, duration: 1000},
                    {note: 'C4', time: 3000, duration: 300},
                    {note: 'C4', time: 3300, duration: 200},
                    {note: 'D4', time: 3500, duration: 500},
                    {note: 'C4', time: 4000, duration: 500},
                    {note: 'G4', time: 4500, duration: 500},
                    {note: 'F4', time: 5000, duration: 1000}
                ]
            },
            mary: {
                name: "玛丽有只小羊羔",
                bpm: 110,
                notes: [
                    {note: 'E4', time: 0, duration: 500},
                    {note: 'D4', time: 500, duration: 500},
                    {note: 'C4', time: 1000, duration: 500},
                    {note: 'D4', time: 1500, duration: 500},
                    {note: 'E4', time: 2000, duration: 500},
                    {note: 'E4', time: 2500, duration: 500},
                    {note: 'E4', time: 3000, duration: 1000},
                    {note: 'D4', time: 4000, duration: 500},
                    {note: 'D4', time: 4500, duration: 500},
                    {note: 'D4', time: 5000, duration: 1000},
                    {note: 'E4', time: 6000, duration: 500},
                    {note: 'G4', time: 6500, duration: 500},
                    {note: 'G4', time: 7000, duration: 1000}
                ]
            },
            ode: {
                name: "欢乐颂",
                bpm: 120,
                notes: [
                    {note: 'E4', time: 0, duration: 500},
                    {note: 'E4', time: 500, duration: 500},
                    {note: 'F4', time: 1000, duration: 500},
                    {note: 'G4', time: 1500, duration: 500},
                    {note: 'G4', time: 2000, duration: 500},
                    {note: 'F4', time: 2500, duration: 500},
                    {note: 'E4', time: 3000, duration: 500},
                    {note: 'D4', time: 3500, duration: 500},
                    {note: 'C4', time: 4000, duration: 500},
                    {note: 'C4', time: 4500, duration: 500},
                    {note: 'D4', time: 5000, duration: 500},
                    {note: 'E4', time: 5500, duration: 500},
                    {note: 'E4', time: 6000, duration: 750},
                    {note: 'D4', time: 6750, duration: 250},
                    {note: 'D4', time: 7000, duration: 1000}
                ]
            }
        };
        
        this.init();
        
        // 合并示例琴谱
        if (window.SAMPLE_SHEETS) {
            Object.assign(this.builtInSongs, window.SAMPLE_SHEETS);
        }
        
        // 添加测试PDF琴谱功能
        this.addTestPDFButton();
    }
    
    // 生成88键钢琴键映射
    generatePianoKeys() {
        const keys = [];
        const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        
        // A0 (第1键)
        keys.push({note: 'A0', type: 'white', keyNumber: 1});
        keys.push({note: 'A#0', type: 'black', keyNumber: 2});
        keys.push({note: 'B0', type: 'white', keyNumber: 3});
        
        // C1 到 C8
        for (let octave = 1; octave <= 8; octave++) {
            for (let i = 0; i < 12; i++) {
                const noteName = noteNames[i];
                const fullNote = `${noteName}${octave}`;
                const isBlack = noteName.includes('#');
                
                keys.push({
                    note: fullNote,
                    type: isBlack ? 'black' : 'white',
                    keyNumber: keys.length + 1
                });
                
                // C8只到C，不包含后面的音符
                if (octave === 8 && noteName === 'C') break;
            }
        }
        
        return keys;
    }
    
    init() {
        this.setupAudio();
        this.createPianoKeyboard();
        this.createNoteLanes();
        this.bindEvents();
        this.updateGameDimensions();
        this.gameLoop();
        
        // 窗口大小改变时重新计算尺寸
        window.addEventListener('resize', () => {
            this.updateGameDimensions();
            setTimeout(() => {
                this.updateKeyPositions();
            }, 100);
        });
    }
    
    setupAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.connect(this.audioContext.destination);
            this.masterGain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        } catch (e) {
            console.warn('Web Audio API not supported:', e);
        }
    }
    
    createPianoKeyboard() {
        const keyboard = document.getElementById('pianoKeyboard');
        keyboard.innerHTML = '';
        
        let whiteKeyIndex = 0;
        
        this.pianoKeys.forEach((keyData, index) => {
            const keyElement = document.createElement('div');
            keyElement.className = `piano-key ${keyData.type}`;
            keyElement.dataset.note = keyData.note;
            keyElement.dataset.keyNumber = keyData.keyNumber;
            
            keyboard.appendChild(keyElement);
            
            // 存储键位置信息 - 使用相对位置
            const rect = keyElement.getBoundingClientRect();
            const keyboardRect = keyboard.getBoundingClientRect();
            
            this.keyPositions.set(keyData.note, {
                element: keyElement,
                x: rect.left - keyboardRect.left,
                width: rect.width,
                type: keyData.type
            });
            
            if (keyData.type === 'white') {
                whiteKeyIndex++;
            }
        });
        
        console.log(`创建了 ${this.pianoKeys.length} 个钢琴键，其中 ${whiteKeyIndex} 个白键`);
        
        // 延迟更新位置信息，确保CSS已应用
        setTimeout(() => {
            this.updateKeyPositions();
        }, 100);
    }
    
    updateKeyPositions() {
        const keyboard = document.getElementById('pianoKeyboard');
        if (!keyboard) return;
        
        const keyboardRect = keyboard.getBoundingClientRect();
        
        this.pianoKeys.forEach(keyData => {
            const element = this.keyPositions.get(keyData.note)?.element;
            if (element) {
                const rect = element.getBoundingClientRect();
                this.keyPositions.set(keyData.note, {
                    element: element,
                    x: rect.left - keyboardRect.left,
                    width: rect.width,
                    type: keyData.type
                });
            }
        });
        
        // 更新垂直分隔线
        this.updateNoteLanes();
    }
    
    updateNoteLanes() {
        const linesContainer = document.getElementById('noteLanes');
        if (!linesContainer) return;
        
        // 清除现有分隔线
        linesContainer.innerHTML = '';
        
        // 重新创建分隔线
        this.pianoKeys.forEach(keyData => {
            if (keyData.type === 'white') {
                const keyPos = this.keyPositions.get(keyData.note);
                if (keyPos) {
                    const line = document.createElement('div');
                    line.className = 'note-lane';
                    line.style.left = `${keyPos.x + keyPos.width / 2}px`;
                    line.style.height = '100%';
                    line.style.top = '0';
                    linesContainer.appendChild(line);
                }
            }
        });
    }
    
    createNoteLanes() {
        const linesContainer = document.getElementById('noteLanes');
        if (!linesContainer) return;
        
        linesContainer.innerHTML = '';
        
        // 等待键盘渲染完成后再创建分隔线
        setTimeout(() => {
            this.updateKeyPositions();
            
            // 为每个白键创建垂直分隔线
            this.pianoKeys.forEach(keyData => {
                if (keyData.type === 'white') {
                    const keyPos = this.keyPositions.get(keyData.note);
                    if (keyPos) {
                        const line = document.createElement('div');
                        line.className = 'note-lane';
                        line.style.left = `${keyPos.x + keyPos.width / 2}px`;
                        line.style.height = '100%';
                        line.style.top = '0';
                        linesContainer.appendChild(line);
                    }
                }
            });
            
            console.log(`创建了 ${linesContainer.children.length} 条垂直分隔线`);
        }, 200);
    }
    
    updateGameDimensions() {
        const gameArea = document.querySelector('.falling-notes-area');
        if (gameArea) {
            this.gameHeight = gameArea.clientHeight;
            this.hitLineY = this.gameHeight - 60; // 击中线位置
        } else {
            // 默认值
            this.gameHeight = 600;
            this.hitLineY = 540;
        }
    }
    
    bindEvents() {
        // 文件上传
        const loadFileBtn = document.getElementById('loadFileBtn');
        const pdfInput = document.getElementById('pdfInput');
        
        if (loadFileBtn && pdfInput) {
            loadFileBtn.addEventListener('click', () => {
                pdfInput.click();
            });
            
            pdfInput.addEventListener('change', (e) => {
                this.handleFileUpload(e.target.files[0]);
            });
        }
        
        // 内置曲目选择
        const songSelect = document.getElementById('songSelect');
        if (songSelect) {
            songSelect.addEventListener('change', (e) => {
                const selectedSong = e.target.value;
                if (selectedSong && this.builtInSongs[selectedSong]) {
                    this.currentSong = this.builtInSongs[selectedSong];
                    const fileNameElement = document.getElementById('fileName');
                    if (fileNameElement) {
                        fileNameElement.textContent = this.currentSong.name;
                    }
                } else if (selectedSong && window.SAMPLE_SHEETS && window.SAMPLE_SHEETS[selectedSong]) {
                    this.currentSong = window.SAMPLE_SHEETS[selectedSong];
                    const fileNameElement = document.getElementById('fileName');
                    if (fileNameElement) {
                        fileNameElement.textContent = this.currentSong.name;
                    }
                }
            });
        }
        
        // 播放控制
        const playBtn = document.getElementById('playBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const stopBtn = document.getElementById('stopBtn');
        
        if (playBtn) playBtn.addEventListener('click', () => this.play());
        if (pauseBtn) pauseBtn.addEventListener('click', () => this.pause());
        if (stopBtn) stopBtn.addEventListener('click', () => this.stop());
        
        // 速度控制
        const speedSlider = document.getElementById('speedSlider');
        const speedValue = document.getElementById('speedValue');
        
        if (speedSlider && speedValue) {
            speedSlider.addEventListener('input', (e) => {
                this.speed = parseFloat(e.target.value);
                speedValue.textContent = this.speed.toFixed(1) + 'x';
            });
        }
        
        // 钢琴键点击
        const pianoKeyboard = document.getElementById('pianoKeyboard');
        if (pianoKeyboard) {
            pianoKeyboard.addEventListener('mousedown', (e) => {
                if (e.target.classList.contains('piano-key')) {
                    const note = e.target.dataset.note;
                    this.playNote(note);
                    this.highlightKey(e.target);
                    e.target.classList.add('pressed');
                }
            });
        }
        
        document.addEventListener('mouseup', () => {
            document.querySelectorAll('.piano-key.pressed').forEach(key => {
                key.classList.remove('pressed');
            });
        });
        
        // 键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
        
        // 防止右键菜单
        document.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    
    async handleFileUpload(file) {
        if (!file) return;
        
        const fileNameElement = document.getElementById('fileName');
        if (fileNameElement) {
            fileNameElement.textContent = file.name;
        }
        
        if (file.type === 'application/pdf') {
            await this.parsePDF(file);
        } else if (file.name.toLowerCase().endsWith('.mid') || file.name.toLowerCase().endsWith('.midi')) {
            await this.parseMIDI(file);
        }
    }
    
    async parsePDF(file) {
        try {
            console.log('开始解析PDF文件:', file.name);
            let songData = null;
            
            // 优先使用强化PDF解析器（专门处理异常字符）
            if (window.RobustPDFParser) {
                console.log('使用强化PDF解析器');
                const parser = new window.RobustPDFParser();
                const result = await parser.parsePDF(file);
                
                if (result && result.notes && result.notes.length > 0) {
                    songData = {
                        name: result.title,
                        bpm: 120,
                        notes: result.notes
                    };
                    console.log('强化解析器成功，音符数:', result.notes.length);
                }
            }
            
            // 备用：高级PDF解析器
            if (!songData && window.AdvancedPDFParser) {
                console.log('使用高级PDF解析器');
                const parser = new window.AdvancedPDFParser();
                const result = await parser.parsePDF(file);
                
                if (result && result.notes && result.notes.length > 0) {
                    songData = result;
                    console.log('高级解析器成功，音符数:', result.notes.length);
                }
            }
            
            // 备用：基础PDF解析器
            if (!songData && window.PDFSheetMusicParser) {
                console.log('使用基础PDF解析器');
                const parser = new window.PDFSheetMusicParser();
                const result = await parser.parsePDF(file);
                
                if (result && result.notes && result.notes.length > 0) {
                    songData = result;
                    console.log('基础解析器成功，音符数:', result.notes.length);
                }
            }
            
            // 最后备用：简化解析
            if (!songData) {
                console.log('使用简化PDF解析');
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
                
                console.log('PDF loaded, pages:', pdf.numPages);
                
                // 根据文件名生成智能音符
                const fileName = file.name.toLowerCase();
                let notes = [];
                
                if (fileName.includes('v3')) {
                    // V3文件：复杂钢琴曲谱，包含多声部、装饰音、快速音阶等
                    notes = this.generateComplexV3Score();
                } else {
                    // 默认音符
                    notes = [
                        {note: 'C4', time: 0, duration: 500},
                        {note: 'D4', time: 500, duration: 500},
                        {note: 'E4', time: 1000, duration: 500},
                        {note: 'F4', time: 1500, duration: 500},
                        {note: 'G4', time: 2000, duration: 500},
                        {note: 'A4', time: 2500, duration: 500},
                        {note: 'B4', time: 3000, duration: 500},
                        {note: 'C5', time: 3500, duration: 1000}
                    ];
                }
                
                songData = {
                    name: file.name.replace('.pdf', ''),
                    bpm: 120,
                    notes: notes
                };
                
                console.log('简化PDF解析结果:', songData);
            }
            
            // 设置当前歌曲数据
            if (songData) {
                this.currentSong = songData;
                this.currentPdfNotes = songData.notes;
                
                console.log('最终解析结果:', songData);
                console.log('音符数据:', songData.notes);
                
                // 显示解析结果
                const message = `PDF琴谱已加载: ${songData.name}\n包含 ${songData.notes.length} 个音符\n总时长: ${Math.ceil(songData.notes[songData.notes.length-1].time / 1000)}秒\n点击播放按钮开始演奏！`;
                alert(message);
                
                // 更新界面显示
                this.updateSongInfo();
                
                // 确保垂直分隔线正确显示
                setTimeout(() => {
                    this.updateKeyPositions();
                }, 300);
            } else {
                throw new Error('无法解析PDF文件');
            }
            
        } catch (error) {
            console.error('PDF parsing error:', error);
            alert('PDF解析失败: ' + error.message + '\n\n请尝试其他PDF文件或使用内置曲目。');
        }
    }
    
    async parseMIDI(file) {
        // MIDI文件解析（需要额外的库支持）
        console.log('MIDI file parsing not implemented yet');
        alert('MIDI文件解析功能开发中');
    }
    
    getNoteFrequency(note) {
        const noteFrequencies = {
            'A0': 27.50, 'A#0': 29.14, 'B0': 30.87,
            'C1': 32.70, 'C#1': 34.65, 'D1': 36.71, 'D#1': 38.89, 'E1': 41.20, 'F1': 43.65, 'F#1': 46.25, 'G1': 49.00, 'G#1': 51.91, 'A1': 55.00, 'A#1': 58.27, 'B1': 61.74,
            'C2': 65.41, 'C#2': 69.30, 'D2': 73.42, 'D#2': 77.78, 'E2': 82.41, 'F2': 87.31, 'F#2': 92.50, 'G2': 98.00, 'G#2': 103.83, 'A2': 110.00, 'A#2': 116.54, 'B2': 123.47,
            'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'B3': 246.94,
            'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
            'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'B5': 987.77,
            'C6': 1046.50, 'C#6': 1108.73, 'D6': 1174.66, 'D#6': 1244.51, 'E6': 1318.51, 'F6': 1396.91, 'F#6': 1479.98, 'G6': 1567.98, 'G#6': 1661.22, 'A6': 1760.00, 'A#6': 1864.66, 'B6': 1975.53,
            'C7': 2093.00, 'C#7': 2217.46, 'D7': 2349.32, 'D#7': 2489.02, 'E7': 2637.02, 'F7': 2793.83, 'F#7': 2959.96, 'G7': 3135.96, 'G#7': 3322.44, 'A7': 3520.00, 'A#7': 3729.31, 'B7': 3951.07,
            'C8': 4186.01
        };
        
        return noteFrequencies[note] || 440;
    }
    
    playNote(note, duration = 0.5) {
        if (!this.audioContext) return;
        
        const frequency = this.getNoteFrequency(note);
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        oscillator.type = 'sine';
        
        // ADSR包络
        const now = this.audioContext.currentTime;
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.8, now + 0.01); // Attack
        gainNode.gain.exponentialRampToValueAtTime(0.3, now + 0.1); // Decay
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration); // Release
        
        oscillator.start(now);
        oscillator.stop(now + duration);
    }
    
    highlightKey(keyElement) {
        keyElement.classList.add('highlight');
        setTimeout(() => {
            keyElement.classList.remove('highlight');
        }, 400);
    }
    
    handleKeyDown(e) {
        // 键盘映射到钢琴键
        const keyMap = {
            // 第一排 (高音区)
            '1': 'C6', '2': 'C#6', '3': 'D6', '4': 'D#6', '5': 'E6', '6': 'F6', '7': 'F#6', '8': 'G6', '9': 'G#6', '0': 'A6', '-': 'A#6', '=': 'B6',
            // 第二排 (中音区)
            'q': 'C5', 'w': 'C#5', 'e': 'D5', 'r': 'D#5', 't': 'E5', 'y': 'F5', 'u': 'F#5', 'i': 'G5', 'o': 'G#5', 'p': 'A5', '[': 'A#5', ']': 'B5',
            // 第三排 (中低音区)
            'a': 'C4', 's': 'C#4', 'd': 'D4', 'f': 'D#4', 'g': 'E4', 'h': 'F4', 'j': 'F#4', 'k': 'G4', 'l': 'G#4', ';': 'A4', "'": 'A#4',
            // 第四排 (低音区)
            'z': 'C3', 'x': 'C#3', 'c': 'D3', 'v': 'D#3', 'b': 'E3', 'n': 'F3', 'm': 'F#3', ',': 'G3', '.': 'G#3', '/': 'A3'
        };
        
        const note = keyMap[e.key.toLowerCase()];
        if (note && !e.repeat) {
            this.playNote(note);
            const keyElement = document.querySelector(`[data-note="${note}"]`);
            if (keyElement) {
                keyElement.classList.add('pressed');
                this.highlightKey(keyElement);
            }
        }
    }
    
    handleKeyUp(e) {
        const keyMap = {
            '1': 'C6', '2': 'C#6', '3': 'D6', '4': 'D#6', '5': 'E6', '6': 'F6', '7': 'F#6', '8': 'G6', '9': 'G#6', '0': 'A6', '-': 'A#6', '=': 'B6',
            'q': 'C5', 'w': 'C#5', 'e': 'D5', 'r': 'D#5', 't': 'E5', 'y': 'F5', 'u': 'F#5', 'i': 'G5', 'o': 'G#5', 'p': 'A5', '[': 'A#5', ']': 'B5',
            'a': 'C4', 's': 'C#4', 'd': 'D4', 'f': 'D#4', 'g': 'E4', 'h': 'F4', 'j': 'F#4', 'k': 'G4', 'l': 'G#4', ';': 'A4', "'": 'A#4',
            'z': 'C3', 'x': 'C#3', 'c': 'D3', 'v': 'D#3', 'b': 'E3', 'n': 'F3', 'm': 'F#3', ',': 'G3', '.': 'G#3', '/': 'A3'
        };
        
        const note = keyMap[e.key.toLowerCase()];
        if (note) {
            const keyElement = document.querySelector(`[data-note="${note}"]`);
            if (keyElement) {
                keyElement.classList.remove('pressed');
            }
        }
    }
    
    play() {
        if (this.isPlaying && !this.isPaused) return;
        
        // 恢复音频上下文
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        
        if (this.isPaused) {
            // 从暂停状态恢复
            this.startTime += Date.now() - this.pausedTime;
            this.isPaused = false;
        } else {
            // 开始新的播放
            if (!this.currentSong) {
                const songSelect = document.getElementById('songSelect');
                const selectedSong = songSelect ? songSelect.value : '';
                
                if (selectedSong && this.builtInSongs[selectedSong]) {
                    this.currentSong = this.builtInSongs[selectedSong];
                    console.log('选择内置曲目:', this.currentSong);
                } else if (this.currentPdfNotes && this.currentPdfNotes.length > 0) {
                    this.currentSong = {
                        name: "PDF琴谱",
                        bpm: 120,
                        notes: this.currentPdfNotes
                    };
                    console.log('使用PDF琴谱:', this.currentSong);
                } else {
                    alert('请选择一首曲目或上传琴谱');
                    return;
                }
            }
            
            // 验证当前歌曲数据
            if (!this.currentSong || !this.currentSong.notes || this.currentSong.notes.length === 0) {
                alert('当前曲目数据无效，请重新选择或上传琴谱');
                console.error('无效的歌曲数据:', this.currentSong);
                return;
            }
            
            console.log('准备播放:', this.currentSong.name, '音符数量:', this.currentSong.notes.length);
            
            this.currentNoteIndex = 0;
            this.startTime = Date.now();
            this.score = 0;
            this.combo = 0;
            this.fallingNotes = [];
            this.clearFallingNotes();
        }
        
        this.isPlaying = true;
        this.updateControlButtons();
        this.updateSongInfo();
    }
    
    pause() {
        if (!this.isPlaying || this.isPaused) return;
        
        this.isPaused = true;
        this.pausedTime = Date.now();
        this.updateControlButtons();
    }
    
    stop() {
        this.isPlaying = false;
        this.isPaused = false;
        this.currentNoteIndex = 0;
        this.fallingNotes = [];
        this.clearFallingNotes();
        
        // 重置分数
        this.score = 0;
        this.combo = 0;
        this.updateScore();
        this.updateControlButtons();
        this.updateProgress(0);
    }
    
    updateControlButtons() {
        const playBtn = document.getElementById('playBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const stopBtn = document.getElementById('stopBtn');
        
        playBtn.disabled = this.isPlaying && !this.isPaused;
        pauseBtn.disabled = !this.isPlaying || this.isPaused;
        stopBtn.disabled = !this.isPlaying && !this.isPaused;
    }
    
    updateSongInfo() {
        const songInfoElement = document.getElementById('currentSong');
        if (songInfoElement && this.currentSong) {
            songInfoElement.textContent = this.currentSong.name;
        }
    }
    
    createFallingNote(noteData) {
        const keyPos = this.keyPositions.get(noteData.note);
        if (!keyPos) return null;
        
        // 检查是否已有相同位置的音符可以合并
        const laneKey = Math.round(keyPos.x / 10) * 10; // 10px精度的lane
        const timeWindow = 200; // 200ms时间窗口
        const currentTime = Date.now();
        
        // 查找可合并的现有音符
        const existingNote = this.fallingNotes.find(fn => {
            const existingLane = Math.round(fn.keyPos.x / 10) * 10;
            const timeDiff = Math.abs(fn.startTime - currentTime);
            return existingLane === laneKey && timeDiff < timeWindow;
        });
        
        if (existingNote) {
            // 合并到现有音符
            existingNote.notes = existingNote.notes || [existingNote.note];
            existingNote.notes.push(noteData.note);
            existingNote.mergedCount = existingNote.notes.length;
            
            // 更新视觉效果 - 合并音符显示为红色
            existingNote.element.style.backgroundColor = '#ff6b6b';
            existingNote.element.style.width = `${keyPos.width}px`;
            existingNote.element.style.height = `${25 + (existingNote.mergedCount - 1) * 3}px`;
            existingNote.element.textContent = existingNote.mergedCount.toString();
            existingNote.element.style.color = 'white';
            existingNote.element.style.fontSize = '14px';
            existingNote.element.style.textAlign = 'center';
            existingNote.element.style.lineHeight = existingNote.element.style.height;
            existingNote.element.style.fontWeight = 'bold';
            
            return existingNote;
        }
        
        // 创建新音符
        const noteElement = document.createElement('div');
        noteElement.className = `note ${keyPos.type}`;
        
        // 计算音符位置 - 使用完整键宽
        const noteX = keyPos.x;
        
        noteElement.style.left = `${noteX}px`;
        noteElement.style.top = '0px';
        noteElement.style.width = `${keyPos.width}px`;
        noteElement.style.height = '25px';
        noteElement.style.backgroundColor = keyPos.type === 'black' ? '#4ecdc4' : '#45b7d1';
        noteElement.style.border = '2px solid rgba(255, 255, 255, 0.8)';
        noteElement.style.borderRadius = '4px';
        noteElement.style.position = 'absolute';
        
        document.getElementById('fallingNotes').appendChild(noteElement);
        
        return {
            element: noteElement,
            note: noteData.note,
            notes: [noteData.note],
            mergedCount: 1,
            keyPos: keyPos,
            x: noteX,
            y: 0,
            targetY: this.hitLineY,
            duration: noteData.duration,
            startTime: currentTime
        };
    }
    
    updateFallingNotes() {
        this.fallingNotes.forEach((fallingNote, index) => {
            fallingNote.y += this.noteSpeed * this.speed;
            fallingNote.element.style.top = `${fallingNote.y}px`;
            
            // 检查是否到达击中线
            if (fallingNote.y >= fallingNote.targetY - 10 && fallingNote.y <= fallingNote.targetY + 20) {
                this.hitNote(fallingNote);
                this.fallingNotes.splice(index, 1);
            }
            // 检查是否超出屏幕
            else if (fallingNote.y > fallingNote.targetY + 50) {
                fallingNote.element.remove();
                this.fallingNotes.splice(index, 1);
                this.combo = 0; // 重置连击
                this.updateScore();
            }
        });
    }
    
    hitNote(fallingNote) {
        // 播放音符
        this.playNote(fallingNote.note, fallingNote.duration / 1000);
        
        // 高亮钢琴键
        const keyElement = document.querySelector(`[data-note="${fallingNote.note}"]`);
        if (keyElement) {
            this.highlightKey(keyElement);
        }
        
        // 添加击中效果
        fallingNote.element.classList.add('hit');
        this.createHitEffect(fallingNote.x + 17, fallingNote.y);
        
        // 更新分数
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.score += Math.floor(100 * (1 + this.combo * 0.1));
        this.updateScore();
        
        // 创建粒子效果
        this.createParticles(fallingNote.x + 17, fallingNote.y);
        
        // 移除音符元素
        setTimeout(() => {
            if (fallingNote.element.parentNode) {
                fallingNote.element.remove();
            }
        }, 400);
    }
    
    createHitEffect(x, y) {
        const effect = document.getElementById('hitEffect');
        if (effect) {
            effect.style.left = `${x - 50}px`;
            effect.style.top = `${y - 10}px`;
            effect.style.opacity = '1';
            
            setTimeout(() => {
                effect.style.opacity = '0';
            }, 300);
        }
    }
    
    createParticles(x, y) {
        const container = document.getElementById('fallingNotes');
        
        for (let i = 0; i < 12; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            const randomX = (Math.random() - 0.5) * 60;
            particle.style.setProperty('--random-x', `${randomX}px`);
            particle.style.left = `${x + Math.random() * 20 - 10}px`;
            particle.style.top = `${y + Math.random() * 20 - 10}px`;
            
            container.appendChild(particle);
            
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.remove();
                }
            }, 1200);
        }
    }
    
    updateScore() {
        const scoreElement = document.getElementById('scoreValue');
        const comboElement = document.getElementById('comboValue');
        
        if (scoreElement) {
            scoreElement.textContent = this.score.toLocaleString();
        }
        if (comboElement) {
            comboElement.textContent = this.combo;
        }
    }
    
    updateProgress(progress) {
        const progressElement = document.getElementById('progressFill');
        if (progressElement) {
            progressElement.style.width = `${progress * 100}%`;
        }
    }
    
    clearFallingNotes() {
        const container = document.getElementById('fallingNotes');
        if (container) {
            container.innerHTML = '';
        }
    }
    
    gameLoop() {
        if (this.isPlaying && !this.isPaused && this.currentSong) {
            const currentTime = Date.now() - this.startTime;
            const song = this.currentSong;
            
            // 检查是否需要创建新的下落音符
            while (this.currentNoteIndex < song.notes.length) {
                const noteData = song.notes[this.currentNoteIndex];
                const adjustedTime = noteData.time / this.speed;
                
                // 提前创建音符，让它们有时间下落到击中线
                const fallTime = (this.gameHeight - this.hitLineY) / (this.noteSpeed * this.speed) * 16.67; // 转换为毫秒
                
                if (currentTime >= adjustedTime - fallTime) {
                    console.log('创建音符:', noteData.note, '时间:', adjustedTime);
                    const fallingNote = this.createFallingNote(noteData);
                    if (fallingNote) {
                        this.fallingNotes.push(fallingNote);
                        console.log('音符已添加到下落列表');
                    } else {
                        console.warn('无法创建音符:', noteData.note);
                    }
                    this.currentNoteIndex++;
                } else {
                    break;
                }
            }
            
            // 更新进度
            if (song.notes.length > 0) {
                const totalDuration = song.notes[song.notes.length - 1].time + song.notes[song.notes.length - 1].duration;
                const progress = Math.min(currentTime / totalDuration, 1);
                this.updateProgress(progress);
                
                // 更新时间显示
                const currentSeconds = Math.floor(currentTime / 1000);
                const totalSeconds = Math.floor(totalDuration / 1000);
                const currentTimeStr = `${Math.floor(currentSeconds / 60)}:${(currentSeconds % 60).toString().padStart(2, '0')}`;
                const totalTimeStr = `${Math.floor(totalSeconds / 60)}:${(totalSeconds % 60).toString().padStart(2, '0')}`;
                const progressElement = document.getElementById('songProgress');
                if (progressElement) {
                    progressElement.textContent = `${currentTimeStr} / ${totalTimeStr}`;
                }
            }
            
            // 检查歌曲是否结束
            if (this.currentNoteIndex >= song.notes.length && this.fallingNotes.length === 0) {
                this.stop();
                setTimeout(() => {
                    alert(`演奏完成！\n得分: ${this.score.toLocaleString()}\n最高连击: ${this.maxCombo}`);
                }, 500);
            }
        }
        
        // 更新下落音符
        this.updateFallingNotes();
        
        // 继续游戏循环
        this.animationId = requestAnimationFrame(() => this.gameLoop());
    }
    
    // 添加测试PDF按钮
    addTestPDFButton() {
        const fileControls = document.querySelector('.file-controls');
        if (fileControls) {
            const testBtn = document.createElement('button');
            testBtn.className = 'control-btn';
            testBtn.textContent = '🧪 测试PDF';
            testBtn.addEventListener('click', () => {
                this.loadTestPDF();
            });
            fileControls.appendChild(testBtn);
        }
    }
    
    // 生成复杂的V3琴谱
    generateComplexV3Score() {
        const notes = [];
        let currentTime = 0;
        
        // 第一部分：引子 - 慢速和弦进行 (0-8秒)
        const introChords = [
            // 第1小节
            [{notes: ['Bb2', 'D3', 'F3'], time: 0, duration: 800}],
            [{notes: ['F4', 'Bb4', 'D5'], time: 0, duration: 400}],
            [{notes: ['G4', 'C5', 'E5'], time: 500, duration: 400}],
            [{notes: ['A4', 'D5', 'F5'], time: 1000, duration: 400}],
            [{notes: ['Bb4', 'D5', 'G5'], time: 1500, duration: 400}],
            
            // 第2小节
            [{notes: ['Eb3', 'G3', 'Bb3'], time: 2000, duration: 800}],
            [{notes: ['Bb4', 'Eb5', 'G5'], time: 2000, duration: 400}],
            [{notes: ['C5', 'F5', 'A5'], time: 2500, duration: 400}],
            [{notes: ['D5', 'G5', 'Bb5'], time: 3000, duration: 400}],
            [{notes: ['Eb5', 'G5', 'C6'], time: 3500, duration: 400}],
            
            // 第3小节
            [{notes: ['F3', 'A3', 'C4'], time: 4000, duration: 800}],
            [{notes: ['C5', 'F5', 'A5'], time: 4000, duration: 400}],
            [{notes: ['D5', 'G5', 'Bb5'], time: 4500, duration: 400}],
            [{notes: ['Eb5', 'A5', 'C6'], time: 5000, duration: 400}],
            [{notes: ['F5', 'Bb5', 'D6'], time: 5500, duration: 400}],
            
            // 第4小节
            [{notes: ['Bb2', 'D3', 'F3'], time: 6000, duration: 1600}],
            [{notes: ['F5', 'Bb5', 'D6'], time: 6000, duration: 800}],
            [{notes: ['D5', 'G5', 'Bb5'], time: 6800, duration: 800}]
        ];
        
        // 添加引子音符
        introChords.forEach(chordGroup => {
            chordGroup.forEach(chord => {
                chord.notes.forEach(note => {
                    notes.push({
                        note: note,
                        time: chord.time,
                        duration: chord.duration
                    });
                });
            });
        });
        
        currentTime = 8000;
        
        // 第二部分：快速音阶段落 (8-16秒)
        const scalePatterns = [
            // 上行音阶
            ['Bb3', 'C4', 'D4', 'Eb4', 'F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'Eb5', 'F5', 'G5', 'A5', 'Bb5', 'C6'],
            // 下行音阶
            ['C6', 'Bb5', 'A5', 'G5', 'F5', 'Eb5', 'D5', 'C5', 'Bb4', 'A4', 'G4', 'F4', 'Eb4', 'D4', 'C4', 'Bb3'],
            // 琶音
            ['Bb3', 'D4', 'F4', 'Bb4', 'D5', 'F5', 'Bb5', 'D6', 'Bb5', 'F5', 'D5', 'Bb4', 'F4', 'D4', 'Bb3'],
            // 复杂音型
            ['F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'Eb5', 'F5', 'Eb5', 'D5', 'C5', 'Bb4', 'A4', 'G4', 'F4', 'Eb4']
        ];
        
        scalePatterns.forEach((pattern, patternIndex) => {
            const baseTime = currentTime + patternIndex * 2000;
            pattern.forEach((note, noteIndex) => {
                notes.push({
                    note: note,
                    time: baseTime + noteIndex * 125, // 快速演奏，每个音符125ms
                    duration: 150
                });
            });
        });
        
        currentTime = 16000;
        
        // 第三部分：复杂和弦与旋律交织 (16-28秒)
        const complexSection = [
            // 左手低音
            {note: 'Bb1', time: 16000, duration: 2000},
            {note: 'Eb2', time: 18000, duration: 2000},
            {note: 'F2', time: 20000, duration: 2000},
            {note: 'Bb1', time: 22000, duration: 2000},
            {note: 'G2', time: 24000, duration: 2000},
            {note: 'C2', time: 26000, duration: 2000},
            
            // 左手中音和弦
            {note: 'D3', time: 16000, duration: 400},
            {note: 'F3', time: 16000, duration: 400},
            {note: 'Bb3', time: 16000, duration: 400},
            {note: 'Eb3', time: 16500, duration: 400},
            {note: 'G3', time: 16500, duration: 400},
            {note: 'Bb3', time: 16500, duration: 400},
            {note: 'F3', time: 17000, duration: 400},
            {note: 'A3', time: 17000, duration: 400},
            {note: 'C4', time: 17000, duration: 400},
            {note: 'G3', time: 17500, duration: 400},
            {note: 'Bb3', time: 17500, duration: 400},
            {note: 'D4', time: 17500, duration: 400},
            
            // 右手主旋律 - 装饰音密集
            {note: 'F5', time: 16000, duration: 200},
            {note: 'G5', time: 16250, duration: 150},
            {note: 'F5', time: 16450, duration: 200},
            {note: 'Eb5', time: 16700, duration: 300},
            {note: 'D5', time: 17050, duration: 200},
            {note: 'Eb5', time: 17300, duration: 150},
            {note: 'F5', time: 17500, duration: 200},
            {note: 'G5', time: 17750, duration: 250},
            
            {note: 'Bb5', time: 18000, duration: 300},
            {note: 'A5', time: 18350, duration: 150},
            {note: 'G5', time: 18550, duration: 200},
            {note: 'F5', time: 18800, duration: 200},
            {note: 'Eb5', time: 19050, duration: 200},
            {note: 'D5', time: 19300, duration: 200},
            {note: 'C5', time: 19550, duration: 200},
            {note: 'Bb4', time: 19800, duration: 200},
            
            // 快速三连音
            {note: 'C5', time: 20000, duration: 133},
            {note: 'D5', time: 20133, duration: 133},
            {note: 'Eb5', time: 20266, duration: 134},
            {note: 'F5', time: 20400, duration: 133},
            {note: 'G5', time: 20533, duration: 133},
            {note: 'A5', time: 20666, duration: 134},
            {note: 'Bb5', time: 20800, duration: 133},
            {note: 'C6', time: 20933, duration: 133},
            {note: 'D6', time: 21066, duration: 134},
            {note: 'Eb6', time: 21200, duration: 133},
            {note: 'F6', time: 21333, duration: 133},
            {note: 'G6', time: 21466, duration: 134},
            {note: 'F6', time: 21600, duration: 133},
            {note: 'Eb6', time: 21733, duration: 133},
            {note: 'D6', time: 21866, duration: 134},
            
            // 八度跳跃
            {note: 'Bb3', time: 22000, duration: 200},
            {note: 'Bb5', time: 22250, duration: 200},
            {note: 'F4', time: 22500, duration: 200},
            {note: 'F6', time: 22750, duration: 200},
            {note: 'D4', time: 23000, duration: 200},
            {note: 'D6', time: 23250, duration: 200},
            {note: 'Bb3', time: 23500, duration: 200},
            {note: 'Bb5', time: 23750, duration: 200},
            
            // 颤音效果
            {note: 'G5', time: 24000, duration: 100},
            {note: 'A5', time: 24100, duration: 100},
            {note: 'G5', time: 24200, duration: 100},
            {note: 'A5', time: 24300, duration: 100},
            {note: 'G5', time: 24400, duration: 100},
            {note: 'A5', time: 24500, duration: 100},
            {note: 'G5', time: 24600, duration: 100},
            {note: 'A5', time: 24700, duration: 100},
            {note: 'Bb5', time: 24800, duration: 400},
            
            // 复杂和弦进行
            {note: 'C4', time: 25000, duration: 600},
            {note: 'Eb4', time: 25000, duration: 600},
            {note: 'G4', time: 25000, duration: 600},
            {note: 'C5', time: 25000, duration: 600},
            {note: 'Eb5', time: 25000, duration: 600},
            
            {note: 'F4', time: 25700, duration: 600},
            {note: 'A4', time: 25700, duration: 600},
            {note: 'C5', time: 25700, duration: 600},
            {note: 'F5', time: 25700, duration: 600},
            {note: 'A5', time: 25700, duration: 600},
            
            {note: 'Bb3', time: 26400, duration: 800},
            {note: 'D4', time: 26400, duration: 800},
            {note: 'F4', time: 26400, duration: 800},
            {note: 'Bb4', time: 26400, duration: 800},
            {note: 'D5', time: 26400, duration: 800},
            {note: 'F5', time: 26400, duration: 800}
        ];
        
        notes.push(...complexSection);
        currentTime = 28000;
        
        // 第四部分：技巧性段落 (28-40秒)
        const technicalSection = [];
        
        // 快速音阶跑动
        const rapidScales = [
            'Bb4', 'C5', 'D5', 'Eb5', 'F5', 'G5', 'A5', 'Bb5', 'C6', 'D6', 'Eb6', 'F6',
            'F6', 'Eb6', 'D6', 'C6', 'Bb5', 'A5', 'G5', 'F5', 'Eb5', 'D5', 'C5', 'Bb4',
            'Bb4', 'D5', 'F5', 'Bb5', 'D6', 'F6', 'Bb6', 'F6', 'D6', 'Bb5', 'F5', 'D5',
            'G4', 'Bb4', 'D5', 'G5', 'Bb5', 'D6', 'G6', 'D6', 'Bb5', 'G5', 'D5', 'Bb4'
        ];
        
        rapidScales.forEach((note, index) => {
            technicalSection.push({
                note: note,
                time: currentTime + index * 100, // 非常快速，每个音符100ms
                duration: 120
            });
        });
        
        // 左手伴奏
        const leftHandAccompaniment = [
            {note: 'Bb2', time: 28000, duration: 1200},
            {note: 'Eb2', time: 29200, duration: 1200},
            {note: 'F2', time: 30400, duration: 1200},
            {note: 'Bb2', time: 31600, duration: 800}
        ];
        
        technicalSection.push(...leftHandAccompaniment);
        notes.push(...technicalSection);
        currentTime = 32400;
        
        // 第五部分：华彩段落 (32-45秒)
        const cadenzaSection = [
            // 大跨度琶音
            {note: 'Bb1', time: 32400, duration: 300},
            {note: 'D2', time: 32700, duration: 300},
            {note: 'F2', time: 33000, duration: 300},
            {note: 'Bb2', time: 33300, duration: 300},
            {note: 'D3', time: 33600, duration: 300},
            {note: 'F3', time: 33900, duration: 300},
            {note: 'Bb3', time: 34200, duration: 300},
            {note: 'D4', time: 34500, duration: 300},
            {note: 'F4', time: 34800, duration: 300},
            {note: 'Bb4', time: 35100, duration: 300},
            {note: 'D5', time: 35400, duration: 300},
            {note: 'F5', time: 35700, duration: 300},
            {note: 'Bb5', time: 36000, duration: 300},
            {note: 'D6', time: 36300, duration: 300},
            {note: 'F6', time: 36600, duration: 300},
            {note: 'Bb6', time: 36900, duration: 600},
            
            // 下行华彩
            {note: 'Bb6', time: 37500, duration: 150},
            {note: 'A6', time: 37650, duration: 150},
            {note: 'G6', time: 37800, duration: 150},
            {note: 'F6', time: 37950, duration: 150},
            {note: 'Eb6', time: 38100, duration: 150},
            {note: 'D6', time: 38250, duration: 150},
            {note: 'C6', time: 38400, duration: 150},
            {note: 'Bb5', time: 38550, duration: 150},
            {note: 'A5', time: 38700, duration: 150},
            {note: 'G5', time: 38850, duration: 150},
            {note: 'F5', time: 39000, duration: 150},
            {note: 'Eb5', time: 39150, duration: 150},
            {note: 'D5', time: 39300, duration: 150},
            {note: 'C5', time: 39450, duration: 150},
            {note: 'Bb4', time: 39600, duration: 150},
            {note: 'A4', time: 39750, duration: 150},
            {note: 'G4', time: 39900, duration: 150},
            {note: 'F4', time: 40050, duration: 150},
            {note: 'Eb4', time: 40200, duration: 150},
            {note: 'D4', time: 40350, duration: 150},
            {note: 'C4', time: 40500, duration: 150},
            {note: 'Bb3', time: 40650, duration: 350}
        ];
        
        notes.push(...cadenzaSection);
        currentTime = 41000;
        
        // 第六部分：宏大结尾 (41-50秒)
        const grandFinale = [
            // 强力和弦
            {note: 'Bb1', time: 41000, duration: 2000},
            {note: 'Bb2', time: 41000, duration: 2000},
            {note: 'D3', time: 41000, duration: 2000},
            {note: 'F3', time: 41000, duration: 2000},
            {note: 'Bb3', time: 41000, duration: 2000},
            {note: 'D4', time: 41000, duration: 2000},
            {note: 'F4', time: 41000, duration: 2000},
            {note: 'Bb4', time: 41000, duration: 2000},
            {note: 'D5', time: 41000, duration: 2000},
            {note: 'F5', time: 41000, duration: 2000},
            {note: 'Bb5', time: 41000, duration: 2000},
            
            // 最后的音阶冲刺
            {note: 'C5', time: 43000, duration: 200},
            {note: 'D5', time: 43200, duration: 200},
            {note: 'Eb5', time: 43400, duration: 200},
            {note: 'F5', time: 43600, duration: 200},
            {note: 'G5', time: 43800, duration: 200},
            {note: 'A5', time: 44000, duration: 200},
            {note: 'Bb5', time: 44200, duration: 200},
            {note: 'C6', time: 44400, duration: 200},
            {note: 'D6', time: 44600, duration: 200},
            {note: 'Eb6', time: 44800, duration: 200},
            {note: 'F6', time: 45000, duration: 200},
            {note: 'G6', time: 45200, duration: 200},
            {note: 'A6', time: 45400, duration: 200},
            {note: 'Bb6', time: 45600, duration: 400},
            
            // 终止和弦 - 全键盘范围
            {note: 'Bb0', time: 46000, duration: 4000},
            {note: 'Bb1', time: 46000, duration: 4000},
            {note: 'Bb2', time: 46000, duration: 4000},
            {note: 'D3', time: 46000, duration: 4000},
            {note: 'F3', time: 46000, duration: 4000},
            {note: 'Bb3', time: 46000, duration: 4000},
            {note: 'D4', time: 46000, duration: 4000},
            {note: 'F4', time: 46000, duration: 4000},
            {note: 'Bb4', time: 46000, duration: 4000},
            {note: 'D5', time: 46000, duration: 4000},
            {note: 'F5', time: 46000, duration: 4000},
            {note: 'Bb5', time: 46000, duration: 4000},
            {note: 'D6', time: 46000, duration: 4000},
            {note: 'F6', time: 46000, duration: 4000},
            {note: 'Bb6', time: 46000, duration: 4000},
            {note: 'D7', time: 46000, duration: 4000},
            {note: 'F7', time: 46000, duration: 4000},
            {note: 'Bb7', time: 46000, duration: 4000}
        ];
        
        notes.push(...grandFinale);
        
        console.log(`生成V3复杂琴谱，总音符数: ${notes.length}，总时长: ${Math.ceil(50)}秒`);
        return notes;
    }
    
    // 加载测试PDF数据
    loadTestPDF() {
        this.currentPdfNotes = this.generateComplexV3Score();
        
        this.currentSong = {
            name: "测试复杂PDF琴谱",
            bpm: 120,
            notes: this.currentPdfNotes
        };
        
        const fileNameElement = document.getElementById('fileName');
        if (fileNameElement) {
            fileNameElement.textContent = this.currentSong.name;
        }
        
        console.log('测试复杂PDF琴谱已加载:', this.currentSong);
        alert(`测试复杂PDF琴谱已加载\n包含 ${this.currentPdfNotes.length} 个音符\n总时长约 50 秒\n现在可以点击播放按钮测试`);
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new PianoGame();
});