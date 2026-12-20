# 掛出 BUY LIMIT 訂單 (`buy_limit`)

> **Sugar 方法：** 掛出 BUY LIMIT 掛單，以在目前價格下方買進。

**API 資訊：**

* **方法：** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **回傳：** 訂單的 ticket 編號（`int`）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def buy_limit(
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
| `price` | `float` | 是 | `0.0` | 限價（必須低於目前的 ASK） |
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

- 建立 BUY LIMIT 掛單
- 當 ASK 價格跌至指定水準時觸發訂單
- 觸發時自動轉換為 BUY 部位
- 訂單會保持掛單狀態直到觸發或取消

**關鍵行為：**

- BUY LIMIT 價格必須低於目前的 ASK
- 訂單僅以指定價格或更佳價格成交
- 用於在較低價格買進（逢低承接）
- 不使用滑價（限價單以精確價格成交）

---

## ⚡ 幕後原理

```
MT5Sugar.buy_limit()
    ↓ 建構 OrderSendRequest
MT5Service.place_order()
    ↓ 呼叫
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 以 TMT5_ORDER_TYPE_BUY_LIMIT 建構 OrderSendRequest
2. Sugar 以該請求呼叫 Service.place_order()
3. Service 轉發至 Account.order_send()
4. Account 向終端機送出 gRPC 請求
5. Sugar 驗證 returned_code == 10009（TRADE_RETCODE_DONE）
6. 從 result.order 回傳訂單的 ticket
7. 訂單在終端機中保持掛單狀態直到價格觸及

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用時機

**在以下情況使用 `buy_limit()`：**

- 想以較低價格買進（等待回檔）
- 規劃在價格觸及某水準前先進場
- 避免立即成交付出 spread
- 實作逢低承接策略

**不要在以下情況使用：**

- 需要立即建立部位（使用 `buy_market()`）
- 想在目前價格上方買進（使用 `buy_stop()`）
- 價格可能永遠觸及不到限價水準（考慮使用市價單）

---

## 🔗 範例

### 範例 1：基本的 Buy Limit 訂單

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 目前 ASK：1.0850
    # 在 1.0840 掛出 BUY LIMIT（低於目前價格）
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="在 1.0840 逢低承接"
    )

    print(f"BUY LIMIT 訂單已掛出：#{ticket}")

# 輸出：
# BUY LIMIT 訂單已掛出：#123456791
```

### 範例 2：多筆限價單（網格交易）

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 目前價格：1.0850
    # 在多個水準掛出 BUY LIMIT 訂單
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"在 {price} 網格買進"
        )
        tickets.append(ticket)
        print(f"訂單 #{ticket} 位於 {price}")

    print(f"已掛出的訂單總數：{len(tickets)}")
```

### 範例 3：條件式限價單

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 取得目前價格
    ask = await sugar.get_ask()

    # 在目前價格下方 20 pips 掛出限價單
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 下方 20 pips

    # 確保價格合理
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"下方 20 pips 的限價單"
        )
        print(f"BUY LIMIT 設於 {limit_price}")
    else:
        print("計算出的限價無效")
```

---

## 常見陷阱

**陷阱 1：價格高於目前的 ASK**
```python
# 錯誤：BUY LIMIT 必須低於目前價格
# 目前 ASK：1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # 高於目前價格
except RuntimeError as e:
    print(e)  # 「訂單失敗：BUY LIMIT 的價格無效」
```

**解法：** 確保限價低於目前的 ASK
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840（低於目前）
ticket = await sugar.buy_limit(price=limit_price)
```

**陷阱 2：錯誤的價格格式**
```python
# 錯誤：使用 pips 而非價格
ticket = await sugar.buy_limit(price=20)  # 錯誤：20 不是價格
```

**解法：** 使用實際價格，而非 pips
```python
# 先取得目前價格
ask = await sugar.get_ask()  # 1.0850

# 計算目標價格
target = ask - 0.0020  # EURUSD 下方 20 pips

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## 專家提示

**提示 1：使用商品的 digits 以確保價格精度**
```python
# 確保價格有正確的小數位數
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# 將限價四捨五入至商品的 digits
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**提示 2：監控掛單**
```python
# 掛出限價單
ticket = await sugar.buy_limit(price=1.0840)

# 檢查訂單仍為掛單或已成交
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"訂單 {ticket} 仍為掛單")
        break
else:
    print(f"訂單 {ticket} 已成交（成為部位）")
```

**提示 3：搭配 Stop Loss**
```python
# 掛出限價單，待成交後再修改加上 SL
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# 等待訂單成交（成為部位）
# 然後加上停損
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("訂單尚未成交")
```

---

## 📚 另請參閱

- [sell_limit](sell_limit.md) - 掛出 SELL LIMIT 掛單
- [buy_stop](buy_stop.md) - 掛出 BUY STOP 掛單
- [buy_market](buy_market.md) - 立即開啟 BUY 部位
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - 帶 SL/TP 的 BUY LIMIT
