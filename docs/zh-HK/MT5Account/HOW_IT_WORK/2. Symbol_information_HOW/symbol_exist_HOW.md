## symbol_exist — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbol_exist()` 檢查**終端機入面有冇某個交易商品**。

呢個方法用喺基本輸入驗證：訂閱之前、交易之前，或者載入商品參數之前。

佢只答一個問題：

> *終端機認唔認得呢個名嘅商品？*

---

## 方法簽章

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 呢個方法係非同步，要用 `await` 呼叫
* `symbol` — 字串形式嘅商品名稱（例如 `"EURUSD"`）
* `deadline` 同 `cancellation_event` 控制執行時間
* 呢個方法傳返一個包含商品係咪存在資訊嘅物件

---

## 🧩 程式碼範例 — 檢查多個商品

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}：{'存在' if exists else '找不到'}")

    return results
```

喺呢個範例入面，`symbol_exist()` 用嚟依次檢查一份商品清單。

---

## 🟢 詳細說明

---

### 1️⃣ 迭代商品清單

```python
for symbol in symbols:
```

呢個函式遍歷一份字串清單，每個字串都係交易商品名稱。

檢查會**依次**進行，每個商品分開處理。

---

### 2️⃣ 檢查商品係咪存在

```python
data = await account.symbol_exist(symbol=symbol)
```

呢一步做一次非同步呼叫。

* 將商品名稱傳入方法
* 終端機檢查認唔認得呢個商品
* 結果以回應物件形式傳返

搵唔到商品時，呢個方法唔會拋 error — 資訊會喺回應資料度傳返。

---

### 3️⃣ 擷取檢查結果

```python
results[symbol] = data.exists
```

回應物件有 `exists` 欄位。

* `True` — 商品存在
* `False` — 搵唔到商品

只有呢個事實會存入字典，冇額外商品資訊。

---

### 4️⃣ 處理結果

```python
for symbol, exists in results.items():
```

所有檢查完成之後，結果會另外處理。

咁樣可以：

* 先收集資料
* 再作決定或者顯示資訊

---

### 5️⃣ 顯示資訊

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}：{'存在' if exists else '找不到'}")
```

呢度用一般應用程式邏輯：

* 組出人類睇得明嘅狀態
* 顯示商品名稱同修查結果

呢段程式碼唔會影響檢查本身 — 只係方便啲睇。

---

## 摘要

喺呢個範例入面，`symbol_exist()` 當做驗證商品名稱啱唔啱嘅簡易方式。

呢個方法針對每個商品分別呼叫，傳返佢係咪存在，所有結果處理邏輯都留喺呼叫端程式碼。