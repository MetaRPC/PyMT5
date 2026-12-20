# 取得每日統計 (`get_daily_stats`)

> **Sugar 方法：** 回傳特定日期的完整交易統計。

**API 資訊：**

* **方法：** `sugar.get_daily_stats(target_date)`
* **回傳：** 含完整統計的 `DailyStats` dataclass
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | 否 | `None` | 要取得統計的日期 (None = 今天) |

---

## 回傳值

含以下欄位的 `DailyStats` dataclass：

| 欄位 | 型別 | 說明 |
|-------|------|-------------|
| `date` | `date` | 這些統計所屬的日期 |
| `deals_count` | `int` | 已平倉部位的數量 |
| `profit` | `float` | 總毛盈虧 |
| `commission` | `float` | 支付的總佣金 |
| `swap` | `float` | 總 swap（展期） |
| `volume` | `float` | 以手數計的總交易量 |

**計算欄位：**

- `net_profit = profit + commission + swap`（手動計算）

---

## 🏛️ 要點

**它的功能：**

- 取得指定日期的所有已平倉部位
- 計算完整統計
- 回傳結構化的 DailyStats 物件
- 包含佣金與 swap 明細

**關鍵行為：**

- 若未指定日期則預設為今天
- 最多取得 10,000 個部位
- 佣金通常為負值
- swap 可能為正或為負
- 即使沒有成交也回傳統計（全為零）

---

## ⚡ 幕後原理

```
MT5Sugar.get_daily_stats()
    ↓ 將 date 轉換為 datetime 範圍
    ↓ 呼叫
MT5Service.get_positions_history()
    ↓ 逐一處理部位
    ↓ 加總 profit、commission、swap、volume
    ↓ 回傳 DailyStats dataclass
```

**呼叫鏈：**

1. Sugar 將 date 轉換為 datetime 範圍 (00:00:00 到 23:59:59)
2. Sugar 為該日呼叫 Service.get_positions_history()
3. Sugar 逐一處理 history_positions
4. Sugar 加總：profit、commission、swap、volume
5. 回傳含結果的 DailyStats dataclass

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## 使用時機

**在以下情況使用 `get_daily_stats()`：**

- 需要完整的每日明細
- 追蹤佣金成本
- 分析扣除費用後的淨獲利
- 每日績效報表
- 交易量分析

**不要在以下情況使用：**

- 只需要毛獲利（使用 `get_profit()`）
- 需要成交詳細資料（使用 `get_deals()`）
- 需要多日統計（多次呼叫）

---

## 🔗 範例

### 範例 1：今日完整統計

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 取得今日統計
    stats = await sugar.get_daily_stats()

    # 計算淨獲利
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"{stats.date} 的每日報表:")
    print(f"  交易筆數: {stats.deals_count}")
    print(f"  交易量: {stats.volume} lots")
    print(f"  毛獲利: ${stats.profit:.2f}")
    print(f"  佣金: ${stats.commission:.2f}")
    print(f"  swap: ${stats.swap:.2f}")
    print(f"  淨獲利: ${net_profit:.2f}")

# 輸出:
# 2026-02-03 的每日報表:
#   交易筆數: 12
#   交易量: 1.5 lots
#   毛獲利: $180.50
#   佣金: $-15.30
#   swap: $-2.10
#   淨獲利: $163.10
```

### 範例 2：比較多個日期

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 取得最近 5 天
    print("最近 5 天績效:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} 筆交易, "
              f"${net:+.2f} 淨 P&L")

# 輸出:
# 最近 5 天績效:
# 2026-02-03: 12 筆交易, $+163.10 淨 P&L
# 2026-02-02: 8 筆交易, $-45.20 淨 P&L
# 2026-02-01: 15 筆交易, $+220.50 淨 P&L
```

### 範例 3：成本分析

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # 計算每筆交易的成本
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"成本分析:")
        print(f"  每筆交易平均佣金: ${avg_commission:.2f}")
        print(f"  總交易成本: ${total_costs:.2f}")
        print(f"  成本佔毛獲利百分比: {costs_pct:.1f}%")
```

---

## 常見陷阱

**陷阱 1：忘記佣金為負值**
```python
stats = await sugar.get_daily_stats()

# 錯誤: 佣金已是負值，不要再減一次
net_profit = stats.profit - stats.commission  # 錯誤！

# 正確: 佣金為負值，所以要相加
net_profit = stats.profit + stats.commission  # 正確
```

**陷阱 2：未檢查 deals_count**
```python
stats = await sugar.get_daily_stats()

# 計算平均而未檢查是否為零
avg_profit = stats.profit / stats.deals_count  # 若無成交則 ZeroDivisionError
```

**解法：** 務必先檢查 deals_count
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**陷阱 3：預期歷史資料存在**
```python
# 查詢帳戶存在之前的日期
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# 回傳全為零，而非錯誤
```

**解法：** 檢查資料是否存在
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("這一天沒有交易")
```

---

## 專業提示

**提示 1：淨獲利計算輔助函式**
```python
def calculate_net(stats):
    """從 DailyStats 計算淨獲利。"""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"淨獲利: ${net:.2f}")
```

**提示 2：每週摘要**
```python
from datetime import date, timedelta

async def weekly_summary():
    """彙總每週統計。"""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # 取得最近 7 天
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"每週摘要:")
    print(f"  總交易筆數: {total_deals}")
    print(f"  總交易量: {total_volume} lots")
    print(f"  淨獲利: ${net_profit:.2f}")
```

**提示 3：獲利因子計算**
```python
async def profit_factor():
    """計算獲利因子（毛獲利 / 毛虧損）。"""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # 取得本月
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"獲利因子: {pf:.2f}")
    else:
        print("沒有虧損的交易")
```

---

## 📚 另請參閱

- [get_deals](get_deals.md) - 取得歷史成交
- [get_profit](get_profit.md) - 取得期間內的毛獲利
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - 浮動獲利
