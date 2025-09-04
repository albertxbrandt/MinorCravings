/**
 * ApiService.ts - Handles API interactions with the Remote Gaming Server (RGS)
 * Vibe coded by Albert Brandt
*/

import { SessionInfo, AuthenticateResponse, PlayResponse } from "./Types";

/** 
 * ApiService Class
 * Handles API requests to the RGS
 */
export class ApiService {
    private sessionInfo: SessionInfo;
    private readonly API_MULTIPLIER = 1_000_000;

    constructor() {
        this.sessionInfo = this.getLaunchParameters();
    }

    /** 
     * Extracts launch parameters from the URL
     * @return {SessionInfo} - The extracted session information
     */
    private getLaunchParameters(): SessionInfo {
        const params = new URLSearchParams(window.location.search);
        return {
            rgs_url: params.get('rgs_url'),
            sessionID: params.get('sessionID'),
            currency: params.get('currency'),
            language: params.get('language') || 'en',
        };
    }

    /** 
     * Authenticates the session with the RGS
     * @return {Promise<AuthenticateResponse>} - The authentication response
     */
    public async authenticate(): Promise<AuthenticateResponse> {
        return this.sendRequest<AuthenticateResponse>('/wallet/authenticate', {
            sessionID: this.sessionInfo.sessionID,
            language: this.sessionInfo.language,
        });
    }

    /** 
     * Places a bet for the current session
     * @param {number} betAmount - The amount to bet
     * @param {string} mode - The game mode (e.g., "medium", "high")
     * @return {Promise<PlayResponse>} - The response from placing the bet
     */
    public async placeBet(betAmount: number, mode: string): Promise<PlayResponse> {
        const body = {
            mode,
            currency: this.sessionInfo.currency,
            sessionID: this.sessionInfo.sessionID,
            amount: Math.round(betAmount * this.API_MULTIPLIER),
        };
        return this.sendRequest<PlayResponse>('/wallet/play', body);
    }

    /** 
     * Gets the currency code, converting "XSC" to "SC" and "XGC" to "GC"
     * @return {string} - The currency code
     */
    public getCurrency(): string {
        switch(this.sessionInfo.currency) {
            case "XSC":
                return "SC"
            case "XGC":
                return "GC"
            default:
                return this.sessionInfo.currency
        }
    }

    /** 
     * Ends the current round for the session
     * @return {Promise<AuthenticateResponse>} - The response from ending the round
     */
    public async endRound(): Promise<AuthenticateResponse> {
        return this.sendRequest<AuthenticateResponse>('/wallet/end-round', {
            sessionID: this.sessionInfo.sessionID,
        });
    }

    /** 
     * Sends a POST request to the specified endpoint with the given body
     * @param {string} endpoint - The API endpoint to send the request to
     * @param {any} body - The request body
     * @return {Promise<T>} - The response data
     * @throws {Error} - If the request fails or the RGS URL is not set
     */
    private async sendRequest<T>(endpoint: string, body: any): Promise<T> {
        if (!this.sessionInfo.rgs_url) {
            throw new Error("RGS URL not found in launch parameters.");
        }
        const url = `https://${this.sessionInfo.rgs_url}${endpoint}`;

        const response = await fetch(url, {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`HTTP error! Status: ${response.status} - ${JSON.stringify(errorData)}`);
        }
        return response.json();
    }
}


