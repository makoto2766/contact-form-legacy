import { useState } from 'react';
import './App.css';
import ContactForm from './components/ContactForm';
import ConfirmScreen from './components/ConfirmScreen';
import CompleteScreen from './components/CompleteScreen';
import { validateContact, isValid } from './utils/validation';
import { submitContact } from './api/submitContact';

/**
 * 入力値の初期状態。起動時と「新しいお問い合わせ」でのリセット時に使う。
 * @type {import('./utils/validation').ContactInput}
 */
const INITIAL_VALUES = { name: '', email: '', message: '' };

/**
 * お問い合わせフォームのルートコンポーネント。
 *
 * 入力値・バリデーションエラー・表示中の画面を状態として持ち、
 * 次の3画面を切り替える。ルーターは使わず、2つのフラグで判定する。
 *
 * | 画面     | 条件                  | コンポーネント     |
 * |----------|-----------------------|--------------------|
 * | 入力画面 | 下の2つ以外（初期）   | {@link ContactForm}    |
 * | 確認画面 | `isConfirm` が true   | {@link ConfirmScreen}  |
 * | 完了画面 | `isSubmitted` が true | {@link CompleteScreen} |
 *
 * `isSubmitted` は `isConfirm` より優先して判定する。
 *
 * @returns {JSX.Element} 表示中の画面
 */
function App() {
  /** 入力値。入力画面と確認画面で共有し、「戻る」で入力画面に戻っても残す */
  const [values, setValues] = useState(INITIAL_VALUES);
  /** バリデーションエラー。キーはフィールド名、値はエラーメッセージ。「確認画面へ」を押したときに更新する */
  const [errors, setErrors] = useState({});
  /** 確認画面を表示しているか */
  const [isConfirm, setIsConfirm] = useState(false);
  /** 送信が完了し、完了画面を表示しているか */
  const [isSubmitted, setIsSubmitted] = useState(false);

  /**
   * 1つのフィールドの入力値を更新する。他のフィールドの値は変えない。
   * @param {keyof import('./utils/validation').ContactInput} field - 更新するフィールド名
   * @param {string} value - 新しい入力値
   */
  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  /**
   * 入力値を検証し、問題がなければ確認画面へ進む。
   * エラーがあれば入力画面に残り、エラーメッセージを表示する。
   * 検証のたびにエラーを上書きするので、直したフィールドのエラーは消える。
   */
  const handleConfirm = () => {
    const newErrors = validateContact(values);
    setErrors(newErrors);
    if (isValid(newErrors)) {
      setIsConfirm(true);
    }
  };

  /**
   * 確認画面から入力画面に戻る。入力値はそのまま残す。
   */
  const handleBack = () => {
    setIsConfirm(false);
  };

  /**
   * 入力値を送信し、完了画面へ進む。
   * 送信処理は {@link submitContact} に任せる（現在はモック）。
   */
  const handleSubmit = () => {
    submitContact(values);
    setIsSubmitted(true);
  };

  /**
   * すべての状態を初期化し、空の入力画面に戻る。
   * 完了画面の「新しいお問い合わせ」から呼ばれる。
   */
  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setIsConfirm(false);
    setIsSubmitted(false);
  };

  if (isSubmitted) {
    return <CompleteScreen onReset={handleReset} />;
  }

  if (isConfirm) {
    return <ConfirmScreen values={values} onBack={handleBack} onSubmit={handleSubmit} />;
  }

  return (
    <ContactForm
      values={values}
      errors={errors}
      onChange={handleChange}
      onSubmit={handleConfirm}
    />
  );
}

export default App;
