# 檢查是否有部位存在 (`has_open_position`)

> **Sugar 方法：** 快速檢查是否有任何部位開著（可選擇依商品篩選）。

**API 資訊：**

* **方法：** `sugar.has_open_position(symbol: Optional[str] = None)`
* **回傳：** 有部位存在則為 `True`，否則為 `False`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 依商品篩選 (None = 檢查任何商品) |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `bool` | 有部位存在（符合篩選）則為 `True`，否則為 `False` |

---

## 🏛️ 要點

**它的功能：**

- 檢查是否有任何未平倉部位存在
- 可選擇依商品篩選
- 回傳布林值 (True/False)
- 不取得完整詳細資料的高效檢查

**關鍵行為：**

- 無商品：檢查任何未平倉部位
- 有商品：只檢查該商品的部位
- 商品比對區分大小寫
- 若無部位則回傳 False

---

## ⚡ 幕後原理

```
MT5Sugar.has_open_position()
    ↓ 呼叫
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 檢查 len(position_infos) > 0
    ↓ 或 any(pos.symbol == symbol)
    ↓ 回傳布林值
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_opened_orders()
2. 若無商品：檢查 position_infos 長度 > 0
3. 若有提供商品：檢查是否有任何部位符合商品
4. 找到則回傳 True，否則回傳 False

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## 使用時機

**在以下情況使用 `has_open_position()`：**

- 操作前的快速存在性檢查
- 動作前驗證沒有部位
- 依部位進行條件邏輯
- 預檢

**不要在以下情況使用：**

- 需要部位計數（使用 `count_open_positions()`）
- 需要部位詳細資料（使用 `get_open_positions()`）
- 需要特定部位（使用 `get_position_by_ticket()`）

---

## 🔗 範例

### 範例 1：開立前檢查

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

    # 只在沒有部位時開立
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"已開立部位 #{ticket}")
    else:
        print("已有未平倉部位，略過")
```

### 範例 2：特定商品檢查

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 檢查特定商品
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD 部位: {'是' if has_eurusd else '否'}")
    print(f"GBPUSD 部位: {'是' if has_gbpusd else '否'}")

    # 只在沒有 EURUSD 時開立
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### 範例 3：等待全部關閉

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 關閉所有部位
    await sugar.close_all_positions()

    print("等待所有部位關閉...")

    # 等待直到沒有部位剩下
    while await sugar.has_open_position():
        print("仍有未平倉部位...")
        await asyncio.sleep(2)

    print("所有部位已關閉")
```

---

## 常見陷阱

**陷阱 1：商品區分大小寫**
```python
# 錯誤: 商品大小寫有差
has_pos = await sugar.has_open_position("eurusd")
# 若部位為 "EURUSD" 則回傳 False
```

**解法：** 使用大寫商品
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**陷阱 2：與計數混淆**
```python
# has_open_position 回傳 bool，而非計數
if await sugar.has_open_position():
    # 不知道有幾個部位
    pass
```

**解法：** 若需要數量則使用 count
```python
count = await sugar.count_open_positions()
print(f"有 {count} 個部位")
```

**陷阱 3：未 await（async 方法）**
```python
# 錯誤: 忘記 await
if sugar.has_open_position():  # 缺少 await
    pass
```

**解法：** 務必 await async 方法
```python
if await sugar.has_open_position():
    pass
```

---

## 專業提示

**提示 1：快速預檢模式**
```python
# 常見模式: 動作前檢查
if await sugar.has_open_position("EURUSD"):
    print("已在交易 EURUSD")
else:
    # 可以安全地開立新部位
    await sugar.buy_market("EURUSD", volume=0.1)
```

**提示 2：多商品檢查**
```python
# 高效地檢查多個商品
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: 交易中")
    else:
        print(f"{symbol}: 無部位")
```

**提示 3：作為斷言使用**
```python
# 在測試前確保沒有部位
assert not await sugar.has_open_position(), "Must start with no positions"

# 執行測試邏輯
ticket = await sugar.buy_market(volume=0.01)

# 驗證部位已開立
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 另請參閱

- [count_open_positions](count_open_positions.md) - 取得部位計數
- [get_open_positions](get_open_positions.md) - 取得所有部位
- [get_positions_by_symbol](get_positions_by_symbol.md) - 取得商品部位
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 全部關閉
