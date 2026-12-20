# 是否能開倉 (`can_open_position`)

> **Sugar 方法：** 驗證是否能按指定參數開倉。

**API 資訊：**

* **方法：** `sugar.can_open_position(symbol, volume)`
* **回傳：** (can_open: bool, reason: str) 的 tuple
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易商品（例如 "EURUSD"） |
| `volume` | `float` | 是 | - | 以手數計嘅部位手數 |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `Tuple[bool, str]` | 第一個元素: 能開倉就係 True，否則就係 False。第二個元素: 原因字串（"OK" 或者 錯誤描述） |

---

## 🏛️ 重點

**佢做啲咩：**

- 在實際落單之前驗證訂單
- 檢查保證金要求
- 檢查商品可用性
- 檢查交易量限制
- 回傳含原因的驗證結果

**重點行為：**

- 用而家 ASK 價格模擬 BUY 訂單
- 唔會實際落單
- 用 MT5 的 order_check 函式
- 回傳 tuple (success, message)
- 回傳 code 0 = OK
- 非零 code = 驗證失敗

---

## ⚡ 背後原理

```
MT5Sugar.can_open_position()
    ↓ 呼叫
MT5Service.get_symbol_tick(symbol)
    ↓ 建立 MrpcMqlTradeRequest (以 ASK 進行 BUY)
    ↓ 包進 OrderCheckRequest
    ↓ 呼叫
MT5Service.check_order(request)
    ↓ 呼叫
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 終端機驗證訂單
    ↓ 回傳 (returned_code, comment)
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_symbol_tick() 攞而家價格
2. Sugar 以 BUY 訂單建立 MrpcMqlTradeRequest
3. Sugar 將 request 包入 OrderCheckRequest
4. Sugar 呼叫 Service.check_order()
5. Service 轉發畀 Account.order_check()
6. Account 傳送 gRPC 訂單檢查請求
7. 終端機驗證訂單參數
8. 回傳含 code 與 comment 的結果
9. Sugar 回傳 tuple (success: bool, reason: str)

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## 幾時用

**以下情況適合用 `can_open_position()`：**
- 落單之前驗證訂單
- 檢查保證金可用性
- 交易系統中的預先檢查
- 防止出錯
- 建立安全嘅交易應用

**以下情況唔好用：**
- 已肯定訂單會成功
- 效能至關重要（增加額外呼叫）
- 訂單驗證多餘
- 以模擬帳戶測試

---

## 🔗 例子

### 例子 1：開倉前驗證

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # 檢查可唔可以開倉
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"驗證通過: {reason}")

        # 可以安心開倉
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"訂單已開倉: {ticket}")
    else:
        print(f"無法開倉: {reason}")

# 輸出：
# 驗證通過: OK
# 訂單已開倉: 123456789
```

### 例子 2：落單之前檢查保證金

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 想開倉大額部位
    desired_volume = 10.0

    # 檢查是否可行
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"無法開倉 {desired_volume} lots: {reason}")

        # 試較小的大小
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"可開倉 {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"已開倉: {ticket}")
                break
    else:
        print(f"開得倉完整的 {desired_volume} lots")

# 輸出：
# 做唔到開倉 10.0 lots: Check failed: code=1
# 可開倉 2.0 lots
# 已開倉: 123456789
```

### 例子 3：驗證多個商品

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 檢查多個商品
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("檢查邊啲商品可交易:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\n可交易 ({len(tradable)}): {tradable}")
    print(f"唔可交易 ({len(not_tradable)}): {not_tradable}")
```

---

## 常見陷阱

**陷阱 1：以為會詳細的錯誤訊息**
```python
# 錯： 原因字串可能不是很詳細
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # 可能只是 "Check failed: code=1"
```

**點搞：** 分別檢查指定條件
```python
# 另外檢查保證金
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"保證金唔夠: 需要 ${margin_needed:.2f}，擁有 ${free_margin:.2f}")
```

**陷阱 2：以為驗證保證成功**
```python
# 驗證通過但訂單仍可能失敗
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # 檢查與執行之間市場狀況可能改變
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # 仍可能失敗
```

**點搞：** 處理訂單 error
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"就算驗證通過訂單仍失敗: {e}")
```

**陷阱 3：只驗證 BUY 訂單**
```python
# can_open_position 淨係檢查 BUY 訂單
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# 但你可能想開倉 SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**點搞：** 對保證金而言驗證與方向冇關
```python
# 就保證金目的而言，BUY/SELL 驗證相似
# 交易量與保證金要求相同
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # 任一方向都應可行
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## 實戰貼士

**貼士 1：安全交易包裝器**
```python
async def safe_buy_market(sugar, symbol, volume):
    """以驗證開倉 BUY 部位。"""
    # 先驗證
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # 開倉
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# 用法
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"已開倉: {ticket}")
except ValueError as e:
    print(f"錯誤: {e}")
```

**貼士 2：找出最大可交易交易量**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """找出可開倉的最大交易量。"""
    volume = start_volume

    # 用二分搜尋找最大值
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # 試一半
        volume = volume / 2

    return 0.01  # 最小值

# 用法
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"最大交易量: {max_vol} lots")
```

**貼士 3：落單之前驗證檢查清單**
```python
async def validate_trade(sugar, symbol, volume):
    """完整的交易驗證。"""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # 檢查 1: 商品存在
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    # 檢查 2: 能開倉
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validation failed: {reason}"

    # 檢查 3: 保證金檢查
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Insufficient margin: ${margin_needed:.2f} needed, ${free_margin:.2f} available"

    return checks, "All checks passed"

# 用法
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"驗證: {message}")
print(f"檢查項: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 可以睇埋

- [calculate_required_margin](calculate_required_margin.md) - 計所需保證金
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - 檢查可用保證金
- [buy_market](../4.%20Simple_Trading/buy_market.md) - 開倉 BUY 部位
- [calculate_position_size](calculate_position_size.md) - 計安全嘅倉位大小
