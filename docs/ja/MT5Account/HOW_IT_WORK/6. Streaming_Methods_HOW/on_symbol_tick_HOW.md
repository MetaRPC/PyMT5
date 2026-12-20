## on_symbol_tick — 仕組み

---

## 📌 概要

`on_symbol_tick()` は、1 つまたは複数のシンボルについて**生の tick データをリアルタイムで受信する**ために設計された低レベルのストリーミングメソッドです。

このメソッドは各市場 tick（bid / ask）へのアクセスを提供しますが、**計算を行ったり状態を保持したりはしません**。派生的な指標、分析、取引ロジックはすべてユーザー側でのみ実装されます。

この例では、tick ストリームを使って、一定の時間にわたる **bid-ask Spread の統計を収集**します。

---

## メソッドのシグネチャ

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

主な特徴:

* 非同期のストリーミングメソッド（`async for`）
* tick 更新のストリームを返す
* 組み込みの停止機構を持たない
* 寿命は完全にユーザーが制御する

---

## 🧩 コード例 — bid-ask Spread の統計を追跡する

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Spread 統計 ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  受信した tick 数: {len(values)}")
            print(f"  平均 Spread: {avg_spread * 10000:.1f} pips")
            print(f"  最小 Spread: {min(values) * 10000:.1f} pips")
            print(f"  最大 Spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 詳細な説明

---

### 1️⃣ データ格納の準備

```python
spreads = defaultdict(list)
```

ユーザーデータを蓄積するための構造を作成します:

* キー — 取引シンボル名
* 値 — 記録した Spread 値のリスト

`on_symbol_tick()` メソッドは**集計も履歴の保存も行わない**ため、すべての統計は手動で収集します。

---

### 2️⃣ ストリーム寿命の管理

```python
cancel_event = asyncio.Event()
```

ストリームには組み込みの終了機構がありません。

ストリームの寿命は `cancellation_event` を介して完全にユーザーが制御します。

---

### 3️⃣ タイマーによる非同期終了

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

ヘルパーコルーチン:

* tick 処理と並行して動作する
* 指定した時間間隔を待つ
* 例外を発生させずにストリームを適切に終了する

---

### 4️⃣ tick ストリームへの購読

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

この段階では:

* 指定したシンボルに対して購読が作成される
* サーバーが tick 更新の送信を開始する
* ループの各反復が 1 つの市場 tick に対応する

このメソッドは市場の状態ではなく、**イベントストリーム**を返します。

---

### 5️⃣ ユーザー側の tick 処理

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

ここですべてのビジネスロジックが実行されます:

* 派生値の計算
* データの集計
* 分析の準備

API はこの過程で、あくまでデータソースとして機能します。

---

### 6️⃣ ストリームの終了と後処理

`cancel_event` がセットされると:

* データストリームが適切に終了する
* ユーザーコードが分析へ進む
* 必要な計算が実行される

---

### 7️⃣ 後処理と統計の出力

```python
print("\n=== Spread 統計 ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  受信した tick 数: {len(values)}")
    print(f"  平均 Spread: {avg_spread * 10000:.1f} pips")
    print(f"  最小 Spread: {min(values) * 10000:.1f} pips")
    print(f"  最大 Spread: {max(values) * 10000:.1f} pips")
```

この段階ではストリームはすでに完了しており、コードは**蓄積したデータのみ**を扱います。

ここでは次が行われます:

* tick を受信したすべてのシンボルの反復処理
* 収集した Spread 値の分析
* 集計された指標の計算

---

#### 受信した tick 数

```python
len(values)
```

次を示します:

* いくつの市場イベントを受信したか
* 実際のストリーム密度
* 選択した期間におけるシンボルの流動性の間接的な評価

---

#### 平均 Spread

```python
avg_spread = sum(values) / len(values)
```

平均値は**ストリーム完了後**に計算されます:

* API は既成の集計を提供しない
* 計算はユーザー側で行われる
* 式は任意の要件に合わせて変更できる

pips への変換:

```python
avg_spread * 10000
```

— これは API の一部ではなく、ユーザーの慣習です。

---

#### 最小および最大 Spread

```python
min(values)
max(values)
```

次が可能になります:

* Spread 変動の範囲を評価する
* 極端な値を特定する
* 異なるシンボルの挙動を比較する

---

## 最終的な責任モデル

**`on_symbol_tick()`**:

* 生の市場イベントを配信する
* データを解釈しない
* 寿命を管理しない
* 履歴を保存しない

**ユーザーコード**:

* 購読を管理する
* 処理の継続時間を決める
* 指標を計算する
* 分析や戦略を構築する

---

## まとめ

この例は、生データのストリーミングパターンを示しています:

**購読する → 生の tick を受信する → データを蓄積する → 統計を計算する**

要点:

* `on_symbol_tick()` は派生指標ではなく、生の市場 tick（bid/ask）を配信する
* 各 tick は原子的な市場イベントである
* ユーザーコードが次に責任を持つ:
  * tick 履歴の保存
  * 派生値（Spread、平均、min/max）の計算
  * ストリーム寿命の決定
  * 蓄積したデータの後処理

API は純粋にデータソースとして機能し、すべての分析、集計、解釈は完全にユーザー側に残ります。
