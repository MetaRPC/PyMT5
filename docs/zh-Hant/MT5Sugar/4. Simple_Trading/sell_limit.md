# 掛出 SELL LIMIT 訂單 (`sell_limit`)

> **Sugar 方法：** 掛出 SELL LIMIT 掛單，以在目前價格上方賣出。

**API 資訊：**

* **方法：** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **回傳：** 訂單的 ticket 編號（`int`）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 交易商品（未指定時使用預設值） |
| `volume` | `float` | 否 | `0.01` | 訂單交易量（單位為 lots） |
| `price` | `float` | 是 | `0.0` | 限價（必須高於目前的 BID） |
| `comment` | `str` | 否 | `""` | 訂單註解（在終端機中可見） |
| `magic` | `int` | 否 | `0` | 用於識別訂單的 magic number |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `int` | 訂單的 ticket 編號（唯一識別碼） |

**例外：**

- 若未指定 symbol 且未設定預設值，拋出 `ValueError`
- 若訂單掛出失敗（returned_code != 10009），拋出 `RuntimeError`

---

## 🏛️ 要點

**它的作用：**

- 建立 SELL LIMIT 掛單
- 當 BID 價格漲至指定水準時觸發訂單
- 觸發時自動轉換為 SELL 部位
- 訂單會保持掛單狀態直到觸發或取消

**關鍵行為：**

- SELL LIMIT 價格必須高於目前的 BID
- 訂單僅以指定價格或更佳價格成交
- 用於在較高價格賣出（逢高放空）
- 不使用滑價（限價單以精確價格成交）

---

## ⚡ 幕後原理

```
MT5Sugar.sell_limit()
    ↓ 建構 OrderSendRequest
MT5Service.place_order()
    ↓ 呼叫
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 以 TMT5_ORDER_TYPE_SELL_LIMIT 建構 OrderSendRequest
2. Sugar 以該請求呼叫 Service.place_order()
3. Service 轉發至 Account.order_send()
4. Account 向終端機送出 gRPC 請求
5. Sugar 驗證 returned_code == 10009（TRADE_RETCODE_DONE）
6. 從 result.order 回傳訂單的 ticket
7. 訂單在終端機中保持掛單狀態直到價格觸及

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用時機

**在以下情況使用 `sell_limit()`：**

- 想以較高價格賣出（等待反彈）
- 規劃在價格觸及某水準前先進場
- 預期價格先漲後跌（在高點賣出）
- 實作逢高放空策略

**不要在以下情況使用：**

- 需要立即建立部位（使用 `sell_market()`）
- 想在目前價格下方賣出（使用 `sell_stop()`）
- 價格可能永遠觸及不到限價水準（考慮使用市價單）

---

## 🔗 範例

### 範例 1：基本的 Sell Limit 訂單

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 目前 BID：1.0850
    # 在 1.0860 掛出 SELL LIMIT（高於目前價格）
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="在 1.0860 逢高放空"
    )

    print(f"SELL LIMIT 訂單已掛出：#{ticket}")

# 輸出：
# SELL LIMIT 訂單已掛出：#123456792
```

### 範例 2：獲利了結目標

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 先開啟 BUY 部位
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY 部位：#{buy_ticket}")

    # 掛出 SELL LIMIT 訂單作為獲利了結目標
    # 目前價格：1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # 獲利了結 30 pips：0.1 lot
        (0.1, bid + 0.0050),  # 獲利了結 50 pips：0.1 lot
        (0.1, bid + 0.0100)   # 獲利了結 100 pips：0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP 位於 {price}"
        )
        print(f"獲利目標 #{ticket} 位於 {price}")
```

### 範例 3：在壓力位賣出

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 已知的壓力位
    resistance = 1.0900

    # 目前價格
    bid = await sugar.get_bid()

    # 只有在低於壓力位時才掛單
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="在壓力位賣出"
        )
        print(f"在壓力位 {resistance} 掛出 SELL LIMIT：#{ticket}")

        # 距壓力位的距離
        pips_away = (resistance - bid) / 0.0001
        print(f"距壓力位 {pips_away:.1f} pips")
    else:
        print("已高於壓力位水準")
```

---

## 常見陷阱

**陷阱 1：價格低於目前的 BID**
```python
# 錯誤：SELL LIMIT 必須高於目前價格
# 目前 BID：1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # 低於目前價格
except RuntimeError as e:
    print(e)  # 「訂單失敗：SELL LIMIT 的價格無效」
```

**解法：** 確保限價高於目前的 BID
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860（高於目前）
ticket = await sugar.sell_limit(price=limit_price)
```

**陷阱 2：與 BUY 平倉混淆**
```python
# 錯誤：以為 SELL LIMIT 會平掉一個 BUY 部位
buy_ticket = await sugar.buy_market()

# 這並「不會」平掉 BUY 部位
# 它會建立一筆「新」的 SELL LIMIT 掛單
sell_ticket = await sugar.sell_limit(price=1.0870)

# 要平掉 BUY 部位，請使用：
await sugar.close_position(buy_ticket)
```

**陷阱 3：離目前價格太遠**
```python
# 若價格太遠，訂單可能永遠不會成交
bid = await sugar.get_bid()  # 1.0850

# 掛在上方 500 pips（可能永遠觸及不到）
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# 訂單會無限期地掛著
```

**解法：** 使用實際可行的價格目標
```python
bid = await sugar.get_bid()

# 合理的目標：上方 20-50 pips
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## 專家提示

**提示 1：網格放空策略**
```python
# 在目前價格上方掛出多筆 SELL LIMIT 訂單
bid = await sugar.get_bid()

# 每 10 pips 建立一層網格
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10、+20、+30、+40、+50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"網格放空 {i}"
    )
    print(f"網格層級 {i}：{price}")
```

**提示 2：搭配支撐/壓力**
```python
# 技術分析：在壓力位掛單
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# 在上方最接近的壓力位掛出 SELL LIMIT
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"壓力位於 {level}"
        )
        print(f"已在壓力位掛單：{level}")
        break
```

---

## 📚 另請參閱

- [buy_limit](buy_limit.md) - 掛出 BUY LIMIT 掛單
- [sell_stop](sell_stop.md) - 掛出 SELL STOP 掛單
- [sell_market](sell_market.md) - 立即開啟 SELL 部位
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - 帶 SL/TP 的 SELL LIMIT
