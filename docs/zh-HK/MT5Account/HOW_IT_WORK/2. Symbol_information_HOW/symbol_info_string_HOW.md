## symbol_info_string — 點樣運作（SYMBOL_PATH）

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbol_info_string()` 攞商品字串屬性，再喺應用程式碼層做解析。

呢個範例用 `SYMBOL_PATH` 屬性，描述商品喺 MetaTrader 終端機 Market Watch 階層入面嘅位置。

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

* 呢個方法係非同步，要用 `await` 呼叫
* `symbol` — 交易商品名稱
* `property` 指定要攞商品邊一個字串屬性
* 呢個方法傳返包含字串屬性值嘅物件

---

## 🧩 程式碼範例 — 攞同解析商品路徑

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

喺呢個範例入面，`symbol_info_string()` 用嚟攞商品路徑，再將字串拆成各層。

---

## 🟢 詳細說明

---

### 1️⃣ 請求商品字串屬性

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

呢一步：

* 做一次非同步呼叫
* 將商品名稱同字串屬性類型傳俾終端機
* 傳返一個回應物件

呢個方法本身唔解讀數值 — 只傳返同商品關聯嘅字串。

---

### 2️⃣ 擷取數值

```python
path = result.value
```

呢度：

* `result.value` — 一般 Python 字串
* 範例值：

```
Forex\\Majors\\EURUSD
```

過咗呢一行，API 工作做完，跟住只用本機數值。

---

### 3️⃣ 將字串解析成層級

```python
folders = path.split("\\")
```

層級分隔符係 `\\` 字元。

結果係字串清單：

```python
["Forex", "Majors", "EURUSD"]
```

字串解析完全喺使用者程式碼度做。

---

### 4️⃣ 人類睇得明嘅呈現

```python
print(f"階層：{' > '.join(folders)}")
```

呢步同 API 無關。

淨係用嚟：

* 視覺顯示階層
* debug
* 介面輸出

---

## SYMBOL_PATH 嘅意義

`SYMBOL_PATH` 係字串描述，話**商品喺 MetaTrader 終端機 Market Watch 樹狀結構入面嘅位置**。

路徑最後一個元素一定對應商品本身，前面全部都係佢所屬群組。

例如：

```
Forex\\Majors\\EURUSD
```

即係：

> 商品 `EURUSD` 喺 `Majors` 群組入面，而 `Majors` 又喺 `Forex` 群組入面

---

## 重要注意事項

`SYMBOL_PATH` 嘅結構：

* 未經標準化
* 可能因 broker 而異
* 深度可能唔同

所以路徑應當**描述性 metadata**，而唔係嚴格格式。

---

## 摘要

喺呢個範例入面，`symbol_info_string()` 用嚟攞商品字串屬性，再喺應用程式碼解析。

呢個方法傳返字串但唔解讀，所有分析同用法邏輯都完全喺使用者端。