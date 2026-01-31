// Q3
var foo = [2, 5, 9, 13, 16, 19, 20, 21];
var bar = [1, 5, 7, 8, 12, 22, 29];

function getLeastKNumber(foo, bar, k) {
    var output = [];

    var fooInd = 0; barInd = 0; count = 0;
    while (fooInd < foo.length && barInd < bar.length && count < k) {
        if (foo[fooInd] < bar[barInd]) {
            output.push(foo[fooInd++]);
        } else {output.push(bar[barInd++]);}
        count++;
    }

    while (fooInd < foo.length && count < k) {
        output.push(foo[fooInd++]);
        count++;
    }

    while (barInd < bar.length && count < k) {
        output.push(bar[barInd++]);
        count++;
    }

    return output;
}

console.log(getLeastKNumber(foo, bar, 4));
console.log(getLeastKNumber(foo, bar, 6));
console.log(getLeastKNumber(foo, bar, 7));