// Q1
var strings = ["4999", "longestString", "23", "notLongest"];

function getLongestString(array) {
    var longest = 0;
    var longestString = "";

    for (string of array) {
        if (string.length > longest) {
            longest = string.length;
            longestString = string;
        }
    }

    return longestString;
}

console.log(getLongestString(strings));