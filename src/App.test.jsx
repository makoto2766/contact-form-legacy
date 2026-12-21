import { describe, test, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import App from './App'

// ---- 定数 ----

const validInput = {
  name: '山田 太郎',
  email: 'taro@example.com',
  message: 'お問い合わせ内容のテストです。',
}

const HEADING = {
  input: 'お問い合わせフォーム',
  confirm: '入力内容の確認',
  complete: '送信完了',
}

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

// ---- ヘルパー ----

const getNameInput = () => screen.getByLabelText(/お名前/)
const getEmailInput = () => screen.getByLabelText(/メールアドレス/)
const getMessageInput = () => screen.getByLabelText(/お問い合わせ内容/)

const fillForm = ({ name, email, message }) => {
  fireEvent.change(getNameInput(), { target: { value: name } })
  fireEvent.change(getEmailInput(), { target: { value: email } })
  fireEvent.change(getMessageInput(), { target: { value: message } })
}

const clickButton = (name) => {
  fireEvent.click(screen.getByRole('button', { name }))
}

const submitForm = (input) => {
  fillForm(input)
  clickButton('確認画面へ')
}

const goToConfirm = (input = validInput) => {
  render(<App />)
  submitForm(input)
}

const goToComplete = (input = validInput) => {
  goToConfirm(input)
  clickButton('送信する')
}

const queryHeading = (name) => screen.queryByRole('heading', { name })

const muteConsoleLog = () =>
  vi.spyOn(console, 'log').mockImplementation(() => {})

afterEach(() => {
  vi.restoreAllMocks()
})

// ---- テスト ----

describe('入力画面', () => {
  test('フォームのタイトルが表示される', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: HEADING.input })).toBeInTheDocument()
  })

  test('初期表示のとき、全フィールドが空になっている', () => {
    render(<App />)

    expect(getNameInput()).toHaveValue('')
    expect(getEmailInput()).toHaveValue('')
    expect(getMessageInput()).toHaveValue('')
  })

  test('初期表示のとき、エラーメッセージは表示されていない', () => {
    render(<App />)

    Object.values(ERROR).forEach((text) => {
      expect(screen.queryByText(text)).not.toBeInTheDocument()
    })
  })

  test('全フィールドが未入力で送信したとき、3つのエラーがすべて表示される', () => {
    render(<App />)

    clickButton('確認画面へ')

    expect(screen.getByText(ERROR.nameRequired)).toBeInTheDocument()
    expect(screen.getByText(ERROR.emailRequired)).toBeInTheDocument()
    expect(screen.getByText(ERROR.messageRequired)).toBeInTheDocument()
  })

  test('バリデーションが通らないとき、入力画面に残る', () => {
    render(<App />)

    submitForm({ ...validInput, name: '' })

    expect(screen.getByRole('heading', { name: HEADING.input })).toBeInTheDocument()
    expect(queryHeading(HEADING.confirm)).not.toBeInTheDocument()
  })

  test('バリデーションが通らないとき、入力していた値が残っている', () => {
    render(<App />)

    submitForm({ ...validInput, name: 'あ' })

    expect(getNameInput()).toHaveValue('あ')
    expect(getEmailInput()).toHaveValue(validInput.email)
    expect(getMessageInput()).toHaveValue(validInput.message)
  })

  test('バリデーションが通ったとき、確認画面へ進む', () => {
    render(<App />)

    submitForm(validInput)

    expect(screen.getByRole('heading', { name: HEADING.confirm })).toBeInTheDocument()
    expect(queryHeading(HEADING.input)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '確認画面へ' })).not.toBeInTheDocument()
  })

  test('エラーを出したあと正しく直して再送信したとき、確認画面へ進む', () => {
    render(<App />)
    submitForm({ ...validInput, name: '' })

    submitForm(validInput)

    expect(screen.getByRole('heading', { name: HEADING.confirm })).toBeInTheDocument()
  })
})

describe('名前のバリデーション', () => {
  test('未入力のとき、必須エラーが表示される', () => {
    render(<App />)

    submitForm({ ...validInput, name: '' })

    expect(screen.getByText(ERROR.nameRequired)).toBeInTheDocument()
  })

  test('1文字のとき、文字数不足のエラーが表示される', () => {
    render(<App />)

    submitForm({ ...validInput, name: 'あ'.repeat(1) })

    expect(screen.getByText(ERROR.nameTooShort)).toBeInTheDocument()
  })

  test('2文字のとき、エラーにならず確認画面へ進む', () => {
    render(<App />)

    submitForm({ ...validInput, name: 'あ'.repeat(2) })

    expect(screen.getByRole('heading', { name: HEADING.confirm })).toBeInTheDocument()
  })

  test('50文字のとき、エラーにならず確認画面へ進む', () => {
    render(<App />)

    submitForm({ ...validInput, name: 'あ'.repeat(50) })

    expect(screen.getByRole('heading', { name: HEADING.confirm })).toBeInTheDocument()
  })

  test('51文字のとき、文字数超過のエラーが表示される', () => {
    render(<App />)

    submitForm({ ...validInput, name: 'あ'.repeat(51) })

    expect(screen.getByText(ERROR.nameTooLong)).toBeInTheDocument()
  })

  test('名前だけが不正なとき、他のフィールドのエラーは表示されない', () => {
    render(<App />)

    submitForm({ ...validInput, name: '' })

    expect(screen.queryByText(ERROR.emailRequired)).not.toBeInTheDocument()
    expect(screen.queryByText(ERROR.emailInvalid)).not.toBeInTheDocument()
    expect(screen.queryByText(ERROR.messageRequired)).not.toBeInTheDocument()
  })
})

describe('メールアドレスのバリデーション', () => {
  test('未入力のとき、必須エラーが表示される', () => {
    render(<App />)

    submitForm({ ...validInput, email: '' })

    expect(screen.getByText(ERROR.emailRequired)).toBeInTheDocument()
  })

  test('@ を含まないとき、形式エラーが表示される', () => {
    render(<App />)

    submitForm({ ...validInput, email: 'taro.example.com' })

    expect(screen.getByText(ERROR.emailInvalid)).toBeInTheDocument()
  })

  test('. を含まないとき、形式エラーが表示される', () => {
    render(<App />)

    submitForm({ ...validInput, email: 'taro@example' })

    expect(screen.getByText(ERROR.emailInvalid)).toBeInTheDocument()
  })

  test('@ と . の両方を含むとき、エラーにならず確認画面へ進む', () => {
    render(<App />)

    submitForm({ ...validInput, email: 'taro@example.com' })

    expect(screen.getByRole('heading', { name: HEADING.confirm })).toBeInTheDocument()
  })
})

describe('お問い合わせ内容のバリデーション', () => {
  test('未入力のとき、必須エラーが表示される', () => {
    render(<App />)

    submitForm({ ...validInput, message: '' })

    expect(screen.getByText(ERROR.messageRequired)).toBeInTheDocument()
  })

  test('9文字のとき、文字数不足のエラーが表示される', () => {
    render(<App />)

    submitForm({ ...validInput, message: 'あ'.repeat(9) })

    expect(screen.getByText(ERROR.messageTooShort)).toBeInTheDocument()
  })

  test('10文字のとき、エラーにならず確認画面へ進む', () => {
    render(<App />)

    submitForm({ ...validInput, message: 'あ'.repeat(10) })

    expect(screen.getByRole('heading', { name: HEADING.confirm })).toBeInTheDocument()
  })

  test('1000文字のとき、エラーにならず確認画面へ進む', () => {
    render(<App />)

    submitForm({ ...validInput, message: 'あ'.repeat(1000) })

    expect(screen.getByRole('heading', { name: HEADING.confirm })).toBeInTheDocument()
  })

  test('1001文字のとき、文字数超過のエラーが表示される', () => {
    render(<App />)

    submitForm({ ...validInput, message: 'あ'.repeat(1001) })

    expect(screen.getByText(ERROR.messageTooLong)).toBeInTheDocument()
  })
})

describe('確認画面', () => {
  test('確認画面のとき、入力した名前がそのまま表示される', () => {
    goToConfirm()

    expect(screen.getByText(validInput.name)).toBeInTheDocument()
  })

  test('確認画面のとき、入力したメールアドレスがそのまま表示される', () => {
    goToConfirm()

    expect(screen.getByText(validInput.email)).toBeInTheDocument()
  })

  test('確認画面のとき、入力したお問い合わせ内容がそのまま表示される', () => {
    goToConfirm()

    expect(screen.getByText(validInput.message)).toBeInTheDocument()
  })

  test('確認画面のとき、まだ送信処理は呼ばれていない', () => {
    const logSpy = muteConsoleLog()

    goToConfirm()

    expect(logSpy).not.toHaveBeenCalled()
  })

  test('「戻る」を押したとき、入力画面に戻る', () => {
    goToConfirm()

    clickButton('戻る')

    expect(screen.getByRole('heading', { name: HEADING.input })).toBeInTheDocument()
    expect(queryHeading(HEADING.confirm)).not.toBeInTheDocument()
  })

  test('「戻る」を押したとき、入力していた値が残っている', () => {
    goToConfirm()

    clickButton('戻る')

    expect(getNameInput()).toHaveValue(validInput.name)
    expect(getEmailInput()).toHaveValue(validInput.email)
    expect(getMessageInput()).toHaveValue(validInput.message)
  })

  test('「戻る」を押したあと再度確認画面へ進んだとき、確認画面が表示される', () => {
    goToConfirm()
    clickButton('戻る')

    clickButton('確認画面へ')

    expect(screen.getByRole('heading', { name: HEADING.confirm })).toBeInTheDocument()
  })

  test('「送信する」を押したとき、完了画面へ進む', () => {
    muteConsoleLog()
    goToConfirm()

    clickButton('送信する')

    expect(screen.getByRole('heading', { name: HEADING.complete })).toBeInTheDocument()
    expect(queryHeading(HEADING.confirm)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '送信する' })).not.toBeInTheDocument()
  })

  test('「送信する」を押したとき、入力した送信データで送信処理が呼ばれる', () => {
    const logSpy = muteConsoleLog()
    goToConfirm()

    clickButton('送信する')

    expect(logSpy).toHaveBeenCalledTimes(1)
    expect(logSpy).toHaveBeenCalledWith('送信データ:', {
      name: validInput.name,
      email: validInput.email,
      message: validInput.message,
    })
  })
})

describe('完了画面', () => {
  test('完了画面のとき、お礼のメッセージが表示される', () => {
    muteConsoleLog()

    goToComplete()

    expect(screen.getByText('お問い合わせありがとうございます。')).toBeInTheDocument()
    expect(screen.getByText('内容を確認の上、担当者よりご連絡いたします。')).toBeInTheDocument()
  })

  test('「新しいお問い合わせ」を押したとき、入力画面に戻る', () => {
    muteConsoleLog()
    goToComplete()

    clickButton('新しいお問い合わせ')

    expect(screen.getByRole('heading', { name: HEADING.input })).toBeInTheDocument()
    expect(queryHeading(HEADING.complete)).not.toBeInTheDocument()
  })

  test('「新しいお問い合わせ」を押したとき、全フィールドが空になっている', () => {
    muteConsoleLog()
    goToComplete()

    clickButton('新しいお問い合わせ')

    expect(getNameInput()).toHaveValue('')
    expect(getEmailInput()).toHaveValue('')
    expect(getMessageInput()).toHaveValue('')
  })

  test('「新しいお問い合わせ」を押したとき、エラーメッセージは表示されていない', () => {
    muteConsoleLog()
    goToComplete()

    clickButton('新しいお問い合わせ')

    Object.values(ERROR).forEach((text) => {
      expect(screen.queryByText(text)).not.toBeInTheDocument()
    })
  })
})
