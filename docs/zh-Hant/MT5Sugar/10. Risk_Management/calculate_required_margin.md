# 計算所需保證金 (`calculate_required_margin`)

> **Sugar 方法：** 計算以指定參數開立部位所需的保證金。

**API 資訊：**

* **方法：** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **回傳：** 以帳戶貨幣計的所需保證金 (float)
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易商品（例如 "EURUSD"） |
| `volume` | `float` | 是 | - | 以手數計的部位交易量 |
| `order_type` | `Optional[int]` | 否 | `None` | 訂單型別 enum（預設為 BUY） |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `float` | 以帳戶貨幣計的所需保證金（例如 USD） |

---

## 🏛️ 要點

**它的功能：**

- 計算開立部位所需的保證金
- 使用 MT5 內建的保證金計算
- 考量槓桿與商品規格
- 回傳以帳戶貨幣計的金額

**關鍵行為：**

- 若未指定型別則預設為 BUY 訂單
- 使用目前市場價格 (BUY 用 ASK，SELL 用 BID)
- 計算: `margin = (volume × contract_size × price) / leverage`
- 繞過 Service 層，直接呼叫 Account
- 回傳來自 MT5 的實際保證金要求

**公式：**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ 幕後原理

```
MT5Sugar.calculate_required_margin()
    ↓ 呼叫
MT5Service.get_symbol_tick(symbol)
    ↓ 建立 OrderCalcMarginRequest
    ↓ 呼叫
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 終端機計算保證金
    ↓ 回傳 result.margin
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_symbol_tick() 取得目前價格
2. Sugar 依 order_type 決定價格 (BUY 用 ASK，SELL 用 BID)
3. Sugar 以 symbol、type、volume、price 建立 OrderCalcMarginRequest
4. Sugar 從 Service 取得 Account 實例
5. Sugar 直接呼叫 Account.order_calc_margin()
6. Account 傳送 gRPC 保證金計算請求
7. 終端機計算精確的保證金要求
8. 以 float 回傳保證金值

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## 使用時機

**在以下情況使用 `calculate_required_margin()`：**

- 交易前檢查保證金是否足夠
- 計算最大可負擔的部位大小
- 風險管理計算
- 交易前驗證
- 保證金水準監控

**不要在以下情況使用：**

- 不需要精確保證金（使用估計值）
- 已知大約保證金
- 不受保證金限制
- 效能至關重要

---

## 🔗 範例

### 範例 1：交易前檢查保證金

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0

    # 計算所需保證金
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # 取得可用保證金
    free_margin = await sugar.get_free_margin()

    print(f"所需保證金: ${margin_needed:.2f}")
    print(f"可用保證金: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("保證金足夠 - 開立部位")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"訂單已開立: {ticket}")
    else:
        print("保證金不足")
        shortage = margin_needed - free_margin
        print(f"短缺: ${shortage:.2f}")

# 輸出:
# 所需保證金: $1084.32
# 可用保證金: $5000.00
# 保證金足夠 - 開立部位
# 訂單已開立: 123456789
```

### 範例 2：計算最大可負擔交易量

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 取得可用保證金
    free_margin = await sugar.get_free_margin()

    print(f"可用保證金: ${free_margin:.2f}")

    # 以二分搜尋找最大交易量
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # 四捨五入至商品級距
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"最大可負擔交易量: {best_volume} lots")
    print(f"所需保證金: ${margin_for_best:.2f}")

# 輸出:
# 可用保證金: $5000.00
# 最大可負擔交易量: 4.61 lots
# 所需保證金: $4998.23
```

### 範例 3：比較不同商品的保證金

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"{volume} lot 所需保證金:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # 取得可用保證金
    free_margin = await sugar.get_free_margin()
    print(f"\n可用保證金: ${free_margin:.2f}")

    # 找出最便宜的商品
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\n最便宜交易的商品: {cheapest} (${margins[cheapest]:.2f})")

# 輸出:
# 1.0 lot 所需保證金:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# 可用保證金: $5000.00
#
# 最便宜交易的商品: EURUSD ($1084.32)
```

---

## 常見陷阱

**陷阱 1：未計入既有部位**
```python
# 錯誤: 可用保證金已計入未平倉部位
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# 這是正確的 - free_margin 已因未平倉部位而減少
if margin_needed <= free_margin:
    # 可以安全開立
```

**陷阱 2：使用舊的保證金計算**
```python
# 錯誤: 價格改變，保證金就改變
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# 保證金計算現在已過時
if margin <= free_margin:  # 舊的保證金值
    await sugar.buy_market("EURUSD", volume=1.0)
```

**解法：** 交易前立即計算
```python
# 交易前立即計算新的保證金
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # 立即執行
    await sugar.buy_market("EURUSD", volume=1.0)
```

**陷阱 3：忽略 order_type 參數**
```python
# 多數情況下，BUY/SELL 保證金相同
# 但某些商品可能有方向性的保證金差異

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# 預設為 BUY
```

**解法：** 若需要則指定訂單型別
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# 針對 BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# 針對 SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## 專業提示

**提示 1：保證金檢查輔助函式**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """檢查是否有足夠的保證金開立部位。"""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# 用法
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"無法開立: {e}")
```

**提示 2：計算交易後的保證金水準**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """顯示交易後保證金水準會如何變化。"""
    # 目前狀態
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # 計算額外所需的保證金
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # 交易後的模擬狀態
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("目前狀態:")
    print(f"  保證金: ${margin:.2f}")
    print(f"  可用保證金: ${free_margin:.2f}")
    print(f"  保證金水準: {margin_level:.2f}%")

    print(f"\n開立 {volume} lots 的 {symbol} 之後:")
    print(f"  保證金: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  可用保證金: ${new_free_margin:.2f}")
    print(f"  保證金水準: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\n警告: 保證金水準會跌破 100%！")

# 用法
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**提示 3：找出目標保證金水準的最佳交易量**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """計算可維持目標保證金水準的交易量。"""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # 計算允許的最大額外保證金
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"已低於目標保證金水準")
        return 0.0

    # 以二分搜尋找交易量
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # 四捨五入至商品級距
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# 用法
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"維持 200% 保證金水準的安全交易量: {volume} lots")
```

---

## 📚 另請參閱

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - 取得可用保證金
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - 取得保證金水準百分比
- [can_open_position](can_open_position.md) - 驗證是否能開立部位
- [calculate_position_size](calculate_position_size.md) - 依風險計算部位大小
