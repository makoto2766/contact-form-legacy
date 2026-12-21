/**
 * お問い合わせフォームの入力値。
 * @typedef {Object} ContactInput
 * @property {string} name - お名前
 * @property {string} email - メールアドレス
 * @property {string} message - お問い合わせ内容
 */

/**
 * バリデーションエラー。キーはフィールド名、値はエラーメッセージ。
 * エラーのないフィールドはキー自体が存在しない。
 * @typedef {Partial<Record<keyof ContactInput, string>>} ContactErrors
 */

/** 名前の文字数制限 */
export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 50;

/** お問い合わせ内容の文字数制限 */
export const MESSAGE_MIN_LENGTH = 10;
export const MESSAGE_MAX_LENGTH = 1000;

/** バリデーションエラーメッセージ */
export const ERROR_MESSAGES = {
  nameRequired: '名前を入力してください',
  nameTooShort: `名前は${NAME_MIN_LENGTH}文字以上で入力してください`,
  nameTooLong: `名前は${NAME_MAX_LENGTH}文字以内で入力してください`,
  emailRequired: 'メールアドレスを入力してください',
  emailInvalid: '正しいメールアドレスを入力してください',
  messageRequired: 'お問い合わせ内容を入力してください',
  messageTooShort: `お問い合わせ内容は${MESSAGE_MIN_LENGTH}文字以上で入力してください`,
  messageTooLong: `お問い合わせ内容は${MESSAGE_MAX_LENGTH}文字以内で入力してください`,
};

/**
 * 名前を検証する。
 * @param {string} name
 * @returns {string | undefined} エラーメッセージ。問題なければ undefined
 */
export const validateName = (name) => {
  if (!name) return ERROR_MESSAGES.nameRequired;
  if (name.length < NAME_MIN_LENGTH) return ERROR_MESSAGES.nameTooShort;
  if (name.length > NAME_MAX_LENGTH) return ERROR_MESSAGES.nameTooLong;
  return undefined;
};

/**
 * メールアドレスを検証する。`@` と `.` を含むかだけを判定する簡易チェック。
 * @param {string} email
 * @returns {string | undefined} エラーメッセージ。問題なければ undefined
 */
export const validateEmail = (email) => {
  if (!email) return ERROR_MESSAGES.emailRequired;
  if (!email.includes('@') || !email.includes('.')) {
    return ERROR_MESSAGES.emailInvalid;
  }
  return undefined;
};

/**
 * お問い合わせ内容を検証する。
 * @param {string} message
 * @returns {string | undefined} エラーメッセージ。問題なければ undefined
 */
export const validateMessage = (message) => {
  if (!message) return ERROR_MESSAGES.messageRequired;
  if (message.length < MESSAGE_MIN_LENGTH) return ERROR_MESSAGES.messageTooShort;
  if (message.length > MESSAGE_MAX_LENGTH) return ERROR_MESSAGES.messageTooLong;
  return undefined;
};

/**
 * フォーム全体を検証する。
 * @param {ContactInput} input
 * @returns {ContactErrors} エラーのあるフィールドだけを含むオブジェクト
 */
export const validateContact = ({ name, email, message }) => {
  const errors = {};

  const nameError = validateName(name);
  if (nameError) errors.name = nameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const messageError = validateMessage(message);
  if (messageError) errors.message = messageError;

  return errors;
};

/**
 * エラーが1つもないかを判定する。
 * @param {ContactErrors} errors
 * @returns {boolean}
 */
export const isValid = (errors) => Object.keys(errors).length === 0;
