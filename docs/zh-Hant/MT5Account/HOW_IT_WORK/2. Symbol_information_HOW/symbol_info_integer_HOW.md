## symbol_info_integer — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbol_info_integer()` 取得**交易商品的整數型屬性**。

此方法用於讀取在 MetaTrader 中以整數表示的商品參數：小數位數、spread、交易模式以及其他數值型特性。

每次方法呼叫請求**單一商品的一個特定整數型屬性**。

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

* 此方法為非同步，必須以 `await` 呼叫
* `symbol` — 交易商品名稱（例如 `"EURUSD"`）
* `property` 指定**要取得商品的哪一個整數型屬性**
* `deadline` 與 `cancellation_event` 控制執行時間
* 此方法回傳一個包含整數型屬性值的物件

---

## 🧩 程式碼範例 — 取得 digits 與 spread

```python
# 取得 digits（小數位數）
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"小數位數：{result.value}")

# 取得以 points 計的 spread
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread：{spread_result.value} points")
```

在此範例中，`symbol_info_integer()` 被用來取得直接影響價格計算與商品交易條件的參數。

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

在此步驟中，執行一次非同步呼叫。

* 將商品名稱傳入方法
* 第二個引數指定整數型屬性的類型（`SYMBOL_DIGITS`）
* 終端機回傳一個包含結果的回應物件

數值本身位於 `result.value` 欄位中。

---

### 2️⃣ 使用取得的數值

```python
print(f"小數位數：{result.value}")
```

* `result.value` — 小數位數
* 數值型別 — `int`
* 此數值可直接用於價格計算

在此階段不會發生額外的 API 呼叫。

---

### 3️⃣ 請求 spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

此方法針對同一個商品再次被呼叫，但使用不同的屬性。

重點：

* 每次呼叫取得**恰好一個屬性**
* 數值不會自動快取
* 每個屬性都以獨立的呼叫請求

---

### 4️⃣ 處理 spread 數值

```python
print(f"Spread：{spread_result.value} points")
```

* `spread_result.value` — 以 points 計的 spread
* 此數值為整數
* 可直接使用，無需轉換

---

## 摘要

在此範例中，`symbol_info_integer()` 被用作整數型交易商品參數的來源。

此方法針對每個所需屬性分別被呼叫，而所有使用取得數值的邏輯都保留在呼叫端的程式碼中。
