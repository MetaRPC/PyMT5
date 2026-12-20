## symbol_info_session_trade — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbol_info_session_trade()` 判斷**而家此刻可唔可以交易某商品**。

同報價時段唔同，交易時段答另一個問題：

> *你而家可唔可以為此商品**開倉同平倉**？*

係送出訂單前常用嘅安全檢查。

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

* 呢個方法係非同步，要用 `await` 呼叫
* `symbol` — 交易商品名稱
* `day_of_week` — 要檢查交易時段嘅星期幾
* `session_index` — 當日交易時段索引（由 `0` 開始編號）
* 呢個方法傳返包含交易時段起訖時間嘅物件

---

## 🧩 程式碼範例 — 檢查而家可唔可以交易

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

喺呢個範例入面，用呢個方法檢查而家此刻嘅**單一交易時段**。

---

## 🟢 詳細說明

---

### 1️⃣ 判斷而家係星期幾

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

呢度為 API 呼叫準備資料。

* `datetime.weekday()` 傳返 `0`（星期一）到 `6`（星期日）
* MT5 嘅 `DayOfWeek` enum 用：

  * `0` — 星期日
  * `1` — 星期一
  * …

程式碼將數值轉成 `symbol_info_session_trade()` 預期格式。

---

### 2️⃣ 請求交易時段

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

呢一步做一次非同步呼叫。

呢個方法答：

> *此商品喺呢一日有冇索引為 0 嘅交易時段？*

有時段：

* 傳返包含交易起訖時間嘅物件

冇時段：

* 伺服器傳返 error
* 控制權交畀 `except` 區塊

---

### 3️⃣ 將而家時間轉成 API 格式

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

交易時段時間以**自當日起算嘅秒數**傳返。

要同時段邊界正確比較，就轉成同一格式。

---

### 4️⃣ 檢查係咪喺時間區間內

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

呢個係範例嘅關鍵檢查。

* 而家時間喺交易時段內
* 就當允許交易

喺區間外 — 交易關閉。

---

### 5️⃣ 處理交易時段唔存在

```python
except Exception:
    return False
```

如果：

* 交易時段唔存在
* 當日唔係交易日
* 時段索引唔存在

函式傳返 `False`。

交易時段唔存在當正常情況。

---

## 摘要

喺呢個範例入面，`symbol_info_session_trade()` 用嚟檢查而家此刻可唔可以交易某商品。

呢個方法傳返單一交易時段時間邊界，所有判斷而家時間、比較同解讀結果嘅邏輯都喺使用者程式碼度做。