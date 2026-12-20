# 以市價開啟 SELL 部位 (`sell_market`)

> **Sugar 方法：** 以一次呼叫在目前的市場價格開啟 SELL 部位。

**API 資訊：**

* **方法：** `sugar.sell_market(symbol, volume, comment, magic)`
* **回傳：** 部位的 ticket 編號（`int`）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 交易商品（未指定時使用預設值） |
| `volume` | `float` | 否 | `0.01` | 部位交易量（單位為 lots） |
| `comment` | `str` | 否 | `""` | 訂單註解（在終端機中可見） |
| `magic` | `int` | 否 | `0` | 用於識別訂單的 magic number |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `int` | 部位的 ticket 編號（唯一識別碼） |

**例外：**

- 若未指定 symbol 且未設定預設值，拋出 `ValueError`
- 若訂單執行失敗（returned_code != 10009），拋出 `RuntimeError`

---

## 🏛️ 要點

**它的作用：**

- 從終端機擷取目前的 BID 價格
- 建立 SELL 市價單請求
- 以 10 points 的滑價容許度執行訂單
- 成功時回傳 ticket 編號

**關鍵行為：**

- SELL = 價格「下跌」時獲利
- 使用 BID 價格（較低的價格）
- 預設滑價：10 points
- 若訂單失敗則拋出例外
- 部位會立即以市價開倉

---

## ⚡ 幕後原理

```
MT5Sugar.sell_market()
    ↓ 擷取價格
MT5Service.get_symbol_tick()
    ↓ 建構 OrderSendRequest
MT5Service.place_order()
    ↓ 呼叫
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 透過 Service 層擷取目前的 tick
2. Sugar 以 TMT5_ORDER_TYPE_SELL 建構 OrderSendRequest
3. Sugar 以該請求呼叫 Service.place_order()
4. Service 轉發至 Account.order_send()
5. Account 向終端機送出 gRPC 請求
6. Sugar 驗證 returned_code == 10009（TRADE_RETCODE_DONE）
7. 從 result.order 回傳 ticket 編號

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用時機

**在以下情況使用 `sell_market()`：**

- 你預期價格會「下跌」
- 需要立即執行部位
- 不需要 Stop Loss 或 Take Profit（簡單進場）
- 建構基本的交易策略

**不要在以下情況使用：**

- 進場就需要 SL/TP（使用 `sell_market_with_sltp()`）
- 想在特定價格進場（使用 `sell_limit()` 或 `sell_stop()`）
- 市場休市或流動性不足
- 價格變動過快（考慮使用掛單）

---

## 🔗 範例

### 範例 1：基本的 SELL 部位

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 以預設交易量（0.01 lot）開啟 SELL 部位
    ticket = await sugar.sell_market()
    print(f"部位已開啟：#{ticket}")

# 輸出：
# 部位已開啟：#123456790
```

### 範例 2：使用自訂參數的 SELL

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 在 GBPUSD 開啟 0.1 lot 的 SELL 部位
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="空頭趨勢進場",
        magic=12345
    )

    print(f"GBPUSD SELL：ticket #{ticket}")
```

### 範例 3：避險策略（BUY + SELL）

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # 開啟方向相反的部位以避險
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"避險已開啟：BUY #{buy_ticket}、SELL #{sell_ticket}")

        # 監控並稍後平掉獲利的一方
        balance = await sugar.get_balance()
        print(f"餘額：${balance}")

    except RuntimeError as e:
        print(f"避險失敗：{e}")
```

---

## 常見陷阱

**陷阱 1：混淆 BUY 與 SELL**
```python
# 錯誤：以為 SELL 代表「賣出平掉」一個部位
# SELL 會開啟一個「新」部位，在價格下跌時獲利
ticket = await sugar.sell_market()  # 開啟新的 SELL 部位

# 要平掉部位，請改用 close_position()
await sugar.close_position(ticket)
```

**解法：** 記住 SELL = 開啟空頭部位
```python
# 開啟空頭（SELL）部位
sell_ticket = await sugar.sell_market()  # 價格下跌則獲利

# 平掉該部位
await sugar.close_position(sell_ticket)
```

**陷阱 2：心裡誤用 ASK 而非 BID**
```python
# SELL 使用 BID 價格（較低）
# 若目前價格為：BID=1.08430、ASK=1.08445
# SELL 以 1.08430（BID）開倉
# 價格跌破 1.08430 時獲利
```

**解法：** 記住：SELL 使用 BID，BUY 使用 ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL 以 BID 開倉
sell_ticket = await sugar.sell_market()  # 以 1.08430 開倉
```

**陷阱 3：對獲利方向的錯誤預期**
```python
# 錯誤：預期價格上漲時獲利
ticket = await sugar.sell_market()
# 價格從 1.0843 → 1.0850
# 結果：虧損（而非獲利）

# 正確：價格下跌時獲利
ticket = await sugar.sell_market()
# 價格從 1.0843 → 1.0835
# 結果：獲利
```

---

## 專家提示

**提示 1：SELL 前檢查趨勢**
```python
# 以簡單移動平均線交叉判斷趨勢
current_price = await sugar.get_bid()

# 當價格低於移動平均線（下跌趨勢）時 SELL
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**提示 2：搭配部位監控**
```python
import asyncio

# 開啟 SELL 並監控獲利
ticket = await sugar.sell_market(volume=0.1)

# 輪詢該部位的獲利，直到達到目標
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # 部位已不在未平倉狀態
    print(f"目前獲利：${pos.profit:.2f}")

    # 若達到獲利目標則平倉
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**提示 3：SELL 前使用 spread 檢查**
```python
# 賣出前確保 spread 夠緊
spread = await sugar.get_spread()

if spread < 0.0002:  # EURUSD 的 2 pips
    ticket = await sugar.sell_market()
else:
    print(f"Spread 太寬，不適合 SELL：{spread}")
```

---

## 📚 另請參閱

- [buy_market](buy_market.md) - 以市價開啟 BUY 部位
- [sell_limit](sell_limit.md) - 掛出 SELL LIMIT 掛單
- [sell_stop](sell_stop.md) - 掛出 SELL STOP 掛單
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - 開啟帶 SL/TP 的 SELL
- [close_position](../6.%20Position_Management/close_position.md) - 依 ticket 平倉
