## market_book_get — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `market_book_get()` を使って、**現在の板情報（DOM: Depth of Market）のスナップショット**を取得し、BUY 側と SELL 側に分けた**独自の流動性計算**を行う方法を示します。

このシナリオでは、DOM を瞬間的な市場状態のソースとして使用し、すべての分析と解釈はクライアント側で行います。

---

## メソッドのシグネチャ

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重要なポイント:

* このメソッドは非同期であり、`await` を付けて呼び出します
* 更新のストリームではなく、**現在の DOM のスナップショット**を返します
* データの集計や分析は行いません
* DOM への登録がすでに開かれていることを前提とします

---

## 🧩 コード例 — 合計流動性の計算

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. DOM を開く
        await account.market_book_add(symbol)

        # 2. 現在の DOM のスナップショットを取得する
        dom_data = await account.market_book_get(symbol)

        # 3. 側ごとの合計ボリュームを計算する
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM の合計レベル数: {len(dom_data.mql_book_infos)}")
        print(f"  BUY 側のボリューム: {buy_volume:.2f} lots")
        print(f"  SELL 側のボリューム: {sell_volume:.2f} lots")
        print(f"  合計ボリューム: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY 側の流動性が強い")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL 側の流動性が強い")
            else:
                print("  [SIGNAL] 流動性は均衡している")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

この例では、DOM データに基づくユーザーレベルの流動性計算の全体像を示しています。

---

## 🟢 詳細な説明

---

### 1️⃣ DOM を開く

```python
await account.market_book_add(symbol)
```

このステップでは:

* 端末がそのシンボルの板の維持を開始します
* この呼び出しがないと、`market_book_get` は空のデータを返す場合があります

---

### 2️⃣ DOM のスナップショットを取得する

```python
dom_data = await account.market_book_get(symbol)
```

このメソッドは次を返します:

* 注文レベルのリスト `mql_book_infos`
* 各要素は 1 つの板のレベルを表します

これは**瞬間的なスナップショット**であり、ストリームではありません。

---

### 3️⃣ 注文を側ごとに分ける

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

注文タイプが市場の側を決定します:

* SELL — 流動性の供給（売り板）
* BUY — 流動性の需要（買い板）

タイプの解釈はユーザーが行います。

---

### 4️⃣ ボリュームの集計

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

このステップでは:

* 側ごとにボリュームが合計されます
* API は集計を行いません

---

### 5️⃣ ユーザーレベルの分析

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

しきい値は:

* ユーザーが選びます
* API に固定の値はありません

---

## 低レベルメソッドの役割

明確な責任の境界:

**`market_book_get()`**:

* 現在の板の状態を返します
* 履歴を保存しません
* 流動性を計算しません
* シグナルを生成しません

**ユーザーコード**:

* ボリュームを集計します
* パーセンテージを計算します
* 需給のバランスを解釈します

---

## まとめ

この例は、DOM 分析のパターンを示しています:

> **板のスナップショットを取得する → レベルを集計する → 流動性を評価する → 結論を導く**

`market_book_get()` メソッドは生の DOM データを提供し、すべての分析とシグナルは完全にユーザー側で形成されます。
