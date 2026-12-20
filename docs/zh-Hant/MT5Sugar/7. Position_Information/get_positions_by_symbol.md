# 依商品取得部位 (`get_positions_by_symbol`)

> **Sugar 方法：** 回傳特定商品的所有部位。

**API 資訊：**

* **方法：** `sugar.get_positions_by_symbol(symbol)`
* **回傳：** 該商品的部位清單（可能為空）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_positions_by_symbol(self, symbol: str)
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
| `list[PositionInfo]` | 該商品的部位清單（若無則為空清單） |

---

## 🏛️ 要點

**它的功能：**

- 依商品篩選所有未平倉部位
- 回傳符合的部位清單
- 若無符合項則回傳空清單
- 商品比對區分大小寫

**關鍵行為：**

- 回傳清單（可能為空）
- 需要精確的商品比對
- 同時包含 BUY 與 SELL 部位
- 支援同一商品的多個部位

---

## ⚡ 幕後原理

```
MT5Sugar.get_positions_by_symbol()
    ↓ 呼叫
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 篩選 position_infos
    ↓ pos.symbol == symbol
    ↓ 回傳篩選後的清單
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_opened_orders()
2. Sugar 依商品篩選 position_infos
3. 回傳符合的部位清單
4. 若無符合項則回傳空清單

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## 使用時機

**在以下情況使用 `get_positions_by_symbol()`：**

- 管理特定商品的部位
- 計算特定商品的曝險
- 關閉某商品的所有部位
- 以商品為核心的策略

**不要在以下情況使用：**

- 需要所有部位（使用 `get_open_positions()`）
- 只需要計數（使用 `count_open_positions(symbol)`）
- 只檢查是否存在（使用 `has_open_position(symbol)`）

---

## 🔗 範例

### 範例 1：取得 EURUSD 部位

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 取得所有 EURUSD 部位
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("沒有 EURUSD 部位")
    else:
        print(f"EURUSD 部位: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# 輸出:
# EURUSD 部位: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### 範例 2：關閉某商品的所有部位

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # 取得所有 GBPUSD 部位
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"正在關閉 {len(positions)} 個 {symbol} 部位...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"已關閉 #{pos.ticket}")

    print(f"已關閉 {closed}/{len(positions)} 個部位")
```

### 範例 3：商品曝險分析

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # 計算淨曝險
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # 計算 P&L
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} 曝險:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## 常見陷阱

**陷阱 1：區分大小寫**
```python
# 錯誤: 商品大小寫有差
positions = await sugar.get_positions_by_symbol("eurusd")
# 若部位為 "EURUSD" 則回傳 []
```

**解法：** 使用大寫商品名稱
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# 或
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**陷阱 2：假設清單絕不為空**
```python
# 錯誤: 若無部位則當機
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # 若為空則 IndexError
```

**解法：** 檢查清單是否為空
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("沒有 EURUSD 部位")
```

**陷阱 3：迭代時修改**
```python
# 錯誤: 迭代時關閉部位
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # 清單不會在迭代期間更新
```

**解法：** 先收集 ticket
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## 專業提示

**提示 1：計算淨部位**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# 計算淨曝險 (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"淨 LONG: {net} lots")
elif net < 0:
    print(f"淨 SHORT: {abs(net)} lots")
else:
    print("無部位（已對沖）")
```

**提示 2：找出最大部位**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"最大部位: #{largest.ticket} ({largest.volume} lots)")
```

**提示 3：一次檢查所有商品**
```python
async def analyze_all_symbols(sugar):
    """分析所有已交易商品的曝險。"""
    all_positions = await sugar.get_open_positions()

    # 依商品分組
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} 個部位, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 另請參閱

- [get_open_positions](get_open_positions.md) - 取得所有部位
- [get_position_by_ticket](get_position_by_ticket.md) - 取得特定部位
- [count_open_positions](count_open_positions.md) - 依商品計數
- [get_profit_by_symbol](get_profit_by_symbol.md) - 商品獲利
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 關閉某商品全部
