/**
 * GameController.ts - Manages game state, UI interactions, and communication with the ApiService
 * Vibe coded by Albert Brandt
 */

import { _decorator, Component, Node, Label, Button, ParticleSystem2D } from 'cc';
import { AnimationController } from './AnimationController'; 
import { ApiService } from './ApiService';
import { AuthenticateResponse } from './Types';
import { PAYTABLE_MEDIUM_VOL } from './Paytables';

const { ccclass, property } = _decorator;

/**
 * GameController Class
 * Manages game state, UI interactions, and communication with the ApiService
 */
@ccclass('GameController')
export class GameController extends Component {

    @property({ type: Label, tooltip: "Label to display the player's current balance." })
    balanceLabel: Label | null = null;

    @property({ type: Label, tooltip: "Label to display the player's current win amount." })
    winLabel: Label | null = null;

    @property({ type: Button, tooltip: "Button to start the feast (play a round)." })
    feastButton: Button | null = null;

    @property({ type: Button, tooltip: "Button to end the current bet/round." })
    endBetButton: Button | null = null;

    @property({ type: Label, tooltip: "Label to display the current bet amount." })
    betLabel: Label | null = null;

    @property({ type: Button, tooltip: "Button to decrease the bet amount." })
    decreaseBetButton: Button | null = null;

    @property({ type: Button, tooltip: "Button to increase the bet amount." })
    increaseBetButton: Button | null = null;

    @property({ type: AnimationController, tooltip: "Drag the node with the AnimationController script here." })
    animationController: AnimationController | null = null;

    
    private api: ApiService;
    private isPlaying: boolean = false;
    private currentBalance: number = 0;
    
    // Bet Level Management
    private betLevels: number[] = [];
    private currentBetIndex: number = 0;
    private authenticateResponse: AuthenticateResponse | null = null;
    private activeMode: string = "medium_volatility"; // Default mode

    async start() {
        this.api = new ApiService();
        this.setUIInteractable(false); // Disable all buttons at start

        try {
            console.log("Authenticating with RGS...");
            this.authenticateResponse = await this.api.authenticate();
            this.currentBalance = this.authenticateResponse.balance.amount / 1_000_000;
            
            // Populate bet levels from server config
            if (this.authenticateResponse.config?.betLevels) {
                this.betLevels = this.authenticateResponse.config.betLevels.map(level => level / 1_000_000);
                
                // Find the default bet index
                const defaultBet = (this.authenticateResponse.config.defaultBetLevel || 1000000) / 1_000_000;
                this.currentBetIndex = this.betLevels.indexOf(defaultBet);
                if (this.currentBetIndex === -1) {
                    this.currentBetIndex = 0; // Fallback to the first level
                }
            }

            this.updateBalanceDisplay();
            this.updateBetDisplay();
            this.setUIInteractable(true);
            console.log("Authentication successful. Ready to play.");
        } catch (error) {
            console.error("Authentication failed:", error);
            if (this.winLabel) this.winLabel.string = "AUTH FAILED";
        }
    }

    /**
     * Handles the Feast button click to start a new round.
     */
    public async onFeastButtonClicked() {

        if (this.isPlaying || !this.animationController) return;

        this.isPlaying = true;
        this.setUIInteractable(false, false);

        const betAmount = this.betLevels[this.currentBetIndex];
        this.currentBalance -= betAmount;
        this.updateBalanceDisplay();
        this.winLabel.string = "winning...";

        try {
            const response = await this.api.placeBet(betAmount, this.activeMode);
            const rawState = response.round.state;

            const events = typeof rawState === 'string' ? JSON.parse(rawState) : rawState;
            const mealEvent = events.find(event => event.type === "mealResult");

            if (mealEvent) {
                const winAmountForDisplay = mealEvent.totalWin / 1_000_000;
                
                let runningMultiplier = 1.0;
                // Loop through the foods from the server response.
                for (const foodId of mealEvent.foods) {
                    // Tell the AnimationController to play the animation for just one food.
                    await this.animationController.playFoodAnimation(foodId, PAYTABLE_MEDIUM_VOL[foodId] || 0.0);

                }

                // After the food parade is done, tell the AnimationController to play the final result animation.
                if (mealEvent.busted) {
                    await this.animationController.playWinAnimation(this.winLabel, winAmountForDisplay);
                } else {
                    await this.animationController.playLoseAnimation(this.winLabel);
                }

                await this.onEndBetButtonClicked();
            } else {
                throw new Error("Could not find 'mealResult' event in RGS response.");
            }

        } catch (error) {
            console.error("Failed to play round:", error);
            this.currentBalance += betAmount; // Refund bet on error
            this.updateBalanceDisplay();
            await this.onEndBetButtonClicked(); // Try to end the round even on error
        } finally {
            this.isPlaying = false;
            this.setUIInteractable(true);
        }
    }

    /** 
     * Handles the Increase Bet button click.
     */
    public onIncreaseBetClicked() {
        if (this.currentBetIndex < this.betLevels.length - 1) {
            this.currentBetIndex++;
            this.updateBetDisplay();
        }
    }

    /** 
     * Handles the Decrease Bet button click.
     */
    public onDecreaseBetClicked() {
        if (this.currentBetIndex > 0) {
            this.currentBetIndex--;
            this.updateBetDisplay();
        }
    }

    /** 
     * Updates the bet display label. 
     */
    private updateBetDisplay() {
        if (this.betLabel && this.betLevels.length > 0) {
            const currentBet = this.betLevels[this.currentBetIndex];
            this.betLabel.string = `${this.api.getCurrency()}${currentBet.toFixed(2)}`;
        }
    }

    /** 
     * Enables or disables UI buttons based on the game state.
     * @param {boolean} isInteractable - Whether the buttons should be interactable.
     * @param {boolean} includeEndButton - Whether to include the End Bet button in the update (default true).
     */
    private setUIInteractable(isInteractable: boolean, includeEndButton: boolean = true) {
        if (this.feastButton) this.feastButton.interactable = isInteractable;
        if (this.increaseBetButton) this.increaseBetButton.interactable = isInteractable;
        if (this.decreaseBetButton) this.decreaseBetButton.interactable = isInteractable;
        if (includeEndButton && this.endBetButton) {
            this.endBetButton.interactable = isInteractable;
        }
    }
    
    /** 
     * Handles the End Bet button click to finalize the current round.
     */
    public async onEndBetButtonClicked() {
        try {
            this.currentBalance = (await this.api.endRound()).balance
                .amount / 1_000_000;
            this.updateBalanceDisplay();
        } catch (error) {
            console.error("Failed to end round:", error);
        }
    }

    /** 
     * Updates the balance display label.
     */
    private updateBalanceDisplay() {
        if (this.balanceLabel) {
            this.balanceLabel.string = `${this.api.getCurrency()}${this.currentBalance.toFixed(2)}`;
        }
    }
}
