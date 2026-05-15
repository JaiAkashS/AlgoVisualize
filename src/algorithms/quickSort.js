export function getQuickSortAnimations(arr) {
    const animations = [];
    const a = [...arr];
    quickSortHelper(a, 0, a.length - 1, animations);
    // Mark all as sorted at end
    for (let i = 0; i < a.length; i++) {
        animations.push(['sorted', i]);
    }
    return animations;
}

function quickSortHelper(arr, low, high, animations) {
    if (low >= high) return;
    const pivotIdx = partition(arr, low, high, animations);
    quickSortHelper(arr, low, pivotIdx - 1, animations);
    quickSortHelper(arr, pivotIdx + 1, high, animations);
}

function partition(arr, low, high, animations) {
    const pivot = arr[high];
    animations.push(['pivot', high]);
    let i = low - 1;

    for (let j = low; j < high; j++) {
        animations.push(['compare', j, high]);
        if (arr[j] <= pivot) {
            i++;
            if (i !== j) {
                animations.push(['swap', i, j]);
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            animations.push(['revert', j, high]);
        } else {
            animations.push(['revert', j, high]);
        }
    }
    animations.push(['swap', i + 1, high]);
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    animations.push(['unpivot', high]);
    return i + 1;
}
