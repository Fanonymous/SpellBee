import { _decorator, Component, Label, Button, Sprite } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('SpellSlot')
export class SpellSlot extends Component {
    @property(Label)
    private letterLabel: Label = null!;

    @property(Sprite)
    private line: Sprite = null!;

    @property(Sprite)
    private bg: Sprite = null!;

    private _letter: string = '';
    private _index: number = -1;
    private _onClickCallback: ((slot: SpellSlot) => void) | null = null;

    private resolveComponents() {
        if (!this.line) {
            const lineNode = this.node.getChildByName('line');
            if (lineNode) {
                this.line = lineNode.getComponent(Sprite)!;
            }
        }
        if (!this.bg) {
            const bgNode = this.node.getChildByName('bg');
            if (bgNode) {
                this.bg = bgNode.getComponent(Sprite)!;
            }
        }
    }

    public init(index: number, callback: (slot: SpellSlot) => void) {
        this.resolveComponents();
        this._index = index;
        this._onClickCallback = callback;
        this.clearSlot();

        const button = this.getComponent(Button);
        if (button) {
            button.node.on(Button.EventType.CLICK, this.onClicked, this);
        }
    }

    public setLetter(letter: string) {
        this._letter = letter.toUpperCase();
        this.letterLabel.string = this._letter;
        this.updateVisuals();
    }

    public clearSlot() {
        this._letter = '';
        this.letterLabel.string = '';
        this.updateVisuals();
    }

    private updateVisuals() {
        const hasLetter = !this.isEmpty();
        if (this.line && this.line.node) {
            this.line.node.active = !hasLetter;
        }
        if (this.bg && this.bg.node) {
            this.bg.node.active = hasLetter;
        }
    }

    public get letter(): string {
        return this._letter;
    }

    public get index(): number {
        return this._index;
    }

    public isEmpty(): boolean {
        return this._letter === '';
    }

    private onClicked() {
        if (!this.isEmpty() && this._onClickCallback) {
            this._onClickCallback(this);
        }
    }
}
