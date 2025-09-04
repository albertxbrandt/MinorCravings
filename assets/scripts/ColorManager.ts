/**
 * ColorManager.ts - Manages a color palette for the game, allowing retrieval and updates of colors by name.
 * Vibe coded by Albert Brandt
 */

import { _decorator, Component, Color, director } from 'cc';

const { ccclass, property } = _decorator;

/**
 * ColorEntry Class
 * Represents a named color in the game's color palette
 * @property {string} name - The name identifier for the color (e.g., "primaryText")
 * @property {Color} color - The actual Color object
 */
@ccclass('ColorEntry')
export class ColorEntry {
    @property
    name: string = "";
    @property(Color)
    color: Color = Color.WHITE.clone();
}

@ccclass('ColorManager')
export class ColorManager extends Component {
    
    @property({
        type: [ColorEntry],
        tooltip: "The list of named colors for your game's theme."
    })
    palette: ColorEntry[] = [];

    public static instance: ColorManager = null!;

    onLoad() {
        if (ColorManager.instance) {
            console.warn("Duplicate ColorManager found. Destroying this one.");
            this.destroy();
            return;
        }
        ColorManager.instance = this;

        director.addPersistRootNode(this.node);
    }

    /**
     * Retrieves a color from the palette by its name.
     * @param {string} name - The name of the color to find (e.g., "primaryText").
     * @returns {Color} - The Color object if found, otherwise null.
     */
    public getColor(name: string): Color | null {
        if (!name) return null;
        
        const entry = this.palette.find(c => c.name === name);
        if (entry) {
            return entry.color;
        }

        console.warn(`[ColorManager] Color with name "${name}" not found in the palette.`);
        return null;
    }

    /**
     * Updates a color in the palette at runtime and notifies all listeners.
     * @param {string} name - The name of the color to update.
     * @param {Color} newColor - The new color value.
     */
    public updateColor(name: string, newColor: Color) {
        const entry = this.palette.find(c => c.name === name);
        if (entry) {
            entry.color = newColor;
            // Emit a global event that other scripts can listen for.
            director.emit('onColorPaletteChanged');
        } else {
            console.warn(`[ColorManager] Cannot update color: name "${name}" not found.`);
        }
    }
}
