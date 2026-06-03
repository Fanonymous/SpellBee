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

    @property(Node)
    private logoNode: Node = null!;

    private _activeSlots: SpellSlot[] = [];
    private _activeCards: LetterCard[] = [];
    private _isVictoryActive: boolean = false;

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
        this.stopStarShower();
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

    public showVictoryOverlay() {
        this.resultPanel.active = true;
        this.startStarShower();
    }

    private startStarShower() {
        this._isVictoryActive = true;
        this.schedule(this.spawnStar, 0.25);
    }

    private stopStarShower() {
        this._isVictoryActive = false;
        this.unschedule(this.spawnStar);
        
        const children = this.resultPanel.children;
        for (let i = children.length - 1; i >= 0; i--) {
            if (children[i].name === 'FallingStar') {
                children[i].destroy();
            }
        }
    }

    private spawnStar() {
        if (!this._isVictoryActive || !this.isValid) return;

        const starNode = new Node('FallingStar');
        this.resultPanel.addChild(starNode);

        const uiTrans = starNode.addComponent(UITransform);
        uiTrans.setContentSize(50, 50);

        const label = starNode.addComponent(Label);
        const starTypes = ['⭐', '✨', '🌟'];
        label.string = starTypes[Math.floor(Math.random() * starTypes.length)];
        label.fontSize = Math.random() * 18 + 18;

        const panelTrans = this.resultPanel.getComponent(UITransform);
        const width = panelTrans ? panelTrans.width : 720;
        const height = panelTrans ? panelTrans.height : 1280;

        const startX = (Math.random() - 0.5) * width;
        const startY = height / 2 + 50; 
        starNode.setPosition(new Vec3(startX, startY, 0));
        starNode.setRotationFromEuler(0, 0, Math.random() * 360);

        const endX = startX + (Math.random() - 0.5) * 100;
        const endY = -height / 2 - 50;
        const duration = Math.random() * 1.5 + 2.0;
        const targetRotation = Math.random() * 720 - 360;

        const scaleVal = Math.random() * 0.4 + 0.8;
        starNode.setScale(new Vec3(scaleVal, scaleVal, 1));

        tween(starNode)
            .parallel(
                tween(starNode).to(duration, { position: new Vec3(endX, endY, 0) }, { easing: 'sineIn' }),
                tween(starNode).by(duration, { angle: targetRotation })
            )
            .call(() => {
                starNode.destroy();
            })
            .start();
    }
}
