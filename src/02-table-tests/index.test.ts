
 import {  simpleCalculator, Action } from './index';

const validCases = [
  { a: 10, b: 5, action: Action.Add, expected: 15 },
  { a: 10, b: 5, action: Action.Subtract, expected: 5 },
  { a: 10, b: 5, action: Action.Multiply, expected: 50 },
  { a: 10, b: 5, action: Action.Divide, expected: 2 },
  { a: 2, b: 3, action: Action.Exponentiate, expected: 8 },
];

const invalidCases = [
  { a: 10, b: 5, action: '%' as Action },
  { a: '10', b: 5, action: Action.Add },
  { a: 10, b: '5', action: Action.Add },
];

describe('simpleCalculator', () => {
  test.each(validCases)(
    'should return $expected for $a $action $b',
    ({ a, b, action, expected }) => {
      const result = simpleCalculator({ a, b, action });

      expect(result).toBe(expected);
    },
  );

  test.each(invalidCases)(
    'should return null for invalid input: a=$a, b=$b, action=$action',
    ({ a, b, action }) => {
      const result = simpleCalculator({ a, b, action });

      expect(result).toBeNull();
    },
  );
});
