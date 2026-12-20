## symbol_info_session_quote — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbol_info_session_quote()` 攞交易商品嘅**報價時段**。

呢個方法用嚟判斷**終端機喺一週某一日邊啲時段會為某商品發布報價**。

重點：

* 呢個關乎*報價*，唔係交易可唔可用
* 時段可能因星期幾而異
* 一日可以有多個時段

---

## 方法簽章

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 呢個方法係非同步，要用 `await` 呼叫
* `symbol` — 交易商品名稱（例如 `"EURUSD"`）
* `day_of_week` — 一週入面特定一日
* `session_index` — 當日時段索引（由 `0` 開始編號）
* 呢個方法傳返包含時段起訖時間嘅物件

---

## 🧩 程式碼範例 — 攞成週所有報價時段

```python
days = {
    market_info_pb2.SUNDAY: "星期日",
    market_info_pb2.MONDAY: "星期一",
    market_info_pb2.TUESDAY: "星期二",
    market_info_pb2.WEDNESDAY: "星期三",
    market_info_pb2.THURSDAY: "星期四",
    market_info_pb2.FRIDAY: "星期五",
    market_info_pb2.SATURDAY: "星期六"
}

print("EURUSD 報價時段：")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} 無時段")
```

喺呢個範例入面，針對一週每日請求**第一個報價時段（`session_index = 0`）**。

---

## 🟢 詳細說明

---

### 1️⃣ 迭代一週每日

```python
for day_enum, day_name in days.items():
```

程式碼依次遍歷一週所有日子。

* `day_enum` 用嚟呼叫 API
* `day_name` 淨係用嚟格式化輸出

每日獨立處理。

---

### 2️⃣ 請求報價時段

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

呢一步做一次非同步呼叫。

呢個方法答呢個問題：

> *此商品喺呢一日有冇索引為 0 嘅報價時段？*

有時段：

* 傳返包含起訖時間嘅物件

冇時段：

* 伺服器傳返 error
* 控制權交畀 `except`

---

### 3️⃣ 時段時間格式

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

時段起訖以**自當日起算嘅秒數**傳返。

轉成 `HH:MM` 完全喺使用者程式碼度做。

API 只傳返原始時間值。

---

### 4️⃣ 顯示時段資訊

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

有時段就：

* 顯示星期幾
* 顯示報價區間

純粹視覺化資料。

---

### 5️⃣ 處理唔存在嘅時段

```python
except Exception:
    print(f"  {day_name:10s} 無時段")
```

指定日子冇索引 `0` 嘅報價時段：

* 捉例外
* 顯示 `無時段`

時段唔存在當正常情況。

---

## 摘要

喺呢個範例入面，`symbol_info_session_quote()` 用嚟攞交易商品報價時段資訊。

呢個方法針對指定星期同索引傳返單一時段起訖時間，所有遍歷日子、格式化時間同處理唔存在時段嘅邏輯都留喺使用者程式碼度。