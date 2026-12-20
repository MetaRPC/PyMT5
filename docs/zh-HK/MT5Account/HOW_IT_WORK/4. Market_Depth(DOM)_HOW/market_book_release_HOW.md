## market_book_release — 點樣運作

---

## 📌 總覽

`market_book_release()` 係用嚟**明確結束某品種嘅市場深度（DOM）操作**。

佢唔係攞資料或者做市場分析，而係**正確管理 DOM 作為資源嘅生命週期**。

訂單簿用完之後，呢個方法**一定要**呼叫。

---

## 點解要有 market_book_release

DOM **唔係一次性請求**，而係作用中嘅資源：

* 經 `market_book_add()` 開啟
* 由伺服器同終端機維護
* 會食資源
* 會隨時間一直存在

`market_book_release()` 用嚟**明確話畀系統知**：

> 「呢個訂單簿唔再需要，可以釋放資源」

冇呢次呼叫，DOM 會當仲係開緊。

---

## 方法簽章

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 非同步方法
* 喺已建立嘅連線內運作
* 唔回傳市場資料
* 唔會斷開伺服器連線

---

## 🧩 程式碼範例 — 用 context manager 保證取消訂閱

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"訂閱唔到 {symbol} 嘅 DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

呢個範例示範 `market_book_release()` 嘅正確用法。

---

## 🟢 詳細說明

---

### 1️⃣ 開 DOM

```python
await account.market_book_add(symbol)
```

DOM 轉做作用中：

* 終端機開始維護訂單簿
* 可以透過 `market_book_get()` 攞資料

---

### 2️⃣ 喺 context 內處理訂單簿

```python
yield
```

喺呢個區塊：

* DOM 保證開住
* 可以安全請求狀態
* 用戶程式唔論點退出都得

---

### 3️⃣ 自動取消訂閱

```python
await account.market_book_release(symbol)
```

呢段程式**一定會**執行：

* 正常退出
* `return`
* 拋例外

呢個係正確釋放資源嘅關鍵保證。

---

## market_book_release 做咩、唔做咩

**會做：**

* 關該品種嘅 DOM
* 釋放終端機同伺服器資源
* 終止訂單簿訂閱

**唔會做：**

* 唔關連線
* 唔終止交易工作階段
* 唔影響其他品種
* 唔回傳資料

---

## 底層方法嘅角色

職責界線要清晰：

**`market_book_release()`**：

* 管理 DOM 生命週期
* 結束資源使用

**你嘅程式碼**：

* 決定幾時唔再要 DOM
* 保證呼叫釋放
* 定架構（try/finally、context manager 等）

---

## 摘要

`market_book_release()` 只為一個目的而存在：

> **明確又安全咁結束對訂單簿嘅操作**

佢唔係可選步驟，任何 DOM 操作都應視為**必要步驟**。

正確用法：

> **開 DOM → 用 → 一定要釋放資源**