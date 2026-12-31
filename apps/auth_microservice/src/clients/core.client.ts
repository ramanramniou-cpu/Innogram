import axios from 'axios';
import { AccountRecord } from '@/types/auth.types.js';

const coreApi = axios.create({
  baseURL: process.env.CORE_SERVICE_URL || '',
  timeout: 5000,
  headers: {
    ['x-internal-api-key']: process.env.INTERNAL_API_KEY,
  },
});

export class CoreClient {
  async findAccountByEmail(
    email: string,
    noThrow?: boolean,
  ): Promise<AccountRecord> {
    const { data } = await coreApi.get<AccountRecord>('/accounts/by-email', {
      params: { email, noThrow },
    });

    return data;
  }

  async createAccount<T>(payload: T): Promise<AccountRecord> {
    const { data } = await coreApi.post<AccountRecord>('/accounts', payload);

    return data;
  }

  async updatePassword(accountId: string, passwordHash: string): Promise<void> {
    await coreApi.patch(`/accounts/${accountId}/update-password`, {
      passwordHash,
    });
  }
}
