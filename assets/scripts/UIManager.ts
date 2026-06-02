import { _decorator, Component, Node, Sprite, Label, Prefab, instantiate, resources, SpriteFrame, log, ProgressBar, tween, Vec3, Layout } from 'cc';
import { LevelData } from './LevelManager';
import { SpellSlot } from './SpellSlot';
import { LetterCard } from './LetterCard';
const { ccclass, property } = _decorator;

@ccclass('UIManager')
export class UIManager extends Component {
    @property(ProgressBar)
    private progressBar: ProgressBar = null!;
    
    @property(Label)
    private levelText: Label = null!;

    @property(Sprite)
    private wordSprite: Sprite = null!;


    @property(Node)
    private spellContainer: Node = null!;

    @property(Node)
    private optionsContainer: Node = null!;

    @property(Prefab)
    private spellSlotPrefab: Prefab = null!;

    @property(Prefab)
    private letterCardPrefab: Prefab = null!;

    @property(Node)
    private menuPanel: Node = null!;

    @property(Node)
    private gamePanel: Node = null!;

    @property(Node)
    private resultPanel: Node = null!;

    @property(Label)
    private scoreLabel: Label = null!;

    private _activeSlots: SpellSlot[] = [];
    private _activeCards: LetterCard[] = [];

    public showMenu(show: boolean) {
        this.menuPanel.active = show;
        this.gamePanel.active = !show;
        this.resultPanel.active = false;
    }

    public updateLevelUI(current: number, total: number, data: LevelData, shuffledLetters: string[], 
                         onLetterClick: (card: LetterCard) => void, onSlotClick: (slot: SpellSlot) => void) {
        this.levelText.string = `Level ${current + 1}/${total}`;
        this.progressBar.progress = (current) / total;
        
        resources.load(data.image + '/spriteFrame', SpriteFrame, (err, sf) => {
            if (err) {
                console.error(`Word image load failed for path: ${data.image}`, err);
                return;
            }
            // 防御性校验：如果组件已被销毁，直接返回
            if (!this.isValid || !this.wordSprite || !this.wordSprite.isValid) {
                return;
            }
            this.wordSprite.spriteFrame = sf;
            
            this.wordSprite.node.setScale(new Vec3(0, 0, 0));
            tween(this.wordSprite.node)
                .to(0.4, { scale: new Vec3(1, 1, 1) }, { easing: 'bounceOut' })
                .start();
        });

        this.spellContainer.removeAllChildren();
        this._activeSlots = [];
        for (let i = 0; i < data.word.length; i++) {
            const node = instantiate(this.spellSlotPrefab);
            this.spellContainer.addChild(node);
            const slot = node.getComponent(SpellSlot);
            if (slot) {
                slot.init(i, onSlotClick);
                this._activeSlots.push(slot);
            }
        }
        const spellLayout = this.spellContainer.getComponent(Layout);
        if (spellLayout) {
            spellLayout.updateLayout();
        }

        this.optionsContainer.removeAllChildren();
        this._activeCards = [];
        shuffledLetters.forEach(char => {
            const node = instantiate(this.letterCardPrefab);
            this.optionsContainer.addChild(node);
            const card = node.getComponent(LetterCard);
            if (card) {
                card.init(char, onLetterClick);
                this._activeCards.push(card);
            }
        });
        const optionsLayout = this.optionsContainer.getComponent(Layout);
        if (optionsLayout) {
            optionsLayout.updateLayout();
        }
    }

    public get activeSlots(): SpellSlot[] {
        return this._activeSlots;
    }

    public get activeCards(): LetterCard[] {
        return this._activeCards;
    }

    public shakeSpellContainer() {
        const originalPos = this.spellContainer.getPosition();
        tween(this.spellContainer)
            .by(0.05, { position: new Vec3(-15, 0, 0) })
            .by(0.05, { position: new Vec3(30, 0, 0) })
            .by(0.05, { position: new Vec3(-30, 0, 0) })
            .by(0.05, { position: new Vec3(30, 0, 0) })
            .by(0.05, { position: new Vec3(-15, 0, 0) })
            .call(() => {
                this.spellContainer.setPosition(originalPos);
            })
            .start();
    }

    public showVictoryOverlay(score: number) {
        this.resultPanel.active = true;
        this.scoreLabel.string = `🏆 最终得分: ${score}`;
    }
}
