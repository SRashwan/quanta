export class Complex {
    constructor(re, im) {
        this.re = re;
        this.im = im;
    }

    add(c) {
        return new Complex(this.re + c.re, this.im + c.im);
    }

    mult(c) {
        return new Complex(
            this.re * c.re - this.im * c.im,
            this.re * c.im + this.im * c.re
        );
    }

    magSq() {
        return this.re**2 + this.im**2;
    }
}

export const ZERO = new Complex(0,0);
export const ONE = new Complex(1,0);