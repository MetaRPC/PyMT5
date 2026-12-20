## market_book_get — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `market_book_get()` 取得**目前的市場深度（DOM）快照**，並依 BUY 與 SELL 兩側執行**自訂的流動性計算**。

在此情境中，DOM 被用作即時市場狀態的來源，而所有分析與解讀都在用戶端執行。

---

## 方法簽章

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* 回傳**目前的 DOM 快照**，而非更新的串流
* 不彙整或分析資料
* 假設 DOM 訂閱已開啟

---

## 🧩 程式碼範例 — 計算總流動性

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

        # 1. 開啟 DOM
        await account.market_book_add(symbol)

        # 2. 取得目前的 DOM 快照
        dom_data = await account.market_book_get(symbol)

        # 3. 依側別計算總數量
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  總 DOM 層級數：{len(dom_data.mql_book_infos)}")
        print(f"  BUY 側數量：{buy_volume:.2f} lots")
        print(f"  SELL 側數量：{sell_volume:.2f} lots")
        print(f"  總數量：{total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY：{buy_percent:.1f}% | SELL：{sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY 側流動性強勁")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL 側流動性強勁")
            else:
                print("  [SIGNAL] 流動性均衡")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

此範例示範建構於 DOM 資料之上的完整使用者層級流動性計算。

---

## 🟢 詳細說明

---

### 1️⃣ 開啟 DOM

```python
await account.market_book_add(symbol)
```

在此步驟中：

* 終端機開始為該商品維護訂單簿
* 若沒有這次呼叫，`market_book_get` 可能回傳空白資料

---

### 2️⃣ 取得 DOM 快照

```python
dom_data = await account.market_book_get(symbol)
```

此方法回傳：

* 一份訂單層級清單 `mql_book_infos`
* 每個元素代表一個訂單簿層級

這是**一個瞬時快照**，而非串流。

---

### 3️⃣ 依側別分離訂單

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

訂單類型決定市場的側別：

* SELL — 流動性賣方
* BUY — 流動性買方

類型的解讀由使用者執行。

---

### 4️⃣ 數量彙整

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

在此步驟中：

* 依側別加總數量
* API 不執行彙整

---

### 5️⃣ 使用者層級分析

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

門檻值：

* 由使用者選定
* 在 API 中沒有固定的數值

---

## 底層方法的作用

明確的職責邊界：

**`market_book_get()`**：

* 回傳目前的訂單簿狀態
* 不儲存歷史
* 不計算流動性
* 不產生訊號

**使用者程式碼**：

* 彙整數量
* 計算百分比
* 解讀供給與需求的平衡

---

## 摘要

此範例說明了 DOM 分析模式：

> **取得訂單簿快照 → 彙整層級 → 評估流動性 → 得出結論**

`market_book_get()` 方法提供原始的 DOM 資料，而所有分析與訊號都完全在使用者端組成。
