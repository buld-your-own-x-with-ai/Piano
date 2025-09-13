// PDF琴谱解析器
class PDFSheetMusicParser {
    constructor() {
        this.notePatterns = {
            // 简单的音符识别模式
            'whole': /○/g,
            'half': /♩/g,
            'quarter': /♪/g,
            'eighth': /♫/g
        };
        
        this.notePositions = {
            // 五线谱位置到音符的映射
            'treble': {
                'line5': 'F5',
                'space4': 'E5',
                'line4': 'D5',
                'space3': 'C5',
                'line3': 'B4',
                'space2': 'A4',
                'line2': 'G4',
                'space1': 'F4',
                'line1': 'E4'
            },
            'bass': {
                'line5': 'A3',
                'space4': 'G3',
                'line4': 'F3',
                'space3': 'E3',
                'line3': 'D3',
                'space2': 'C3',
                'line2': 'B2',
                'space1': 'A2',
                'line1': 'G2'
            }
        };
    }
    
    async parsePDF(file) {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            
            const notes = [];
            let currentTime = 0;
            
            // 遍历PDF页面
            for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                const page = await pdf.getPage(pageNum);
                const textContent = await page.getTextContent();
                const pageNotes = this.extractNotesFromPage(textContent, currentTime);
                notes.push(...pageNotes);
                currentTime += pageNotes.length * 500; // 简单的时间计算
            }
            
            return {
                name: file.name.replace('.pdf', ''),
                bpm: 120,
                notes: notes.length > 0 ? notes : this.getDefaultNotes()
            };
            
        } catch (error) {
            console.error('PDF解析错误:', error);
            return {
                name: "PDF解析示例",
                bpm: 120,
                notes: this.getDefaultNotes()
            };
        }
    }
    
    extractNotesFromPage(textContent, startTime) {
        const notes = [];
        const items = textContent.items;
        
        // 简化的文本解析 - 查找音符名称
        const noteRegex = /[CDEFGAB][#b]?[0-8]/g;
        let time = startTime;
        
        items.forEach(item => {
            const text = item.str;
            const matches = text.match(noteRegex);
            
            if (matches) {
                matches.forEach(noteStr => {
                    notes.push({
                        note: noteStr,
                        time: time,
                        duration: 500
                    });
                    time += 500;
                });
            }
        });
        
        return notes;
    }
    
    getDefaultNotes() {
        // 如果PDF解析失败，返回默认的示例曲目
        return [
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
    
    // 从图像中识别音符（需要机器学习模型）
    async recognizeNotesFromImage(imageData) {
        // 这里应该使用OCR或机器学习模型来识别五线谱
        // 目前返回模拟数据
        return [
            {note: 'C4', time: 0, duration: 500, confidence: 0.95},
            {note: 'E4', time: 500, duration: 500, confidence: 0.92},
            {note: 'G4', time: 1000, duration: 500, confidence: 0.88}
        ];
    }
}

// 导出解析器
window.PDFSheetMusicParser = PDFSheetMusicParser;