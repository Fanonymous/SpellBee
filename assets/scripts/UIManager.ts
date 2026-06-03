import { _decorator, Component, Node, Sprite, Label, Prefab, instantiate, resources, SpriteFrame, log, ProgressBar, tween, Vec3, Layout, UITransform } from 'cc';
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

    @property(Node)
    private logoNode: Node = null!;

    private _activeSlots: SpellSlot[] = [];
    private _activeCards: LetterCard[] = [];

    start() {
        if (this.logoNode) {
            this.playLogoFloatingAnimation();
        }
    }

    private playLogoFloatingAnimation() {
        const originalPos = this.logoNode.getPosition();
        // 向上平滑漂浮 15 像素，时间 1.8 秒，然后飘回，无限循环
        tween(this.logoNode)
            .to(1.8, { position: new Vec3(originalPos.x, originalPos.y + 15, originalPos.z) }, { easing: 'sineInOut' })
            .to(1.8, { position: new Vec3(originalPos.x, originalPos.y, originalPos.z) }, { easing: 'sineInOut' })
            .union()
            .repeatForever()
            .start();
    }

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

        // 清空容器，准备动态排列待选卡片
        this.optionsContainer.removeAllChildren();
        this._activeCards = [];

        // 动态设置 optionsContainer 为垂直排列，子行在容器内水平居中
        const containerLayout = this.optionsContainer.getComponent(Layout);
        if (containerLayout) {
            containerLayout.type = Layout.Type.VERTICAL;
            containerLayout.resizeMode = Layout.ResizeMode.CONTAINER;
            containerLayout.spacingY = 20;
            containerLayout.alignHorizontal = true;
        }

        const totalLetters = shuffledLetters.length;
        const maxPerLine = 6;
        const lineCount = totalLetters <= maxPerLine ? 1 : 2;
        const perLine = Math.ceil(totalLetters / lineCount);

        for (let l = 0; l < lineCount; l++) {
            const rowNode = new Node(`LetterRow_${l}`);
            this.optionsContainer.addChild(rowNode);

            // 动态挂载 UI 基础尺寸组件和 Layout 排列组件
            rowNode.addComponent(UITransform);
            const rowLayout = rowNode.addComponent(Layout);
            rowLayout.type = Layout.Type.HORIZONTAL;
            rowLayout.resizeMode = Layout.ResizeMode.CONTAINER;
            rowLayout.spacingX = 20;

            const startIndex = l * perLine;
            const endIndex = Math.min(startIndex + perLine, totalLetters);

            for (let i = startIndex; i < endIndex; i++) {
                const char = shuffledLetters[i];
                const cardNode = instantiate(this.letterCardPrefab);
                rowNode.addChild(cardNode);

                const card = cardNode.getComponent(LetterCard);
                if (card) {
                    card.init(char, onLetterClick);
                    this._activeCards.push(card);
                }
            }
            rowLayout.updateLayout();
        }

        if (containerLayout) {
            containerLayout.updateLayout();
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
