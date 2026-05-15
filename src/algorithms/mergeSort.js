export function getMergeSortAnimations(arr) {
    const animations = [];
    const a = [...arr];
    mergeSortHelper(a, 0, a.length - 1, animations);
    return animations;
}

function mergeSortHelper(arr, left, right, animations) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    mergeSortHelper(arr, left, mid, animations);
    mergeSortHelper(arr, mid + 1, right, animations);
    merge(arr, left, mid, right, animations);
}

function merge(arr, left, mid, right, animations) {
    const leftArr = arr.slice(left, mid + 1);
    const rightArr = arr.slice(mid + 1, right + 1);
    let i = 0, j = 0, k = left;

    while (i < leftArr.length && j < rightArr.length) {
        animations.push(['compare', left + i, mid + 1 + j]);
        if (leftArr[i] <= rightArr[j]) {
            animations.push(['overwrite', k, leftArr[i]]);
            arr[k++] = leftArr[i++];
        } else {
            animations.push(['overwrite', k, rightArr[j]]);
            arr[k++] = rightArr[j++];
        }
    }
    while (i < leftArr.length) {
        animations.push(['overwrite', k, leftArr[i]]);
        arr[k++] = leftArr[i++];
    }
    while (j < rightArr.length) {
        animations.push(['overwrite', k, rightArr[j]]);
        arr[k++] = rightArr[j++];
    }
    for (let idx = left; idx <= right; idx++) {
        animations.push(['sorted', idx]);
    }
}
