# 計算未平倉部位數 (`count_open_positions`)

> **Sugar 方法：** 回傳未平倉部位的數量（可選擇依商品篩選）。

**API 資訊：**

* **方法：** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **回傳：** 以整數表示的部位數量
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 依商品篩選 (None = 計算全部) |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `int` | 未平倉部位的數量（若無則為 0） |

---

## 🏛️ 要點

**它的功能：**

- 計算未平倉部位數
- 可選擇依商品篩選
- 回傳整數計數
- 若無部位則回傳 0

**關鍵行為：**

- 無商品：計算所有部位
- 有商品：只計算該商品
- 商品比對區分大小寫
- 一律回傳整數（絕不為 None）

---

## ⚡ 幕後原理

```
MT5Sugar.count_open_positions()
    ↓ 呼叫
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 計算 len(position_infos)
    ↓ 或 sum(1 for pos if pos.symbol == symbol)
    ↓ 回傳計數
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_opened_orders()
2. 若無商品：回傳 len(position_infos)
3. 若有提供商品：計算符合的部位
4. 回傳整數計數

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## 使用時機

**在以下情況使用 `count_open_positions()`：**

- 需要部位數量
- 限制最大部位數
- 監控部位計數
- 統計與報表

**不要在以下情況使用：**

- 只檢查是否存在（使用 `has_open_position()`）
- 需要部位詳細資料（使用 `get_open_positions()`）
- 需要特定部位（使用 `get_position_by_ticket()`）

---

## 🔗 範例

### 範例 1：基本部位計數

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 計算所有部位
    total = await sugar.count_open_positions()
    print(f"未平倉部位總數: {total}")

    # 依商品計算
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### 範例 2：限制最大部位數

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # 開立前先檢查
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"已開立部位 #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"已達最大部位數 ({max_positions})")
```

### 範例 3：特定商品限制

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # 計算 EURUSD 部位
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"已開立 {symbol} 部位 ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"已達最大 {symbol} 部位數")
```

---

## 常見陷阱

**陷阱 1：商品區分大小寫**
```python
# 錯誤: 商品大小寫有差
count = await sugar.count_open_positions("eurusd")
# 若部位為 "EURUSD" 則回傳 0
```

**解法：** 使用大寫商品
```python
count = await sugar.count_open_positions("EURUSD")
```

**陷阱 2：預期為 None 而非 0**
```python
# count_open_positions 回傳 0，而非 None
count = await sugar.count_open_positions()

if count:  # 這可行（0 為 falsy）
    print("有部位")
```

**解法：** 明確比較或使用真假值
```python
# 兩者皆可
if count > 0:
    print("有部位")

if count:
    print("有部位")
```

**陷阱 3：未快取計數**
```python
# 效率不佳: 在迴圈中重複計數
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # 每次迭代都取得所有部位
        pass
```

**解法：** 若要多次檢查則快取計數
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # 使用快取的值
        pass
```

---

## 專業提示

**提示 1：部位容量檢查**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """取得還能開立多少個部位。"""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# 用法
remaining = await get_remaining_capacity(sugar)
print(f"還能開立 {remaining} 個部位")
```

**提示 2：商品分布分析**
```python
# 分析各商品的部位分布
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} 個部位")
```

**提示 3：等待計數達到目標**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """等待部位計數達到預期。"""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"已達 {current} 個部位")
            break

        print(f"等待中... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 另請參閱

- [has_open_position](has_open_position.md) - 檢查是否有部位存在
- [get_open_positions](get_open_positions.md) - 取得所有部位
- [get_positions_by_symbol](get_positions_by_symbol.md) - 取得商品部位
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 全部關閉
