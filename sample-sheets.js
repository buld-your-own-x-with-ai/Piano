// 示例琴谱数据
const SAMPLE_SHEETS = {
    canon: {
        name: "卡农",
        bpm: 80,
        notes: [
            // 主旋律
            {note: 'D4', time: 0, duration: 1000},
            {note: 'A3', time: 1000, duration: 1000},
            {note: 'B3', time: 2000, duration: 1000},
            {note: 'F#3', time: 3000, duration: 1000},
            {note: 'G3', time: 4000, duration: 1000},
            {note: 'D3', time: 5000, duration: 1000},
            {note: 'G3', time: 6000, duration: 1000},
            {note: 'A3', time: 7000, duration: 1000},
            
            // 第二段
            {note: 'D4', time: 8000, duration: 500},
            {note: 'F#4', time: 8500, duration: 500},
            {note: 'A4', time: 9000, duration: 1000},
            {note: 'G4', time: 10000, duration: 500},
            {note: 'F#4', time: 10500, duration: 500},
            {note: 'G4', time: 11000, duration: 1000},
            {note: 'F#4', time: 12000, duration: 500},
            {note: 'E4', time: 12500, duration: 500},
            {note: 'F#4', time: 13000, duration: 500},
            {note: 'D4', time: 13500, duration: 500},
            {note: 'E4', time: 14000, duration: 1000},
            {note: 'A3', time: 15000, duration: 1000}
        ]
    },
    
    moonlight: {
        name: "月光奏鸣曲",
        bpm: 60,
        notes: [
            {note: 'C#4', time: 0, duration: 1500},
            {note: 'D#4', time: 1500, duration: 500},
            {note: 'E4', time: 2000, duration: 1000},
            {note: 'C#4', time: 3000, duration: 1000},
            {note: 'E4', time: 4000, duration: 500},
            {note: 'D#4', time: 4500, duration: 500},
            {note: 'C#4', time: 5000, duration: 2000},
            
            {note: 'B3', time: 7000, duration: 1500},
            {note: 'C#4', time: 8500, duration: 500},
            {note: 'D#4', time: 9000, duration: 1000},
            {note: 'B3', time: 10000, duration: 1000},
            {note: 'D#4', time: 11000, duration: 500},
            {note: 'C#4', time: 11500, duration: 500},
            {note: 'B3', time: 12000, duration: 2000}
        ]
    },
    
    fur_elise: {
        name: "致爱丽丝",
        bpm: 120,
        notes: [
            {note: 'E5', time: 0, duration: 250},
            {note: 'D#5', time: 250, duration: 250},
            {note: 'E5', time: 500, duration: 250},
            {note: 'D#5', time: 750, duration: 250},
            {note: 'E5', time: 1000, duration: 250},
            {note: 'B4', time: 1250, duration: 250},
            {note: 'D5', time: 1500, duration: 250},
            {note: 'C5', time: 1750, duration: 250},
            {note: 'A4', time: 2000, duration: 750},
            
            {note: 'C4', time: 3000, duration: 250},
            {note: 'E4', time: 3250, duration: 250},
            {note: 'A4', time: 3500, duration: 250},
            {note: 'B4', time: 3750, duration: 750},
            
            {note: 'E4', time: 4750, duration: 250},
            {note: 'G#4', time: 5000, duration: 250},
            {note: 'B4', time: 5250, duration: 250},
            {note: 'C5', time: 5500, duration: 750}
        ]
    },
    
    chopsticks: {
        name: "筷子舞曲",
        bpm: 140,
        notes: [
            // 右手
            {note: 'G4', time: 0, duration: 500},
            {note: 'G4', time: 500, duration: 500},
            {note: 'A4', time: 1000, duration: 500},
            {note: 'A4', time: 1500, duration: 500},
            {note: 'B4', time: 2000, duration: 500},
            {note: 'B4', time: 2500, duration: 500},
            {note: 'C5', time: 3000, duration: 1000},
            
            // 左手伴奏
            {note: 'C3', time: 0, duration: 1000},
            {note: 'F3', time: 1000, duration: 1000},
            {note: 'G3', time: 2000, duration: 1000},
            {note: 'C3', time: 3000, duration: 1000},
            
            // 重复段落
            {note: 'B4', time: 4000, duration: 500},
            {note: 'B4', time: 4500, duration: 500},
            {note: 'A4', time: 5000, duration: 500},
            {note: 'A4', time: 5500, duration: 500},
            {note: 'G4', time: 6000, duration: 500},
            {note: 'G4', time: 6500, duration: 500},
            {note: 'F4', time: 7000, duration: 1000}
        ]
    }
};

// 将示例琴谱添加到全局作用域
window.SAMPLE_SHEETS = SAMPLE_SHEETS;