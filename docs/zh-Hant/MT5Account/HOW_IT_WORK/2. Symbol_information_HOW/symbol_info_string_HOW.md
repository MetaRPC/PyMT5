## symbol_info_string — 運作方式（SYMBOL_PATH）

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbol_info_string()` 取得商品的字串屬性，並在應用程式碼層級進行解析。

此範例使用 `SYMBOL_PATH` 屬性，它描述商品在 MetaTrader 終端機的 Market Watch 階層中的位置。

---

## 方法簽章

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* `symbol` — 交易商品名稱
* `property` 指定要取得商品的哪一個字串屬性
* 此方法回傳一個包含字串屬性值的物件

---

## 🧩 程式碼範例 — 取得並解析商品路徑

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"商品路徑：{path}")
print(f"階層：{' > '.join(folders)}")
```

在此範例中，`symbol_info_string()` 方法被用來取得商品路徑，隨後將字串解析為各個層級。

---

## 🟢 詳細說明

---

### 1️⃣ 請求商品的字串屬性

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

在此步驟中：

* 執行一次非同步呼叫
* 將商品名稱與字串屬性類型傳給終端機
* 回傳一個回應物件

此方法本身不解讀數值 — 它只回傳與商品相關聯的字串。

---

### 2️⃣ 擷取數值

```python
path = result.value
```

此處：

* `result.value` — 一般的 Python 字串
* 範例值：

```
Forex\\Majors\\EURUSD
```

在這一行之後，API 的工作已完成，後續只使用本機的數值。

---

### 3️⃣ 將字串解析為層級

```python
folders = path.split("\\")
```

層級分隔符為 `\\` 字元。

結果為一個字串清單：

```python
["Forex", "Majors", "EURUSD"]
```

字串解析完全在使用者程式碼端執行。

---

### 4️⃣ 人類可讀的呈現

```python
print(f"階層：{' > '.join(folders)}")
```

此步驟與 API 無關。

它只需要用於：

* 階層的視覺顯示
* 偵錯
* 介面輸出

---

## SYMBOL_PATH 的意義

`SYMBOL_PATH` 是一個字串描述，說明**商品在 MetaTrader 終端機的 Market Watch 樹狀結構中的位置**。

路徑的最後一個元素一律對應商品本身，而前面所有的元素則是其所顯示於其中的群組。

例如：

```
Forex\\Majors\\EURUSD
```

表示：

> 商品 `EURUSD` 位於 `Majors` 群組中，而該群組又位於 `Forex` 群組中

---

## 重要注意事項

`SYMBOL_PATH` 的結構：

* 未經標準化
* 可能因 broker 而不同
* 深度可能不同

因此，路徑應被視為**描述性的 metadata**，而非一種嚴格的格式。

---

## 摘要

在此範例中，`symbol_info_string()` 被用來取得商品的字串屬性，並在應用程式碼中解析。

此方法回傳字串而不加以解讀，而所有分析與使用該數值的邏輯都完全在使用者端。
