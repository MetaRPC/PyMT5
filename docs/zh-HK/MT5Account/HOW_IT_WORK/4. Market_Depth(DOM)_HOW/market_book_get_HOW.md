## market_book_get — 點樣運作

---

## 📌 總覽

呢個範例示範點用底層非同步方法 `market_book_get()` 攞**目前市場深度（DOM）快照**，並按 BUY 同 SELL 兩邊做**自訂流動性計算**。

喺呢個場景，DOM 係即時市場狀態嘅來源，所有分析同解讀都喺客戶端做。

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

* 非同步方法，用 `await` 呼叫
* 回傳**目前 DOM 快照**，唔係更新串流
* 唔彙整或分析資料
* 假設 DOM 訂閱已經開咗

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

        # 1. 開 DOM
        await account.market_book_add(symbol)

        # 2. 攞目前 DOM 快照
        dom_data = await account.market_book_get(symbol)

        # 3. 按邊計總數量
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
                print("  [SIGNAL] BUY 側流動性強")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL 側流動性強")
            else:
                print("  [SIGNAL] 流動性均衡")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

呢個範例示範點喺 DOM 資料上面砌完整嘅用戶層流動性計算。

---

## 🟢 詳細說明

---

### 1️⃣ 開 DOM

```python
await account.market_book_add(symbol)
```

呢一步：

* 終端機開始為該品種維護訂單簿
* 冇呢次呼叫，`market_book_get` 可能回空白資料

---

### 2️⃣ 攞 DOM 快照

```python
dom_data = await account.market_book_get(symbol)
```

呢個方法回傳：

* 訂單層級清單 `mql_book_infos`
* 每個元素代表一層訂單簿

呢個係**瞬時快照**，唔係串流。

---

### 3️⃣ 按邊分開訂單

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

訂單類型決定市場邊：

* SELL — 賣方流動性
* BUY — 買方流動性

類型解讀由你做。

---

### 4️⃣ 數量彙整

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

呢一步：

* 按邊加總數量
* API 唔做彙整

---

### 5️⃣ 用戶層分析

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

門檻：

* 由你揀
* API 冇固定數值

---

## 底層方法嘅角色

職責界線要清晰：

**`market_book_get()`**：

* 回傳目前訂單簿狀態
* 唔儲歷史
* 唔計流動性
* 唔產生訊號

**你嘅程式碼**：

* 彙整數量
* 計百分比
* 解讀供求平衡

---

## 摘要

呢個範例說明 DOM 分析模式：

> **攞訂單簿快照 → 彙整層級 → 評估流動性 → 得出結論**

`market_book_get()` 提供原始 DOM 資料，所有分析同訊號都完全喺用戶端組成。