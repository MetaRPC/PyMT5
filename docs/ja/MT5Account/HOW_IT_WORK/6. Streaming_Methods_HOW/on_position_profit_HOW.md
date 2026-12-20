## on_position_profit — 仕組み

---

## 📌 概要

この例では、低レベルのストリーミングメソッド `on_position_profit()` を使って、**保有ポジションの利益変化にリアルタイムで反応し**、指定した条件が満たされたときに自動的な取引アクションを実行する方法を示します。

ここでは、ロジックによる Take Profit を実装します。

> ポジションの利益が指定した値に達したら、そのポジションを自動的にクローズします。

重要: これは**サーバー側の TP ではなく**、更新ストリームの上に構築されたユーザーロジックです。

---

## メソッドのシグネチャ

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

要点:

* このメソッドは非同期かつストリーミング（`async for`）である
* 一度きりの呼び出しではなく、時間をかけて動作する
* 完全な状態のスナップショットではなく、**更新**を返す
* 取引の判断は行わない

---

## 🧩 コード例 — 利益目標到達時の自動 Take Profit

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="自動 TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] ポジション #{pos.ticket} をクローズしました")
            else:
                print(f"[FAILED] コード: {result.returned_code}")
                print(f"説明: {result.returned_code_description}")
```

---

## 🟢 詳細な説明

---

### 1️⃣ 利益更新ストリームへの購読

```python
async for update in account.on_position_profit(...):
```

この段階では:

* 利益更新への購読が作成される
* サーバーが定期的にデータを送信する
* ループは明示的に停止されるまで動作し続ける

これは通常のリクエストではなく、**ストリーム**です。

---

### 2️⃣ 更新間隔

```python
interval_ms=500
```

このパラメータは次を設定します:

* サーバーへのポーリング頻度
* 鮮度と負荷のバランス

このメソッドは「市場イベント時」ではなく、指定した間隔で動作します。

---

### 3️⃣ 空の更新のフィルタリング

```python
ignore_empty=True
```

有効にすると:

* 変化のないフレームはスキップされる
* ユーザーコードは意味のあるイベントだけを受け取る

これにより処理が簡素になり、ノイズが減ります。

---

### 4️⃣ 変化したポジションのみを扱う

```python
for pos in update.updated_positions:
```

重要:

* すべてのポジションが毎回の更新に含まれるわけではない
* 利益が変化したポジションだけが含まれる
* これは典型的なイベント駆動のパターンである

---

### 5️⃣ ユーザー条件のチェック

```python
if pos.profit >= target_profit:
```

ここで**ユーザーのビジネスロジック**が実行されます:

* API は目標利益が何かを知らない
* API は値を比較しない
* API は事実を報告するだけである

---

### 6️⃣ 取引アクションの開始

```python
result = await account.order_close(close_req)
```

条件が満たされると:

* ポジションのクローズ命令が送信される
* 口座の状態が変化する可能性がある
* 実際の取引操作が実行される

---

### 7️⃣ クローズ結果のチェック

```python
if result.returned_code == 10009:
```

自動クローズであっても:

* デフォルトでは成功とはみなされない
* 結果の検証が必要である（コード 10009 = 実行成功）
* サーバーによって拒否される可能性がある

---

## 低レベルメソッドの役割

責任範囲の明確な境界:

**`on_position_profit()`**:

* 利益更新ストリームを供給する
* 判断は行わない
* ポジションをクローズしない

**`order_close()`**:

* 取引アクションを実行する
* ポジションのクローズを試みる
* 結果を返す

**ユーザーコード**:

* 目標利益を設定する
* クローズの判断を行う
* イベントとアクションを結びつける

---

## アーキテクチャパターン

この例は基本的なパターンを示しています:

> **ストリーム → 条件 → アクション**

あるいは取引戦略の言葉で言えば:

> **観測 → トリガー → 実行**

---

## まとめ

`on_position_profit()` メソッドは、**リアクティブなポジション状態の制御**のために設計されています。

次のようなカスタム管理戦略を構築できます:

* take-profit
* トレーリングロジック
* リスクベースのエグジット

ただし、あくまで低レベルのデータソースであり、判断を下す仕組みではありません。
