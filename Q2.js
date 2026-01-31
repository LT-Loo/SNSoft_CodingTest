// Q2
function recursiveSumAll(num) {
    if (num == 1) {return 1;}

    return num + recursiveSumAll(num - 1);
}

console.log(recursiveSumAll(5));
console.log(recursiveSumAll(9));