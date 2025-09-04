/**
 * PointerOnHover.ts - Changes the cursor to a pointer when hovering over the node.
 * Vibe coded by Albert Brandt
 */

import { _decorator, Component, Node, game, EventMouse } from 'cc';
const { ccclass } = _decorator;

@ccclass('PointerOnHover')
export class PointerOnHover extends Component {

    onLoad() {
        this.node.on(Node.EventType.MOUSE_ENTER, this.onMouseEnter, this);
        this.node.on(Node.EventType.MOUSE_LEAVE, this.onMouseLeave, this);
    }

    onDestroy() {
        this.node.off(Node.EventType.MOUSE_ENTER, this.onMouseEnter, this);
        this.node.off(Node.EventType.MOUSE_LEAVE, this.onMouseLeave, this);
    }

    private onMouseEnter(event: EventMouse) {
        game.canvas.style.cursor = 'pointer';
    }

    private onMouseLeave(event: EventMouse) {
        game.canvas.style.cursor = 'default';
    }
}