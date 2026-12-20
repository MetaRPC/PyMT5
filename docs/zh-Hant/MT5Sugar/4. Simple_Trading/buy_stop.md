# 掛出 BUY STOP 訂單 (`buy_stop`)

> **Sugar 方法：** 掛出 BUY STOP 掛單，以在目前價格上方買進（突破進場）。

**API 資訊：**

* **方法：** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **回傳：** 訂單的 ticket 編號（`int`）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def buy_stop(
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
| `price` | `float` | 是 | `0.0` | 停損價（必須高於目前的 ASK） |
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

- 建立 BUY STOP 掛單
- 當 ASK 價格漲至指定水準時觸發訂單
- 觸發時自動轉換為 BUY 部位
- 訂單會保持掛單狀態直到觸發或取消

**關鍵行為：**

- BUY STOP 價格必須高於目前的 ASK
- 用於突破交易（當價格突破壓力時買進）
- 一旦觸及停損價即以市價成交（而非精確價格）
- 適用於順勢策略

---

## ⚡ 幕後原理

```
MT5Sugar.buy_stop()
    ↓ 建構 OrderSendRequest
MT5Service.place_order()
    ↓ 呼叫
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 以 TMT5_ORDER_TYPE_BUY_STOP 建構 OrderSendRequest
2. Sugar 以該請求呼叫 Service.place_order()
3. Service 轉發至 Account.order_send()
4. Account 向終端機送出 gRPC 請求
5. Sugar 驗證 returned_code == 10009（TRADE_RETCODE_DONE）
6. 從 result.order 回傳訂單的 ticket
7. 訂單保持掛單狀態直到價格觸及停損水準

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用時機

**在以下情況使用 `buy_stop()`：**

- 交易壓力位上方的突破
- 順著上升趨勢（買進動能）
- 想只在價格確認方向後才進場
- 實作突破策略

**不要在以下情況使用：**

- 需要立即建立部位（使用 `buy_market()`）
- 想在較低價格買進（使用 `buy_limit()`）
- 價格可能在觸及停損前就反轉
- 處於盤整行情（假突破）

---

## 🔗 範例

### 範例 1：基本的突破進場

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 目前 ASK：1.0850
    # 壓力位於 1.0870
    # 在壓力位上方掛出 BUY STOP
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="在 1.0875 突破買進"
    )

    print(f"BUY STOP 訂單已掛出：#{ticket}")

# 輸出：
# BUY STOP 訂單已掛出：#123456793
```

### 範例 2：多個突破水準

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 目前價格：1.0850
    # 關鍵壓力位
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # 在每個壓力位稍上方掛出 BUY STOP
        stop_price = resistance + 0.0005  # 上方 5 pips

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"突破 {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP 位於 {stop_price}：#{ticket}")

    print(f"突破訂單總數：{len(tickets)}")
```

### 範例 3：以 BUY STOP 順勢交易

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 取得目前高點
    ask = await sugar.get_ask()

    # 在目前價格上方 20 pips 掛出 BUY STOP
    #（只有在上升趨勢延續時才進場）
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 上方 20 pips

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="趨勢確認"
    )

    print(f"BUY STOP 位於 {stop_price}（確認上升趨勢）")
    print(f"訂單：#{ticket}")
```

---

## 常見陷阱

**陷阱 1：價格低於目前的 ASK**
```python
# 錯誤：BUY STOP 必須高於目前價格
# 目前 ASK：1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # 低於目前價格
except RuntimeError as e:
    print(e)  # 「訂單失敗：BUY STOP 的價格無效」
```

**解法：** 確保停損價高於目前的 ASK
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870（高於目前）
ticket = await sugar.buy_stop(price=stop_price)
```

**陷阱 2：混淆 BUY STOP 與 BUY LIMIT**
```python
# BUY LIMIT：在目前價格「下方」買進（較佳價格）
# BUY STOP：在目前價格「上方」買進（突破）

# 目前價格：1.0850

# LIMIT：若價格跌至 1.0840 則買進
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP：若價格漲至 1.0870 則買進
buy_stop = await sugar.buy_stop(price=1.0870)
```

**陷阱 3：假突破**
```python
# 價格觸及停損水準後反轉
# 訂單在 1.0870 觸發，接著價格跌至 1.0850
# 結果：立即虧損

# 停損單掛於 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# 價格飆至 1.0871（觸發訂單）
# 價格回跌至 1.0850（虧損）
```

**解法：** 將停損單掛在重要水準之外並保留緩衝
```python
# 在壓力位之外加上緩衝
resistance = 1.0870
buffer = 0.0005  # 5 pips 緩衝

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## 專家提示

**提示 1：搭配 Stop Loss**
```python
# 掛出 BUY STOP 並預先規劃 SL
stop_price = 1.0870
stop_loss = 1.0850  # 進場價下方 20 pips

# 掛出訂單
ticket = await sugar.buy_stop(price=stop_price)

# 訂單成交後（成為部位），加上 SL
# 待部位開啟後監控並修改
```

**提示 2：搭配當日高點使用**
```python
# 突破策略：在昨日高點上方買進
yesterday_high = 1.0865

# 在上方 5 pips 掛出 BUY STOP
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="昨日高點上方"
)
```

---

## 📚 另請參閱

- [sell_stop](sell_stop.md) - 掛出 SELL STOP 掛單
- [buy_limit](buy_limit.md) - 掛出 BUY LIMIT 掛單
- [buy_market](buy_market.md) - 立即開啟 BUY 部位
