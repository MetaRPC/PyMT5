# 取得歷史獲利 (`get_profit`)

> **Sugar 方法：** 計算指定時間期間的總已實現盈虧。

**API 資訊：**

* **方法：** `sugar.get_profit(period, from_date, to_date)`
* **回傳：** 總獲利，以 float 表示
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | 否 | `Period.TODAY` | 時間期間 enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | 否 | `None` | 起始日期（若 period=CUSTOM 則必填） |
| `to_date` | `Optional[date]` | 否 | `None` | 結束日期（若 period=CUSTOM 則必填） |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `float` | 以帳戶貨幣計的總已實現盈虧（正值 = 獲利，負值 = 虧損） |

---

## 🏛️ 要點

**它的功能：**

- 取得期間內的已平倉部位
- 加總所有成交的 profit 欄位
- 回傳總已實現 P&L
- 若無成交則回傳 0.0

**關鍵行為：**

- 僅已平倉部位（已實現獲利）
- 同時包含獲利與虧損
- 不會扣除 commission/swap（淨值請用 `get_daily_stats`）
- 若無成交則回傳 0.0（非 None）

---

## ⚡ 幕後原理

```
MT5Sugar.get_profit()
    ↓ 呼叫
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ 加總所有成交的 order.profit
    ↓ 回傳總和
```

**呼叫鏈：**

1. Sugar 呼叫 get_deals() 以取得部位
2. Sugar 加總所有部位的 order.profit 欄位
3. 回傳總和

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- 呼叫 get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## 便利方法

這些方法內部都會以不同的期間呼叫 `get_profit()`：

```python
# 今日獲利
profit = await sugar.get_profit_today()
# 等同於: await sugar.get_profit(Period.TODAY)

# 本週獲利（週一至今日）
profit = await sugar.get_profit_this_week()
# 等同於: await sugar.get_profit(Period.THIS_WEEK)

# 本月獲利
profit = await sugar.get_profit_this_month()
# 等同於: await sugar.get_profit(Period.THIS_MONTH)

# 自訂日期範圍
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## 使用時機

**在以下情況使用 `get_profit()`：**

- 快速檢查期間獲利
- 每日/每週/每月績效追蹤
- 比較各期間的獲利能力
- 績效報表

**不要在以下情況使用：**

- 需要成交詳細資料（使用 `get_deals()`）
- 需要 commission/swap 明細（使用 `get_daily_stats()`）
- 需要浮動獲利（使用 `get_total_profit()`）

---

## 🔗 範例

### 範例 1：今日績效

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 取得今日獲利
    profit = await sugar.get_profit(Period.TODAY)
    # 或: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"今日獲利: ${profit:.2f}")
    elif profit < 0:
        print(f"今日虧損: ${abs(profit):.2f}")
    else:
        print("損益兩平或今日無交易")

# 輸出:
# 今日獲利: $125.50
```

### 範例 2：每週進度追蹤

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 取得本週獲利
    weekly = await sugar.get_profit_this_week()

    # 取得餘額以計算百分比
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"本週績效:")
    print(f"  獲利: ${weekly:.2f}")
    print(f"  報酬率: {weekly_pct:+.2f}%")
```

### 範例 3：每月比較

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 比較最近 3 個月
    months = [
        ("一月", date(2024, 1, 1), date(2024, 1, 31)),
        ("二月", date(2024, 2, 1), date(2024, 2, 29)),
        ("三月", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("每月績效:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# 輸出:
# 每月績效:
#   一月: $+250.30
#   二月: $-45.20
#   三月: $+180.50
```

---

## 常見陷阱

**陷阱 1：與浮動獲利混淆**
```python
# get_profit() = 已實現獲利（已平倉部位）
realized = await sugar.get_profit_today()

# get_total_profit() = 浮動獲利（未平倉部位）
floating = await sugar.get_total_profit()

# 它們是不同的！
print(f"已實現: ${realized:.2f}")
print(f"浮動: ${floating:.2f}")
```

**陷阱 2：預期為 None 而非 0**
```python
# 若無交易則回傳 0.0，而非 None
profit = await sugar.get_profit_today()

if profit:  # 0.0 為 falsy，但有效
    print("有盈虧")
```

**解法：** 明確比較
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"獲利: ${profit:.2f}")
elif profit < 0:
    print(f"虧損: ${abs(profit):.2f}")
else:
    print("無交易或損益兩平")
```

**陷阱 3：未計入 commission/swap**
```python
# get_profit() 只加總 order.profit 欄位
# 不會另外扣除 commission 與 swap
profit = await sugar.get_profit_today()
# 這是毛獲利，非淨值
```

**解法：** 使用 get_daily_stats 取得明細
```python
stats = await sugar.get_daily_stats()
print(f"毛獲利: ${stats.total_profit:.2f}")
print(f"佣金: ${stats.total_commission:.2f}")
print(f"swap: ${stats.total_swap:.2f}")
print(f"淨獲利: ${stats.net_profit:.2f}")
```

---

## 專業提示

**提示 1：每日獲利目標**
```python
# 設定每日獲利目標
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"已達目標: ${profit:.2f}")

    # 當日停止交易
    await sugar.close_all_positions()
```

**提示 2：比較今日與昨日**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"今日: ${today:.2f}")
print(f"昨日: ${yesterday:.2f}")
print(f"變化: ${change:+.2f}")
```

**提示 3：各星期幾的獲利**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """計算各星期幾的平均獲利。"""
    from collections import defaultdict

    # 取得上個月的資料
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=週一, 6=週日
        by_weekday[weekday].append(deal.profit)

    days = ['週一', '週二', '週三', '週四', '週五', '週六', '週日']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} 平均")
```

---

## 📚 另請參閱

- [get_deals](get_deals.md) - 取得歷史成交（部位）
- [get_daily_stats](get_daily_stats.md) - 含 commission/swap 的完整每日統計
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - 浮動獲利（未平倉部位）
