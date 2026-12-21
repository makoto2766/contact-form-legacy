import { useState } from 'react';
import './App.css';
import ContactForm from './components/ContactForm';
import ConfirmScreen from './components/ConfirmScreen';
import CompleteScreen from './components/CompleteScreen';
import { validateContact, isValid } from './utils/validation';
import { submitContact } from './api/submitContact';

/** 入力値の初期状態 */
const INITIAL_VALUES = { name: '', email: '', message: '' };

/**
 * お問い合わせフォーム。
 * 入力画面 → 確認画面 → 完了画面 の遷移と、入力値・エラーの状態を管理する。
 */
function App() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [isConfirm, setIsConfirm] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleConfirm = () => {
    const newErrors = validateContact(values);
    setErrors(newErrors);
    if (isValid(newErrors)) {
      setIsConfirm(true);
    }
  };

  const handleBack = () => {
    setIsConfirm(false);
  };

  const handleSubmit = () => {
    submitContact(values);
    setIsSubmitted(true);
  };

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
