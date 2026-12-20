## order_calc_profit — 運作方式

---

## 📌 總覽

此範例示範如何使用底層方法 `order_calc_profit()` 來**在執行交易之前計算潛在的獲利或虧損**。

重點：在此範例中**不會執行任何交易操作**。此方法純粹用於計算 — 作為計算器，而非動作。

此範例的主要任務：

> 計算風險/報酬比，以便在開倉之前評估交易的可行性。

---

## 方法簽章

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

重點：

* 此方法為非同步
* 不開倉
* 不預留資金
* 不變更帳戶狀態
* 只回傳計算出的獲利/虧損數值

---

## 🧩 程式碼範例 — 風險/報酬計算

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # 50 pips SL
        take_profit = 1.10100  # 100 pips TP

        # 計算潛在虧損（觸及 SL）
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # 計算潛在獲利（觸及 TP）
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  進場：{entry}")
        print(f"  SL：{stop_loss}（風險：${risk:.2f}）")
        print(f"  TP：{take_profit}（報酬：${reward:.2f}）")
        print(f"  風險報酬比：1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 詳細說明

---

### 1️⃣ 連線與設定

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

在此步驟中：

* 以連線憑證建立 MT5Account 實例
* 透過 gRPC 建立與 MetaTrader 5 終端機的連線
* 指定用於初始化的基準圖表商品

這是任何操作前所需的標準連線程序。

---

### 2️⃣ 定義交易參數

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

此處：

* 定義進場價格（計畫中的開倉價格）
* stop loss 價位設定在進場價下方 50 pips
* take profit 價位設定在進場價上方 100 pips

這些是用於規劃目的的**假設性數值**。尚未開啟任何交易。

---

### 3️⃣ 計算潛在虧損（風險）

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

需要理解的重點：

* 交易**不會被開啟**
* 我們計算的是若觸及 stop loss 會發生什麼
* `open_price=entry` 與 `close_price=stop_loss` 模擬最壞情況
* 使用 `abs()`，因為虧損會回傳負值

此請求描述的是一個*計畫中*的操作，而非真實操作。

---

### 4️⃣ 計算潛在獲利（報酬）

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

在此步驟中：

* 伺服器計算若觸及 take profit 的獲利
* 相同的交易參數（商品、數量、訂單類型）
* 只有 `close_price` 不同 — 現在是 take profit 價位
* 結果為代表潛在收益的正值

過程中不會變更任何帳戶狀態。

---

### 5️⃣ 計算風險/報酬比

```python
rr_ratio = reward / risk
```

此處使用者程式碼：

* 將潛在報酬除以潛在風險
* 得出風險/報酬比
* 範例：若報酬=$100 且風險=$50，則風險報酬比 = 2.0（或 1:2）

API 不參與此步驟 — 這是純粹的業務邏輯。

---

### 6️⃣ 顯示結果

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  進場：{entry}")
print(f"  SL：{stop_loss}（風險：${risk:.2f}）")
print(f"  TP：{take_profit}（報酬：${reward:.2f}）")
print(f"  風險報酬比：1:{rr_ratio:.2f}")
```

輸出範例：

```
[RISK/REWARD ANALYSIS]
  Entry: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R Ratio: 1:2.00
```

這向交易者顯示，每冒 $1 的風險，就有機會賺取 $2 — 一個有利的 1:2 風險報酬比。

---

## 底層方法的作用

明確的職責邊界：

**`order_calc_profit()`**：

* 在伺服器端執行獲利計算
* 計入商品屬性、lot 大小與價格變動
* 不開啟任何東西
* 不影響帳戶

**使用者程式碼**：

* 定義進場、stop loss 與 take profit 價位
* 進行兩次計算（風險與報酬）
* 解讀結果
* 依風險報酬比做出交易決策

---

## 摘要

此範例說明了一個專業的交易模式：

> **規劃交易 → 計算風險 → 計算報酬 → 評估比率 → 做出決策**

`order_calc_profit()` 方法正是為規劃階段所設計，應在**開倉之前**使用，而非之後。

它讓你能在不危及帳戶狀態的情況下做出有依據的決策。

**典型使用情境：**

* 進場交易前計算風險/報酬比
* 判斷交易設定是否符合你的交易規則（例如最低 1:2 風險報酬比）
* 為不同的 lot 大小計算 pip 值
* 比較不同商品之間的獲利能力
* 依預期的獲利/虧損規劃出場策略
