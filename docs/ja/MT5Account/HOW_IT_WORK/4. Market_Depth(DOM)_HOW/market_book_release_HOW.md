## market_book_release — 仕組み

---

## 📌 概要

`market_book_release()` メソッドは、シンボルの**板情報（DOM: Depth of Market）を扱う処理を明示的に終了する**ために設計されています。

このメソッドは、データの取得や市場分析のためではなく、**リソースとしての DOM のライフサイクルを正しく管理する**ために存在します。

このメソッドは、板を扱う処理が完了したときに**必ず**呼び出さなければなりません。

---

## market_book_release が存在する理由

DOM は**一度きりのリクエスト**ではなく、アクティブなリソースです:

* `market_book_add()` を呼び出すことで開かれます
* サーバーと端末によって維持されます
* リソースを消費します
* 時間とともに存在し続けます

`market_book_release()` は、次のことをシステムに**明示的に伝える**ために必要です:

> 「この板はもう不要なので、リソースを解放してよい」

この呼び出しがないと、DOM はアクティブなままとみなされます。

---

## メソッドのシグネチャ

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重要なポイント:

* このメソッドは非同期です
* すでに確立された接続の中で動作します
* 市場データを返しません
* サーバーへの接続は閉じません

---

## 🧩 コード例 — コンテキストマネージャーによる確実な登録解除

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} の DOM への登録に失敗しました")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

この例は、`market_book_release()` の正しい使用パターンを示しています。

---

## 🟢 詳細な説明

---

### 1️⃣ DOM を開く

```python
await account.market_book_add(symbol)
```

DOM がアクティブな状態に移行します:

* 端末が板の維持を開始します
* データが `market_book_get()` を通じて利用可能になります

---

### 2️⃣ コンテキスト内で板を扱う

```python
yield
```

このブロックの中では:

* DOM が開かれていることが保証されます
* その状態を安全に要求できます
* ユーザーコードはどのような形でも終了できます

---

### 3️⃣ 自動的な登録解除

```python
await account.market_book_release(symbol)
```

このコードは**必ず**実行されます:

* 正常終了時
* `return` 時
* 例外発生時

これは、リソースを正しく解放するための重要な保証です。

---

## market_book_release が行うことと行わないこと

**行うこと:**

* そのシンボルの DOM を閉じます
* 端末とサーバーのリソースを解放します
* 板の登録を終了します

**行わないこと:**

* 接続を閉じません
* 取引セッションを終了しません
* 他のシンボルに影響しません
* データを返しません

---

## 低レベルメソッドの役割

明確な責任の境界:

**`market_book_release()`**:

* DOM のライフサイクルを管理します
* リソースを扱う処理を終了します

**ユーザーコード**:

* DOM がいつ不要になるかを判断します
* 解放の呼び出しを保証します
* アーキテクチャ（try/finally、コンテキストマネージャーなど）を定義します

---

## まとめ

`market_book_release()` メソッドは、1 つの明確な目的のために作られました:

> **板を扱う処理を明示的かつ安全に終了する**

これは任意の操作ではなく、DOM を扱うあらゆる処理における**必須のステップ**とみなすべきです。

正しい使用パターン:

> **DOM を開く → 作業する → 必ずリソースを解放する**
