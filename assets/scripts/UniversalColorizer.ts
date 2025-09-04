import { _decorator, Component, Color, Node, Sprite, Label, Graphics, director } from 'cc';
import { ColorManager } from './ColorManager';

const { ccclass, property } = _decorator;

/**
 * A universal component that automatically finds a colorable component on its own node
 * (Sprite, Label, or Graphics) and applies a color from the central ColorManager.
 * * HOW TO USE:
 * 1. Make sure you have a ColorManager set up in your scene.
 * 2. Attach this script to the node that has the Sprite, Label, or Graphics you want to color.
 * 3. In the Inspector, type the name of the color you want to use (e.g., "primaryText").
 * 4. The script will automatically apply and update the color.
 */
@ccclass('UniversalColorizer')
export class UniversalColorizer extends Component {

    @property({
        tooltip: 'The name of the color to use from the ColorManager (e.g., "primaryText").'
    })
    colorName: string = "";

    // Private variable to hold the component we find automatically.
    private _colorableComponent: Sprite | Label | Graphics | null = null;

    onLoad() {
        this.findComponent();
        // Register a listener for when the global palette changes.
        director.on('onColorPaletteChanged', this.updateColorFromManager, this);
    }
    
    start() {
        // Set the initial color after the ColorManager has initialized.
        this.updateColorFromManager();
    }

    onDestroy() {
        // Unregister the listener to prevent memory leaks when the node is destroyed.
        director.off('onColorPaletteChanged', this.updateColorFromManager, this);
    }
    
    private findComponent() {
        // Find the first available colorable component on this node.
        this._colorableComponent = 
            this.node.getComponent(Sprite) || 
            this.node.getComponent(Label) || 
            this.node.getComponent(Graphics);
    }

    /**
     * Fetches the color from the ColorManager and applies it.
     */
    private updateColorFromManager() {
        if (!this.colorName) {
            // Don't do anything if no color name is specified.
            return;
        }

        if (!ColorManager.instance) {
            console.error("[UniversalColorizer] ColorManager instance not found in the scene! Please ensure one is set up.");
            return;
        }

        const newColor = ColorManager.instance.getColor(this.colorName);

        if (newColor && this._colorableComponent) {
            this.applyColor(newColor);
        } else if (!this._colorableComponent) {
             console.warn(`[UniversalColorizer] on node "${this.node.name}" could not find a Sprite, Label, or Graphics component to color.`);
        }
    }

    /**
     * Applies the given color to the found component.
     * @param color The color to apply.
     */
    private applyColor(color: Color) {
        if (this._colorableComponent instanceof Graphics) {
            this._colorableComponent.fillColor = color;
        } else {
            this._colorableComponent.color = color;
        }
    }
}

