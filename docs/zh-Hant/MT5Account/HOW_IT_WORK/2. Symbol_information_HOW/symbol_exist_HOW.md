## symbol_exist — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbol_exist()` 檢查**終端機中是否存在某個交易商品**。

此方法用於基本的輸入資料驗證：在訂閱之前、交易之前，或載入商品參數之前。

它只回答一個問題：

> *終端機是否認得具有此名稱的商品？*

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

* 此方法為非同步，必須以 `await` 呼叫
* `symbol` — 以字串表示的商品名稱（例如 `"EURUSD"`）
* `deadline` 與 `cancellation_event` 控制執行時間
* 此方法回傳一個包含商品是否存在資訊的物件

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

在此範例中，`symbol_exist()` 被用來依序檢查一份商品清單。

---

## 🟢 詳細說明

---

### 1️⃣ 迭代商品清單

```python
for symbol in symbols:
```

此函式迭代一份字串清單，其中每個字串都是一個交易商品名稱。

檢查會**依序**進行，針對每個商品分別處理。

---

### 2️⃣ 檢查商品是否存在

```python
data = await account.symbol_exist(symbol=symbol)
```

在此步驟中，執行一次非同步呼叫。

* 將商品名稱傳入方法
* 終端機檢查是否認得這個商品
* 結果以回應物件形式回傳

若找不到商品，此方法不會拋出 error — 這項資訊會在回應資料中回傳。

---

### 3️⃣ 擷取檢查結果

```python
results[symbol] = data.exists
```

回應物件包含 `exists` 欄位。

* `True` — 商品存在
* `False` — 找不到商品

只有這項事實會被存入字典，不包含額外的商品資訊。

---

### 4️⃣ 處理結果

```python
for symbol, exists in results.items():
```

在所有檢查完成之後，結果會另外處理。

這麼做可以：

* 先收集資料
* 再做出決策或顯示資訊

---

### 5️⃣ 顯示資訊

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}：{'存在' if exists else '找不到'}")
```

此處使用一般的應用程式邏輯：

* 組出一個人類可讀的狀態
* 顯示商品名稱與檢查結果

此段程式碼不會影響檢查本身 — 只是為了方便。

---

## 摘要

在此範例中，`symbol_exist()` 被用作驗證商品名稱正確性的簡易方式。

此方法針對每個商品分別呼叫，回傳其是否存在的資訊，而所有結果處理邏輯都保留在呼叫端的程式碼中。
