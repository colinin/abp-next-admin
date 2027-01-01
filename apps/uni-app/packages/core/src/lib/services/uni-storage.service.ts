import { injectable } from 'tsyringe'
import type { AbpStorage } from '../models/storage.models'

/**
 * 基于 uni 同步存储 API 的 AbpStorage 实现。
 * uni.getStorageSync 对缺失 key 返回空字符串，因此先通过 keys 判断存在性。
 */
@injectable()
export class UniStorageService implements AbpStorage {
  public read<T>(key: string): T | undefined {
    if (!this.has(key)) {
      return undefined
    }
    // uni-app 将 getStorageSync 声明为 any；调用方通过 AbpStorage.read<T>() 指定所存值的类型。
    return uni.getStorageSync(key)
  }

  public write(key: string, value: unknown): void {
    uni.setStorageSync(key, value)
  }

  public remove(key: string): void {
    uni.removeStorageSync(key)
  }

  public clear(): void {
    uni.clearStorageSync()
  }

  public has(key: string): boolean {
    return this.keys().includes(key)
  }

  public keys(): string[] {
    return [...uni.getStorageInfoSync().keys]
  }
}
