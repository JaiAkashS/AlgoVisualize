export function getSelectionSortAnimations(arr) {
    const animations = [];
    const a = [...arr];
    const n = a.length;

    for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < n; j++) {
            animations.push(['compare', minIdx, j]);
            if (a[j] < a[minIdx]) {
                animations.push(['revert', minIdx, j]);
                minIdx = j;
            } else {
                animations.push(['revert', minIdx, j]);
            }
        }
        if (minIdx !== i) {
            animations.push(['swap', i, minIdx]);
            [a[i], a[minIdx]] = [a[minIdx], a[i]];
        }
        animations.push(['sorted', i]);
    }
    if (n > 0) animations.push(['sorted', n - 1]);
    return animations;
}
