/**
 * Paytables.ts - Defines paytables for different volatility modes in the game.
 * Vibe coded by Albert Brandt
 */

export type Paytable = { [foodId: string]: number };

export const PAYTABLE_MEDIUM_VOL: Paytable = {
    "single_olive": 0.8,
    "cherry_tomato": 0.9,
    "carrot_stick": 1.15,
    "kale_salad": 1.2,
    "celery_stick": 1.25,
    "apple": 1.3,
    "salad": 1.35,
    "pizza_slice": 1.4,
    "hot_dog": 1.5,
    "bacon_cheeseburger": 1.6,
    "large_fries": 1.7,
    "meat_lovers_pizza": 1.8,
    "fried_chicken_bucket": 2.0,
    "ice_cream_sundae": 2.2,
    "the_heart_stopper": 2.5,
    "donut_bacon_burger": 3.0,
    "chicken_waffles": 10.0,
    "expired_oyster": 0.1,
};

export const PAYTABLE_HIGH_VOL: Paytable = {
    // ... different multiplier values
};
