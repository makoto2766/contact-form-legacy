/**
 * 確認画面。入力値をそのまま表示する。
 *
 * @param {Object} props
 * @param {import('../utils/validation').ContactInput} props.values - 入力値
 * @param {() => void} props.onBack - 「戻る」を押したとき
 * @param {() => void} props.onSubmit - 「送信する」を押したとき
 */
function ConfirmScreen({ values, onBack, onSubmit }) {
  return (
    <div className="container">
      <h1>入力内容の確認</h1>
      <div className="confirm-item">
        <label>お名前</label>
        <p>{values.name}</p>
      </div>
      <div className="confirm-item">
        <label>メールアドレス</label>
        <p>{values.email}</p>
      </div>
      <div className="confirm-item">
        <label>お問い合わせ内容</label>
        <p>{values.message}</p>
      </div>
      <div className="button-group">
        <button type="button" onClick={onBack} className="back-button">戻る</button>
        <button type="button" onClick={onSubmit} className="submit-button">送信する</button>
      </div>
    </div>
  );
}

export default ConfirmScreen;
