## order_history — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `order_history()` 取得**給定時間範圍內的歷史交易資料**，並在用戶端執行**自訂的交易分析**。

在此情境中，此方法被當作原始資料來源，用來計算：

* 獲利交易的數量
* 虧損交易的數量
* 勝率
* 總獲利與虧損

所有分析邏輯都在使用者程式碼中實作。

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

* 此方法為非同步，並以 `await` 呼叫
* `from_dt` / `to_dt` 定義取得歷史的時間範圍
* `items_per_page=0` 停用分頁並一次回傳所有資料
* 此方法回傳歷史紀錄，不進行任何分析

---

## 🧩 程式碼範例 — 獲利與虧損交易分析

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

此範例示範建構於原始歷史資料之上的完整使用者層級分析流程。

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

在此步驟中：

* 執行一個非同步請求
* 伺服器回傳給定時間範圍內的所有歷史紀錄
* 不套用任何篩選、彙整或分類

結果代表**原始的歷史交易資料**。

---

### 2️⃣ 初始化計數器與累加器

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

這些變數屬於使用者邏輯：

* API 不追蹤獲利/虧損統計
* 所有計數器都手動初始化

---

### 3️⃣ 迭代歷史紀錄

```python
for item in data.history_data:
```

`history_data` 是一份歷史紀錄的清單。

每筆紀錄可能代表不同的實體（訂單、成交等），因此使用者程式碼必須決定要處理哪些。

---

### 4️⃣ 僅篩選已執行的成交

```python
if item.history_deal:
```

在此範例中：

* 只分析已執行的成交
* 跳過沒有成交的紀錄

此篩選規則完全由使用者定義。

---

### 5️⃣ 依獲利分類交易

```python
profit = item.history_deal.profit
```

接著對獲利值進行分類：

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API 不定義何謂獲利或虧損。

---

### 6️⃣ 計算最終統計

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

所有統計計算都在使用者程式碼中執行，包括邊界情況的處理。

---

### 7️⃣ 建構結果物件

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

最終的分析結果純粹是用戶端建構的產物。

---

## 底層方法的作用

明確的職責邊界：

**`order_history()`**：

* 取得歷史交易紀錄
* 依時間範圍篩選
* 支援排序與分頁
* 不分析或彙整資料

**使用者程式碼**：

* 選取要處理哪些紀錄
* 定義獲利/虧損邏輯
* 計算統計
* 產生分析輸出

---

## 摘要

此範例說明了處理歷史資料的標準模式：

> **取得原始歷史 → 篩選紀錄 → 分析結果 → 建構統計**

`order_history()` 方法提供歷史資料存取，而所有分析與決策邏輯都保留在使用者端。
