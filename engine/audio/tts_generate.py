#!/usr/bin/env python3
"""
Generate TTS audio files for all narration lines using Piper TTS.
Uses en_US-lessac-medium: deep, professional male English voice.
"""
import json
import subprocess
import sys
import os
from pathlib import Path

VOICE_MODEL = "/root/para-stili/voices/en_US-lessac-medium.onnx"
VOICE_CONFIG = "/root/para-stili/voices/en_US-lessac-medium.onnx.json"
LINES_JSON = "/root/para-stili/stories/dieselgate/voice/satirlar.json"
OUTPUT_DIR = "/root/para-stili/stories/dieselgate/voice/satir"

def main():
    # Load lines
    with open(LINES_JSON) as f:
        lines = json.load(f)
    
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    print(f"Generating TTS for {len(lines)} lines using Piper TTS (en_US-lessac-medium)...")
    
    for line in lines:
        line_id = line['id']
        text = line['text']
        speaker = line.get('kim', 'anlatıcı')
        
        output_path = os.path.join(OUTPUT_DIR, f"{line_id}.wav")
        
        # Skip if already exists
        if os.path.exists(output_path):
            print(f"  {line_id}: already exists, skipping")
            continue
        
        # Adjust text for TTS - replace Turkish characters, adjust numbers
        tts_text = text.replace('ı', 'i').replace('ğ', 'g').replace('ü', 'u').replace('ş', 's').replace('ö', 'o').replace('ç', 'c')
        tts_text = tts_text.replace('İ', 'I')
        
        print(f"  {line_id} ({speaker}): \"{text[:60]}...\"")
        
        # Run piper TTS
        try:
            result = subprocess.run([
                'piper',
                '--model', VOICE_MODEL,
                '--config', VOICE_CONFIG,
                '--output_file', output_path,
                '--length_scale', '1.0',  # normal speed
                '--noise_scale', '0.333',
                '--noise_w', '0.333',
            ], input=tts_text, text=True, capture_output=True, timeout=30)
            
            if result.returncode != 0:
                print(f"    ERROR: {result.stderr}")
            else:
                print(f"    OK -> {output_path}")
        except subprocess.TimeoutExpired:
            print(f"    TIMEOUT")
        except Exception as e:
            print(f"    EXCEPTION: {e}")
    
    # Verify all files
    print("\nVerifying generated files...")
    missing = []
    for line in lines:
        line_id = line['id']
        output_path = os.path.join(OUTPUT_DIR, f"{line_id}.wav")
        if os.path.exists(output_path):
            size = os.path.getsize(output_path)
            print(f"  {line_id}: {size} bytes")
        else:
            print(f"  {line_id}: MISSING!")
            missing.append(line_id)
    
    if missing:
        print(f"\nWARNING: {len(missing)} files missing: {missing}")
        return 1
    else:
        print("\nAll TTS files generated successfully!")
        return 0

if __name__ == '__main__':
    sys.exit(main())