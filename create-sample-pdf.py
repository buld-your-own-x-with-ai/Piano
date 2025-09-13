#!/usr/bin/env python3
"""
创建示例PDF琴谱文件
"""
from reportlab.lib.pagesizes import letter, A4
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch
import os

def create_sample_sheet_music():
    """创建一个简单的示例琴谱PDF"""
    filename = "sample-sheet-music.pdf"
    c = canvas.Canvas(filename, pagesize=A4)
    width, height = A4
    
    # 标题
    c.setFont("Helvetica-Bold", 24)
    c.drawCentredText(width/2, height - 50, "小星星 - 示例琴谱")
    
    # 五线谱线条
    staff_y = height - 150
    staff_width = width - 100
    staff_left = 50
    
    # 画五线谱
    c.setLineWidth(1)
    for i in range(5):
        y = staff_y - i * 15
        c.line(staff_left, y, staff_left + staff_width, y)
    
    # 高音谱号 (简化表示)
    c.setFont("Helvetica", 20)
    c.drawString(staff_left + 10, staff_y - 30, "𝄞")
    
    # 音符位置和名称
    notes = [
        ("C4", staff_left + 80, staff_y - 75),   # 下加一线
        ("C4", staff_left + 120, staff_y - 75),
        ("G4", staff_left + 160, staff_y - 45),  # 第二线
        ("G4", staff_left + 200, staff_y - 45),
        ("A4", staff_left + 240, staff_y - 37.5), # 第二间
        ("A4", staff_left + 280, staff_y - 37.5),
        ("G4", staff_left + 320, staff_y - 45),  # 第二线 (全音符)
    ]
    
    # 画音符
    c.setFont("Helvetica", 16)
    for note_name, x, y in notes:
        if note_name == "G4" and x == staff_left + 320:
            # 全音符
            c.circle(x, y, 8, fill=0)
        else:
            # 四分音符
            c.circle(x, y, 6, fill=1)
            if y < staff_y - 60:  # 需要符干
                c.line(x + 6, y, x + 6, y + 30)
    
    # 添加音符名称标注
    c.setFont("Helvetica", 10)
    for note_name, x, y in notes:
        c.drawCentredText(x, y - 25, note_name)
    
    # 添加文本说明
    c.setFont("Helvetica", 12)
    text_y = staff_y - 150
    c.drawString(50, text_y, "这是一个示例琴谱文件，包含以下音符:")
    c.drawString(50, text_y - 20, "C4 C4 G4 G4 A4 A4 G4")
    c.drawString(50, text_y - 40, "上传此PDF文件到钢琴游戏中进行演奏")
    
    # 第二段
    staff_y2 = staff_y - 200
    
    # 画第二段五线谱
    for i in range(5):
        y = staff_y2 - i * 15
        c.line(staff_left, y, staff_left + staff_width, y)
    
    c.drawString(staff_left + 10, staff_y2 - 30, "𝄞")
    
    # 第二段音符
    notes2 = [
        ("F4", staff_left + 80, staff_y2 - 52.5),  # 第一间
        ("F4", staff_left + 120, staff_y2 - 52.5),
        ("E4", staff_left + 160, staff_y2 - 60),   # 第一线
        ("E4", staff_left + 200, staff_y2 - 60),
        ("D4", staff_left + 240, staff_y2 - 67.5), # 下第一间
        ("D4", staff_left + 280, staff_y2 - 67.5),
        ("C4", staff_left + 320, staff_y2 - 75),   # 下加一线 (全音符)
    ]
    
    # 画第二段音符
    for note_name, x, y in notes2:
        if note_name == "C4" and x == staff_left + 320:
            # 全音符
            c.circle(x, y, 8, fill=0)
        else:
            # 四分音符
            c.circle(x, y, 6, fill=1)
            if y < staff_y2 - 60:  # 需要符干
                c.line(x + 6, y, x + 6, y + 30)
    
    # 添加第二段音符名称标注
    c.setFont("Helvetica", 10)
    for note_name, x, y in notes2:
        c.drawCentredText(x, y - 25, note_name)
    
    c.save()
    print(f"示例琴谱PDF已创建: {filename}")
    return filename

if __name__ == "__main__":
    try:
        create_sample_sheet_music()
    except ImportError:
        print("需要安装 reportlab 库:")
        print("pip install reportlab")
    except Exception as e:
        print(f"创建PDF时出错: {e}")
        # 创建一个简单的文本文件作为替代
        with open("sample-notes.txt", "w", encoding="utf-8") as f:
            f.write("小星星琴谱\n")
            f.write("C4 C4 G4 G4 A4 A4 G4\n")
            f.write("F4 F4 E4 E4 D4 D4 C4\n")
        print("已创建文本版本的琴谱: sample-notes.txt")