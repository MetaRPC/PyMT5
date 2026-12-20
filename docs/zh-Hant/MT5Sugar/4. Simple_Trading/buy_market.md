# 以市價開啟 BUY 部位 (`buy_market`)

> **Sugar 方法：** 以一次呼叫在目前的市場價格開啟 BUY 部位。

**API 資訊：**

* **方法：** `sugar.buy_market(symbol, volume, comment, magic)`
* **回傳：** 部位的 ticket 編號（`int`）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def buy_market(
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

- 從終端機擷取目前的 ASK 價格
- 建立 BUY 市價單請求
- 以 10 points 的滑價容許度執行訂單
- 成功時回傳 ticket 編號

**關鍵行為：**

- BUY = 價格「上漲」時獲利
- 使用 ASK 價格（較高的價格）
- 預設滑價：10 points
- 若訂單失敗則拋出例外
- 部位會立即以市價開倉

---

## ⚡ 幕後原理

```
MT5Sugar.buy_market()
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
2. Sugar 以 TMT5_ORDER_TYPE_BUY 建構 OrderSendRequest
3. Sugar 以該請求呼叫 Service.place_order()
4. Service 轉發至 Account.order_send()
5. Account 向終端機送出 gRPC 請求
6. Sugar 驗證 returned_code == 10009（TRADE_RETCODE_DONE）
7. 從 result.order 回傳 ticket 編號

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用時機

**在以下情況使用 `buy_market()`：**

- 你預期價格會「上漲」
- 需要立即執行部位
- 不需要 Stop Loss 或 Take Profit（簡單進場）
- 建構基本的交易策略

**不要在以下情況使用：**

- 進場就需要 SL/TP（使用 `buy_market_with_sltp()`）
- 想在特定價格進場（使用 `buy_limit()` 或 `buy_stop()`）
- 市場休市或流動性不足
- 價格變動過快（考慮使用掛單）

---

## 🔗 範例

### 範例 1：基本的 BUY 部位

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 以預設交易量（0.01 lot）開啟 BUY 部位
    ticket = await sugar.buy_market()
    print(f"部位已開啟：#{ticket}")

# 輸出：
# 部位已開啟：#123456789
```

### 範例 2：使用自訂參數的 BUY

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 在 GBPUSD 開啟 0.1 lot 的 BUY 部位
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="多頭趨勢進場",
        magic=12345
    )

    print(f"GBPUSD BUY：ticket #{ticket}")
```

### 範例 3：錯誤處理

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"成功！Ticket：{ticket}")

        # 交易後取得目前餘額
        balance = await sugar.get_balance()
        print(f"新餘額：${balance}")

    except RuntimeError as e:
        print(f"訂單失敗：{e}")
        # 處理失敗（例如保證金不足、市場休市）
```

---

## 常見陷阱

**陷阱 1：未指定商品**
```python
# 錯誤：未設定預設商品
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # 拋出 ValueError
```

**解法：** 務必設定預設值或明確傳入商品
```python
# 選項 1：設定預設值
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# 選項 2：明確傳入
ticket = await sugar.buy_market(symbol="EURUSD")
```

**陷阱 2：保證金不足**
```python
# 錯誤：嘗試開啟超過帳戶保證金所允許的部位
try:
    ticket = await sugar.buy_market(volume=10.0)  # 太大
except RuntimeError as e:
    print(e)  # 「訂單失敗：code=10019, comment=保證金不足」
```

**解法：** 交易前檢查可用保證金
```python
free_margin = await sugar.get_free_margin()
# 根據可用保證金計算安全交易量
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**陷阱 3：市場休市**
```python
# 錯誤：嘗試在週末或假日交易
try:
    ticket = await sugar.buy_market()  # 市場休市
except RuntimeError as e:
    print(e)  # 「訂單失敗：code=10018, comment=市場已休市」
```

**解法：** 檢查市場時段或妥善處理
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("市場休市，稍後重試")
    else:
        raise
```

---

## 專家提示

**提示 1：儲存 ticket 以供後續操作**
```python
# 開啟部位並儲存 ticket
ticket = await sugar.buy_market(volume=0.1)

# 稍後：平掉這個特定部位
await sugar.close_position(ticket)
```

**提示 2：使用 magic number 將交易分組**
```python
# 策略 1 的交易使用 magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# 策略 2 的交易使用 magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# 透過篩選 magic number，只平掉策略 1 的交易
```

**提示 3：開倉前檢查價格**
```python
# 驗證進場價格是否合理
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# 只有在 spread 合理時才交易
if spread < 0.0005:  # EURUSD 的 5 pips
    ticket = await sugar.buy_market()
else:
    print(f"Spread 太寬：{spread}")
```

---

## 📚 另請參閱

- [sell_market](sell_market.md) - 以市價開啟 SELL 部位
- [buy_limit](buy_limit.md) - 掛出 BUY LIMIT 掛單
- [buy_stop](buy_stop.md) - 掛出 BUY STOP 掛單
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - 開啟帶 SL/TP 的 BUY
- [close_position](../6.%20Position_Management/close_position.md) - 依 ticket 平倉
