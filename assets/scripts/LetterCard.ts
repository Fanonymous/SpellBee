import { _decorator, Component, Label, Button } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('LetterCard')
export class LetterCard extends Component {
    @property(Label)
    private letterLabel: Label = null!;

    private _letter: string = '';
    private _onClickCallback: ((card: LetterCard) => void) | null = null;

    public init(letter: string, callback: (card: LetterCard) => void) {
        this._letter = letter.toUpperCase();
        this.letterLabel.string = this._letter;
        this._onClickCallback = callback;
        
        const button = this.getComponent(Button);
        if (button) {
            button.node.on(Button.EventType.CLICK, this.onClicked, this);
        }
    }

    public get letter(): string {
        return this._letter;
    }

    private onClicked() {
        if (this._onClickCallback) {
            this._onClickCallback(this);
        }
    }

    public showCard(show: boolean) {
        this.node.active = show;
    }
}
