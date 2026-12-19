export const MORSE_TREE = {
    char: null,
    dot: {
        char: 'E',
        dot: {
            char: 'I',
            dot: {
                char: 'S',
                dot: { char: 'H' },
                dash: { char: 'V' },
            },
            dash: {
                char: 'U',
                dot: { char: 'F' },
            },
        },
        dash: {
            char: 'A',
            dot: {
                char: 'R',
                dot: { char: 'L' },
            },
            dash: {
                char: 'W',
                dot: { char: 'P' },
                dash: { char: 'J' },
            },
        },
    },
    dash: {
        char: 'T',
        dot: {
            char: 'N',
            dot: {
                char: 'D',
                dot: { char: 'B' },
                dash: { char: 'X' },
            },
            dash: {
                char: 'K',
                dot: { char: 'C' },
                dash: { char: 'Y' },
            },
        },
        dash: {
            char: 'M',
            dot: {
                char: 'G',
                dot: { char: 'Z' },
                dash: { char: 'Q' },
            },
            dash: { char: 'O' },
        },
    },
};