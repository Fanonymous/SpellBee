import { resources, AudioClip, AudioSource, log } from 'cc';

export class AudioManager {
    private static _instance: AudioManager | null = null;
    private _audioSource: AudioSource | null = null;
    private _bgmClip: AudioClip | null = null;

    public static get instance(): AudioManager {
        if (!this._instance) {
            this._instance = new AudioManager();
        }
        return this._instance;
    }

    public init(audioSource: AudioSource) {
        this._audioSource = audioSource;
    }

    public playBGM(clipPath: string) {
        resources.load(clipPath, AudioClip, (err, clip) => {
            if (err) {
                log('BGM load failed:', err);
                return;
            }
            this._bgmClip = clip;
            if (this._audioSource) {
                this._audioSource.clip = clip;
                this._audioSource.loop = true;
                this._audioSource.play();
            }
        });
    }

    public playSFX(clipPath: string) {
        resources.load(clipPath, AudioClip, (err, clip) => {
            if (err) {
                log('SFX load failed:', err);
                return;
            }
            if (this._audioSource) {
                this._audioSource.playOneShot(clip, 1.0);
            }
        });
    }

    public playWordAudio(clipPath: string, callback?: () => void) {
        resources.load(clipPath, AudioClip, (err, clip) => {
            if (err) {
                log('Word audio load failed:', err);
                if (callback) callback();
                return;
            }
            if (this._audioSource) {
                this._audioSource.playOneShot(clip, 1.2);
                if (callback) {
                    setTimeout(callback, clip.duration * 1000);
                }
            } else if (callback) {
                callback();
            }
        });
    }
}
