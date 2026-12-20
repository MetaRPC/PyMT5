# 取得最小停損距離 (`get_min_stop_level`)

> **Sugar 方法：** 回傳 Stop Loss 與 Take Profit 允許的最小距離（以 points 計）。

**API 資訊：**

* **方法：** `sugar.get_min_stop_level(symbol)`
* **回傳：** 以 points 計的最小停損距離（整數）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易商品（例如 "EURUSD"） |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `int` | 以 points 計的最小停損距離（0 表示無限制） |

---

## 🏛️ 要點

**它的功能：**

- 取得價格與 SL/TP 之間允許的最小距離
- 以 points（非 pips）回傳值
- 用於驗證 SL/TP 的擺放
- 經紀商定義的限制

**關鍵行為：**

- 若無最小限制則回傳 0
- 值以 points 計 (EURUSD: 1 point = 0.00001)
- 相同最小值同時套用於 SL 與 TP
- 從目前價格衡量，非開倉價格
- 違反此限制會導致交易被拒絕

---

## ⚡ 幕後原理

```
MT5Sugar.get_min_stop_level()
    ↓ 呼叫
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ 呼叫
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 終端機
    ↓ 回傳最小停損距離
```

**呼叫鏈：**

1. Sugar 以 SYMBOL_TRADE_STOPS_LEVEL 屬性呼叫 Service.get_symbol_integer()
2. Service 轉發給 Account.symbol_info_integer()
3. Account 以 property enum 傳送 gRPC 請求
4. 終端機擷取該商品的最小停損距離
5. 回傳以 points 計的整數值

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## 使用時機

**在以下情況使用 `get_min_stop_level()`：**

- 下單前驗證 SL/TP
- 計算安全的 SL/TP 距離
- 建立訂單驗證邏輯
- 自動化交易中的錯誤預防
- 將 SL/TP 調整為經紀商要求

**不要在以下情況使用：**

- 經紀商無限制（反正會回傳 0）
- 已知最小距離
- 訂單未使用 SL/TP
- 只做不帶 SL/TP 的市價單

---

## 🔗 範例

### 範例 1：檢查最小停損距離

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 取得最小停損距離
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: 無最小停損距離限制")
    else:
        print(f"{symbol}: 最小停損距離 = {min_level} points")

        # 取得商品資訊以將 points 轉換為價格
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"最小 SL/TP 距離: {min_distance:.{info.digits}f}")

# 輸出:
# EURUSD: 最小停損距離 = 20 points
# 最小 SL/TP 距離: 0.00020
```

### 範例 2：下單前驗證 SL/TP

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 取得目前價格與最小距離
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # 期望的 SL 距價格 10 points
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # 驗證
    if min_level > 0 and desired_sl_points < min_level:
        print(f"錯誤: SL 離價格太近")
        print(f"期望: {desired_sl_points} points")
        print(f"最小: {min_level} points")

        # 調整為最小值
        adjusted_sl = bid - (min_level * info.point)
        print(f"已調整的 SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL 驗證通過")

        # 可以安全地下單
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# 輸出:
# 錯誤: SL 離價格太近
# 期望: 10 points
# 最小: 20 points
# 已調整的 SL: 1.08412
```

### 範例 3：安全 SL/TP 計算器

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 取得要求條件
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # 使用者想要 50 pips SL/TP
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # 對照最小值檢查
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"已從 {desired_pips} 調整為 {actual_points/10} pips（經紀商最小值）")

    # 計算 BUY 訂單的 SL/TP
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"進場: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # 下單
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"訂單已下: {ticket}")
```

---

## 常見陷阱

**陷阱 1：混淆 points 與 pips**
```python
# 錯誤: min_level 以 points 計，非 pips
min_level = await sugar.get_min_stop_level("EURUSD")
# 回傳 20 (points)，而非 2 (pips)

# 將 SL 設在 20 pips 遠而非 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # 錯誤！太遠了
```

**解法：** 直接使用 points
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# 正確: min_level 已是 points
sl = bid - (min_level * info.point)
```

**陷阱 2：未檢查為零**
```python
# 假設最小值一定存在
min_level = await sugar.get_min_stop_level("EURUSD")

# 若回傳 0，則不需要最小值
# 你的驗證邏輯可能會失敗
if desired_points < min_level:  # 若 min_level=0 則永遠為 False
    print("太近")
```

**解法：** 明確檢查為零
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"太近，最小為 {min_level} points")
```

**陷阱 3：使用開倉價格而非目前價格**
```python
# 錯誤: 最小值是從目前價格起算，非開倉價格
open_price = 1.08500
sl = open_price - (min_level * info.point)

# 若目前價格已移動，此 SL 可能違反最小值
```

**解法：** 務必使用目前市場價格
```python
# 針對 BUY 部位（對照 BID 檢查）
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# 針對 SELL 部位（對照 ASK 檢查）
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## 專業提示

**提示 1：SL/TP 驗證器輔助函式**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """驗證 SL/TP 符合最小距離要求。"""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # 無限制

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # 檢查 SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL 太近: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # 檢查 TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP 太近: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# 用法
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**提示 2：自動調整為最小值**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """確保 SL/TP 符合最小要求。"""
    min_level = await sugar.get_min_stop_level(symbol)

    # 使用期望值與最小值中較大者
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"已從 {desired_points} 調整為 {actual_points} points（經紀商最小值）")

    return actual_points

# 用法
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**提示 3：將 points 轉換為價格的輔助函式**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """計算 SL/TP 價格並確保最小距離。"""
    # 取得最小值並調整
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# 用法
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"進場: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 另請參閱

- [get_symbol_info](get_symbol_info.md) - 取得含 point 值的商品參數
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - 開立帶 SL/TP 的 BUY
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 修改部位的 SL/TP
