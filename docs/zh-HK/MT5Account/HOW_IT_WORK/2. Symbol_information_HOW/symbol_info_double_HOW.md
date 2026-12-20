## symbol_info_double — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbol_info_double()` 攞**交易商品嘅數值型屬性**。

呢個方法用嚟讀 MetaTrader 入面以浮點數表示嘅商品參數：swap、spread、價格步長、最小距離，同其他交易特性。

每次呼叫請求**單一商品嘅一個特定數值型屬性**。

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

* 呢個方法係非同步，要用 `await` 呼叫
* `symbol` — 交易商品名稱（例如 `"GBPUSD"`）
* `property` 指定**要攞商品邊一個數值型屬性**
* `deadline` 同 `cancellation_event` 控制執行時間
* 呢個方法傳返包含數值型屬性值嘅物件

---

## 🧩 程式碼範例 — 攞商品嘅 swap 費率

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # 攞多單 swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # 攞空單 swap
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

喺呢個範例入面，`symbol_info_double()` 用嚟攞單一商品嘅多單同空單 swap 數值。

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

呢一步做一次非同步呼叫。

* 將商品名稱傳入方法
* 第二個引數指定數值型屬性類型
* 向終端機執行一個請求

結果係包含屬性值嘅回應物件。

---

### 2️⃣ 針對另一個屬性再呼叫

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

呢個方法再呼叫一次，但用唔同嘅 `property` 值。

重點：

* 每次呼叫請求**恰好一個屬性**
* 數值唔會快取
* 每個參數都係獨立請求攞

---

### 3️⃣ 擷取數值

```python
long_swap_data.value
short_swap_data.value
```

傳返嘅物件有 `value` 欄位。

* 呢個欄位存放數值型屬性嘅值
* 型別係 `float`

擷取 `.value` 之後，可以當一般 Python 數值用。

---

### 4️⃣ 用攞到嘅資料

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

攞到嘅數值組合成字典。

純粹方便呼叫端程式碼 — `symbol_info_double()` 方法：

* 唔會組合屬性
* 唔解讀數值
* 唔知呢啲數值點用

---

## 摘要

喺呢個範例入面，`symbol_info_double()` 當做數值型交易商品參數嘅來源。

要攞幾多個屬性就呼叫幾多次，所有處理同組合資料邏輯都喺使用者端做。