# 取得總浮動獲利 (`get_total_profit`)

> **Sugar 方法：** 回傳所有未平倉部位的總未實現盈虧。

**API 資訊：**

* **方法：** `sugar.get_total_profit()`
* **回傳：** 總浮動 P&L，以 float 表示
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_total_profit(self) -> float
```

---

## 🔽 輸入參數

無

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `float` | 以帳戶貨幣計的總浮動盈虧（正值 = 獲利，負值 = 虧損） |

---

## 🏛️ 要點

**它的功能：**

- 加總所有未平倉部位的盈虧
- 回傳總未實現 P&L
- 若無部位則回傳 0.0
- 以帳戶貨幣計算 (USD, EUR 等等)

**關鍵行為：**

- 包含所有未平倉部位
- 正值 = 總獲利
- 負值 = 總虧損
- 若無部位則回傳 0.0（非 None）
- 僅浮動（未實現）P&L

---

## ⚡ 幕後原理

```
MT5Sugar.get_total_profit()
    ↓ 呼叫
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 加總所有 pos.profit 值
    ↓ 回傳總和
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_opened_orders()
2. Sugar 逐一處理 position_infos
3. 加總每個部位的 pos.profit
4. 回傳總和

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## 使用時機

**在以下情況使用 `get_total_profit()`：**

- 監控整體帳戶績效
- 風險管理（虧損過高則全部關閉）
- 每日盈虧追蹤
- 帳戶層級的 P&L 限額

**不要在以下情況使用：**

- 需要特定商品的獲利（使用 `get_profit_by_symbol()`）
- 需要已實現獲利（使用歷史方法）
- 需要浮動獲利屬性（使用 `get_floating_profit()`）

---

## 🔗 範例

### 範例 1：基本 P&L 檢查

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 取得總獲利
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"總獲利: ${total:.2f}")
    elif total < 0:
        print(f"總虧損: ${abs(total):.2f}")
    else:
        print("損益兩平或無部位")
```

### 範例 2：停損所有部位

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # 若虧損超過 $100 則全部關閉

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"目前 P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"已達最大虧損 (${total_profit:.2f})，關閉所有部位")
            closed = await sugar.close_all_positions()
            print(f"已關閉 {closed} 個部位")
            break

        await asyncio.sleep(5)
```

### 範例 3：獲利目標

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 開立多個部位
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"監控總獲利達 ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"已達目標: ${total:.2f}")

            # 全部關閉並鎖住獲利
            await sugar.close_all_positions()
            break

        print(f"目前: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## 常見陷阱

**陷阱 1：與 floating_profit 屬性混淆**
```python
# 兩者功能相同，但語法不同
total1 = await sugar.get_total_profit()      # 方法
total2 = await sugar.get_floating_profit()   # 也是方法 (Account_Properties)

# 使用 Account_Properties 群組的 get_floating_profit()
```

**陷阱 2：預期為 None 而非 0**
```python
# 若無部位則回傳 0.0，而非 None
profit = await sugar.get_total_profit()

if profit:  # 0.0 為 falsy，但有效
    print("有盈虧")
```

**解法：** 明確比較
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("無盈虧或無部位")
```

**陷阱 3：用於已實現獲利**
```python
# 錯誤: get_total_profit() 只顯示未平倉部位
# 不含已平倉部位的獲利
profit = await sugar.get_total_profit()
# 這只是浮動（未實現）獲利
```

**解法：** 使用歷史方法取得已實現獲利
```python
# 浮動獲利（未平倉部位）
floating = await sugar.get_total_profit()

# 已實現獲利（今日已平倉）
# realized = await sugar.get_profit_today()

print(f"浮動: ${floating:.2f}")
# print(f"已實現: ${realized:.2f}")
```

---

## 專業提示

**提示 1：計算獲利百分比**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"浮動 P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**提示 2：與已用保證金比較**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"保證金報酬率: {return_on_margin:+.2f}%")
```

**提示 3：記錄獲利變化**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # 若變化 >= $1 則記錄
            print(f"P&L 已變化: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 另請參閱

- [get_profit_by_symbol](get_profit_by_symbol.md) - 特定商品的獲利
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - 與 get_total_profit 相同
- [get_open_positions](get_open_positions.md) - 取得所有部位
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 全部關閉
