import * as path from 'path';
import * as fs from 'fs';
import * as fsPromises from 'fs/promises';
import { readFileAsynchronously, doStuffByTimeout, doStuffByInterval } from '.';

jest.mock('path', () => {
  const actual = jest.requireActual<typeof import('path')>('path');
  return {
    ...actual,
    join: jest.fn((...args: Parameters<typeof actual.join>) =>
      actual.join(...args),
    ),
  };
});

jest.mock('fs', () => ({
  ...jest.requireActual<typeof import('fs')>('fs'),
  existsSync: jest.fn(),
}));

jest.mock('fs/promises', () => ({
  ...jest.requireActual<typeof import('fs/promises')>('fs/promises'),
  readFile: jest.fn(),
}));

describe('doStuffByTimeout', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  test('should set timeout with provided callback and timeout', () => {
    const callback = jest.fn();
    const setTimeoutSpy = jest.spyOn(global, 'setTimeout');

    doStuffByTimeout(callback, 5000);

    expect(setTimeoutSpy).toHaveBeenCalledWith(callback, 5000);

    setTimeoutSpy.mockRestore();
  });

  test('should call callback only after timeout', () => {
    const callback = jest.fn();

    doStuffByTimeout(callback, 2000);

    expect(callback).not.toHaveBeenCalled();

    jest.advanceTimersByTime(2000);

    expect(callback).toHaveBeenCalledTimes(1);
  });
});

describe('doStuffByInterval', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  test('should set interval with provided callback and interval', () => {
    const callback = jest.fn();
    const setIntervalSpy = jest.spyOn(global, 'setInterval');

    doStuffByInterval(callback, 1000);

    expect(setIntervalSpy).toHaveBeenCalledWith(callback, 1000);

    setIntervalSpy.mockRestore();
  });

  test('should call callback multiple times after multiple intervals', () => {
    const callback = jest.fn();

    doStuffByInterval(callback, 400);

    expect(callback).not.toHaveBeenCalled();

    jest.advanceTimersByTime(400);
    expect(callback).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(400);
    expect(callback).toHaveBeenCalledTimes(2);

    jest.advanceTimersByTime(400);
    expect(callback).toHaveBeenCalledTimes(3);
  });
});

describe('readFileAsynchronously', () => {
  beforeEach(() => {
    jest.mocked(path.join).mockClear();
    jest.mocked(fs.existsSync).mockReset();
    jest.mocked(fsPromises.readFile).mockReset();
  });

  test('should call join with pathToFile', async () => {
    jest.mocked(fs.existsSync).mockReturnValue(false);

    await readFileAsynchronously('readme.txt');

    expect(path.join).toHaveBeenCalledWith(expect.any(String), 'readme.txt');
  });

  test('should return null if file does not exist', async () => {
    jest.mocked(fs.existsSync).mockReturnValue(false);

    const result = await readFileAsynchronously('missing.txt');

    expect(result).toBeNull();
    expect(fsPromises.readFile).not.toHaveBeenCalled();
  });

  test('should return file content if file exists', async () => {
    jest.mocked(fs.existsSync).mockReturnValue(true);
    jest
      .mocked(fsPromises.readFile)
      .mockResolvedValue(Buffer.from('hello world', 'utf8'));

    const result = await readFileAsynchronously('present.txt');

    expect(result).toBe('hello world');
    expect(fsPromises.readFile).toHaveBeenCalled();
  });
});
