import { _decorator, Component, JsonAsset, resources, AudioSource } from 'cc';
import { LevelManager, LevelData } from './LevelManager';
import { AudioManager } from './AudioManager';
import { UIManager } from './UIManager';
import { LetterCard } from './LetterCard';
import { SpellSlot } from './SpellSlot';
const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {
    @property(UIManager)
    public uiManager: UIManager = null!;

    @property(AudioSource)
    public audioSource: AudioSource = null!;

    private _currentLevelData: LevelData | null = null;
    private _score: number = 0;
    private _spellInput: { card: LetterCard, slot: SpellSlot }[] = [];

    start() {
        AudioManager.instance.init(this.audioSource);
        AudioManager.instance.playBGM('audio/bgm');
        
        resources.load('configs/levels', JsonAsset, (err, jsonAsset) => {
            if (err) {
                console.error('Failed to load level configs:', err);
                return;
            }
            const data = jsonAsset.json as LevelData[];
            LevelManager.instance.init(data);
            this.showMainMenu();
        });
    }

    public showMainMenu() {
        this._score = 0;
        LevelManager.instance.resetGame();
        this.uiManager.showMenu(true);
    }

    public startGame() {
        this.uiManager.showMenu(false);
        this.loadCurrentLevel();
    }

    private loadCurrentLevel() {
        const lm = LevelManager.instance;
        this._currentLevelData = lm.getCurrentLevelData();
        if (!this._currentLevelData) {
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
        const inputIndex = this._spellInput.findIndex(item => item.slot === slot);
        if (inputIndex === -1) return;

        const item = this._spellInput[inputIndex];
        AudioManager.instance.playSFX('audio/click');
        item.card.showCard(true);
        slot.clearSlot();
        this._spellInput.splice(inputIndex, 1);
    }

    private checkSpelling() {
        if (!this._currentLevelData) return;
        const word = this._currentLevelData.word.toUpperCase();
        const slots = this.uiManager.activeSlots;
        const currentSpelling = slots.map(s => s.letter).join('');

        if (currentSpelling === word) {
            this._score += 100;
            AudioManager.instance.playSFX('audio/success');
            AudioManager.instance.playWordAudio(this._currentLevelData.audio, () => {
                const hasNext = LevelManager.instance.nextLevel();
                if (hasNext) {
                    this.loadCurrentLevel();
                } else {
                    this.uiManager.showVictoryOverlay(this._score);
                }
            });
        } else {
            AudioManager.instance.playSFX('audio/fail');
            this.uiManager.shakeSpellContainer();
            setTimeout(() => {
                this.resetSpelling();
            }, 600);
        }
    }

    public resetSpelling() {
        AudioManager.instance.playSFX('audio/click');
        this._spellInput.forEach(item => {
            item.card.showCard(true);
            item.slot.clearSlot();
        });
        this._spellInput = [];
    }

    public triggerHint() {
        if (!this._currentLevelData) return;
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
}
