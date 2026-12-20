# 掛出 SELL STOP 訂單 (`sell_stop`)

> **Sugar 方法：** 掛出 SELL STOP 掛單，以在目前價格下方賣出（跌破進場）。

**API 資訊：**

* **方法：** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **回傳：** 訂單的 ticket 編號（`int`）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def sell_stop(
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
| `price` | `float` | 是 | `0.0` | 停損價（必須低於目前的 BID） |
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

- 建立 SELL STOP 掛單
- 當 BID 價格跌至指定水準時觸發訂單
- 觸發時自動轉換為 SELL 部位
- 訂單會保持掛單狀態直到觸發或取消

**關鍵行為：**

- SELL STOP 價格必須低於目前的 BID
- 用於跌破交易（當價格跌破支撐時賣出）
- 一旦觸及停損價即以市價成交（而非精確價格）
- 適用於順勢與支撐跌破策略

---

## ⚡ 幕後原理

```
MT5Sugar.sell_stop()
    ↓ 建構 OrderSendRequest
MT5Service.place_order()
    ↓ 呼叫
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 以 TMT5_ORDER_TYPE_SELL_STOP 建構 OrderSendRequest
2. Sugar 以該請求呼叫 Service.place_order()
3. Service 轉發至 Account.order_send()
4. Account 向終端機送出 gRPC 請求
5. Sugar 驗證 returned_code == 10009（TRADE_RETCODE_DONE）
6. 從 result.order 回傳訂單的 ticket
7. 訂單保持掛單狀態直到價格觸及停損水準

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用時機

**在以下情況使用 `sell_stop()`：**

- 交易支撐位下方的跌破
- 順著下降趨勢（賣出動能）
- 想只在價格確認方向後才進場
- 實作跌破策略

**不要在以下情況使用：**

- 需要立即建立部位（使用 `sell_market()`）
- 想在較高價格賣出（使用 `sell_limit()`）
- 價格可能在觸及停損前就反轉
- 處於盤整行情（假跌破）

---

## 🔗 範例

### 範例 1：基本的跌破進場

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 目前 BID：1.0850
    # 支撐位於 1.0830
    # 在支撐位下方掛出 SELL STOP
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="在 1.0825 跌破賣出"
    )

    print(f"SELL STOP 訂單已掛出：#{ticket}")

# 輸出：
# SELL STOP 訂單已掛出：#123456794
```

### 範例 2：多個支撐水準

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 目前價格：1.0850
    # 關鍵支撐位
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # 在每個支撐位稍下方掛出 SELL STOP
        stop_price = support - 0.0005  # 下方 5 pips

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"跌破 {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP 位於 {stop_price}：#{ticket}")

    print(f"跌破訂單總數：{len(tickets)}")
```

### 範例 3：以 SELL STOP 順勢交易

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 取得目前低點
    bid = await sugar.get_bid()

    # 在目前價格下方 20 pips 掛出 SELL STOP
    #（只有在下降趨勢延續時才進場）
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 下方 20 pips

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="下降趨勢確認"
    )

    print(f"SELL STOP 位於 {stop_price}（確認下降趨勢）")
    print(f"訂單：#{ticket}")
```

---

## 常見陷阱

**陷阱 1：價格高於目前的 BID**
```python
# 錯誤：SELL STOP 必須低於目前價格
# 目前 BID：1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # 高於目前價格
except RuntimeError as e:
    print(e)  # 「訂單失敗：SELL STOP 的價格無效」
```

**解法：** 確保停損價低於目前的 BID
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830（低於目前）
ticket = await sugar.sell_stop(price=stop_price)
```

**陷阱 2：混淆 SELL STOP 與 SELL LIMIT**
```python
# SELL LIMIT：在目前價格「上方」賣出（較佳價格）
# SELL STOP：在目前價格「下方」賣出（跌破）

# 目前價格：1.0850

# LIMIT：若價格漲至 1.0870 則賣出
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP：若價格跌至 1.0830 則賣出
sell_stop = await sugar.sell_stop(price=1.0830)
```

**陷阱 3：假跌破**
```python
# 價格觸及停損水準後反轉
# 訂單在 1.0830 觸發，接著價格漲至 1.0850
# 結果：立即虧損

# 停損單掛於 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# 價格跌至 1.0829（觸發訂單）
# 價格回漲至 1.0850（虧損）
```

**解法：** 將停損單掛在重要水準之外並保留緩衝
```python
# 在支撐位之外加上緩衝
support = 1.0830
buffer = 0.0005  # 5 pips 緩衝

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## 專家提示

**提示 1：搭配當日低點使用**
```python
# 跌破策略：在昨日低點下方賣出
yesterday_low = 1.0835

# 在下方 5 pips 掛出 SELL STOP
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="昨日低點下方"
)
```

**提示 2：搭配多個時間框架**
```python
# 在多個時間框架的支撐下方掛出 SELL STOP
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# 使用最強（最低）的支撐
main_support = min(h4_support, h1_support, m15_support)

# 掛在最強支撐下方
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="多時間框架跌破"
)
```

---

## 📚 另請參閱

- [buy_stop](buy_stop.md) - 掛出 BUY STOP 掛單
- [sell_limit](sell_limit.md) - 掛出 SELL LIMIT 掛單
- [sell_market](sell_market.md) - 立即開啟 SELL 部位

