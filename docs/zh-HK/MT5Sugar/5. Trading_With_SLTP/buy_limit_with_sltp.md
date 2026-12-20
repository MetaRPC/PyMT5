# 下附 SL/TP 嘅 BUY LIMIT (`buy_limit_with_sltp`)

> **Sugar 方法：** 下附 Stop Loss 與 Take Profit 嘅 BUY LIMIT 掛單。

**API 資訊：**

* **方法：** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **回傳：** 訂單 ticket 編號（`int`）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 交易商品（若果未指定則用預設值） |
| `volume` | `float` | 否 | `0.01` | 以 lots 計嘅訂單交易量 |
| `price` | `float` | 是 | `0.0` | 限價（必須低於目前 ASK） |
| `sl` | `Optional[float]` | 否 | `None` | Stop Loss 價格（絕對價格） |
| `tp` | `Optional[float]` | 否 | `None` | Take Profit 價格（絕對價格） |
| `sl_pips` | `Optional[float]` | 否 | `None` | 以 pips 計、從進場起算的 Stop Loss（sl 嘅替代選項） |
| `tp_pips` | `Optional[float]` | 否 | `None` | 以 pips 計、從進場起算的 Take Profit（tp 嘅替代選項） |
| `comment` | `str` | 否 | `""` | 訂單註解（喺終端機入面睇到） |
| `magic` | `int` | 否 | `0` | 用於識別訂單嘅 magic number |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `int` | 訂單 ticket 編號（唯一識別碼） |

**例外：**

- 若果未指定商品且未設定預設值就拋出 `ValueError`
- 若下單失敗（returned_code != 10009）就拋出 `RuntimeError`

---

## 🏛️ 要點

**佢做啲咩：**

- 在目前價格下方下 BUY LIMIT 訂單
- 在掛單上設定 SL/TP
- 當訂單成交時，SL/TP 自動生效
- 同時支援絕對價格與從進場起算的 pips

**關鍵行為：**

- BUY LIMIT 價格必須低於目前 ASK
- SL/TP 從進場價格計算（非目前價格）
- BUY：SL 喺入場價下方，TP 喺入場價上方
- pips 計算以進場價格為參考
- 訂單在到達價格前維持掛單狀態

---

## ⚡ 幕後原理

```
MT5Sugar.buy_limit_with_sltp()
    ↓ 若提供 pips，則擷取
MT5Sugar.get_symbol_info()
    ↓ 從進場價格計算 SL/TP
    ↓ 建構附 SL/TP 嘅 OrderSendRequest
MT5Service.place_order()
    ↓ 呼叫
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 驗證進場價格參數
2. 若提供 sl_pips 或 tp_pips，則擷取商品資訊以攞 point 值
3. 從進場價格計算 SL/TP：SL = price - (pips × point × 10)，TP = price + (pips × point × 10)
4. 以 TMT5_ORDER_TYPE_BUY_LIMIT 與 SL/TP 建構 OrderSendRequest
5. 透過 Service → Account → gRPC 傳送訂單
6. 回傳訂單 ticket，訂單維持掛單狀態

**相關檔案：**

- Sugar：`src/pymt5/mt5_sugar.py:984`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用時機

**以下情況適合用 `buy_limit_with_sltp()`：**

- 想要以較低價格買進並具自動風險管理
- 以預先定義的 SL/TP 規劃進場
- 帶保護嘅買在回檔策略
- 喺市場移動前先設定訂單

**以下情況唔適合用：**

- 需要立即進場（請用 `buy_market_with_sltp()`）
- 想要在訂單成交後修改 SL/TP
- 價格可能永遠到唔到限價水準

---

## 🔗 範例

### 範例 1：帶 Pips 保護嘅買在回檔

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 目前 ASK：1.0850
    # 在 1.0840 下附 SL/TP 嘅 BUY LIMIT
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 1.0840 進場下方 50 pips
        tp_pips=100,  # 1.0840 進場上方 100 pips
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT 訂單：#{ticket} 於 1.0840")
    print(f"成交時：SL=1.0790，TP=1.0940")
```

### 範例 2：於支撐位進場

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 支撐位於 1.0820
    support = 1.0820

    # 在支撐位下附絕對 SL/TP 嘅 BUY LIMIT
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 在支撐位下方 30 pips
        tp=support + 0.0100,  # TP 在上方 100 pips
        comment="Support bounce"
    )

    print(f"於支撐位 {support} 下單：#{ticket}")
```

### 範例 3：帶保護嘅網格交易

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 目前 ASK：1.0850
    # 在下方下一組網格 BUY LIMIT 訂單
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"網格訂單 #{ticket} 於 {entry_price}")

    print(f"網格訂單總數：{len(tickets)}")
```

---

## 常見陷阱

**陷阱 1：以目前價格計算 SL/TP**
```python
# 錯誤：以目前價格計算 SL/TP
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# 錯誤：SL/TP 應相對於進場（1.0840），而非目前（1.0850）
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # 錯誤：以目前價格為基準
    tp=ask + 0.0100   # 錯誤：以目前價格為基準
)
```

**解決方法：** 以進場價格計算 SL/TP 或用 pips
```python
entry_price = 1.0840

# 選項 1：用 pips（自動從進場計算）
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# 選項 2：以進場價格計算
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # 從進場起算
    tp=entry_price + 0.0100   # 從進場起算
)
```

**陷阱 2：進場價格高於目前 ASK**
```python
# 錯誤：BUY LIMIT 必須低於目前價格
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # 高於目前 ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**解決方法：** 確保限價低於目前 ASK
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840（下方）

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**陷阱 3：忘記 SL/TP 方向**
```python
# 錯誤：SL 喺入場價上方，TP 喺入場價下方（顛倒了！）
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # 錯誤：喺入場價上方
    tp=1.0830   # 錯誤：喺入場價下方
)
```

**解決方法：** BUY = SL 在下方，TP 在上方
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # 進場下方
    tp=entry + 0.0100   # 進場上方
)
```

---

## 專家提示

**提示 1：用 pips 令訂單更乾淨**
```python
# pips 會自動從進場計算出正確的 SL/TP
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # 將為 1.0790
    tp_pips=100,  # 將為 1.0940
    comment="Clean setup"
)
```

**提示 2：在已知水準之前先下單**
```python
# 經濟日曆：支撐位於 1.0820
# 喺市場到達水準前先下單
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# 訂單等待價格跌至 1.0820
```

**提示 3：稍後檢查訂單狀態**
```python
# 下單
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# 稍後：檢查是否已成交
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"訂單 #{ticket} 已成交，現在是部位")
        break

if not filled:
    print(f"訂單 #{ticket} 仍在掛單")
```

---

## 📚 另請參閱

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - 附 SL/TP 嘅 SELL LIMIT
- [buy_market_with_sltp](buy_market_with_sltp.md) - 以市價開立附 SL/TP 嘅 BUY
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - 不帶 SL/TP 嘅 BUY LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 成交後修改 SL/TP
