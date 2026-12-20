## symbol_info_session_trade — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbol_info_session_trade()` 判斷**目前此刻是否允許某商品交易**。

與報價時段不同，交易時段回答的是另一個問題：

> *你現在是否能為此商品**開倉與平倉**？*

這是在送出訂單前常用的典型安全檢查。

---

## 方法簽章

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* `symbol` — 交易商品名稱
* `day_of_week` — 要檢查交易時段的星期幾
* `session_index` — 當天內的交易時段索引（從 `0` 開始編號）
* 此方法回傳一個包含交易時段起訖時間的物件

---

## 🧩 程式碼範例 — 檢查目前是否允許交易

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # 星期日
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

在此範例中，此方法被用來檢查目前此刻的**單一交易時段**。

---

## 🟢 詳細說明

---

### 1️⃣ 判斷目前的星期幾

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

此處為 API 呼叫準備資料。

* `datetime.weekday()` 回傳從 `0`（星期一）到 `6`（星期日）的數字
* MT5 中的 `DayOfWeek` enum 使用：

  * `0` — 星期日
  * `1` — 星期一
  * …

程式碼將數值轉換為 `symbol_info_session_trade()` 方法所預期的格式。

---

### 2️⃣ 請求交易時段

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

在此步驟中，執行一次非同步呼叫。

此方法回答以下問題：

> *此商品在這一天是否有索引為 0 的交易時段？*

若時段存在：

* 回傳一個包含交易起訖時間的物件

若時段不存在：

* 伺服器回傳一個 error
* 控制權轉交給 `except` 區塊

---

### 3️⃣ 將目前時間轉換為 API 格式

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

交易時段時間以**自當天起始算起的秒數**回傳。

為了正確地將目前時間與時段邊界比較，將其轉換為相同格式。

---

### 4️⃣ 檢查是否落在時間區間內

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

這是範例中的關鍵檢查。

* 若目前時間落在交易時段內
* 便視為允許交易

若目前時間落在區間之外 — 交易為關閉狀態。

---

### 5️⃣ 處理交易時段不存在

```python
except Exception:
    return False
```

若：

* 交易時段不存在
* 當天為非交易日
* 時段索引不存在

函式回傳 `False`。

交易時段不存在被視為正常情況。

---

## 摘要

在此範例中，`symbol_info_session_trade()` 被用來檢查目前此刻是否允許某商品交易。

此方法回傳單一交易時段的時間邊界，而所有判斷目前時間、比較以及結果解讀的邏輯都在使用者程式碼端執行。
