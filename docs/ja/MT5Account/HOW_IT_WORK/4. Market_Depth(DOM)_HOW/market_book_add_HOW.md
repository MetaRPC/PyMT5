## market_book_add / market_book_get / market_book_release — 仕組み

---

## 📌 概要

この例では、**板情報（DOM: Depth of Market）を扱う一連のライフサイクル全体**を示します:

1. シンボルの DOM に登録する
2. 現在の板の状態を定期的に取得する
3. 注文のレベルを表示する
4. 登録を適切に閉じる

ここでは DOM を、時間とともに更新される**ライブの市場状態**として扱い、低レベルメソッドをデータソースおよび制御操作として利用します。

---

## 使用するメソッド

この例では 3 つの低レベルメソッドを使用します:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

それぞれの役割:

* `market_book_add` — DOM を開き、登録を行います
* `market_book_get` — 現在の板のスナップショットを返します
* `market_book_release` — DOM を閉じ、リソースを解放します

---

## 🧩 コード例 — DOM への登録と監視

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """指定した時間だけ DOM に登録して監視する"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. DOM に登録する
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] {symbol} の DOM に登録できませんでした")
            return

        print(f"[SUBSCRIBED] {symbol} の DOM を {duration} 秒間監視します\n")

        start_time = asyncio.get_event_loop().time()

        # 2. DOM のスナップショットを定期的に読み取る
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # 画面をクリアする

            print(f"=== {symbol} 板情報 ===")
            print(f"合計レベル数: {len(dom_data.mql_book_infos)}\n")

            print(f"{'タイプ':<10} {'価格':<15} {'ボリューム':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. DOM の登録を解除する
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] {symbol} の DOM の監視を停止しました")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 詳細な説明

---

### 1️⃣ DOM への登録

```python
result = await account.market_book_add(symbol)
```

このステップでは:

* 端末がそのシンボルの板を開きます
* サーバーが DOM の状態の維持を開始します
* 操作の成功フラグが返されます

このステップがないと、`market_book_get` は動作しません。

---

### 2️⃣ 監視ループ

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

このループは:

* 指定した時間だけ実行されます
* 現在の DOM の状態を定期的に要求します
* 履歴を保存しません — 現在のスナップショットのみを扱います

---

### 3️⃣ 現在の板の状態を取得する

```python
dom_data = await account.market_book_get(symbol)
```

このメソッドは次を返します:

* 注文レベルのリスト
* 各レベルには価格、ボリューム、タイプが含まれます

これは**現時点における市場状態のスナップショット**です。

---

### 4️⃣ レベルの表示

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

ユーザーコードが:

* 表示するレベル数を選びます
* 注文タイプ（BUY / SELL）を解釈します
* 出力を整形します

API は可視化には関与しません。

---

### 5️⃣ 登録を閉じる

```python
await account.market_book_release(symbol)
```

重要な点:

* DOM は明示的に閉じる必要があります
* これによりサーバーと端末のリソースが解放されます
* これを行わないと、登録は有効なまま残ります

---

## 低レベルメソッドの役割

明確な責任の境界:

**`market_book_add`**:

* DOM を開きます
* 登録を行います

**`market_book_get`**:

* 現在の板のスナップショットを返します
* データをストリーミングしません

**`market_book_release`**:

* DOM を閉じます
* リソースを解放します

**ユーザーコード**:

* ポーリングの頻度を決めます
* データを整形します
* 市場を監視する時間の長さを決めます

---

## まとめ

この例は、標準的な DOM のパターンを示しています:

> **登録する → 状態を定期的に取得する → 処理する → 適切に登録解除する**

低レベルメソッドが DOM へのアクセスを制御し、すべての監視とデータ利用のロジックはユーザー側に残ります。
