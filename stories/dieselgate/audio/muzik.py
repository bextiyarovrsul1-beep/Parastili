import numpy as np

def build(LINES, cfg):
    sr = 48000
    total_dur = 70
    t = np.arange(int(total_dur * sr)) / sr
    music = np.zeros_like(t)

    def section(start, end, freq, amp, env='sine'):
        mask = (t >= start) & (t < end)
        if env == 'sine':
            wave = np.sin(2 * np.pi * freq * t)
        elif env == 'pulse':
            wave = np.sign(np.sin(2 * np.pi * freq * t))
        elif env == 'noise':
            wave = np.random.uniform(-1, 1, len(t))
        else:
            wave = np.sin(2 * np.pi * freq * t)
        attack = int(0.5 * sr)
        release = int(1.0 * sr)
        env_arr = np.ones_like(wave)
        env_arr[:attack] = np.linspace(0, 1, attack)
        env_arr[-release:] = np.linspace(1, 0, release)
        music[mask] += wave[mask] * amp * env_arr[mask]

    section(0, 14, 55, 0.02, 'sine')
    section(14, 22, 82.4, 0.03, 'pulse')
    section(22, 30, 110, 0.025, 'sine')
    section(30, 44, 55, 0.02, 'sine')
    section(44, 50, 73.4, 0.03, 'pulse')
    section(50, 60, 110, 0.025, 'sine')
    section(60, 68, 55, 0.02, 'sine')

    music = music / (np.max(np.abs(music)) + 1e-10) * 0.3
    return music