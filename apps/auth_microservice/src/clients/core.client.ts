import axios from 'axios';
import { SignUpDto, AccountRecord } from '@/types/auth.types.js';

const coreApi = axios.create({
  baseURL: process.env.CORE_SERVICE_URL || '',
  timeout: 5000,
});

export class CoreClient {
  async findAccountByEmail(email: string): Promise<AccountRecord> {
    const { data } = await coreApi.get<AccountRecord>('/accounts/by-email', {
      params: { email },
    });

    return data;
  }

  async createAccount(
    payload: Omit<SignUpDto, 'password'> & { passwordHash: string },
  ): Promise<AccountRecord> {
    const { data } = await coreApi.post<AccountRecord>('/accounts', payload);

    return data;
  }

  async updatePassword(accountId: string, passwordHash: string): Promise<void> {
    await coreApi.patch(`/accounts/${accountId}/update-password`, {
      passwordHash,
    });
  }
}
