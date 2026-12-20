## symbol_info_integer — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbol_info_integer()` 攞**交易商品嘅整數型屬性**。

呢個方法用嚟讀 MetaTrader 入面以整數表示嘅商品參數：小數位數、spread、交易模式，同其他數值型特性。

每次呼叫請求**單一商品嘅一個特定整數型屬性**。

---

## 方法簽章

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 呢個方法係非同步，要用 `await` 呼叫
* `symbol` — 交易商品名稱（例如 `"EURUSD"`）
* `property` 指定**要攞商品邊一個整數型屬性**
* `deadline` 同 `cancellation_event` 控制執行時間
* 呢個方法傳返包含整數型屬性值嘅物件

---

## 🧩 程式碼範例 — 攞 digits 同 spread

```python
# 攞 digits（小數位數）
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"小數位數：{result.value}")

# 攞以 points 計嘅 spread
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread：{spread_result.value} points")
```

喺呢個範例入面，`symbol_info_integer()` 用嚟攞直接影響價格計算同商品交易條件嘅參數。

---

## 🟢 詳細說明

---

### 1️⃣ 請求小數位數

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

呢一步做一次非同步呼叫。

* 將商品名稱傳入方法
* 第二個引數指定整數型屬性類型（`SYMBOL_DIGITS`）
* 終端機傳返包含結果嘅回應物件

數值本身喺 `result.value` 欄位。

---

### 2️⃣ 用攞到嘅數值

```python
print(f"小數位數：{result.value}")
```

* `result.value` — 小數位數
* 型別 — `int`
* 可以直接用喺價格計算

呢個階段唔會再呼叫 API。

---

### 3️⃣ 請求 spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

同一個商品再呼叫呢個方法，但用唔同屬性。

重點：

* 每次呼叫攞**恰好一個屬性**
* 數值唔會自動快取
* 每個屬性都係獨立呼叫請求

---

### 4️⃣ 處理 spread 數值

```python
print(f"Spread：{spread_result.value} points")
```

* `spread_result.value` — 以 points 計嘅 spread
* 呢個數值係整數
* 可以直接用，唔使轉換

---

## 摘要

喺呢個範例入面，`symbol_info_integer()` 當做整數型交易商品參數嘅來源。

每個所需屬性分別呼叫，所有用攞到數值嘅邏輯都留喺呼叫端程式碼。