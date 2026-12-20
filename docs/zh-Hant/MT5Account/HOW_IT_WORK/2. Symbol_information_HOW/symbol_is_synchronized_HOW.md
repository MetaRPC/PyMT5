## symbol_is_synchronized — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbol_is_synchronized()` 判斷**商品是否已可供使用**，以及如何以此為基礎實作等待商品與伺服器同步。

商品同步意味著：

* 終端機已載入該商品的資料
* 該商品可供取得報價、時段與 tick

在同步完成之前，許多市場方法可能回傳空白或不正確的資料。

---

## 方法簽章

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* `symbol` — 交易商品名稱
* 此方法回傳一個包含同步旗標的物件
* 此方法不會啟動同步，它只回報目前狀態

---

## 🧩 程式碼範例 — 等待商品同步

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} 已同步")
        return True

    print(f"正在選取 {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} 在第 {attempt + 1} 次嘗試後同步")
            return True

        print(f"第 {attempt + 1}/{max_retries} 次嘗試：仍在等待...")

    print(f"在 {max_retries} 次嘗試後仍無法同步 {symbol}")
    return False
```

此範例示範一個典型模式：**檢查 → 啟動 → 等待 → 重新檢查**。

---

## 🟢 詳細說明

---

### 1️⃣ 檢查目前的同步狀態

```python
result = await account.symbol_is_synchronized(symbol)
```

在此步驟中：

* 執行一次非同步呼叫
* 伺服器回報該商品是否已同步
* 結果可在 `result.synchronized` 欄位取得

若數值為 `True`，則無需額外處理。

---

### 2️⃣ 在終端機中選取商品

```python
await account.symbol_select(symbol, True)
```

若商品尚未同步：

* 它會被強制選取（加入）到 Market Watch 中
* 這會啟動該商品的資料載入程序

重點：同步不會立即發生。

---

### 3️⃣ 帶等待的重複檢查

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

實作帶遞增延遲的等待：

* 第一次嘗試 — 0.5 秒後
* 之後延遲逐漸增加

這讓伺服器有時間完成資料載入。

---

### 4️⃣ 等待後檢查結果

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

每次暫停之後：

* 執行一次重新檢查
* 若同步已完成，函式回傳 `True`

---

### 5️⃣ 處理同步失敗

```python
print(f"在 {max_retries} 次嘗試後仍無法同步 {symbol}")
return False
```

若所有嘗試之後商品仍未同步：

* 它被視為無法使用
* 不再對它進行進一步的處理

---

## 底層方法的作用

明確的職責邊界：

**`symbol_is_synchronized()`**：

* 回報商品目前的同步狀態
* 不啟動資料載入
* 不等待同步完成

**`ensure_symbol_synchronized()`**：

* 決定在沒有同步時該怎麼做
* 啟動商品選取
* 實作等待與重試
* 做出最終決策

---

## 摘要

此範例說明了在底層 API 中處理狀態的典型模式：

> **檢查狀態 → 啟動動作 → 重新檢查 → 決策**

`symbol_is_synchronized()` 方法只提供關於目前狀態的資訊，而所有等待與管理同步程序的邏輯都在使用者程式碼端實作。
