## positions_history — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `positions_history()` 攞**指定期間內已平倉部位歷史**，再用嚟**匯出成外部格式（CSV）**。

呢個情境當歷史資料來源，所有格式化、計算同房儲存結果邏輯都喺使用者程式碼實作。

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

* 呢個方法係非同步，要用 `await` 呼叫
* `open_from` / `open_to` 定義部位開倉時間範圍
* `size=0` 表示所有紀錄喺一個回應傳返
* 呢個方法只傳返歷史資料，唔做彙整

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

呢個範例示範砌喺底層方法上面嘅完整使用者層級資料匯出情境。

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

呢一步：

* 對伺服器發出非同步請求
* 伺服器按開倉時間篩選歷史部位
* 資料以 `history_positions` 清單形式傳返

呢個方法唔做計算，亦唔改資料。

---

### 2️⃣ 準備 CSV 檔案

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

完全係使用者邏輯：

* 格式選擇（CSV）
* 編碼
* 點寫入資料

API 唔參與呢個程序。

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
* 反映揀咗嘅欄位集合

---

### 4️⃣ 迭代歷史部位

```python
for pos in data.history_positions:
```

每個 `pos` 元素代表一個已平倉部位，包含：

* 識別碼
* 開倉同房平倉價格
* 財務指標

---

### 5️⃣ 時間轉換

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

時間值：

* 以 protobuf 格式送到
* 轉成 `datetime` 方便格式化

---

### 6️⃣ 使用者計算

```python
total = pos.profit - pos.commission + pos.swap
```

計算部位最終結果：

* 喺客戶端做
* API 唔計彙整數值

---

### 7️⃣ 將一列寫入 CSV

```python
writer.writerow([...])
```

呢一步：

* 揀所需部位欄位
* 將資料轉成字串格式
* 砌出一列 CSV

---

## 底層方法嘅作用

清楚嘅職責邊界：

**`positions_history()`**：

* 按指定篩選傳返部位歷史
* 做排序同房時間篩選
* 唔分析或者格式化資料

**使用者程式碼**：

* 定義匯出格式
* 執行計算
* 管理資料輸出

---

## 摘要

呢個範例說明處理歷史資料嘅標準模式：

> **攞歷史 → 轉換資料 → 儲存成外部格式**

`positions_history()` 提供歷史部位存取，所有匯出同房資料處理邏輯都完全喺使用者端實作。