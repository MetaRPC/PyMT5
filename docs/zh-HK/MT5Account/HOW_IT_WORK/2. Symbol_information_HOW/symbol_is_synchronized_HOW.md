## symbol_is_synchronized — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbol_is_synchronized()` 判斷**商品係咪已經用得**，同點樣喺上面實作等商品同伺服器同步。

商品同步即係：

* 終端機已載入該商品資料
* 該商品可以攞報價、時段同 tick

同步完成之前，好多市場方法可能傳返空白或者唔正確嘅資料。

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

* 呢個方法係非同步，要用 `await` 呼叫
* `symbol` — 交易商品名稱
* 呢個方法傳返包含同步旗標嘅物件
* 呢個方法唔會啟動同步，只回報目前狀態

---

## 🧩 程式碼範例 — 等商品同步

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

呢個範例示範典型模式：**檢查 → 啟動 → 等候 → 再檢查**。

---

## 🟢 詳細說明

---

### 1️⃣ 檢查目前同步狀態

```python
result = await account.symbol_is_synchronized(symbol)
```

呢一步：

* 做一次非同步呼叫
* 伺服器話該商品係咪已同步
* 結果喺 `result.synchronized` 欄位攞

如果係 `True`，就唔使再做嘢。

---

### 2️⃣ 喺終端機選取商品

```python
await account.symbol_select(symbol, True)
```

如果商品未同步：

* 會強制選取（加入）Market Watch
* 會啟動該商品資料載入程序

重點：同步唔會即刻發生。

---

### 3️⃣ 帶等候嘅重複檢查

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

實作遞增延遲嘅等候：

* 第一次嘗試 — 0.5 秒後
* 之後延遲逐漸增加

等伺服器有時間完成資料載入。

---

### 4️⃣ 等候後檢查結果

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

每次暫停之後：

* 做一次再檢查
* 同步完成咗，函式傳返 `True`

---

### 5️⃣ 處理同步失敗

```python
print(f"在 {max_retries} 次嘗試後仍無法同步 {symbol}")
return False
```

所有嘗試之後商品仍未同步：

* 當作唔用得
* 唔會再處理佢

---

## 底層方法嘅作用

清楚嘅職責邊界：

**`symbol_is_synchronized()`**：

* 回報商品目前同步狀態
* 唔啟動資料載入
* 唔等同步完成

**`ensure_symbol_synchronized()`**：

* 決定未同步時點做
* 啟動商品選取
* 實作等候同重試
* 作最終決定

---

## 摘要

呢個範例說明底層 API 處理狀態嘅典型模式：

> **檢查狀態 → 啟動動作 → 再檢查 → 決定**

`symbol_is_synchronized()` 只提供目前狀態資訊，所有等候同管理同步程序嘅邏輯都喺使用者程式碼度實作。