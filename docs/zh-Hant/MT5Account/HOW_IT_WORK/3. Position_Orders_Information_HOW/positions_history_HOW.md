## positions_history — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `positions_history()` 取得**給定期間內已平倉部位的歷史**，並將其用於**將資料匯出為外部格式（CSV）**。

在此情境中，此方法作為歷史資料的來源，而所有格式化、計算與儲存結果的邏輯都在使用者程式碼端實作。

---

## 方法簽章

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* `open_from` / `open_to` 定義部位開倉的時間範圍
* `size=0` 表示所有紀錄都在一個回應中回傳
* 此方法只回傳歷史資料，不進行任何彙整

---

## 🧩 程式碼範例 — 將部位歷史匯出為 CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """將已平倉部位匯出為 CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] 已將 {len(data.history_positions)} 個部位匯出至 {filename}")
```

此範例示範建構於底層方法之上的完整使用者層級資料匯出情境。

---

## 🟢 詳細說明

---

### 1️⃣ 呼叫 positions_history 方法

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

在此步驟中：

* 對伺服器發出一個非同步請求
* 伺服器依開倉時間篩選歷史部位
* 資料以 `history_positions` 清單形式回傳

此方法不執行任何計算，也不修改資料。

---

### 2️⃣ 準備 CSV 檔案

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

這完全是使用者邏輯：

* 格式選擇（CSV）
* 編碼
* 資料寫入方式

API 不參與此程序。

---

### 3️⃣ 寫入標頭

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

欄位標頭：

* 由使用者定義
* 反映所選取的欄位集合

---

### 4️⃣ 迭代歷史部位

```python
for pos in data.history_positions:
```

每個 `pos` 元素代表一個已平倉部位，並包含：

* 識別碼
* 開倉與平倉價格
* 財務指標

---

### 5️⃣ 時間轉換

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

時間值：

* 以 protobuf 格式送達
* 轉換為 `datetime` 以便格式化

---

### 6️⃣ 使用者計算

```python
total = pos.profit - pos.commission + pos.swap
```

計算部位的最終結果：

* 在用戶端執行
* API 不計算彙整數值

---

### 7️⃣ 將一列寫入 CSV

```python
writer.writerow([...])
```

在此步驟中：

* 選取所需的部位欄位
* 將資料轉換為字串格式
* 組出一列 CSV 檔案列

---

## 底層方法的作用

明確的職責邊界：

**`positions_history()`**：

* 依指定的篩選條件回傳部位歷史
* 執行排序與時間篩選
* 不分析或格式化資料

**使用者程式碼**：

* 定義匯出格式
* 執行計算
* 管理資料輸出

---

## 摘要

此範例說明了處理歷史資料的標準模式：

> **取得歷史 → 轉換資料 → 儲存為外部格式**

`positions_history()` 方法提供對歷史部位的存取，而所有匯出與資料處理邏輯都完全在使用者端實作。
