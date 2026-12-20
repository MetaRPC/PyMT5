## symbol_info_double — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbol_info_double()` 取得**交易商品的數值型屬性**。

此方法用於讀取在 MetaTrader 中以浮點數表示的商品參數：swap、spread、價格步長、最小距離以及其他交易特性。

每次方法呼叫請求**單一商品的一個特定數值型屬性**。

---

## 方法簽章

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，必須以 `await` 呼叫
* `symbol` — 交易商品名稱（例如 `"GBPUSD"`）
* `property` 指定**要取得商品的哪一個數值型屬性**
* `deadline` 與 `cancellation_event` 控制執行時間
* 此方法回傳一個包含數值型屬性值的物件

---

## 🧩 程式碼範例 — 取得商品的 swap 費率

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # 取得多單 swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # 取得空單 swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol} 的 swap：")
    print(f"  多單：{long_swap_data.value:.2f}")
    print(f"  空單：{short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

在此範例中，`symbol_info_double()` 被用來取得單一商品的多單與空單 swap 數值。

---

## 🟢 詳細說明

---

### 1️⃣ 請求數值型商品屬性

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

在此步驟中，執行一次非同步呼叫。

* 將商品名稱傳入方法
* 第二個引數指定數值型屬性的類型
* 對終端機執行一個請求

結果為一個包含屬性值的回應物件。

---

### 2️⃣ 針對另一個屬性重複呼叫

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

此方法再次被呼叫，但使用不同的 `property` 值。

重點：

* 每次呼叫請求**恰好一個屬性**
* 數值不會被快取
* 每個參數都以獨立的請求取得

---

### 3️⃣ 擷取數值

```python
long_swap_data.value
short_swap_data.value
```

回傳的物件包含 `value` 欄位。

* 此欄位存放數值型屬性的值
* 數值型別為 `float`

擷取 `.value` 之後，便可將該數字當作一般的 Python 數值使用。

---

### 4️⃣ 使用取得的資料

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

取得的數值被組合成一個字典。

這純粹是為了方便呼叫端的程式碼 — `symbol_info_double()` 方法：

* 不組合屬性
* 不解讀數值
* 不知道這些數值將如何被使用

---

## 摘要

在此範例中，`symbol_info_double()` 被用作數值型交易商品參數的來源。

此方法會依照需要取得的屬性數量被呼叫相應次數，而所有處理與資料組合邏輯都在使用者端執行。
