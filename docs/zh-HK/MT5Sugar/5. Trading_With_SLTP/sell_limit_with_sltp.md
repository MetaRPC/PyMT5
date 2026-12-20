# 下附 SL/TP 嘅 SELL LIMIT (`sell_limit_with_sltp`)

> **Sugar 方法：** 下附 Stop Loss 與 Take Profit 嘅 SELL LIMIT 掛單。

**API 資訊：**

* **方法：** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **回傳：** 訂單 ticket 編號（`int`）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | 是 | `0.0` | 限價（必須高於目前 BID） |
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

- 在目前價格上方下 SELL LIMIT 訂單
- 在掛單上設定 SL/TP
- 當訂單成交時，SL/TP 自動生效
- 同時支援絕對價格與從進場起算的 pips

**關鍵行為：**

- SELL LIMIT 價格必須高於目前 BID
- SL/TP 從進場價格計算（非目前價格）
- SELL：SL 喺入場價上方，TP 喺入場價下方
- pips 計算以進場價格為參考
- 訂單在到達價格前維持掛單狀態

---

## ⚡ 幕後原理

```
MT5Sugar.sell_limit_with_sltp()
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
3. 從進場價格計算 SL/TP：SL = price + (pips × point × 10)，TP = price - (pips × point × 10)
4. 以 TMT5_ORDER_TYPE_SELL_LIMIT 與 SL/TP 建構 OrderSendRequest
5. 透過 Service → Account → gRPC 傳送訂單
6. 回傳訂單 ticket，訂單維持掛單狀態

**相關檔案：**

- Sugar：`src/pymt5/mt5_sugar.py:1059`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用時機

**以下情況適合用 `sell_limit_with_sltp()`：**

- 想要以較高價格賣出並具自動風險管理
- 以預先定義的 SL/TP 規劃進場
- 帶保護嘅賣在反彈策略
- 喺市場移動前先設定訂單

**以下情況唔適合用：**

- 需要立即進場（請用 `sell_market_with_sltp()`）
- 想要在訂單成交後修改 SL/TP
- 價格可能永遠到唔到限價水準

---

## 🔗 範例

### 範例 1：帶 Pips 保護嘅賣在反彈

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 目前 BID：1.0850
    # 在 1.0870 下附 SL/TP 嘅 SELL LIMIT
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 1.0870 進場上方 50 pips
        tp_pips=100,  # 1.0870 進場下方 100 pips
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT 訂單：#{ticket} 於 1.0870")
    print(f"成交時：SL=1.0920，TP=1.0770")
```

### 範例 2：於壓力位進場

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

    # 壓力位於 1.0900
    resistance = 1.0900

    # 在壓力位下附絕對 SL/TP 嘅 SELL LIMIT
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 在壓力位上方 30 pips
        tp=resistance - 0.0100,  # TP 在下方 100 pips
        comment="Resistance rejection"
    )

    print(f"於壓力位 {resistance} 下單：#{ticket}")
```

### 範例 3：停利階梯

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 先開立 SELL 部位
    sell_ticket = await sugar.sell_market(volume=0.3)

    # 然後下 SELL LIMIT 訂單作為停利目標
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips：平倉 0.1，SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips：平倉 0.1，SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips：平倉 0.1，SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"停利目標 #{ticket} 於 {entry}")
```

---

## 常見陷阱

**陷阱 1：進場價格低於目前 BID**
```python
# 錯誤：SELL LIMIT 必須高於目前價格
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # 低於目前 BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**解決方法：** 確保限價高於目前 BID
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870（上方）

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**陷阱 2：SELL 嘅 SL/TP 方向錯誤**
```python
# 錯誤：SL 喺入場價下方，TP 喺入場價上方（顛倒了！）
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # 錯誤：喺入場價下方
    tp=1.0900   # 錯誤：喺入場價上方
)
```

**解決方法：** SELL = SL 在上方，TP 在下方
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # 進場上方（1.0920）
    tp=entry - 0.0100   # 進場下方（1.0770）
)
```

**陷阱 3：以目前價格而非進場計算**
```python
# 錯誤：SL/TP 相對於目前而非進場
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # 錯誤：從目前起算（1.0900）
    tp=bid - 0.0100   # 錯誤：從目前起算（1.0750）
)
# 當訂單在 1.0870 成交時，SL 只有 30 pips 遠！
```

**解決方法：** 用 pips 或以進場價格計算
```python
entry = 1.0870

# 選項 1：用 pips（自動）
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 從進場起算 50 pips
    tp_pips=100   # 從進場起算 100 pips
)

# 選項 2：以進場計算
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # 從進場起算
    tp=entry - 0.0100   # 從進場起算
)
```

---

## 專家提示

**提示 1：在關鍵水準預先下單**
```python
# 喺市場到達壓力位前先下單
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"已下 {len(tickets)} 筆壓力位訂單")
```

**提示 2：依進場距離動態設定 SL**
```python
# 目標越近，SL 越緊
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # 近目標 = 緊 SL
    (1.0880, 40),  # 中目標 = 中 SL
    (1.0900, 50)   # 遠目標 = 寬 SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**提示 3：搭配部位加碼**
```python
# 開立小部位，再以限價加碼
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# 若價格反彈至壓力位則加碼
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 上方 20 pips
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"初始：#{initial}，加碼：#{add_on}")
```

---

## 📚 另請參閱

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - 附 SL/TP 嘅 BUY LIMIT
- [sell_market_with_sltp](sell_market_with_sltp.md) - 以市價開立附 SL/TP 嘅 SELL
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - 不帶 SL/TP 嘅 SELL LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 成交後修改 SL/TP
