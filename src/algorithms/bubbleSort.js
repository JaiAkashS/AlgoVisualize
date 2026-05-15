// Returns array of animation steps: [type, idx1, idx2]
// types: 'compare', 'swap', 'sorted', 'overwrite'

export function getBubbleSortAnimations(arr) {
    const animations = [];
    const a = [...arr];
    const n = a.length;

    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            animations.push(['compare', j, j + 1]);
            if (a[j] > a[j + 1]) {
                animations.push(['swap', j, j + 1]);
                [a[j], a[j + 1]] = [a[j + 1], a[j]];
            }
            animations.push(['revert', j, j + 1]);
        }
        animations.push(['sorted', n - i - 1]);
    }
    if (n > 0) animations.push(['sorted', 0]);
    return animations;
}
