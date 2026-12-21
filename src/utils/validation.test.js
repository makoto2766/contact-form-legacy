import { describe, test, expect } from 'vitest'
import {
  validateName,
  validateEmail,
  validateMessage,
  validateContact,
  isValid,
} from './validation'

// 文言は仕様として固定するため、実装の定数は使わずリテラルで書く
const ERROR = {
  nameRequired: '名前を入力してください',
  nameTooShort: '名前は2文字以上で入力してください',
  nameTooLong: '名前は50文字以内で入力してください',
  emailRequired: 'メールアドレスを入力してください',
  emailInvalid: '正しいメールアドレスを入力してください',
  messageRequired: 'お問い合わせ内容を入力してください',
  messageTooShort: 'お問い合わせ内容は10文字以上で入力してください',
  messageTooLong: 'お問い合わせ内容は1000文字以内で入力してください',
}

const validInput = {
  name: '山田 太郎',
  email: 'taro@example.com',
  message: 'お問い合わせ内容のテストです。',
}

describe('validateName', () => {
  test('空文字のとき、必須エラーを返す', () => {
    expect(validateName('')).toBe(ERROR.nameRequired)
  })

  test('1文字のとき、文字数不足のエラーを返す', () => {
    expect(validateName('あ'.repeat(1))).toBe(ERROR.nameTooShort)
  })

  test('2文字のとき、undefined を返す', () => {
    expect(validateName('あ'.repeat(2))).toBeUndefined()
  })

  test('50文字のとき、undefined を返す', () => {
    expect(validateName('あ'.repeat(50))).toBeUndefined()
  })

  test('51文字のとき、文字数超過のエラーを返す', () => {
    expect(validateName('あ'.repeat(51))).toBe(ERROR.nameTooLong)
  })
})

describe('validateEmail', () => {
  test('空文字のとき、必須エラーを返す', () => {
    expect(validateEmail('')).toBe(ERROR.emailRequired)
  })

  test('@ を含まないとき、形式エラーを返す', () => {
    expect(validateEmail('taro.example.com')).toBe(ERROR.emailInvalid)
  })

  test('. を含まないとき、形式エラーを返す', () => {
    expect(validateEmail('taro@example')).toBe(ERROR.emailInvalid)
  })

  test('@ と . の両方を含むとき、undefined を返す', () => {
    expect(validateEmail('taro@example.com')).toBeUndefined()
  })
})

describe('validateMessage', () => {
  test('空文字のとき、必須エラーを返す', () => {
    expect(validateMessage('')).toBe(ERROR.messageRequired)
  })

  test('9文字のとき、文字数不足のエラーを返す', () => {
    expect(validateMessage('あ'.repeat(9))).toBe(ERROR.messageTooShort)
  })

  test('10文字のとき、undefined を返す', () => {
    expect(validateMessage('あ'.repeat(10))).toBeUndefined()
  })

  test('1000文字のとき、undefined を返す', () => {
    expect(validateMessage('あ'.repeat(1000))).toBeUndefined()
  })

  test('1001文字のとき、文字数超過のエラーを返す', () => {
    expect(validateMessage('あ'.repeat(1001))).toBe(ERROR.messageTooLong)
  })
})

describe('validateContact', () => {
  test('すべて有効なとき、空のオブジェクトを返す', () => {
    expect(validateContact(validInput)).toEqual({})
  })

  test('すべて未入力のとき、3フィールドすべてのエラーを返す', () => {
    const result = validateContact({ name: '', email: '', message: '' })

    expect(result).toEqual({
      name: ERROR.nameRequired,
      email: ERROR.emailRequired,
      message: ERROR.messageRequired,
    })
  })

  test('名前だけが不正なとき、name のエラーだけを返す', () => {
    const result = validateContact({ ...validInput, name: 'あ' })

    expect(result).toEqual({ name: ERROR.nameTooShort })
  })

  test('メールだけが不正なとき、email のエラーだけを返す', () => {
    const result = validateContact({ ...validInput, email: 'taro@example' })

    expect(result).toEqual({ email: ERROR.emailInvalid })
  })

  test('お問い合わせ内容だけが不正なとき、message のエラーだけを返す', () => {
    const result = validateContact({ ...validInput, message: 'あ'.repeat(9) })

    expect(result).toEqual({ message: ERROR.messageTooShort })
  })
})

describe('isValid', () => {
  test('空のオブジェクトのとき、true を返す', () => {
    expect(isValid({})).toBe(true)
  })

  test('エラーが1つでもあるとき、false を返す', () => {
    expect(isValid({ name: ERROR.nameRequired })).toBe(false)
  })
})
