#!/usr/bin/env python3
import sys
import json
import numpy as np
import wave
import struct
import os
import subprocess

def read_wav(path):
    with wave.open(path, 'rb') as w:
        nch = w.getnchannels()
        sr = w.getframerate()
        nframes = w.getnframes()
        data = w.readframes(nframes)
        fmt = '<' + 'h' * nframes * nch
        samples = np.array(struct.unpack(fmt, data), dtype=np.float32) / 32768.0
        if nch == 2:
            samples = samples.reshape(-1, 2).mean(axis=1)
    return samples, sr

def write_wav(path, samples, sr=48000):
    samples = np.clip(samples, -1, 1)
    data = struct.pack('<' + 'h' * len(samples), *(int(s * 32767) for s in samples))
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(data)

def rubberband(pitch, infile, outfile):
    subprocess.run(['rubberband', '-p', str(pitch), infile, outfile], check=True)

def synthesize_tone(freq, dur, sr, env='sine'):
    n = int(dur * sr)
    t = np.arange(n) / sr
    if env == 'sine':
        wave = np.sin(2 * np.pi * freq * t)
    elif env == 'square':
        wave = np.sign(np.sin(2 * np.pi * freq * t))
    elif env == 'noise':
        wave = np.random.uniform(-1, 1, n)
    else:
        wave = np.sin(2 * np.pi * freq * t)
    attack = min(int(0.01 * sr), n // 3)
    release = min(int(0.05 * sr), n // 3)
    env_arr = np.ones(n)
    if attack > 0:
        env_arr[:attack] = np.linspace(0, 1, attack)
    if release > 0:
        env_arr[-release:] = np.linspace(1, 0, release)
    return wave * env_arr

def mix_story(story_dir):
    lines_path = os.path.join(story_dir, 'voice', 'satirlar.json')
    if not os.path.exists(lines_path):
        print('No satirlar.json, creating silent mix')
        return np.zeros(48000 * 10)
    with open(lines_path) as f:
        lines = json.load(f)

    ses_json = os.path.join(story_dir, 'voice', 'ses.json')
    pitch_map = {}
    if os.path.exists(ses_json):
        with open(ses_json) as f:
            ses = json.load(f)
        pitch_map = ses.get('perde', {})

    story_js = os.path.join(story_dir, 'story.js')
    LINES = []
    if os.path.exists(story_js):
        with open(story_js) as f:
            content = f.read()
        import re
        m = re.search(r'export const LINES\s*=\s*(\[.*?\]);', content, re.DOTALL)
        if m:
            LINES = eval(m.group(1))

    sr = 48000
    total_dur = 0
    for _, start in LINES:
        total_dur = max(total_dur, start + 10)
    mix = np.zeros(int(total_dur * sr))

    for line_id, start in LINES:
        wav_path = os.path.join(story_dir, 'voice', 'satir', f'{line_id}.wav')
        if not os.path.exists(wav_path):
            print(f'Missing: {wav_path}')
            continue
        samples, file_sr = read_wav(wav_path)
        if file_sr != sr:
            ratio = sr / file_sr
            idx = np.arange(len(samples)) * ratio
            samples = np.interp(idx, np.arange(len(samples)), samples)
        speaker = None
        for L in lines:
            if L['id'] == line_id:
                speaker = L.get('kim', 'anlatıcı')
                break
        pitch = pitch_map.get(speaker, 1.0)
        if pitch != 1.0:
            tmp_in = wav_path + '.tmp.wav'
            tmp_out = wav_path + '.pitched.wav'
            import shutil
            shutil.copy(wav_path, tmp_in)
            rubberband(pitch, tmp_in, tmp_out)
            samples, _ = read_wav(tmp_out)
            os.remove(tmp_in)
            os.remove(tmp_out)
        offset = int(start * sr)
        end = offset + len(samples)
        if end > len(mix):
            mix = np.pad(mix, (0, end - len(mix)))
        mix[offset:end] += samples

    cues_path = os.path.join(story_dir, 'audio', 'cues.json')
    if os.path.exists(cues_path):
        with open(cues_path) as f:
            cues = json.load(f)
        for cue in cues:
            t = cue.get('t', 0)
            k = cue.get('k', '')
            dur = cue.get('dur', 0.1)
            g = cue.get('g', 1.0)
            offset = int(t * sr)
            if k == 'muhur':
                s = synthesize_tone(180, 0.3, sr) * 0.5
            elif k == 'kagit':
                s = synthesize_tone(800, 0.05, sr, 'noise') * 0.3
            elif k == 'tebesir':
                s = synthesize_tone(400, 0.1, sr) * 0.4
            elif k == 'kalem':
                s = synthesize_tone(1200, dur, sr, 'square') * 0.2
            elif k == 'saat':
                s = synthesize_tone(1000, 0.03, sr) * 0.6
            elif k == 'kapi':
                s = synthesize_tone(150, 0.2, sr) * 0.5
            elif k == 'cam':
                s = synthesize_tone(2000, 0.1, sr) * 0.4
            elif k == 'parilti':
                s = synthesize_tone(600, 0.5, sr) * 0.3
            elif k == 'sonme':
                s = synthesize_tone(400, 1.0, sr) * 0.2
            elif k == 'kalabalik':
                s = np.random.uniform(-1, 1, int(dur * sr)) * 0.05 * g
            elif k == 'el':
                s = synthesize_tone(200, 0.05, sr, 'noise') * 0.4
            elif k == 'adim':
                s = synthesize_tone(100, 0.1, sr) * 0.3
            elif k == 'ruzgar':
                s = np.random.uniform(-1, 1, int(dur * sr)) * 0.1 * g
            elif k == 'tik':
                s = synthesize_tone(1500, 0.02, sr) * 0.3
            else:
                continue
            end = offset + len(s)
            if end > len(mix):
                mix = np.pad(mix, (0, end - len(mix)))
            mix[offset:end] += s

    quiet_path = os.path.join(story_dir, 'audio', 'quiet.json')
    if os.path.exists(quiet_path):
        with open(quiet_path) as f:
            quiets = json.load(f)
        for start, end, db in quiets:
            s = int(start * sr)
            e = int(end * sr)
            gain = 10 ** (db / 20)
            mix[s:e] *= gain

    musik_path = os.path.join(story_dir, 'audio', 'muzik.py')
    if os.path.exists(musik_path):
        import importlib.util
        spec = importlib.util.spec_from_file_location('muzik', musik_path)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        music = mod.build(LINES, {})
        if len(music) > len(mix):
            mix = np.pad(mix, (0, len(music) - len(mix)))
        mix[:len(music)] += music * 0.15

    target_lufs = -14.5
    rms = np.sqrt(np.mean(mix ** 2))
    current_lufs = -0.691 + 20 * np.log10(rms + 1e-10)
    gain = 10 ** ((target_lufs - current_lufs) / 20)
    mix *= gain

    peak = np.max(np.abs(mix))
    if peak > 0.707:
        mix *= 0.707 / peak

    out_path = os.path.join(story_dir, 'audio', 'mix.wav')
    write_wav(out_path, mix)
    print(f'Mixed to {out_path} ({len(mix)/sr:.1f}s)')
    return mix

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print('Usage: python mix.py <story_dir>')
        sys.exit(1)
    mix_story(sys.argv[1])