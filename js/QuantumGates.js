import { Complex, ZERO, ONE } from './Complex.js';

export const GATES = {
    I: [
        [new Complex(1,0), ZERO], 
        [ZERO, new Complex(1,0)]
    ],
    X: [
        [ZERO, new Complex(1,0)], 
        [new Complex(1,0), ZERO]
    ],
    H: [
        [new Complex(0.7071,0), new Complex(0.7071,0)], 
        [new Complex(0.7071,0), new Complex(-0.7071,0)]
    ]
};