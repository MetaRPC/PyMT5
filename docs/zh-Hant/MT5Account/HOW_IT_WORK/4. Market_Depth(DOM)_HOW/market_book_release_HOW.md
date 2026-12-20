## market_book_release — 運作方式

---

## 📌 總覽

`market_book_release()` 方法的設計目的是**明確終止某商品的市場深度（DOM）處理**。

它的存在不是為了取得資料或市場分析，而是為了**正確地管理 DOM 作為資源的生命週期**。

每當對訂單簿的處理完成時，此方法**一律**必須被呼叫。

---

## market_book_release 為何存在

DOM **不是一次性的請求**，而是一項作用中的資源：

* 它透過呼叫 `market_book_add()` 來開啟
* 由伺服器與終端機維護
* 消耗資源
* 隨時間持續存在

`market_book_release()` 的用途是**明確告知系統**：

> 「這個訂單簿已不再需要，資源可以被釋放」

若沒有這次呼叫，DOM 會被視為作用中。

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

* 此方法為非同步
* 在已建立的連線內運作
* 不回傳市場資料
* 不關閉與伺服器的連線

---

## 🧩 程式碼範例 — 透過 context manager 保證取消訂閱

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"無法訂閱 {symbol} 的 DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

此範例示範 `market_book_release()` 的正確使用模式。

---

## 🟢 詳細說明

---

### 1️⃣ 開啟 DOM

```python
await account.market_book_add(symbol)
```

DOM 轉為作用中狀態：

* 終端機開始維護訂單簿
* 資料透過 `market_book_get()` 變得可用

---

### 2️⃣ 在 context 內處理訂單簿

```python
yield
```

在此區塊中：

* DOM 保證處於開啟狀態
* 你可以安全地請求其狀態
* 使用者程式碼可以以任何方式終止

---

### 3️⃣ 自動取消訂閱

```python
await account.market_book_release(symbol)
```

這段程式碼**一律**會被執行：

* 在正常退出時
* 在 `return` 時
* 在發生例外時

這是正確釋放資源的關鍵保證。

---

## market_book_release 做什麼、不做什麼

**會做：**

* 關閉該商品的 DOM
* 釋放終端機與伺服器資源
* 終止訂單簿訂閱

**不會做：**

* 不關閉連線
* 不終止交易工作階段
* 不影響其他商品
* 不回傳資料

---

## 底層方法的作用

明確的職責邊界：

**`market_book_release()`**：

* 管理 DOM 的生命週期
* 終止資源的處理

**使用者程式碼**：

* 決定 DOM 何時不再需要
* 保證呼叫釋放
* 定義架構（try/finally、context manager 等）

---

## 摘要

`market_book_release()` 方法的建立是為了一個特定目的：

> **明確且安全地終止對訂單簿的處理**

它並非可有可無，而應被視為任何 DOM 處理中的**必要步驟**。

正確的使用模式：

> **開啟 DOM → 處理 → 一律釋放資源**
