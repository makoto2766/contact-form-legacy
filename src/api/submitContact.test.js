import { describe, test, expect, vi, afterEach } from 'vitest'
import { submitContact } from './submitContact'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('submitContact', () => {
  test('呼び出したとき、送信データをコンソールに出力する', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const input = { name: '山田 太郎', email: 'taro@example.com', message: 'お問い合わせ内容のテストです。' }

    submitContact(input)

    expect(logSpy).toHaveBeenCalledWith('送信データ:', input)
  })
})
