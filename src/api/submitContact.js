/**
 * お問い合わせ内容を送信する。
 *
 * 現在はモックで、送信データをコンソールに出力するだけ。
 * API 通信を入れるときはこの関数の中身だけを差し替える。
 *
 * @param {import('../utils/validation').ContactInput} input
 */
export const submitContact = ({ name, email, message }) => {
  console.log('送信データ:', { name, email, message });
};
