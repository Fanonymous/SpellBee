import { _decorator, Component, JsonAsset, resources, AudioSource } from 'cc';
import { LevelManager, LevelData } from './LevelManager';
import { AudioManager } from './AudioManager';
import { UIManager } from './UIManager';
import { LetterCard } from './LetterCard';
import { SpellSlot } from './SpellSlot';
const { ccclass, property } = _decorator;

export enum GameState {
    MENU,
    PLAYING,
    LEVEL_COMPLETE,
    VICTORY
}

@ccclass('GameManager')
export class GameManager extends Component {
    @property(UIManager)
    private uiManager: UIManager = null!;

    @property(AudioSource)
    private audioSource: AudioSource = null!;

    private _gameState: GameState = GameState.MENU;
    private _currentLevelData: LevelData | null = null;
    private _score: number = 0;
    private _spellInput: { card: LetterCard, slot: SpellSlot }[] = [];
    private _nextLevelTimeoutId: any = null;
    private _spellCheckSessionId: number = 0;

    start() {
        AudioManager.instance.init(this.audioSource);
        AudioManager.instance.playBGM('audio/bgm');
        
        resources.load('configs/levels', JsonAsset, (err, jsonAsset) => {
            if (err || !jsonAsset || !jsonAsset.json) {
                console.error('Failed to load level configs:', err);
                return;
            }
            if (!this.isValid) return;
            const data = jsonAsset.json as LevelData[];
            LevelManager.instance.init(data);
            this.showMainMenu();
        });
    }

    public showMainMenu() {
        this._spellCheckSessionId++;
        this.clearNextLevelTimeout();
        this._gameState = GameState.MENU;
        this._score = 0;
        LevelManager.instance.resetGame();
        this.uiManager.showMenu(true);
    }

    public startGame() {
        if (this._gameState !== GameState.MENU) return;
        this.uiManager.showMenu(false);
        this.loadCurrentLevel();
    }

    private loadCurrentLevel() {
        this._spellCheckSessionId++;
        this.clearNextLevelTimeout();
        this._gameState = GameState.PLAYING;
        
        const lm = LevelManager.instance;
        this._currentLevelData = lm.getCurrentLevelData();
        if (!this._currentLevelData) {
            this._gameState = GameState.VICTORY;
            this.uiManager.showVictoryOverlay(this._score);
            return;
        }
        this._spellInput = [];
        const shuffled = lm.getShuffledLetters(this._currentLevelData.word);
        this.uiManager.updateLevelUI(
            lm.currentLevelIndex,
            lm.totalLevels,
            this._currentLevelData,
            shuffled,
            this.onLetterCardClicked.bind(this),
            this.onSpellSlotClicked.bind(this)
        );
    }

    private onLetterCardClicked(card: LetterCard) {
        if (this._gameState !== GameState.PLAYING) return;

        const slots = this.uiManager.activeSlots;
        const nextEmptySlot = slots.find(s => s.isEmpty());
        if (!nextEmptySlot) return;

        AudioManager.instance.playSFX('audio/click');
        nextEmptySlot.setLetter(card.letter);
        card.showCard(false);
        this._spellInput.push({ card, slot: nextEmptySlot });

        if (slots.every(s => !s.isEmpty())) {
            this.checkSpelling();
        }
    }

    private onSpellSlotClicked(slot: SpellSlot) {
        if (this._gameState !== GameState.PLAYING) return;

        const inputIndex = this._spellInput.findIndex(item => item.slot === slot);
        if (inputIndex === -1) return;

        const item = this._spellInput[inputIndex];
        AudioManager.instance.playSFX('audio/click');
        item.card.showCard(true);
        slot.clearSlot();
        this._spellInput.splice(inputIndex, 1);
    }

    private checkSpelling() {
        if (!this._currentLevelData || this._gameState !== GameState.PLAYING) return;
        const word = this._currentLevelData.word.toUpperCase();
        const slots = this.uiManager.activeSlots;
        const currentSpelling = slots.map(s => s.letter).join('');

        const capturedSessionId = this._spellCheckSessionId;

        if (currentSpelling === word) {
            this._gameState = GameState.LEVEL_COMPLETE;
            this._score += 100;
            AudioManager.instance.playSFX('audio/success');
            
            AudioManager.instance.playWordAudio(this._currentLevelData.audio, () => {
                if (!this.isValid || this._gameState !== GameState.LEVEL_COMPLETE || this._spellCheckSessionId !== capturedSessionId) {
                    return;
                }
                
                const hasNext = LevelManager.instance.nextLevel();
                if (hasNext) {
                    this.loadCurrentLevel();
                } else {
                    this._gameState = GameState.VICTORY;
                    this.uiManager.showVictoryOverlay(this._score);
                }
            });
        } else {
            AudioManager.instance.playSFX('audio/fail');
            this.uiManager.shakeSpellContainer();
            this._gameState = GameState.LEVEL_COMPLETE;
            this._nextLevelTimeoutId = setTimeout(() => {
                this._nextLevelTimeoutId = null;
                if (!this.isValid || this._gameState !== GameState.LEVEL_COMPLETE || this._spellCheckSessionId !== capturedSessionId) return;
                this._gameState = GameState.PLAYING;
                this.resetSpelling();
            }, 600);
        }
    }

    public resetSpelling() {
        if (this._gameState !== GameState.PLAYING && this._gameState !== GameState.LEVEL_COMPLETE) return;
        AudioManager.instance.playSFX('audio/click');
        this._spellInput.forEach(item => {
            item.card.showCard(true);
            item.slot.clearSlot();
        });
        this._spellInput = [];
    }

    public triggerHint() {
        if (this._gameState !== GameState.PLAYING || !this._currentLevelData) return;
        const word = this._currentLevelData.word.toUpperCase();
        const slots = this.uiManager.activeSlots;
        
        const nextEmptyIndex = slots.findIndex(s => s.isEmpty());
        if (nextEmptyIndex === -1) return;
        const correctChar = word.charAt(nextEmptyIndex);

        const card = this.uiManager.activeCards.find(c => c.letter === correctChar && c.node.active);
        if (card) {
            this.onLetterCardClicked(card);
        }
    }

    public playCurrentWordAudio() {
        if (this._gameState !== GameState.PLAYING || !this._currentLevelData) return;
        // 播放当前关卡单词的真人发音，只播放声音，不触发任何状态回调
        AudioManager.instance.playWordAudio(this._currentLevelData.audio);
    }

    private clearNextLevelTimeout() {
        if (this._nextLevelTimeoutId !== null) {
            clearTimeout(this._nextLevelTimeoutId);
            this._nextLevelTimeoutId = null;
        }
    }

    onDestroy() {
        this.clearNextLevelTimeout();
    }
}
