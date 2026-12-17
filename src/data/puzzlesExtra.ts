import type { Puzzle, PuzzleVariant, WordBankToken } from '../types/puzzle';

function makeVariants(
  py: PuzzleVariant,
  js: PuzzleVariant,
  cs: PuzzleVariant,
  cpp: PuzzleVariant
): Puzzle['variants'] {
  return { python: py, javascript: js, csharp: cs, cpp };
}

function wb(items: [string, WordBankToken['category']][]): WordBankToken[] {
  return items.map(([text, category]) => ({ text, category }));
}

export const EXTRA_PUZZLES: Puzzle[] = [
  {
    id: 'swap-variables',
    number: 13,
    title: 'Swap Variables',
    goal: 'Swap a and b using a temp variable, then print a.',
    expectedOutput: '7',
    constraint: 'Use variable temp',
    requiredIdentifiers: ['a', 'b', 'temp'],
    variants: makeVariants(
      {
        contextCode: 'a = 3\nb = 7',
        apiNote: 'Uses standard Python assignment and print(...)',
        solutionLines: ['temp = a', 'a = b', 'b = temp', 'print(a)'],
        wordBank: wb([['temp', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['=', 'operators'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`temp` saves `3`, `a` becomes `7`, and `b` becomes `3`.' }, { step: 2, detail: '`print(a)` outputs `7`.' }],
      },
      {
        contextCode: 'let a = 3, b = 7;',
        apiNote: 'Uses let temp and console.log(...)',
        solutionLines: ['let temp = a;', 'a = b;', 'b = temp;', 'console.log(a);'],
        wordBank: wb([['let', 'keywords'], ['temp', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`temp` holds `3` while `a` takes `7`.' }, { step: 2, detail: '`console.log(a);` logs `7`.' }],
      },
      {
        contextCode: 'int a = 3, b = 7;',
        apiNote: 'Uses int temp and Console.WriteLine(...)',
        solutionLines: ['int temp = a;', 'a = b;', 'b = temp;', 'Console.WriteLine(a);'],
        wordBank: wb([['int', 'keywords'], ['temp', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`temp` preserves `3` before `a` is overwritten with `7`.' }, { step: 2, detail: '`Console.WriteLine(a);` prints `7`.' }],
      },
      {
        contextCode: 'int a = 3, b = 7;',
        apiNote: 'Uses int temp and std::cout (<iostream>)',
        solutionLines: ['int temp = a;', 'a = b;', 'b = temp;', 'std::cout << a << std::endl;'],
        wordBank: wb([['int', 'keywords'], ['temp', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`temp` holds `3` during the swap.' }, { step: 2, detail: '`std::cout << a << std::endl;` prints `7`.' }],
      }
    ),
  },

  {
    id: 'rectangle-area',
    number: 14,
    title: 'Rectangle Area',
    goal: 'Multiply w and h into a variable named area and print area.',
    expectedOutput: '20',
    constraint: 'Use variable area',
    requiredIdentifiers: ['w', 'h', 'area'],
    variants: makeVariants(
      {
        contextCode: 'w = 5\nh = 4',
        solutionLines: ['area = w * h', 'print(area)'],
        wordBank: wb([['area', 'identifiers'], ['w', 'identifiers'], ['h', 'identifiers'], ['*', 'operators'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`5 * 4` computes `20`.' }, { step: 2, detail: '`print(area)` prints `20`.' }],
      },
      {
        contextCode: 'const w = 5, h = 4;',
        solutionLines: ['const area = w * h;', 'console.log(area);'],
        wordBank: wb([['const', 'keywords'], ['area', 'identifiers'], ['w', 'identifiers'], ['h', 'identifiers'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`const area = w * h;` stores `20`.' }, { step: 2, detail: '`console.log(area);` logs `20`.' }],
      },
      {
        contextCode: 'int w = 5, h = 4;',
        solutionLines: ['int area = w * h;', 'Console.WriteLine(area);'],
        wordBank: wb([['int', 'keywords'], ['area', 'identifiers'], ['w', 'identifiers'], ['h', 'identifiers'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`int area = w * h;` evaluates to `20`.' }, { step: 2, detail: '`Console.WriteLine(area);` prints `20`.' }],
      },
      {
        contextCode: 'int w = 5, h = 4;',
        solutionLines: ['int area = w * h;', 'std::cout << area << std::endl;'],
        wordBank: wb([['int', 'keywords'], ['area', 'identifiers'], ['w', 'identifiers'], ['h', 'identifiers'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`int area = w * h;` evaluates to `20`.' }, { step: 2, detail: '`std::cout << area << std::endl;` prints `20`.' }],
      }
    ),
  },

  {
    id: 'max-of-two',
    number: 15,
    title: 'Max of Two',
    goal: 'Use an if / else statement to set m to the larger of x and y, then print m.',
    expectedOutput: '12',
    constraint: 'Use if / else and m',
    requiredIdentifiers: ['x', 'y', 'm'],
    variants: makeVariants(
      {
        contextCode: 'x = 12\ny = 9',
        solutionLines: ['if x > y:', '    m = x', 'else:', '    m = y', 'print(m)'],
        wordBank: wb([['if', 'keywords'], ['else', 'keywords'], ['x', 'identifiers'], ['y', 'identifiers'], ['m', 'identifiers'], ['>', 'operators'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`12 > 9` is `True`, so `m` is set to `12`.' }, { step: 2, detail: '`print(m)` outputs `12`.' }],
      },
      {
        contextCode: 'const x = 12, y = 9;\nlet m = 0;',
        solutionLines: ['if (x > y) {', '  m = x;', '} else {', '  m = y;', '}', 'console.log(m);'],
        wordBank: wb([['if', 'keywords'], ['else', 'keywords'], ['x', 'identifiers'], ['y', 'identifiers'], ['m', 'identifiers'], ['>', 'operators'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`x > y` is `true`, setting `m = 12`.' }, { step: 2, detail: '`console.log(m);` prints `12`.' }],
      },
      {
        contextCode: 'int x = 12, y = 9;\nint m = 0;',
        solutionLines: ['if (x > y) {', '    m = x;', '} else {', '    m = y;', '}', 'Console.WriteLine(m);'],
        wordBank: wb([['if', 'keywords'], ['else', 'keywords'], ['x', 'identifiers'], ['y', 'identifiers'], ['m', 'identifiers'], ['>', 'operators'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`x > y` is `true`, so `m` becomes `12`.' }, { step: 2, detail: '`Console.WriteLine(m);` prints `12`.' }],
      },
      {
        contextCode: 'int x = 12, y = 9;\nint m = 0;',
        solutionLines: ['if (x > y) {', '    m = x;', '} else {', '    m = y;', '}', 'std::cout << m << std::endl;'],
        wordBank: wb([['if', 'keywords'], ['else', 'keywords'], ['x', 'identifiers'], ['y', 'identifiers'], ['m', 'identifiers'], ['>', 'operators'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`x > y` is `true`, setting `m = 12`.' }, { step: 2, detail: '`std::cout << m << std::endl;` prints `12`.' }],
      }
    ),
  },

  {
    id: 'absolute-value',
    number: 16,
    title: 'Absolute Value',
    goal: 'If v < 0, negate v (v = -v), then print v.',
    expectedOutput: '8',
    constraint: 'Must use an if statement',
    requiredIdentifiers: ['v'],
    variants: makeVariants(
      {
        contextCode: 'v = -8',
        solutionLines: ['if v < 0:', '    v = -v', 'print(v)'],
        wordBank: wb([['if', 'keywords'], ['v', 'identifiers'], ['<', 'operators'], ['0', 'literals'], ['-', 'operators'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`-8 < 0` is `True`, so `v` becomes `8`.' }, { step: 2, detail: '`print(v)` outputs `8`.' }],
      },
      {
        contextCode: 'let v = -8;',
        solutionLines: ['if (v < 0) {', '  v = -v;', '}', 'console.log(v);'],
        wordBank: wb([['if', 'keywords'], ['v', 'identifiers'], ['<', 'operators'], ['0', 'literals'], ['-', 'operators'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`v < 0` is `true`, negating `v` to `8`.' }, { step: 2, detail: '`console.log(v);` prints `8`.' }],
      },
      {
        contextCode: 'int v = -8;',
        solutionLines: ['if (v < 0) {', '    v = -v;', '}', 'Console.WriteLine(v);'],
        wordBank: wb([['if', 'keywords'], ['v', 'identifiers'], ['<', 'operators'], ['0', 'literals'], ['-', 'operators'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`v < 0` is `true`, setting `v = 8`.' }, { step: 2, detail: '`Console.WriteLine(v);` prints `8`.' }],
      },
      {
        contextCode: 'int v = -8;',
        solutionLines: ['if (v < 0) {', '    v = -v;', '}', 'std::cout << v << std::endl;'],
        wordBank: wb([['if', 'keywords'], ['v', 'identifiers'], ['<', 'operators'], ['0', 'literals'], ['-', 'operators'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`v < 0` is `true`, negating `v` to `8`.' }, { step: 2, detail: '`std::cout << v << std::endl;` prints `8`.' }],
      }
    ),
  },

  {
    id: 'clamp-minimum',
    number: 17,
    title: 'Clamp to Zero',
    goal: 'If val < 0, reset val to 0, then print val.',
    expectedOutput: '0',
    constraint: 'Use variable val',
    requiredIdentifiers: ['val'],
    variants: makeVariants(
      {
        contextCode: 'val = -3',
        solutionLines: ['if val < 0:', '    val = 0', 'print(val)'],
        wordBank: wb([['if', 'keywords'], ['val', 'identifiers'], ['<', 'operators'], ['0', 'literals'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`-3 < 0` is `True`, so `val` is clamped to `0`.' }, { step: 2, detail: '`print(val)` outputs `0`.' }],
      },
      {
        contextCode: 'let val = -3;',
        solutionLines: ['if (val < 0) {', '  val = 0;', '}', 'console.log(val);'],
        wordBank: wb([['if', 'keywords'], ['val', 'identifiers'], ['<', 'operators'], ['0', 'literals'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`val` is clamped to `0`.' }, { step: 2, detail: '`console.log(val);` logs `0`.' }],
      },
      {
        contextCode: 'int val = -3;',
        solutionLines: ['if (val < 0) {', '    val = 0;', '}', 'Console.WriteLine(val);'],
        wordBank: wb([['if', 'keywords'], ['val', 'identifiers'], ['<', 'operators'], ['0', 'literals'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`val` is clamped to `0`.' }, { step: 2, detail: '`Console.WriteLine(val);` prints `0`.' }],
      },
      {
        contextCode: 'int val = -3;',
        solutionLines: ['if (val < 0) {', '    val = 0;', '}', 'std::cout << val << std::endl;'],
        wordBank: wb([['if', 'keywords'], ['val', 'identifiers'], ['<', 'operators'], ['0', 'literals'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`val` is clamped to `0`.' }, { step: 2, detail: '`std::cout << val << std::endl;` prints `0`.' }],
      }
    ),
  },

  {
    id: 'fizzbuzz-check',
    number: 18,
    title: 'FizzBuzz Check',
    goal: 'Check if n is divisible by both 3 and 5, and if so print "FizzBuzz".',
    expectedOutput: 'FizzBuzz',
    constraint: 'Check % 3 == 0 and % 5 == 0',
    requiredIdentifiers: ['n'],
    variants: makeVariants(
      {
        contextCode: 'n = 15',
        solutionLines: ['if n % 3 == 0 and n % 5 == 0:', '    print("FizzBuzz")'],
        wordBank: wb([['if', 'keywords'], ['n', 'identifiers'], ['%', 'operators'], ['3', 'literals'], ['5', 'literals'], ['and', 'keywords'], ['print', 'keywords'], ['"FizzBuzz"', 'literals']]),
        explanation: [{ step: 1, detail: '`15 % 3 == 0` and `15 % 5 == 0` are both `True`.' }, { step: 2, detail: '`print("FizzBuzz")` outputs `FizzBuzz`.' }],
      },
      {
        contextCode: 'const n = 15;',
        solutionLines: ['if (n % 3 === 0 && n % 5 === 0) {', '  console.log("FizzBuzz");', '}'],
        wordBank: wb([['if', 'keywords'], ['n', 'identifiers'], ['%', 'operators'], ['3', 'literals'], ['5', 'literals'], ['&&', 'operators'], ['console.log', 'keywords'], ['"FizzBuzz"', 'literals']]),
        explanation: [{ step: 1, detail: 'Both modulo checks are `true`.' }, { step: 2, detail: '`console.log("FizzBuzz");` logs `FizzBuzz`.' }],
      },
      {
        contextCode: 'int n = 15;',
        solutionLines: ['if (n % 3 == 0 && n % 5 == 0) {', '    Console.WriteLine("FizzBuzz");', '}'],
        wordBank: wb([['if', 'keywords'], ['n', 'identifiers'], ['%', 'operators'], ['3', 'literals'], ['5', 'literals'], ['&&', 'operators'], ['Console.WriteLine', 'keywords'], ['"FizzBuzz"', 'literals']]),
        explanation: [{ step: 1, detail: 'Both modulo conditions are `true`.' }, { step: 2, detail: '`Console.WriteLine("FizzBuzz");` prints `FizzBuzz`.' }],
      },
      {
        contextCode: 'int n = 15;',
        solutionLines: ['if (n % 3 == 0 && n % 5 == 0) {', '    std::cout << "FizzBuzz" << std::endl;', '}'],
        wordBank: wb([['if', 'keywords'], ['n', 'identifiers'], ['%', 'operators'], ['3', 'literals'], ['5', 'literals'], ['&&', 'operators'], ['std::cout', 'keywords'], ['"FizzBuzz"', 'literals']]),
        explanation: [{ step: 1, detail: 'Both modulo conditions are `true`.' }, { step: 2, detail: '`std::cout << "FizzBuzz" << std::endl;` prints `FizzBuzz`.' }],
      }
    ),
  },

  {
    id: 'sum-1-to-n',
    number: 19,
    title: 'Sum 1 to N',
    goal: 'Loop i from 1 to n inclusive, adding i into s, then print s.',
    expectedOutput: '15',
    constraint: 'Use loop and s',
    requiredIdentifiers: ['n', 's'],
    variants: makeVariants(
      {
        contextCode: 'n = 5\ns = 0',
        apiNote: 'Uses range(1, n + 1) for inclusive upper bound',
        solutionLines: ['for i in range(1, n + 1):', '    s += i', 'print(s)'],
        wordBank: wb([['for', 'keywords'], ['i', 'identifiers'], ['range', 'keywords'], ['1', 'literals'], ['n', 'identifiers'], ['s', 'identifiers'], ['+=', 'operators'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`range(1, 6)` yields `1, 2, 3, 4, 5`.' }, { step: 2, detail: '`s` sums to `15` and `print(s)` outputs `15`.' }],
      },
      {
        contextCode: 'const n = 5;\nlet s = 0;',
        solutionLines: ['for (let i = 1; i <= n; i++) {', '  s += i;', '}', 'console.log(s);'],
        wordBank: wb([['for', 'keywords'], ['let', 'keywords'], ['i', 'identifiers'], ['<=', 'operators'], ['n', 'identifiers'], ['s', 'identifiers'], ['+=', 'operators'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`i` runs `1..5`, accumulating `15` in `s`.' }, { step: 2, detail: '`console.log(s);` prints `15`.' }],
      },
      {
        contextCode: 'int n = 5;\nint s = 0;',
        solutionLines: ['for (int i = 1; i <= n; i++) {', '    s += i;', '}', 'Console.WriteLine(s);'],
        wordBank: wb([['for', 'keywords'], ['int', 'keywords'], ['i', 'identifiers'], ['<=', 'operators'], ['n', 'identifiers'], ['s', 'identifiers'], ['+=', 'operators'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`i` runs `1..5`, summing to `15`.' }, { step: 2, detail: '`Console.WriteLine(s);` prints `15`.' }],
      },
      {
        contextCode: 'int n = 5;\nint s = 0;',
        solutionLines: ['for (int i = 1; i <= n; i++) {', '    s += i;', '}', 'std::cout << s << std::endl;'],
        wordBank: wb([['for', 'keywords'], ['int', 'keywords'], ['i', 'identifiers'], ['<=', 'operators'], ['n', 'identifiers'], ['s', 'identifiers'], ['+=', 'operators'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`i` runs `1..5`, summing to `15`.' }, { step: 2, detail: '`std::cout << s << std::endl;` prints `15`.' }],
      }
    ),
  },

  {
    id: 'even-index-sum',
    number: 20,
    title: 'Even-Index Sum',
    goal: 'Add arr[0] and arr[2] into s and print s.',
    expectedOutput: '40',
    constraint: 'Use arr[0], arr[2], and s',
    requiredIdentifiers: ['arr', 's'],
    variants: makeVariants(
      {
        contextCode: 'arr = [10, 20, 30, 40]',
        solutionLines: ['s = arr[0] + arr[2]', 'print(s)'],
        wordBank: wb([['s', 'identifiers'], ['arr', 'identifiers'], ['0', 'literals'], ['2', 'literals'], ['+', 'operators'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`arr[0]` is `10` and `arr[2]` is `30`.' }, { step: 2, detail: '`print(s)` outputs `40`.' }],
      },
      {
        contextCode: 'const arr = [10, 20, 30, 40];',
        solutionLines: ['const s = arr[0] + arr[2];', 'console.log(s);'],
        wordBank: wb([['const', 'keywords'], ['s', 'identifiers'], ['arr', 'identifiers'], ['0', 'literals'], ['2', 'literals'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`10 + 30 = 40`.' }, { step: 2, detail: '`console.log(s);` logs `40`.' }],
      },
      {
        contextCode: 'int[] arr = { 10, 20, 30, 40 };',
        solutionLines: ['int s = arr[0] + arr[2];', 'Console.WriteLine(s);'],
        wordBank: wb([['int', 'keywords'], ['s', 'identifiers'], ['arr', 'identifiers'], ['0', 'literals'], ['2', 'literals'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`10 + 30 = 40`.' }, { step: 2, detail: '`Console.WriteLine(s);` prints `40`.' }],
      },
      {
        contextCode: 'int arr[] = { 10, 20, 30, 40 };',
        solutionLines: ['int s = arr[0] + arr[2];', 'std::cout << s << std::endl;'],
        wordBank: wb([['int', 'keywords'], ['s', 'identifiers'], ['arr', 'identifiers'], ['0', 'literals'], ['2', 'literals'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`10 + 30 = 40`.' }, { step: 2, detail: '`std::cout << s << std::endl;` prints `40`.' }],
      }
    ),
  },

  {
    id: 'array-product',
    number: 21,
    title: 'Array Product',
    goal: 'Loop over nums, multiply each element into prod, and print prod.',
    expectedOutput: '24',
    constraint: 'Use loop and prod',
    requiredIdentifiers: ['nums', 'prod'],
    variants: makeVariants(
      {
        contextCode: 'nums = [2, 3, 4]\nprod = 1',
        solutionLines: ['for x in nums:', '    prod *= x', 'print(prod)'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['prod', 'identifiers'], ['*=', 'operators'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`1 * 2 * 3 * 4 = 24`.' }, { step: 2, detail: '`print(prod)` outputs `24`.' }],
      },
      {
        contextCode: 'const nums = [2, 3, 4];\nlet prod = 1;',
        solutionLines: ['for (const x of nums) {', '  prod *= x;', '}', 'console.log(prod);'],
        wordBank: wb([['for', 'keywords'], ['of', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['prod', 'identifiers'], ['*=', 'operators'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`prod` multiplies to `24`.' }, { step: 2, detail: '`console.log(prod);` prints `24`.' }],
      },
      {
        contextCode: 'int[] nums = { 2, 3, 4 };\nint prod = 1;',
        solutionLines: ['foreach (int x in nums) {', '    prod *= x;', '}', 'Console.WriteLine(prod);'],
        wordBank: wb([['foreach', 'keywords'], ['int', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['prod', 'identifiers'], ['*=', 'operators'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`prod` multiplies to `24`.' }, { step: 2, detail: '`Console.WriteLine(prod);` prints `24`.' }],
      },
      {
        contextCode: 'int nums[] = { 2, 3, 4 };\nint prod = 1;',
        solutionLines: ['for (int x : nums) {', '    prod *= x;', '}', 'std::cout << prod << std::endl;'],
        wordBank: wb([['for', 'keywords'], ['int', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['prod', 'identifiers'], ['*=', 'operators'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`prod` multiplies to `24`.' }, { step: 2, detail: '`std::cout << prod << std::endl;` prints `24`.' }],
      }
    ),
  },

  {
    id: 'count-matches',
    number: 22,
    title: 'Count Fives',
    goal: 'Loop over nums, increment c whenever an element equals 5, and print c.',
    expectedOutput: '2',
    constraint: 'Use c and == 5',
    requiredIdentifiers: ['nums', 'c'],
    variants: makeVariants(
      {
        contextCode: 'nums = [1, 5, 5, 2]\nc = 0',
        solutionLines: ['for x in nums:', '    if x == 5:', '        c += 1', 'print(c)'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['if', 'keywords'], ['==', 'operators'], ['5', 'literals'], ['c', 'identifiers'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: 'Two elements equal `5`, so `c` becomes `2`.' }, { step: 2, detail: '`print(c)` outputs `2`.' }],
      },
      {
        contextCode: 'const nums = [1, 5, 5, 2];\nlet c = 0;',
        solutionLines: ['for (const x of nums) {', '  if (x === 5) {', '    c++;', '  }', '}', 'console.log(c);'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['===', 'operators'], ['5', 'literals'], ['c', 'identifiers'], ['++', 'operators'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`c` increments twice for the two `5`s.' }, { step: 2, detail: '`console.log(c);` prints `2`.' }],
      },
      {
        contextCode: 'int[] nums = { 1, 5, 5, 2 };\nint c = 0;',
        solutionLines: ['foreach (int x in nums) {', '    if (x == 5) {', '        c++;', '    }', '}', 'Console.WriteLine(c);'],
        wordBank: wb([['foreach', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['==', 'operators'], ['5', 'literals'], ['c', 'identifiers'], ['++', 'operators'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`c` increments twice.' }, { step: 2, detail: '`Console.WriteLine(c);` prints `2`.' }],
      },
      {
        contextCode: 'int nums[] = { 1, 5, 5, 2 };\nint c = 0;',
        solutionLines: ['for (int x : nums) {', '    if (x == 5) {', '        c++;', '    }', '}', 'std::cout << c << std::endl;'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['==', 'operators'], ['5', 'literals'], ['c', 'identifiers'], ['++', 'operators'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`c` increments twice.' }, { step: 2, detail: '`std::cout << c << std::endl;` prints `2`.' }],
      }
    ),
  },

  {
    id: 'find-minimum',
    number: 23,
    title: 'Find Minimum',
    goal: 'Loop over nums, update low whenever an element < low, and print low.',
    expectedOutput: '3',
    constraint: 'Use low and an if check',
    requiredIdentifiers: ['nums', 'low'],
    variants: makeVariants(
      {
        contextCode: 'nums = [8, 3, 6]\nlow = nums[0]',
        solutionLines: ['for x in nums:', '    if x < low:', '        low = x', 'print(low)'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['if', 'keywords'], ['<', 'operators'], ['low', 'identifiers'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`3 < 8` updates `low = 3`.' }, { step: 2, detail: '`print(low)` outputs `3`.' }],
      },
      {
        contextCode: 'const nums = [8, 3, 6];\nlet low = nums[0];',
        solutionLines: ['for (const x of nums) {', '  if (x < low) {', '    low = x;', '  }', '}', 'console.log(low);'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['<', 'operators'], ['low', 'identifiers'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`low` updates to `3`.' }, { step: 2, detail: '`console.log(low);` prints `3`.' }],
      },
      {
        contextCode: 'int[] nums = { 8, 3, 6 };\nint low = nums[0];',
        solutionLines: ['foreach (int x in nums) {', '    if (x < low) {', '        low = x;', '    }', '}', 'Console.WriteLine(low);'],
        wordBank: wb([['foreach', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['<', 'operators'], ['low', 'identifiers'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`low` updates to `3`.' }, { step: 2, detail: '`Console.WriteLine(low);` prints `3`.' }],
      },
      {
        contextCode: 'int nums[] = { 8, 3, 6 };\nint low = nums[0];',
        solutionLines: ['for (int x : nums) {', '    if (x < low) {', '        low = x;', '    }', '}', 'std::cout << low << std::endl;'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['<', 'operators'], ['low', 'identifiers'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`low` updates to `3`.' }, { step: 2, detail: '`std::cout << low << std::endl;` prints `3`.' }],
      }
    ),
  },

  {
    id: 'average-of-three',
    number: 24,
    title: 'Average of Three',
    goal: 'Compute (a + b + c) / 3 into avg and print avg.',
    expectedOutput: '6',
    constraint: 'Use variable avg',
    requiredIdentifiers: ['a', 'b', 'c', 'avg'],
    variants: makeVariants(
      {
        contextCode: 'a = 4\nb = 6\nc = 8',
        apiNote: 'Uses integer floor division // 3 so output is 6 (not 6.0)',
        solutionLines: ['avg = (a + b + c) // 3', 'print(avg)'],
        wordBank: wb([['avg', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['c', 'identifiers'], ['//', 'operators'], ['3', 'literals'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`(4 + 6 + 8) // 3` is `18 // 3 = 6`.' }, { step: 2, detail: '`print(avg)` outputs `6`.' }],
      },
      {
        contextCode: 'const a = 4, b = 6, c = 8;',
        solutionLines: ['const avg = (a + b + c) / 3;', 'console.log(avg);'],
        wordBank: wb([['const', 'keywords'], ['avg', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['c', 'identifiers'], ['/', 'operators'], ['3', 'literals'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`18 / 3` is `6`.' }, { step: 2, detail: '`console.log(avg);` logs `6`.' }],
      },
      {
        contextCode: 'int a = 4, b = 6, c = 8;',
        solutionLines: ['int avg = (a + b + c) / 3;', 'Console.WriteLine(avg);'],
        wordBank: wb([['int', 'keywords'], ['avg', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['c', 'identifiers'], ['/', 'operators'], ['3', 'literals'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`18 / 3` is `6`.' }, { step: 2, detail: '`Console.WriteLine(avg);` prints `6`.' }],
      },
      {
        contextCode: 'int a = 4, b = 6, c = 8;',
        solutionLines: ['int avg = (a + b + c) / 3;', 'std::cout << avg << std::endl;'],
        wordBank: wb([['int', 'keywords'], ['avg', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['c', 'identifiers'], ['/', 'operators'], ['3', 'literals'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`18 / 3` is `6`.' }, { step: 2, detail: '`std::cout << avg << std::endl;` prints `6`.' }],
      }
    ),
  },

  {
    id: 'square-function',
    number: 25,
    title: 'Square Function',
    goal: 'Define a function named square that takes x and returns x * x, then print square(5).',
    expectedOutput: '25',
    constraint: 'Define function square',
    requiredIdentifiers: ['square'],
    variants: makeVariants(
      {
        solutionLines: ['def square(x):', '    return x * x', 'print(square(5))'],
        wordBank: wb([['def', 'keywords'], ['square', 'identifiers'], ['x', 'identifiers'], ['return', 'keywords'], ['*', 'operators'], ['5', 'literals'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`square(5)` returns `5 * 5 = 25`.' }, { step: 2, detail: '`print(square(5))` outputs `25`.' }],
      },
      {
        solutionLines: ['function square(x) {', '  return x * x;', '}', 'console.log(square(5));'],
        wordBank: wb([['function', 'keywords'], ['square', 'identifiers'], ['x', 'identifiers'], ['return', 'keywords'], ['*', 'operators'], ['5', 'literals'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`square(5)` returns `25`.' }, { step: 2, detail: '`console.log(square(5));` logs `25`.' }],
      },
      {
        solutionLines: ['int square(int x) {', '    return x * x;', '}', 'Console.WriteLine(square(5));'],
        wordBank: wb([['int', 'keywords'], ['square', 'identifiers'], ['x', 'identifiers'], ['return', 'keywords'], ['*', 'operators'], ['5', 'literals'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`square(5)` returns `25`.' }, { step: 2, detail: '`Console.WriteLine(square(5));` prints `25`.' }],
      },
      {
        solutionLines: ['int square(int x) {', '    return x * x;', '}', 'std::cout << square(5) << std::endl;'],
        wordBank: wb([['int', 'keywords'], ['square', 'identifiers'], ['x', 'identifiers'], ['return', 'keywords'], ['*', 'operators'], ['5', 'literals'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`square(5)` returns `25`.' }, { step: 2, detail: '`std::cout << square(5) << std::endl;` prints `25`.' }],
      }
    ),
  },

  {
    id: 'add-function',
    number: 26,
    title: 'Add Function',
    goal: 'Define a function named add taking a and b and returning a + b, then print add(9, 4).',
    expectedOutput: '13',
    constraint: 'Define function add',
    requiredIdentifiers: ['add'],
    variants: makeVariants(
      {
        solutionLines: ['def add(a, b):', '    return a + b', 'print(add(9, 4))'],
        wordBank: wb([['def', 'keywords'], ['add', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['return', 'keywords'], ['+', 'operators'], ['9', 'literals'], ['4', 'literals'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`add(9, 4)` returns `13`.' }, { step: 2, detail: '`print(add(9, 4))` outputs `13`.' }],
      },
      {
        solutionLines: ['function add(a, b) {', '  return a + b;', '}', 'console.log(add(9, 4));'],
        wordBank: wb([['function', 'keywords'], ['add', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['return', 'keywords'], ['+', 'operators'], ['9', 'literals'], ['4', 'literals'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`add(9, 4)` returns `13`.' }, { step: 2, detail: '`console.log(add(9, 4));` logs `13`.' }],
      },
      {
        solutionLines: ['int add(int a, int b) {', '    return a + b;', '}', 'Console.WriteLine(add(9, 4));'],
        wordBank: wb([['int', 'keywords'], ['add', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['return', 'keywords'], ['+', 'operators'], ['9', 'literals'], ['4', 'literals'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`add(9, 4)` returns `13`.' }, { step: 2, detail: '`Console.WriteLine(add(9, 4));` prints `13`.' }],
      },
      {
        solutionLines: ['int add(int a, int b) {', '    return a + b;', '}', 'std::cout << add(9, 4) << std::endl;'],
        wordBank: wb([['int', 'keywords'], ['add', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['return', 'keywords'], ['+', 'operators'], ['9', 'literals'], ['4', 'literals'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`add(9, 4)` returns `13`.' }, { step: 2, detail: '`std::cout << add(9, 4) << std::endl;` prints `13`.' }],
      }
    ),
  },

  {
    id: 'max-function',
    number: 27,
    title: 'Max Function',
    goal: 'Define maxOf(a, b) using if (a > b) return a; else return b;, then print maxOf(4, 9).',
    expectedOutput: '9',
    constraint: 'Define function maxOf',
    requiredIdentifiers: ['maxOf'],
    variants: makeVariants(
      {
        solutionLines: ['def maxOf(a, b):', '    if a > b:', '        return a', '    return b', 'print(maxOf(4, 9))'],
        wordBank: wb([['def', 'keywords'], ['maxOf', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['if', 'keywords'], ['>', 'operators'], ['return', 'keywords'], ['4', 'literals'], ['9', 'literals'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`4 > 9` is `False`, so `maxOf(4, 9)` returns `9`.' }, { step: 2, detail: '`print(maxOf(4, 9))` outputs `9`.' }],
      },
      {
        solutionLines: ['function maxOf(a, b) {', '  if (a > b) return a;', '  return b;', '}', 'console.log(maxOf(4, 9));'],
        wordBank: wb([['function', 'keywords'], ['maxOf', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['if', 'keywords'], ['>', 'operators'], ['return', 'keywords'], ['4', 'literals'], ['9', 'literals'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`4 > 9` is `false`, returning `9`.' }, { step: 2, detail: '`console.log(maxOf(4, 9));` logs `9`.' }],
      },
      {
        solutionLines: ['int maxOf(int a, int b) {', '    if (a > b) return a;', '    return b;', '}', 'Console.WriteLine(maxOf(4, 9));'],
        wordBank: wb([['int', 'keywords'], ['maxOf', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['if', 'keywords'], ['>', 'operators'], ['return', 'keywords'], ['4', 'literals'], ['9', 'literals'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`4 > 9` is `false`, returning `9`.' }, { step: 2, detail: '`Console.WriteLine(maxOf(4, 9));` prints `9`.' }],
      },
      {
        solutionLines: ['int maxOf(int a, int b) {', '    if (a > b) return a;', '    return b;', '}', 'std::cout << maxOf(4, 9) << std::endl;'],
        wordBank: wb([['int', 'keywords'], ['maxOf', 'identifiers'], ['a', 'identifiers'], ['b', 'identifiers'], ['if', 'keywords'], ['>', 'operators'], ['return', 'keywords'], ['4', 'literals'], ['9', 'literals'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`4 > 9` is `false`, returning `9`.' }, { step: 2, detail: '`std::cout << maxOf(4, 9) << std::endl;` prints `9`.' }],
      }
    ),
  },

  {
    id: 'string-concat',
    number: 28,
    title: 'Greeting Concat',
    goal: 'Concatenate "Hi " and name into out, then print out.',
    expectedOutput: 'Hi Ada',
    constraint: 'Use variable out',
    requiredIdentifiers: ['name', 'out'],
    variants: makeVariants(
      {
        contextCode: 'name = "Ada"',
        solutionLines: ['out = "Hi " + name', 'print(out)'],
        wordBank: wb([['out', 'identifiers'], ['"Hi "', 'literals'], ['+', 'operators'], ['name', 'identifiers'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`"Hi " + "Ada"` produces `"Hi Ada"`.' }, { step: 2, detail: '`print(out)` outputs `Hi Ada`.' }],
      },
      {
        contextCode: 'const name = "Ada";',
        solutionLines: ['const out = "Hi " + name;', 'console.log(out);'],
        wordBank: wb([['const', 'keywords'], ['out', 'identifiers'], ['"Hi "', 'literals'], ['+', 'operators'], ['name', 'identifiers'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`"Hi " + name` builds `"Hi Ada"`.' }, { step: 2, detail: '`console.log(out);` logs `Hi Ada`.' }],
      },
      {
        contextCode: 'string name = "Ada";',
        solutionLines: ['string out = "Hi " + name;', 'Console.WriteLine(out);'],
        wordBank: wb([['string', 'keywords'], ['out', 'identifiers'], ['"Hi "', 'literals'], ['+', 'operators'], ['name', 'identifiers'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`"Hi " + name` builds `"Hi Ada"`.' }, { step: 2, detail: '`Console.WriteLine(out);` prints `Hi Ada`.' }],
      },
      {
        contextCode: 'std::string name = "Ada";',
        apiNote: 'Uses std::string concatenation (+)',
        solutionLines: ['std::string out = "Hi " + name;', 'std::cout << out << std::endl;'],
        wordBank: wb([['std::string', 'keywords'], ['out', 'identifiers'], ['"Hi "', 'literals'], ['+', 'operators'], ['name', 'identifiers'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`"Hi " + name` creates `"Hi Ada"`.' }, { step: 2, detail: '`std::cout << out << std::endl;` prints `Hi Ada`.' }],
      }
    ),
  },

  {
    id: 'remainder-check',
    number: 29,
    title: 'Modulo Remainder',
    goal: 'Compute the remainder of a divided by b into rem and print rem.',
    expectedOutput: '2',
    constraint: 'Use variable rem',
    requiredIdentifiers: ['a', 'b', 'rem'],
    variants: makeVariants(
      {
        contextCode: 'a = 17\nb = 5',
        solutionLines: ['rem = a % b', 'print(rem)'],
        wordBank: wb([['rem', 'identifiers'], ['a', 'identifiers'], ['%', 'operators'], ['b', 'identifiers'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`17 % 5` is `2`.' }, { step: 2, detail: '`print(rem)` outputs `2`.' }],
      },
      {
        contextCode: 'const a = 17, b = 5;',
        solutionLines: ['const rem = a % b;', 'console.log(rem);'],
        wordBank: wb([['const', 'keywords'], ['rem', 'identifiers'], ['a', 'identifiers'], ['%', 'operators'], ['b', 'identifiers'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`17 % 5` is `2`.' }, { step: 2, detail: '`console.log(rem);` logs `2`.' }],
      },
      {
        contextCode: 'int a = 17, b = 5;',
        solutionLines: ['int rem = a % b;', 'Console.WriteLine(rem);'],
        wordBank: wb([['int', 'keywords'], ['rem', 'identifiers'], ['a', 'identifiers'], ['%', 'operators'], ['b', 'identifiers'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`17 % 5` is `2`.' }, { step: 2, detail: '`Console.WriteLine(rem);` prints `2`.' }],
      },
      {
        contextCode: 'int a = 17, b = 5;',
        solutionLines: ['int rem = a % b;', 'std::cout << rem << std::endl;'],
        wordBank: wb([['int', 'keywords'], ['rem', 'identifiers'], ['a', 'identifiers'], ['%', 'operators'], ['b', 'identifiers'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`17 % 5` is `2`.' }, { step: 2, detail: '`std::cout << rem << std::endl;` prints `2`.' }],
      }
    ),
  },

  {
    id: 'power-by-loop',
    number: 30,
    title: 'Power by Loop',
    goal: 'Loop exp times multiplying res *= base, then print res.',
    expectedOutput: '8',
    constraint: 'Use loop and res',
    requiredIdentifiers: ['base', 'exp', 'res'],
    variants: makeVariants(
      {
        contextCode: 'base = 2\nexp = 3\nres = 1',
        solutionLines: ['for i in range(exp):', '    res *= base', 'print(res)'],
        wordBank: wb([['for', 'keywords'], ['i', 'identifiers'], ['range', 'keywords'], ['exp', 'identifiers'], ['res', 'identifiers'], ['*=', 'operators'], ['base', 'identifiers'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: 'Loop runs 3 times: `1 * 2 * 2 * 2 = 8`.' }, { step: 2, detail: '`print(res)` outputs `8`.' }],
      },
      {
        contextCode: 'const base = 2, exp = 3;\nlet res = 1;',
        solutionLines: ['for (let i = 0; i < exp; i++) {', '  res *= base;', '}', 'console.log(res);'],
        wordBank: wb([['for', 'keywords'], ['let', 'keywords'], ['i', 'identifiers'], ['<', 'operators'], ['exp', 'identifiers'], ['res', 'identifiers'], ['*=', 'operators'], ['base', 'identifiers'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`res` multiplies by `2` three times (`8`).' }, { step: 2, detail: '`console.log(res);` logs `8`.' }],
      },
      {
        contextCode: 'int base = 2, exp = 3;\nint res = 1;',
        solutionLines: ['for (int i = 0; i < exp; i++) {', '    res *= base;', '}', 'Console.WriteLine(res);'],
        wordBank: wb([['for', 'keywords'], ['int', 'keywords'], ['i', 'identifiers'], ['<', 'operators'], ['exp', 'identifiers'], ['res', 'identifiers'], ['*=', 'operators'], ['base', 'identifiers'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`res` becomes `8`.' }, { step: 2, detail: '`Console.WriteLine(res);` prints `8`.' }],
      },
      {
        contextCode: 'int base = 2, exp = 3;\nint res = 1;',
        solutionLines: ['for (int i = 0; i < exp; i++) {', '    res *= base;', '}', 'std::cout << res << std::endl;'],
        wordBank: wb([['for', 'keywords'], ['int', 'keywords'], ['i', 'identifiers'], ['<', 'operators'], ['exp', 'identifiers'], ['res', 'identifiers'], ['*=', 'operators'], ['base', 'identifiers'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`res` becomes `8`.' }, { step: 2, detail: '`std::cout << res << std::endl;` prints `8`.' }],
      }
    ),
  },

  {
    id: 'last-element',
    number: 31,
    title: 'Last Element',
    goal: 'Store the last element of arr using its length into last, then print last.',
    expectedOutput: '20',
    constraint: 'Use variable last',
    requiredIdentifiers: ['arr', 'last'],
    variants: makeVariants(
      {
        contextCode: 'arr = [5, 10, 15, 20]',
        apiNote: 'Uses len(arr) - 1 indexing',
        solutionLines: ['last = arr[len(arr) - 1]', 'print(last)'],
        wordBank: wb([['last', 'identifiers'], ['arr', 'identifiers'], ['len', 'keywords'], ['1', 'literals'], ['-', 'operators'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`len(arr) - 1` is `3`, and `arr[3]` is `20`.' }, { step: 2, detail: '`print(last)` outputs `20`.' }],
      },
      {
        contextCode: 'const arr = [5, 10, 15, 20];',
        apiNote: 'Uses arr.length - 1 indexing',
        solutionLines: ['const last = arr[arr.length - 1];', 'console.log(last);'],
        wordBank: wb([['const', 'keywords'], ['last', 'identifiers'], ['arr', 'identifiers'], ['length', 'identifiers'], ['1', 'literals'], ['-', 'operators'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`arr[4 - 1]` is `20`.' }, { step: 2, detail: '`console.log(last);` logs `20`.' }],
      },
      {
        contextCode: 'int[] arr = { 5, 10, 15, 20 };',
        apiNote: 'Uses arr.Length - 1 indexing',
        solutionLines: ['int last = arr[arr.Length - 1];', 'Console.WriteLine(last);'],
        wordBank: wb([['int', 'keywords'], ['last', 'identifiers'], ['arr', 'identifiers'], ['arr.Length', 'identifiers'], ['1', 'literals'], ['-', 'operators'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`arr[arr.Length - 1]` is `20`.' }, { step: 2, detail: '`Console.WriteLine(last);` prints `20`.' }],
      },
      {
        contextCode: 'int arr[] = { 5, 10, 15, 20 };\nint size = 4;',
        apiNote: 'Uses size - 1 indexing on fixed array',
        solutionLines: ['int last = arr[size - 1];', 'std::cout << last << std::endl;'],
        wordBank: wb([['int', 'keywords'], ['last', 'identifiers'], ['arr', 'identifiers'], ['size', 'identifiers'], ['1', 'literals'], ['-', 'operators'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`arr[4 - 1]` is `20`.' }, { step: 2, detail: '`std::cout << last << std::endl;` prints `20`.' }],
      }
    ),
  },

  {
    id: 'sum-of-squares',
    number: 32,
    title: 'Sum of Squares',
    goal: 'Loop over nums, add each element squared (x * x) into s, and print s.',
    expectedOutput: '14',
    constraint: 'Use loop and s',
    requiredIdentifiers: ['nums', 's'],
    variants: makeVariants(
      {
        contextCode: 'nums = [1, 2, 3]\ns = 0',
        solutionLines: ['for x in nums:', '    s += x * x', 'print(s)'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['s', 'identifiers'], ['+=', 'operators'], ['*', 'operators'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`1*1 + 2*2 + 3*3 = 1 + 4 + 9 = 14`.' }, { step: 2, detail: '`print(s)` outputs `14`.' }],
      },
      {
        contextCode: 'const nums = [1, 2, 3];\nlet s = 0;',
        solutionLines: ['for (const x of nums) {', '  s += x * x;', '}', 'console.log(s);'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['s', 'identifiers'], ['+=', 'operators'], ['*', 'operators'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`s` accumulates `1 + 4 + 9 = 14`.' }, { step: 2, detail: '`console.log(s);` logs `14`.' }],
      },
      {
        contextCode: 'int[] nums = { 1, 2, 3 };\nint s = 0;',
        solutionLines: ['foreach (int x in nums) {', '    s += x * x;', '}', 'Console.WriteLine(s);'],
        wordBank: wb([['foreach', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['s', 'identifiers'], ['+=', 'operators'], ['*', 'operators'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`s` accumulates `14`.' }, { step: 2, detail: '`Console.WriteLine(s);` prints `14`.' }],
      },
      {
        contextCode: 'int nums[] = { 1, 2, 3 };\nint s = 0;',
        solutionLines: ['for (int x : nums) {', '    s += x * x;', '}', 'std::cout << s << std::endl;'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['s', 'identifiers'], ['+=', 'operators'], ['*', 'operators'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`s` accumulates `14`.' }, { step: 2, detail: '`std::cout << s << std::endl;` prints `14`.' }],
      }
    ),
  },

  {
    id: 'count-evens',
    number: 33,
    title: 'Count Evens',
    goal: 'Loop over nums, increment ev whenever an element is even (% 2 == 0), and print ev.',
    expectedOutput: '2',
    constraint: 'Use ev and % 2 == 0',
    requiredIdentifiers: ['nums', 'ev'],
    variants: makeVariants(
      {
        contextCode: 'nums = [2, 5, 8, 9]\nev = 0',
        solutionLines: ['for x in nums:', '    if x % 2 == 0:', '        ev += 1', 'print(ev)'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['if', 'keywords'], ['%', 'operators'], ['2', 'literals'], ['==', 'operators'], ['0', 'literals'], ['ev', 'identifiers'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`2` and `8` are even, so `ev` becomes `2`.' }, { step: 2, detail: '`print(ev)` outputs `2`.' }],
      },
      {
        contextCode: 'const nums = [2, 5, 8, 9];\nlet ev = 0;',
        solutionLines: ['for (const x of nums) {', '  if (x % 2 === 0) {', '    ev++;', '  }', '}', 'console.log(ev);'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['%', 'operators'], ['===', 'operators'], ['ev', 'identifiers'], ['++', 'operators'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`ev` increments for `2` and `8`.' }, { step: 2, detail: '`console.log(ev);` logs `2`.' }],
      },
      {
        contextCode: 'int[] nums = { 2, 5, 8, 9 };\nint ev = 0;',
        solutionLines: ['foreach (int x in nums) {', '    if (x % 2 == 0) {', '        ev++;', '    }', '}', 'Console.WriteLine(ev);'],
        wordBank: wb([['foreach', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['%', 'operators'], ['==', 'operators'], ['ev', 'identifiers'], ['++', 'operators'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`ev` increments for `2` and `8`.' }, { step: 2, detail: '`Console.WriteLine(ev);` prints `2`.' }],
      },
      {
        contextCode: 'int nums[] = { 2, 5, 8, 9 };\nint ev = 0;',
        solutionLines: ['for (int x : nums) {', '    if (x % 2 == 0) {', '        ev++;', '    }', '}', 'std::cout << ev << std::endl;'],
        wordBank: wb([['for', 'keywords'], ['x', 'identifiers'], ['nums', 'identifiers'], ['%', 'operators'], ['==', 'operators'], ['ev', 'identifiers'], ['++', 'operators'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`ev` increments for `2` and `8`.' }, { step: 2, detail: '`std::cout << ev << std::endl;` prints `2`.' }],
      }
    ),
  },

  {
    id: 'triple-function',
    number: 34,
    title: 'Triple Function',
    goal: 'Define a function named triple taking n and returning n * 3, then print triple(4).',
    expectedOutput: '12',
    constraint: 'Define function triple',
    requiredIdentifiers: ['triple'],
    variants: makeVariants(
      {
        solutionLines: ['def triple(n):', '    return n * 3', 'print(triple(4))'],
        wordBank: wb([['def', 'keywords'], ['triple', 'identifiers'], ['n', 'identifiers'], ['return', 'keywords'], ['*', 'operators'], ['3', 'literals'], ['4', 'literals'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`triple(4)` returns `4 * 3 = 12`.' }, { step: 2, detail: '`print(triple(4))` outputs `12`.' }],
      },
      {
        solutionLines: ['function triple(n) {', '  return n * 3;', '}', 'console.log(triple(4));'],
        wordBank: wb([['function', 'keywords'], ['triple', 'identifiers'], ['n', 'identifiers'], ['return', 'keywords'], ['*', 'operators'], ['3', 'literals'], ['4', 'literals'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`triple(4)` returns `12`.' }, { step: 2, detail: '`console.log(triple(4));` logs `12`.' }],
      },
      {
        solutionLines: ['int triple(int n) {', '    return n * 3;', '}', 'Console.WriteLine(triple(4));'],
        wordBank: wb([['int', 'keywords'], ['triple', 'identifiers'], ['n', 'identifiers'], ['return', 'keywords'], ['*', 'operators'], ['3', 'literals'], ['4', 'literals'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`triple(4)` returns `12`.' }, { step: 2, detail: '`Console.WriteLine(triple(4));` prints `12`.' }],
      },
      {
        solutionLines: ['int triple(int n) {', '    return n * 3;', '}', 'std::cout << triple(4) << std::endl;'],
        wordBank: wb([['int', 'keywords'], ['triple', 'identifiers'], ['n', 'identifiers'], ['return', 'keywords'], ['*', 'operators'], ['3', 'literals'], ['4', 'literals'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`triple(4)` returns `12`.' }, { step: 2, detail: '`std::cout << triple(4) << std::endl;` prints `12`.' }],
      }
    ),
  },

  {
    id: 'sign-check',
    number: 35,
    title: 'Sign Check',
    goal: 'Use an if / else statement to print "neg" if num < 0, otherwise print "pos".',
    expectedOutput: 'neg',
    constraint: 'Must use if / else',
    requiredIdentifiers: ['num'],
    variants: makeVariants(
      {
        contextCode: 'num = -4',
        solutionLines: ['if num < 0:', '    print("neg")', 'else:', '    print("pos")'],
        wordBank: wb([['if', 'keywords'], ['num', 'identifiers'], ['<', 'operators'], ['0', 'literals'], ['print', 'keywords'], ['"neg"', 'literals'], ['else', 'keywords'], ['"pos"', 'literals']]),
        explanation: [{ step: 1, detail: '`-4 < 0` is `True`.' }, { step: 2, detail: '`print("neg")` outputs `neg`.' }],
      },
      {
        contextCode: 'const num = -4;',
        solutionLines: ['if (num < 0) {', '  console.log("neg");', '} else {', '  console.log("pos");', '}'],
        wordBank: wb([['if', 'keywords'], ['num', 'identifiers'], ['<', 'operators'], ['0', 'literals'], ['console.log', 'keywords'], ['"neg"', 'literals'], ['else', 'keywords'], ['"pos"', 'literals']]),
        explanation: [{ step: 1, detail: '`num < 0` is `true`.' }, { step: 2, detail: '`console.log("neg");` logs `neg`.' }],
      },
      {
        contextCode: 'int num = -4;',
        solutionLines: ['if (num < 0) {', '    Console.WriteLine("neg");', '} else {', '    Console.WriteLine("pos");', '}'],
        wordBank: wb([['if', 'keywords'], ['num', 'identifiers'], ['<', 'operators'], ['0', 'literals'], ['Console.WriteLine', 'keywords'], ['"neg"', 'literals'], ['else', 'keywords'], ['"pos"', 'literals']]),
        explanation: [{ step: 1, detail: '`num < 0` is `true`.' }, { step: 2, detail: '`Console.WriteLine("neg");` prints `neg`.' }],
      },
      {
        contextCode: 'int num = -4;',
        solutionLines: ['if (num < 0) {', '    std::cout << "neg" << std::endl;', '} else {', '    std::cout << "pos" << std::endl;', '}'],
        wordBank: wb([['if', 'keywords'], ['num', 'identifiers'], ['<', 'operators'], ['0', 'literals'], ['std::cout', 'keywords'], ['"neg"', 'literals'], ['else', 'keywords'], ['"pos"', 'literals']]),
        explanation: [{ step: 1, detail: '`num < 0` is `true`.' }, { step: 2, detail: '`std::cout << "neg" << std::endl;` prints `neg`.' }],
      }
    ),
  },

  {
    id: 'prefix-pair-sum',
    number: 36,
    title: 'First Two Sum',
    goal: 'Add the first two elements a[0] and a[1] into res, then print res.',
    expectedOutput: '11',
    constraint: 'Use a[0], a[1], and res',
    requiredIdentifiers: ['a', 'res'],
    variants: makeVariants(
      {
        contextCode: 'a = [3, 8, 1]',
        solutionLines: ['res = a[0] + a[1]', 'print(res)'],
        wordBank: wb([['res', 'identifiers'], ['a', 'identifiers'], ['0', 'literals'], ['1', 'literals'], ['+', 'operators'], ['print', 'keywords']]),
        explanation: [{ step: 1, detail: '`a[0]` is `3` and `a[1]` is `8`.' }, { step: 2, detail: '`print(res)` outputs `11`.' }],
      },
      {
        contextCode: 'const a = [3, 8, 1];',
        solutionLines: ['const res = a[0] + a[1];', 'console.log(res);'],
        wordBank: wb([['const', 'keywords'], ['res', 'identifiers'], ['a', 'identifiers'], ['0', 'literals'], ['1', 'literals'], ['+', 'operators'], ['console.log', 'keywords']]),
        explanation: [{ step: 1, detail: '`3 + 8 = 11`.' }, { step: 2, detail: '`console.log(res);` logs `11`.' }],
      },
      {
        contextCode: 'int[] a = { 3, 8, 1 };',
        solutionLines: ['int res = a[0] + a[1];', 'Console.WriteLine(res);'],
        wordBank: wb([['int', 'keywords'], ['res', 'identifiers'], ['a', 'identifiers'], ['0', 'literals'], ['1', 'literals'], ['+', 'operators'], ['Console.WriteLine', 'keywords']]),
        explanation: [{ step: 1, detail: '`3 + 8 = 11`.' }, { step: 2, detail: '`Console.WriteLine(res);` prints `11`.' }],
      },
      {
        contextCode: 'int a[] = { 3, 8, 1 };',
        solutionLines: ['int res = a[0] + a[1];', 'std::cout << res << std::endl;'],
        wordBank: wb([['int', 'keywords'], ['res', 'identifiers'], ['a', 'identifiers'], ['0', 'literals'], ['1', 'literals'], ['+', 'operators'], ['std::cout', 'keywords']]),
        explanation: [{ step: 1, detail: '`3 + 8 = 11`.' }, { step: 2, detail: '`std::cout << res << std::endl;` prints `11`.' }],
      }
    ),
  },
];
