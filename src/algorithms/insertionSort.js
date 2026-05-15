export function getInsertionSortAnimations(arr) {
    const animations = [];
    const a = [...arr];
    const n = a.length;

    animations.push(['sorted', 0]);
    for (let i = 1; i < n; i++) {
        let j = i;
        animations.push(['compare', j, j - 1]);
        while (j > 0 && a[j - 1] > a[j]) {
            animations.push(['swap', j, j - 1]);
            [a[j], a[j - 1]] = [a[j - 1], a[j]];
            j--;
            if (j > 0) {
                animations.push(['revert', j + 1, j]);
                animations.push(['compare', j, j - 1]);
            } else {
                animations.push(['revert', j + 1, j]);
            }
        }
        if (j === i) animations.push(['revert', j, j - 1]);
        animations.push(['sorted', j]);
    }
    return animations;
}
