import axios from 'axios';
import { throttledGetDataFromApi } from './index';

jest.mock('axios');
jest.mock('lodash', () => {
  const actual = jest.requireActual<typeof import('lodash')>('lodash');
  return {
    ...actual,
    throttle: jest.fn((fn: (...args: unknown[]) => unknown) => fn),
  };
});

const mockedAxiosCreate = jest.mocked(axios.create);

describe('throttledGetDataFromApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should create instance with provided base url', async () => {
    const getMock = jest.fn().mockResolvedValue({ data: {} });
    mockedAxiosCreate.mockReturnValue({ get: getMock } as never);

    await throttledGetDataFromApi('/posts/1');

    expect(mockedAxiosCreate).toHaveBeenCalledWith({
      baseURL: 'https://jsonplaceholder.typicode.com',
    });
  });

  test('should perform request to correct provided url', async () => {
    const getMock = jest.fn().mockResolvedValue({ data: {} });
    mockedAxiosCreate.mockReturnValue({ get: getMock } as never);

    await throttledGetDataFromApi('/comments/2');

    expect(getMock).toHaveBeenCalledWith('/comments/2');
  });

  test('should return response data', async () => {
    const responseData = { id: 7, title: 'test title' };
    const getMock = jest.fn().mockResolvedValue({ data: responseData });
    mockedAxiosCreate.mockReturnValue({ get: getMock } as never);

    await expect(throttledGetDataFromApi('/posts/7')).resolves.toEqual(
      responseData,
    );
  });
});
