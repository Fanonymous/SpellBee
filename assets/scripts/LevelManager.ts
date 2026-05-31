export interface LevelData {
    id: number;
    word: string;
    translation: string;
    image: string;
    audio: string;
}

export class LevelManager {
    private static _instance: LevelManager | null = null;
    private _levels: LevelData[] = [];
    private _currentLevelIndex: number = 0;

    public static get instance(): LevelManager {
        if (!this._instance) {
            this._instance = new LevelManager();
        }
        return this._instance;
    }

    public init(levelsData: LevelData[]) {
        this._levels = levelsData;
        this._currentLevelIndex = 0;
    }

    public get currentLevelIndex(): number {
        return this._currentLevelIndex;
    }

    public get totalLevels(): number {
        return this._levels.length;
    }

    public getCurrentLevelData(): LevelData | null {
        if (this._currentLevelIndex < 0 || this._currentLevelIndex >= this._levels.length) {
            return null;
        }
        return this._levels[this._currentLevelIndex];
    }

    public nextLevel(): boolean {
        if (this._currentLevelIndex < this._levels.length - 1) {
            this._currentLevelIndex++;
            return true;
        }
        return false;
    }

    public resetGame() {
        this._currentLevelIndex = 0;
    }

    public getShuffledLetters(word: string): string[] {
        const letters = word.toUpperCase().split('');
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        let extraCount = 0;
        while (extraCount < 2) {
            const randomChar = alphabet.charAt(Math.floor(Math.random() * alphabet.length));
            if (!letters.includes(randomChar)) {
                letters.push(randomChar);
                extraCount++;
            }
        }
        for (let i = letters.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [letters[i], letters[j]] = [letters[j], letters[i]];
        }
        return letters;
    }
}
