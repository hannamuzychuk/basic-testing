import {
  getBankAccount,
  InsufficientFundsError,
  TransferFailedError,
  SynchronizationFailedError,
} from '.';
import { random } from 'lodash';


jest.mock('lodash', () => {
  const actualLodash = jest.requireActual<typeof import('lodash')>('lodash');
  return {
    ...actualLodash,
    random: jest.fn(),
  };
});

const mockedRandom = jest.mocked(random);

describe('BankAccount', () => {
  beforeEach(() => {
    mockedRandom.mockReset();
  });

  test('should create account with initial balance', () => {
    const account = getBankAccount(100);
    expect(account.getBalance()).toBe(100);
  });

  test('should throw InsufficientFundsError error when withdrawing more than balance', () => {
    const account = getBankAccount(10);
    expect(() => account.withdraw(20)).toThrow(InsufficientFundsError);
    expect(() => account.withdraw(20)).toThrow(
      'Insufficient funds: cannot withdraw more than 10',
    );
  });

  test('should throw error when transferring more than balance', () => {
    const fromAccount = getBankAccount(10);
    const toAccount = getBankAccount(0);
    expect(() => fromAccount.transfer(20, toAccount)).toThrow(
      InsufficientFundsError,
    );
  });

  test('should throw error when transferring to the same account', () => {
    const account = getBankAccount(50);
    expect(() => account.transfer(5, account)).toThrow(TransferFailedError);
  });

  test('should deposit money', () => {
    const account = getBankAccount(10);
    account.deposit(15);
    expect(account.getBalance()).toBe(25);
  });

  test('should withdraw money', () => {
    const account = getBankAccount(100);
    account.withdraw(30);
    expect(account.getBalance()).toBe(70);
  });

  test('should transfer money', () => {
    const fromAccount = getBankAccount(100);
    const toAccount = getBankAccount(20);
    fromAccount.transfer(30, toAccount);
    expect(fromAccount.getBalance()).toBe(70);
    expect(toAccount.getBalance()).toBe(50);
  });

  test('fetchBalance should return number in case if request did not fail', async () => {
    mockedRandom.mockReturnValueOnce(63).mockReturnValueOnce(1);

    const account = getBankAccount(0);
    const result = await account.fetchBalance();
    expect(result).toBe(63);
    expect(typeof result).toBe('number');
  });

  test('should set new balance if fetchBalance returned number', async () => {
    mockedRandom.mockReturnValueOnce(42).mockReturnValueOnce(1);
    const account = getBankAccount(10);
    await account.synchronizeBalance();
    expect(account.getBalance()).toBe(42);
  });

  test('should throw SynchronizationFailedError if fetchBalance returned null', async () => {
    mockedRandom.mockReturnValueOnce(0).mockReturnValueOnce(0);
    const account = getBankAccount(99);

    await expect(account.synchronizeBalance()).rejects.toThrow(
      SynchronizationFailedError,
    );
  });
});
