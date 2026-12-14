#!/usr/bin/env python3
"""
Measure audio durations and generate LINES array with correct timestamps.
Also generates cues.json for sound effects.
"""
import json
import wave
import sys
import os

VOICE_DIR = "/root/para-stili/stories/dieselgate/voice/satir"
LINES_JSON = "/root/para-stili/stories/dieselgate/voice/satirlar.json"
STORY_JS = "/root/para-stili/stories/dieselgate/story.js"

def get_wav_duration(path):
    try:
        with wave.open(path, 'rb') as w:
            frames = w.getnframes()
            rate = w.getframerate()
            return frames / float(rate)
    except Exception as e:
        print(f"Error reading {path}: {e}")
        return 0

def main():
    with open(LINES_JSON) as f:
        lines = json.load(f)
    
    # Measure each audio file
    line_durations = {}
    for line in lines:
        line_id = line['id']
        path = os.path.join(VOICE_DIR, f"{line_id}.wav")
        dur = get_wav_duration(path)
        line_durations[line_id] = dur
        print(f"{line_id}: {dur:.2f}s")
    
    # Build LINES array with timestamps
    LINES = []
    current_time = 0.3  # start at 0.3s
    
    for line in lines:
        line_id = line['id']
        dur = line_durations.get(line_id, 0)
        LINES.append([line_id, round(current_time, 2)])
        # Add 0.3s gap between lines
        current_time += dur + 0.3
    
    print("\nGenerated LINES:")
    for l in LINES:
        print(f"  {l}")
    
    # Update story.js
    with open(STORY_JS) as f:
        content = f.read()
    
    # Replace LINES array
    lines_str = '[' + ',\n  '.join([f"['{l[0]}', {l[1]}]" for l in LINES]) + ']'
    
    import re
    content = re.sub(r'export const LINES = \[[\s\S]*?\];', f'export const LINES = {lines_str};', content)
    
    # Also update DUR to match the end of the last audio + some buffer
    last_end = LINES[-1][1] + line_durations.get(LINES[-1][0], 0) + 1.0
    # But we also have visual content after last line, so use a reasonable value
    total_dur = max(68.0, last_end + 5)
    
    content = re.sub(r'export const DUR = [\d.]+;', f'export const DUR = {total_dur:.1f};', content)
    
    # Update QUIET to match the section card timing
    # Section card 1 is at 42-44.5, section card 2 at 60-62
    # Keep existing QUIET
    
    with open(STORY_JS, 'w') as f:
        f.write(content)
    
    print(f"\nUpdated story.js with DUR = {total_dur:.1f}")
    
    # Generate cues.json for sound effects
    cues = []
    for line in lines:
        line_id = line['id']
        start = next((l[1] for l in LINES if l[0] == line_id), 0)
        cues.append({"t": start, "k": "tik"})  # subtle tick at each line start
    
    # Add specific sound effects at key moments
    cues.extend([
        {"t": 0.3, "k": "parilti"},  # ECU glow at start
        {"t": 3.5, "k": "saat"},     # Test equipment
        {"t": 7.5, "k": "kagit"},    # Card flip
        {"t": 13.5, "k": "kapi"},    # Sketch scene start
        {"t": 21.5, "k": "muhur"},   # Bill amount reveal
        {"t": 42.0, "k": "muhur"},   # Section card 1
        {"t": 44.5, "k": "parilti"}, # ECU closeup
        {"t": 54.5, "k": "ruzgar"},  # Driving scene
        {"t": 60.0, "k": "muhur"},   # Section card 2
        {"t": 62.0, "k": "kagit"},   # Court scene
    ])
    
    with open("/root/para-stili/stories/dieselgate/audio/cues.json", 'w') as f:
        json.dump(cues, f, indent=2)
    
    print(f"Generated cues.json with {len(cues)} cues")

if __name__ == '__main__':
    main()