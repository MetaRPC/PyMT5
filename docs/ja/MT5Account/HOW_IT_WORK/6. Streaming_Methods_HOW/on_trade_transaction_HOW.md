## on_trade_transaction — 仕組み

---

## 📌 概要

`on_trade_transaction()` は、**原子的な取引トランザクション**をリアルタイムで受信するための低レベルのストリーミングメソッドです。

各トランザクションは、**1 つの具体的な取引アクションまたは状態遷移**を反映します。例えば:

* 注文の出現
* 注文の状態変化
* 約定
* クローズ

集計された取引ストリームとは異なり、このメソッドは**監査、デバッグ、完全なイベント履歴の復元**のために設計されています。

この例では、`on_trade_transaction()` を使って**注文のライフサイクルを追跡**し、`order_ticket` ごとにすべての状態を記録します。

---

## メソッドのシグネチャ

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

主な特徴:

* 非同期ストリーム（`async for`）
* 原子的な取引トランザクションを返す
* イベントを集計しない
* 履歴を保存しない
* 取引プロセスの詳細な分析のために設計されている

---

## 🧩 コード例 — 注文ライフサイクルトラッカー

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> 状態のリスト

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[ライフサイクル] 注文 #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. 状態: {state['state']}, "
                          f"タイプ: {state['type']}, "
                          f"価格: {state['price']}")

    except KeyboardInterrupt:
        print("\nライフサイクルトラッカーを停止します...")
        print(f"\n追跡した注文数: {len(order_states)}")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 詳細な説明

---

### 1️⃣ 取引トランザクションストリームへの購読

```python
async for tx_data in account.on_trade_transaction():
```

低レベルの取引ストリームへの購読が作成されます:

* サーバーは各取引トランザクションを送信する
* イベントは発生したとおりに届く
* ストリームはデータの集計もフィルタリングも行わない

ループの各反復は、**1 つの原子的なイベント**です。

---

### 2️⃣ トランザクションの取り出し

```python
tx = tx_data.trade_transaction
```

`trade_transaction` は 1 つの取引アクションを記述し、次を含みます:

* 注文の識別子（`order_ticket`）
* 現在の注文状態（`order_state`）
* 操作のタイプ
* 価格と数量

これは取引履歴の最小単位です。

---

### 3️⃣ 注文トランザクションのフィルタリング

```python
if tx.order_ticket > 0:
```

すべての取引トランザクションが注文に関連するわけではありません。

フィルタリングにより次が可能になります:

* サービス用の無関係なイベントを除外する
* 注文のライフサイクルに集中する
* 異なる種別の取引エンティティを混在させない

---

### 4️⃣ 注文履歴の初期化

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

`order_ticket` が初めて出現したとき:

* 新しいレコードが作成される
* 状態履歴の収集が始まる
* 以降のイベントが順次追加される

---

### 5️⃣ 注文状態の記録

```python
order_states[tx.order_ticket].append({...})
```

各トランザクションはライフサイクルのステップとして保存されます:

* 注文状態
* 操作のタイプ
* 約定パラメータ

`on_trade_transaction()` メソッドは履歴を保存しません — これはユーザーの責任です。

---

### 6️⃣ ライフサイクルの再構築

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

新しいイベントのたびに注文履歴が完全に表示されます:

* 遷移の順序が見える
* 注文の挙動を分析するのに便利
* 診断と監査に役立つ

これは診断の手法であり、必須のパターンではありません。

---

### 7️⃣ ストリームの終了

この例では、ストリームは無期限に動作します:

* 終了は手動で行う（`Ctrl+C`）
* `KeyboardInterrupt` を捕捉する
* 接続を適切にクローズする

---

## 最終的な責任モデル

**`on_trade_transaction()`**:

* 原子的な取引トランザクションを配信する
* 取引プロセスの各ステップを反映する
* イベントを集計も解釈もしない
* 履歴を保存しない

**ユーザーコード**:

* トランザクションをグループ化する
* ライフサイクルを再構築する
* 監査と分析を行う
* 診断ツールを構築する

---

## まとめ

この例は、トランザクションレベルのイベントソーシングパターンを示しています:

**購読する → 原子的なイベントを受信する → エンティティごとにグループ化する → ライフサイクルを再構築する**

要点:

* `on_trade_transaction()` は集計された状態ではなく、原子的な取引イベントを配信する
* 各イベントは取引プロセスの 1 つのステップを表す
* ユーザーコードが次に責任を持つ:
  * イベントのグループ化（`order_ticket` ごと）
  * その順序の保持
  * より高レベルの意味（注文ライフサイクル）の再構築

API は純粋に事実のソースとして機能し、すべての解釈、履歴の構築、分析は完全にユーザー側に残ります。
