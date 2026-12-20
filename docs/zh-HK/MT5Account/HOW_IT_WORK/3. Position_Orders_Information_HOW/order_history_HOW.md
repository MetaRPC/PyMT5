## order_history — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `order_history()` 攞**指定時間範圍內嘅歷史交易資料**，再喺客戶端做**自訂交易分析**。

呢個情境當佢係原始資料來源，用嚟計：

* 獲利交易數量
* 虧損交易數量
* 勝率
* 總獲利同房虧損

所有分析邏輯都喺使用者程式碼實作。

---

## 方法簽章

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 呢個方法係非同步，要用 `await` 呼叫
* `from_dt` / `to_dt` 定義攞歷史嘅時間範圍
* `items_per_page=0` 停用分頁，一次過傳返所有資料
* 呢個方法傳返歷史紀錄，唔做分析

---

## 🧩 程式碼範例 — 獲利同房虧損交易分析

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """分析獲利與虧損交易"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("交易統計：")
    print(f"  總交易數：{total_trades}")
    print(f"  獲利：{wins}（{win_rate:.1f}%）")
    print(f"  虧損：{losses}")
    print(f"  獲利交易的獲利：${total_win_profit:.2f}")
    print(f"  虧損交易的獲利：${total_loss_profit:.2f}")
    print(f"  淨獲利：${result['net_profit']:+.2f}")

    return result
```

呢個範例示範砌喺原始歷史資料上面嘅完整使用者層級分析流程。

---

## 🟢 詳細說明

---

### 1️⃣ 呼叫 order_history 方法

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

呢一步：

* 執行一個非同步請求
* 伺服器傳返指定時間範圍內所有歷史紀錄
* 唔套用篩選、彙整或者分類

結果代表**原始歷史交易資料**。

---

### 2️⃣ 初始化計數器同房累加器

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

呢啲變數屬於使用者邏輯：

* API 唔追蹤獲利/虧損統計
* 所有計數器都手動初始化

---

### 3️⃣ 迭代歷史紀錄

```python
for item in data.history_data:
```

`history_data` 係歷史紀錄清單。

每筆紀錄可能代表唔同實體（訂單、成交等），使用者程式碼要決定處理邊啲。

---

### 4️⃣ 只篩選已執行成交

```python
if item.history_deal:
```

喺呢個範例入面：

* 只分析已執行成交
* 跳過冇成交嘅紀錄

呢個篩選規則完全由使用者定義。

---

### 5️⃣ 按獲利分類交易

```python
profit = item.history_deal.profit
```

跟住對獲利值分類：

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API 唔定義咩叫獲利或者虧損。

---

### 6️⃣ 計算最終統計

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

所有統計都喺使用者程式碼計算，包括邊界情況。

---

### 7️⃣ 砌結果物件

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

最終分析結果純粹係客戶端砌出嚟。

---

## 底層方法嘅作用

清楚嘅職責邊界：

**`order_history()`**：

* 攞歷史交易紀錄
* 按時間範圍篩選
* 支援排序同房分頁
* 唔分析或者彙整資料

**使用者程式碼**：

* 揀處理邊啲紀錄
* 定義獲利/虧損邏輯
* 計算統計
* 產生分析輸出

---

## 摘要

呢個範例說明處理歷史資料嘅標準模式：

> **攞原始歷史 → 篩選紀錄 → 分析結果 → 砌統計**

`order_history()` 提供歷史資料存取，所有分析同房決策邏輯都留喺使用者端。