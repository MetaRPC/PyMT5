## on_positions_and_pending_orders_tickets — 仕組み

---

## 📌 概要

この例では、口座の取引状態の変化を追跡し、その変化をユーザー定義のイベントへ変換するための、ストリーミング低レベルメソッド `on_positions_and_pending_orders_tickets()` の**完全な利用シナリオ**を示します。

この例の重要な考え方:

> サーバーは**正確に何が起きたかを報告しません** — 現在の状態を返すだけです。
> すべての解釈はクライアント側で行われます。

---

## メソッドのシグネチャ

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 コード例 — チケット変化をファイルへ記録するロガー

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 詳細なステップごとの説明

---

### 1️⃣ ユーザー状態の初期化

```python
prev_positions = set()
prev_orders = set()
```

ユーザーコードは、比較に使う**ローカル状態**をあらかじめ作成します。

API メソッドは**履歴を保存せず**、以前の呼び出しについて何も知りません。

---

### 2️⃣ ログファイルを開く

```python
with open('ticket_changes.log', 'w') as logfile:
```

これは完全にユーザーの責任です:

* ファイル形式
* 保存方法
* 書き込みポリシー

API はこれに関与しません。

---

### 3️⃣ ストリーミング更新への購読

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

この段階では:

* 長寿命のストリームが作成される
* サーバーが定期的に**完全なスナップショット**を送信する
* ループはキャンセルされるまで続く

---

### 4️⃣ 現在のスナップショットの受信

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

各更新には次が含まれます:

* ポジションチケット ID の完全なリスト
* 待機注文チケット ID の完全なリスト

これはイベントではなく、**状態**です。

---

### 5️⃣ ユーザーの差分ロジック

```python
current_positions - prev_positions
prev_positions - current_positions
```

ここでユーザーの重要な作業が行われます:

* 何が現れたかを判定する
* 何が消えたかを判定する

API は**意図的に**これをユーザーの代わりに行いません。

---

### 6️⃣ 差分をイベントとして解釈する

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

この段階でユーザーは:

* 変化に意味を与える
* カスタムのイベント種別を導入する
* 何を重要とみなすかを決める

---

### 7️⃣ 結果の記録

```python
logfile.write(...)
logfile.flush()
```

処理結果は:

* 保存される
* さらに先へ渡せる
* 監査に使える

---

### 8️⃣ ベース状態の更新

```python
prev_positions = current_positions
prev_orders = current_orders
```

これにより処理ループが閉じ、次のスナップショットに備えてコードが準備されます。

---

## 低レベルメソッドの役割

**`on_positions_and_pending_orders_tickets()`**:

* チケット ID の現在の状態を返す
* 変化を分析しない
* イベントを分類しない

**ユーザーロジック**:

* 状態を保存する
* 差分を計算する
* イベントを解釈する
* それをどう扱うかを決める

---

## まとめ

このメソッドは、**状態ベースのロジック**を構築するための土台です:

* ロガー
* 監査
* アラート
* 外部システムとの同期

これは意図的に低レベルのままとなり、すべての意味付けをユーザーに委ねています。
