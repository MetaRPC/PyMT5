## on_trade — 仕組み

---

## 📌 概要

`on_trade()` は、**口座のすべての取引イベント**にリアルタイムで購読するための低レベルのストリーミングメソッドです。

次に関連する変化を統一されたストリームとして提供します:

* ポジション
* 注文
* 約定

このメソッドはイベントを別々のストリームに分けることはなく、ビジネスロジックも実行しません。**取引状態が変化したという事実を記録するだけ**であり、解釈と反応は完全にユーザー側に委ねられます。

この例では、`on_trade()` を**汎用の取引ロガー**として使い、あらゆる種類の取引イベントを追跡して表示します。

---

## メソッドのシグネチャ

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

主な特徴:

* 非同期のストリーミングメソッド（`async for`）
* 口座の取引イベントのストリームを返す
* ポジション、注文、約定を統合する
* 組み込みのタイムアウトを持たない
* `cancellation_event` または外部からの中断で停止できる

---

## 🧩 コード例 — 取引イベントのロガー

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] 新規ポジション | インデックス: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] クローズ済みポジション | インデックス: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] 更新ポジション | インデックス: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] 新規注文 | インデックス: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] 注文状態変化 | インデックス: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] 新規約定 | インデックス: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- 記録したイベント総数: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nロガーを停止します。イベント総数: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 詳細な説明

---

### 1️⃣ 取引イベントへの購読

```python
async for trade_data in account.on_trade():
```

取引変化ストリームへの購読が作成されます:

* サーバーはあらゆる取引イベントについて更新を送信する
* ストリームは継続的に動作する
* 各反復は単一のイベントではなく、**変化のバッチ**である

---

### 2️⃣ イベントコンテナ `event_data`

```python
event = trade_data.event_data
```

`event_data` には、種別ごとにグループ化された変化のリストが含まれます:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

各リストは空であることも、複数の要素を含むこともあります。

---

### 3️⃣ イベントをリストとして処理する

```python
for pos in event.new_positions:
```

1 回の取引更新には、**同じ種別の複数のイベント**が含まれることがあります。

したがって:

* 処理は常にループを通して行う
* 1 回の更新につき 1 オブジェクトと仮定できない
* コードは高い取引アクティビティに耐えられる

---

### 4️⃣ イベントの事実を記録する

検出された各イベントについて:

* ローカル時刻が記録される
* イベントカウンターが加算される
* イベント種別とそのインデックスが表示される

ログの例:

```
[2026-02-05 12:01:22] 新規ポジション | インデックス: 123456
```

---

### 5️⃣ イベントカウンター

```python
event_count += 1
```

カウンターは次に使われます:

* ストリームアクティビティの監視
* デバッグ統計
* ロガー状態の定期的な出力

```python
if event_count % 10 == 0:
```

10 件のイベントごとに、中間的なサマリーが表示されます。

---

### 6️⃣ ストリームの終了

この例では、ストリームは無限とみなされます:

* 終了は手動で行う（`Ctrl+C`）
* `KeyboardInterrupt` を明示的に捕捉する
* 接続を適切にクローズする

---

## 最終的な責任モデル

**`on_trade()`**:

* 取引イベントを配信する
* ポジション、注文、約定を統合する
* 変化を解釈しない
* 取引の判断を行わない

**ユーザーコード**:

* どのイベントを処理するかを選ぶ
* 反応または記録のロジックを実装する
* ストリームの寿命を管理する

---

## まとめ

この例は、統一された取引イベントのストリーミングパターンを示しています:

**購読する → 取引イベントを受信する → 種別で分類する → 各カテゴリを処理する**

要点:

* `on_trade()` はすべての取引アクティビティ（ポジション、注文、約定）の統一ストリームを配信する
* 各更新には複数のイベント種別が同時に含まれることがある
* ユーザーコードが次に責任を持つ:
  * イベントリスト（`new_positions`、`disappeared_positions` など）の反復処理
  * イベント種別の分類
  * イベント種別ごとのビジネスロジックの実装
  * 変化の記録または反応

API はポジション、注文、約定を 1 つのストリームに統合する包括的な取引イベントソースとして機能し、すべてのイベント処理とビジネスロジックは完全にユーザー側に残ります。
