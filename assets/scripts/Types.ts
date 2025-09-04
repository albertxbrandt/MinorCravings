/**
 * Types.ts - Defines TypeScript interfaces for session info and API responses
 * Vibe coded by Albert Brandt
 */

/**
 * Interface for Session Info
 * Extracted from URL parameters
 * @property {string | null} rgs_url - The RGS URL
 * @property {string | null} sessionID - The session ID
 * @property {string | null} currency - The currency code
 * @property {string | null } language - The language code
*/
export interface SessionInfo {
    rgs_url: string | null;
    sessionID: string | null;
    currency: string | null;
    language: string | null;
}


/** 
 * Interface for Meal Result Event
 * Represents the result of a meal round
 * @property {string} type - The type of event (always "mealResult")
 * @property {string[]} foods - Array of food item IDs involved in the meal
 * @property {boolean} busted - Indicates if the meal was busted
 * @property {number} totalWin - The total win amount from the meal
 */
export interface MealResultEvent {
    type: "mealResult";
    foods: string[];
    busted: boolean;
    totalWin: number;
}

/**
 * Interface for Play Response
 * Response from placing a bet
 * @property {object} round - Details about the round
 * @property {string | MealResultEvent[]} round.state - The state of the round or array of meal results
 * @property {number} round.payoutMultiplier - The payout multiplier for the round
 * @property {object} balance - Details about the player's balance
 * @property {number} balance.amount - The current balance amount
 */
export interface PlayResponse {
    round: {
        state: string | MealResultEvent[]; 
        payoutMultiplier: number;
    };
    balance: {
        amount: number;
    };
}


/** 
 * Interface for Authenticate Response
 * Response from authentication request
 * @property {object} balance - Details about the player's balance
 * @property {number} balance.amount - The current balance amount
 * @property {string} balance.currency - The currency code
 * @property {object} config - Configuration details
 * @property {number[]} config.betLevels - Array of available bet levels
 * @property {number} config.defaultBetLevel - The default bet level
 */
export interface AuthenticateResponse {
    balance: { 
        amount: number; 
        currency: string;
    };
    config: {
        betLevels: number[];
        defaultBetLevel: number;
    };
}