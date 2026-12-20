## symbol_info_session_quote — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbol_info_session_quote()` 取得交易商品的**報價時段**。

此方法用於判斷**終端機在一週中特定某一天的哪些時段為某個商品發布報價**。

重點：

* 這關乎的是*報價*，而非交易可用性
* 時段可能因星期幾而不同
* 單一一天可以有多個時段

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

* 此方法為非同步，必須以 `await` 呼叫
* `symbol` — 交易商品名稱（例如 `"EURUSD"`）
* `day_of_week` — 一週中的特定某一天
* `session_index` — 當天內的時段索引（編號從 `0` 開始）
* 此方法回傳一個包含時段起訖時間的物件

---

## 🧩 程式碼範例 — 取得整週的所有報價時段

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

在此範例中，針對一週中的每一天請求**第一個報價時段（`session_index = 0`）**。

---

## 🟢 詳細說明

---

### 1️⃣ 迭代一週中的每一天

```python
for day_enum, day_name in days.items():
```

程式碼依序迭代一週中的所有日子。

* `day_enum` 用於呼叫 API
* `day_name` 僅用於格式化輸出

每一天都獨立處理。

---

### 2️⃣ 請求報價時段

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

在此步驟中，執行一次非同步呼叫。

此方法回答以下問題：

> *此商品在這一天是否有索引為 0 的報價時段？*

若時段存在：

* 回傳一個包含起訖時間的物件

若沒有時段：

* 伺服器回傳一個 error
* 控制權轉交給 `except`

---

### 3️⃣ 時段時間格式

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

時段的起訖時間以**自當天起始算起的秒數**回傳。

轉換為 `HH:MM` 格式完全在使用者程式碼端執行。

API 只回傳原始的時間值。

---

### 4️⃣ 顯示時段資訊

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

若時段存在：

* 顯示星期幾
* 顯示報價區間

這純粹是資料的視覺化呈現。

---

### 5️⃣ 處理不存在的時段

```python
except Exception:
    print(f"  {day_name:10s} 無時段")
```

若指定的某天沒有索引為 `0` 的報價時段：

* 捕捉例外
* 顯示訊息 `無時段`

時段不存在被視為正常情況。

---

## 摘要

在此範例中，`symbol_info_session_quote()` 被用來取得交易商品的報價時段資訊。

此方法針對指定的星期幾與索引回傳單一時段的起訖時間，而所有迭代日子、格式化時間以及處理不存在時段的邏輯都保留在使用者程式碼端。
