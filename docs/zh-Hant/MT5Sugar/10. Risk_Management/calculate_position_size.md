# 計算部位大小 (`calculate_position_size`)

> **Sugar 方法：** 依帳戶風險百分比與停損計算最佳部位大小。

**API 資訊：**

* **方法：** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **回傳：** 以手數計的部位大小 (float)
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易商品（例如 "EURUSD"） |
| `risk_percent` | `float` | 是 | - | 以餘額百分比表示的風險（例如 2.0 代表 2%） |
| `sl_pips` | `float` | 是 | - | 以 pips 計的 Stop Loss 距離 |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `float` | 以手數計的最佳部位大小，已調整至商品限制 |

---

## 🏛️ 要點

**它的功能：**

- 依固定風險百分比計算部位大小
- 使用標準外匯風險管理公式
- 自動調整至商品交易量限制
- 回傳可直接用於訂單的交易量

**關鍵行為：**

- 公式: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- pip 值計算為: `point × 10 × contract_size`
- 四捨五入至商品的 volume_step
- 限制在 volume_min 與 volume_max 之間
- 以目前帳戶餘額為基準

**風險管理公式：**

1. 以帳戶貨幣計算風險金額
2. 計算 1 lot 的 pip 值
3. 計算 volume = risk_amount / (sl_pips × pip_value)
4. 四捨五入並限制至商品限制

---

## ⚡ 幕後原理

```
MT5Sugar.calculate_position_size()
    ↓ 呼叫
MT5Sugar.get_balance()
    ↓ 呼叫
MT5Sugar.get_symbol_info(symbol)
    ↓ 計算:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ 四捨五入至 volume_step
    ↓ 限制至 volume_min/volume_max
    ↓ 回傳調整後的 volume
```

**呼叫鏈：**

1. Sugar 呼叫 get_balance() 以取得目前餘額
2. Sugar 呼叫 get_symbol_info() 取得商品參數
3. Sugar 由 balance 與 risk_percent 計算 risk_amount
4. Sugar 使用 point 與 contract_size 計算 pip_value
5. Sugar 使用公式計算原始 volume
6. Sugar 將 volume 四捨五入至 volume_step
7. Sugar 限制至 volume_min 與 volume_max
8. 回傳最終 volume

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- 使用: get_balance (line 386), get_symbol_info (line 1615)

---

## 使用時機

**在以下情況使用 `calculate_position_size()`：**

- 實作固定百分比的風險管理
- 建立自動化交易系統
- 計算安全的部位大小
- 以風險為基礎的部位大小決定
- 遵循資金管理規則

**不要在以下情況使用：**

- 使用固定手數
- 手動決定部位大小
- 未使用停損
- 需要更複雜的風險計算
- 部位大小已預先決定

---

## 🔗 範例

### 範例 1：每筆交易基本 2% 風險

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # 每筆交易風險 2%
    sl_pips = 50  # 50 pip 停損

    # 計算部位大小
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # 取得帳戶資訊
    balance = await sugar.get_balance()

    print(f"帳戶餘額: ${balance:.2f}")
    print(f"每筆交易風險: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"stop loss: {sl_pips} pips")
    print(f"部位大小: {volume} lots")

    # 以計算出的大小下單
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"訂單已下: {ticket}")

# 輸出:
# 帳戶餘額: $10000.00
# 每筆交易風險: 2.0% = $200.00
# stop loss: 50 pips
# 部位大小: 0.4 lots
# 訂單已下: 123456789
```

### 範例 2：不同風險等級

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # 嘗試不同風險等級
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"{symbol} 在 {sl_pips} pip SL 下的部位大小:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% 風險: {volume} lots")

# 輸出:
# EURUSD 在 30 pip SL 下的部位大小:
#   0.5% 風險: 0.17 lots
#   1.0% 風險: 0.33 lots
#   2.0% 風險: 0.67 lots
#   5.0% 風險: 1.67 lots
```

### 範例 3：緊 vs 寬的停損

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # 不同的停損大小
    stop_losses = [20, 50, 100, 200]

    print(f"在 {risk_percent}% 風險下的部位大小:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# 輸出:
# 在 2.0% 風險下的部位大小:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## 常見陷阱

**陷阱 1：使用 points 而非 pips**
```python
# 錯誤: sl_pips 預期 pips，而非 points
sl_points = 200  # 對 EURUSD 而言 200 points = 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# 以 200 pips 而非 20 pips 計算，volume 會小 10 倍
```

**解法：** 將 points 轉換為 pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**陷阱 2：未檢查最小交易量**
```python
# 很緊的 SL 或很低的風險可能使 volume < 最小值
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# 即使計算結果為 0.001 也回傳 volume_min (0.01)
```

**解法：** 檢查你得到的值
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"警告: 使用最小交易量 {volume}")
    print("考慮提高 risk% 或放寬停損")
```

**陷阱 3：交易期間餘額變動**
```python
# 依起始餘額計算出的 volume
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# 經過數筆交易後，餘額已變動
# 但仍使用舊的 volume 計算
await sugar.buy_market("EURUSD", volume=volume)  # 可能風險高於或低於 2%
```

**解法：** 每筆交易前重新計算
```python
# 每筆交易前務必重新計算
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# 立即使用
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## 專業提示

**提示 1：帶驗證的安全部位大小計算器**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """以驗證計算部位大小。"""
    # 計算
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # 取得限制
    info = await sugar.get_symbol_info(symbol)

    # 檢查是否為最小值
    if volume == info.volume_min:
        print(f"警告: 位於最小交易量 {volume}")
        print(f"實際風險可能高於 {risk_pct}%")

    # 檢查是否為最大值
    if volume == info.volume_max:
        print(f"警告: 位於最大交易量 {volume}")
        print(f"風險超過 {risk_pct}% - 降低風險或放寬 SL")

    return volume

# 用法
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**提示 2：計算實際的美元風險**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """計算並顯示美元風險。"""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # 取得商品資訊
    info = await sugar.get_symbol_info(symbol)

    # 計算 pip 值
    pip_value = info.point * 10 * info.contract_size

    # 計算美元風險
    dollar_risk = sl_pips * pip_value * volume

    print(f"餘額: ${balance:.2f}")
    print(f"風險: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"交易量: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"實際風險: ${dollar_risk:.2f}")

# 用法
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**提示 3：多部位風險分配**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """將總風險分配至多個部位。"""
    # 平均分配風險
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# 用法
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# 每個部位風險 2% (6% / 3 個部位)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 另請參閱

- [calculate_required_margin](calculate_required_margin.md) - 計算部位的保證金
- [can_open_position](can_open_position.md) - 檢查是否能開立部位
- [get_balance](../2.%20Account_Properties/get_balance.md) - 取得帳戶餘額
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - 取得商品參數
