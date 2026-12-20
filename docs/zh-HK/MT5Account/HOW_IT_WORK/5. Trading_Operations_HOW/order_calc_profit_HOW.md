## order_calc_profit — 點樣運作

---

## 📌 總覽

呢個範例示範點用底層方法 `order_calc_profit()` **喺執行交易之前計潛在盈虧**。

重要：呢個範例**冇做交易操作**。方法只用嚟計數 — 好似計算機，唔係交易動作。

範例主要任務：

> 計風險／回報比，評估開倉值唔值得。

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

* 非同步方法
* 唔開倉
* 唔預留資金
* 唔改帳戶狀態
* 只回傳計出嘅盈虧數值

---

## 🧩 程式碼範例 — 風險／回報計算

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

        # 計潛在虧損（觸 SL）
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # 計潛在盈利（觸 TP）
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
        print(f"  Entry: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  R:R Ratio: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 詳細說明

---

### 1️⃣ 連線同設定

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

呢步：

* 用連線憑證建立 MT5Account
* 經 gRPC 連去 MetaTrader 5 終端機
* 指定 base chart symbol 做初始化

任何操作之前都要做嘅標準連線流程。

---

### 2️⃣ 定交易參數

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

呢度：

* 定入場價（計劃開倉價）
* 止蝕設喺入場下面 50 pips
* 止盈設喺入場上面 100 pips

呢啲係**假設數值**用嚟規劃，未開倉。

---

### 3️⃣ 計潛在虧損（風險）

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

要明白：

* **冇開倉**
* 計如果觸止蝕會點
* `open_price=entry` 同 `close_price=stop_loss` 模擬最差情況
* 虧損係負數，所以用 `abs()`

請求描述嘅係*計劃中*操作，唔係真交易。

---

### 4️⃣ 計潛在盈利（回報）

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

呢步：

* 伺服器計觸止盈會有幾多盈利
* 品種、手數、訂單類型同上
* 只係 `close_price` 改做止盈價
* 結果係正數，代表潛在收益

過程中帳戶狀態唔會變。

---

### 5️⃣ 計風險／回報比

```python
rr_ratio = reward / risk
```

你嘅程式：

* 潛在回報除以潛在風險
* 得出 Risk/Reward 比
* 例如回報 $100、風險 $50 → R:R = 2.0（即 1:2）

API 唔參與呢步 — 純業務邏輯。

---

### 6️⃣ 顯示結果

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  Entry: {entry}")
print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
print(f"  R:R Ratio: 1:{rr_ratio:.2f}")
```

輸出例子：

```
[RISK/REWARD ANALYSIS]
  Entry: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R Ratio: 1:2.00
```

表示每冒 $1 風險，有機會賺 $2 — 1:2 係有利嘅風險／回報比。

---

## 底層方法嘅角色

職責界線要清晰：

**`order_calc_profit()`**：

* 喺伺服器計盈虧
* 會計品種屬性、手數、價格變動
* 唔開倉
* 唔影響帳戶

**你嘅程式碼**：

* 定入場、止蝕、止盈
* 做兩次計算（風險同回報）
* 解讀結果
* 按 R:R 做交易決定

---

## 摘要

呢個範例說明專業交易規劃模式：

> **規劃交易 → 計風險 → 計回報 → 評估比例 → 做決定**

`order_calc_profit()` 就係規劃階段用，應該喺**開倉之前**用，唔係之後。

可以唔冒帳戶狀態就做知情決定。

**常見用途：**

* 入場前計風險／回報比
* 睇 setup 是否符合你嘅規則（例如最少 1:2 R:R）
* 唔同手數計 pip 價值
* 比較唔同品種盈利能力
* 按預期盈虧規劃出場