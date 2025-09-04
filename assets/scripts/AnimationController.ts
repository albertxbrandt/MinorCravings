/**
 * AnimationController.ts -This script manages the animations for food items being thrown to the character.
 * Vibe Coded by Albert Brandt
 */

import { _decorator, Component, Node, Label, Animation, Prefab, instantiate, Sprite, SpriteFrame, resources, tween, Vec3, ParticleSystem2D, UIOpacity, Color } from 'cc';
import { PAYTABLE_MEDIUM_VOL } from './Paytables';
const { ccclass, property } = _decorator;

@ccclass('AnimationController')
export class AnimationController extends Component {

    // For later use
    //@property(Node)
    //public mainCharacterNode: Node | null = null;

    @property(Node)
    public foodContainer: Node | null = null;
    
    @property({ type: Prefab, tooltip: "The prefab for the food item to be animated." })
    public foodPrefab: Prefab | null = null;

    @property({ type: Prefab, tooltip: "The particle system for the food crumbs effect." })
    public crumbsParticlePrefab: Prefab | null = null;

    @property({ type: Prefab, tooltip: "A prefab with a Label component to show the multiplier." })
    public multiplierTextPrefab: Prefab | null = null;

    @property({ type: Vec3, tooltip: "The starting position where food appears." })
    public foodStartPosition = new Vec3(0, -300, 0);

    @property({ type: Vec3, tooltip: "The highest point of the food's arc." })
    public foodApexPoint = new Vec3(0, 200, 0);

    @property({ type: Vec3, tooltip: "The end position for the food (Daniel's mouth)." })
    public foodEndPosition = new Vec3(0, 50, 0);

    @property({ type: Vec3, tooltip: "The fixed position where multiplier text appears." })
    public multiplierTextPosition = new Vec3(0, 0, 0);

    // For later use
    //private mainCharacterAnimation: Animation | null = null;

    onLoad() {
        // Later use
        // if (this.mainCharacterNode) {
        //     this.mainCharacterAnimation = this.mainCharacterNode.getComponent(Animation);
        // }

        // For testing
        const foodAnimations = [
            "apple", "carrot_stick", "celery_stick", "cherry_tomato",
            "donut_bacon_burger", "fried_chicken_bucket", "hot_dog",
            "ice_cream_sundae", "kale_salad", "large_fries", "pizza_slice",
            "salad", "single_olive", "chicken_waffles"
        ];

        const initialDelay = 2000; 
        const interval = 750; 

        foodAnimations.forEach((foodName, index) => {
            setTimeout(() => {
                this.playFoodAnimation(foodName, PAYTABLE_MEDIUM_VOL[foodName] || 0.0);
            }, initialDelay + (index * interval));

        });

    }

    /**
     * Plays the animation for a single food item by dynamically loading its asset.
     * @param foodId The ID of the food to animate, which must match the asset name.
     * @param multiplier The multiplier value to display during the animation.
     */
    public async playFoodAnimation(foodId: string, multiplier: number): Promise<void> {
        if (!this.foodPrefab) return;

        const foodNode = instantiate(this.foodPrefab);
        this.foodContainer.addChild(foodNode);
        
        const assetPath = `foods/${foodId}/spriteFrame`;
        const foodSpriteFrame = await this.loadSpriteFrame(assetPath);

        if (foodSpriteFrame) {
            foodNode.getComponent(Sprite).spriteFrame = foodSpriteFrame;
        } else {
            console.warn(`Could not load sprite frame for foodId: ${foodId} at path: ${assetPath}`);
        }

        await this.playFoodArcAnimation(foodNode, multiplier);
        
        // for later use
        // if (this.mainCharacterAnimation) {
        //     await this.playAnimationPromise(this.mainCharacterAnimation, 'daniel_eat');
        // }
        
        if (this.crumbsParticlePrefab) {
            const particleNode = instantiate(this.crumbsParticlePrefab);

            this.foodContainer.addChild(particleNode); 

            const particleSystem = particleNode.getComponent(ParticleSystem2D);

            if (particleSystem) {
                particleSystem.resetSystem(); 
            }

            tween(particleNode).delay(2.0).call(() => {
                particleNode.destroy();
            }).start();
        }

        foodNode.destroy();
    }
    
    /**
     * Plays the win animation sequence
     * @param winLabel - The label to update with the win amount
     * @param winAmount - The amount won
     */
    public async playWinAnimation(winLabel: Label, winAmount: number) {
        if (winLabel) winLabel.string = `WIN: $${winAmount.toFixed(2)}`;
        // for later use
       // if (this.mainCharacterAnimation) await this.playAnimationPromise(this.mainCharacterAnimation, 'win');
    }

    /**
     * Plays the lose animation sequence
     * @param winLabel - The label to update with the lose message
     */
    public async playLoseAnimation(winLabel: Label) {
        if (winLabel) winLabel.string = "Dud! No Win.";
        // for later use
        //if (this.mainCharacterAnimation) await this.playAnimationPromise(this.mainCharacterAnimation, 'ose');
    }

    /**
     * Helpers to load a SpriteFrame resource dynamically.
     * @param path - The path to the asset within the 'resources' folder.
     */
    private loadSpriteFrame(path: string): Promise<SpriteFrame | null> {
        return new Promise(resolve => {
            resources.load(path, SpriteFrame, (err, spriteFrame) => {
                if (err) {
                    console.error(`Failed to load resource at path: ${path}`, err);
                    resolve(null);
                } else {
                    resolve(spriteFrame);
                }
            });
        });
    }


    /** 
     * Animates the food in an arc from start to end position, triggering the multiplier bounce at the apex.
     * @param foodNode - The node representing the food item to animate.
     * @param multiplier - The multiplier value to display during the animation.
    */
    private playFoodArcAnimation(foodNode: Node, multiplier: number): Promise<void> {
        return new Promise(resolve => {
            foodNode.setPosition(this.foodStartPosition);
            const animationDuration = 0.75;
            let apexReached = false;

            tween(foodNode)
                .to(animationDuration, { position: this.foodEndPosition }, {
                    easing: 'quadIn',
                    onUpdate: (target: Node, ratio: number) => {
                        const p0 = this.foodStartPosition;
                        const p1 = this.foodApexPoint;
                        const p2 = this.foodEndPosition;
                        const t = ratio;
                        const x = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
                        const y = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;
                        target.setPosition(x, y, 0);

                        if (ratio > 0.45 && !apexReached) {
                            apexReached = true;
                            this.playMultiplierBounce(multiplier);
                        }
                    }
                })
                .call(() => {
                    resolve();
                })
                .start();

            tween(foodNode)
                .by(animationDuration, { eulerAngles: new Vec3(0, 0, 720) })
                .start();
        });
    }

    /**
     * Plays a bouncing multiplier text animation at a fixed position.
     * @param multiplier The multiplier value to display.
     */
    private playMultiplierBounce(multiplier: number) {
        if (!this.multiplierTextPrefab) return;

        const textNode = instantiate(this.multiplierTextPrefab);
        textNode.setPosition(this.multiplierTextPosition);
        const label = textNode.getComponent(Label);
        const opacity = textNode.getComponent(UIOpacity) || textNode.addComponent(UIOpacity);
        
        if (label) {
            label.string = `x${multiplier.toFixed(2)}`;
            if (multiplier < 1.0) label.color = new Color().fromHEX('#FF4136');
            else if (multiplier >= 1.0 && multiplier < 2.0) label.color = Color.WHITE;
            else if (multiplier >= 2.0) label.color = new Color().fromHEX('#ffd900ff');
            else label.color = new Color().fromHEX('#FFFFFF');
        }

        opacity.opacity = 0;
        this.foodContainer.addChild(textNode);

        const bounceHeight = 20 + Math.min(multiplier * 5, 80);
        const peakScale = 1.2 + Math.min(multiplier * 0.1, 0.8);
        
        const startPos = this.multiplierTextPosition;
        const peakPos = new Vec3(startPos.x, startPos.y + bounceHeight, startPos.z);

        // Start scaled to nothing
        textNode.setScale(0, 0, 1);

        // Position Tween (Up and Down)
        tween(textNode)
            .to(0.4, { position: peakPos }, { easing: 'sineOut' })
            .to(0.4, { position: startPos }, { easing: 'sineIn' })
            .start();

        // Scale Tween (Bounce In)
        tween(textNode)
            .to(0.5, { scale: new Vec3(peakScale, peakScale, 1) }, { easing: 'backOut' })
            .to(0.3, { scale: new Vec3(1, 1, 1) }, { easing: 'sineOut'})
            .start();

        // Opacity Tween (Fade In and Out)
        tween(opacity)
            .to(0.2, { opacity: 255 })
            .delay(0.8)
            .to(0.3, { opacity: 0 })
            .call(() => { textNode.destroy() })
            .start();
    }


    /**     
     * Plays an animation clip on the given Animation component and returns a promise that resolves when finished.
     * @param animationComponent - The Animation component to play the clip on.
     * @param clipName - The name of the animation clip to play.
     */
    private playAnimationPromise(animationComponent: Animation, clipName: string): Promise<void> {
        return new Promise(resolve => {
            if (!animationComponent) {
                resolve();
                return;
            }
            animationComponent.play(clipName);
            animationComponent.once(Animation.EventType.FINISHED, () => resolve());
        });
    }
}

