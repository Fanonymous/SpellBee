import { _decorator, Component, Label, Button } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('SpellSlot')
export class SpellSlot extends Component {
    @property(Label)
    private letterLabel: Label = null!;

    private _letter: string = '';
    private _index: number = -1;
    private _onClickCallback: ((slot: SpellSlot) => void) | null = null;

    public init(index: number, callback: (slot: SpellSlot) => void) {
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
    }

    public clearSlot() {
        this._letter = '';
        this.letterLabel.string = '';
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
