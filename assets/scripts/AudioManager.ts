import { assetManager, AssetManager, AudioClip, AudioSource } from 'cc';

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

    private getAudioBundle(callback: (bundle: AssetManager.Bundle | null) => void) {
        const bundle = assetManager.getBundle('audio');
        if (bundle) {
            callback(bundle);
        } else {
            assetManager.loadBundle('audio', (err, loadedBundle) => {
                if (err) {
                    console.error('Failed to load asset bundle "audio":', err);
                    callback(null);
                    return;
                }
                callback(loadedBundle);
            });
        }
    }

    private loadClip(clipPath: string, callback: (clip: AudioClip) => void, errCallback?: () => void) {
        let relativePath = clipPath;
        if (relativePath.startsWith('audio/')) {
            relativePath = relativePath.substring(6); // 裁剪掉 'audio/' 前缀 (6个字符)
        }

        this.getAudioBundle((bundle) => {
            if (!bundle) {
                if (errCallback) errCallback();
                return;
            }
            bundle.load(relativePath, AudioClip, (err, clip) => {
                if (err) {
                    console.error(`Failed to load audio clip: ${relativePath} in bundle "audio"`, err);
                    if (errCallback) errCallback();
                    return;
                }
                callback(clip);
            });
        });
    }

    public playBGM(clipPath: string) {
        this.loadClip(clipPath, (clip) => {
            this._bgmClip = clip;
            if (this._audioSource && this._audioSource.isValid) {
                this._audioSource.clip = clip;
                this._audioSource.loop = true;
                this._audioSource.play();
            }
        });
    }

    public playSFX(clipPath: string) {
        this.loadClip(clipPath, (clip) => {
            if (this._audioSource && this._audioSource.isValid) {
                this._audioSource.playOneShot(clip, 1.0);
            }
        });
    }

    public playWordAudio(clipPath: string, callback?: () => void) {
        this.loadClip(clipPath, (clip) => {
            if (this._audioSource && this._audioSource.isValid) {
                this._audioSource.playOneShot(clip, 1.2);
                if (callback) {
                    setTimeout(() => {
                        if (this._audioSource && this._audioSource.isValid) {
                            callback();
                        }
                    }, clip.duration * 1000);
                }
            } else if (callback) {
                callback();
            }
        }, () => {
            if (callback) callback();
        });
    }
}
