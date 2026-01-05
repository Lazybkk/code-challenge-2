/**
 * Implementation A: Iterative Loop
 * 
 * Complexity: O(n) - Time, O(1) - Space
 * Efficiency: 
 * - Time: Linear time complexity, requires n iterations
 * - Space: Constant space, only uses a few variables
 * - Pros: Simple, easy to understand, no stack overflow risk
 * - Cons: Slower for very large n compared to formula-based approach
 */
function sum_to_n_a(n: number): number {
    let sum = 0;
    for (let i = 1; i <= n; i++) {
        sum += i;
    }
    return sum;
}

/**
 * Implementation B: Mathematical Formula (Gauss's Formula)
 * 
 * Complexity: O(1) - Time, O(1) - Space
 * Efficiency:
 * - Time: Constant time, single calculation regardless of n
 * - Space: Constant space, no additional memory needed
 * - Pros: Fastest approach, works for any n (within safe integer range)
 * - Cons: Requires knowledge of mathematical formula
 * 
 * Formula: n * (n + 1) / 2
 * Derivation: Pair first and last (1+n), second and second-last (2+(n-1)), etc.
 * Each pair sums to (n+1), and there are n/2 pairs.
 */
function sum_to_n_b(n: number): number {
    return (n * (n + 1)) / 2;
}

/**
 * Implementation C: Recursive Approach
 * 
 * Complexity: O(n) - Time, O(n) - Space
 * Efficiency:
 * - Time: Linear time, requires n recursive calls
 * - Space: Linear space due to call stack (n stack frames)
 * - Pros: Elegant, demonstrates recursion understanding
 * - Cons: Stack overflow risk for large n, slower and uses more memory than iterative
 * 
 * Note: In practice, JavaScript/TypeScript engines have call stack limits (~10,000-50,000)
 * This will fail for very large n values.
 */
function sum_to_n_c(n: number): number {
    // Base case: sum of 0 is 0
    if (n <= 0) {
        return 0;
    }
    // Recursive case: n + sum of all numbers from 1 to (n-1)
    return n + sum_to_n_c(n - 1);
}

// Alternative Implementation C (if tail-call optimization is desired):
// Note: TypeScript/JavaScript doesn't guarantee TCO, but this is more stack-efficient
function sum_to_n_c_tail_recursive(n: number, accumulator: number = 0): number {
    if (n <= 0) {
        return accumulator;
    }
    return sum_to_n_c_tail_recursive(n - 1, accumulator + n);
}

// Test cases
console.log("Testing implementations:");
console.log("sum_to_n_a(5):", sum_to_n_a(5)); // Expected: 15
console.log("sum_to_n_b(5):", sum_to_n_b(5)); // Expected: 15
console.log("sum_to_n_c(5):", sum_to_n_c(5)); // Expected: 15

console.log("\nPerformance comparison (n=1000000):");
const n = 1000000;

console.time("Iterative (A)");
const resultA = sum_to_n_a(n);
console.timeEnd("Iterative (A)");

console.time("Formula (B)");
const resultB = sum_to_n_b(n);
console.timeEnd("Formula (B)");

// Note: Recursive approach will likely cause stack overflow for n=1000000
// Uncomment to test (will likely fail):
// console.time("Recursive (C)");
// const resultC = sum_to_n_c(n);
// console.timeEnd("Recursive (C)");

console.log("\nResults:", { resultA, resultB });

