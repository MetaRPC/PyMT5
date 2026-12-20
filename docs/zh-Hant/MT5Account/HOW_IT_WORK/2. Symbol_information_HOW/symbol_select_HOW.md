## symbol_select — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbol_select()` 來**管理 Market Watch 的內容** — 新增與移除商品。

此範例實作一項實用任務：清理 Market Watch，僅保留一份預先定義的清單以外的所有商品。

---

## 方法簽章

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* `symbol` — 交易商品名稱
* `select=True` 將商品加入 Market Watch
* `select=False` 將商品從 Market Watch 移除
* 此方法回傳操作結果

---

## 🧩 程式碼範例 — 清理 Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"已移除：{symbol}")

    print(f"已從 Market Watch 移除 {len(removed)} 個商品")
    return removed
```

此範例示範 `symbol_select()` 用於管理所顯示商品清單的實用用途。

---

## 🟢 詳細說明

---

### 1️⃣ 取得已選取商品的數量

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

在此步驟中：

* 請求 Market Watch 中的商品數量
* 此數值被用作迭代的邊界

---

### 2️⃣ 依索引迭代商品

```python
for i in range(total):
```

程式碼依序迭代目前已加入 Market Watch 的所有商品。

---

### 3️⃣ 取得商品名稱

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

在此步驟中：

* 依索引取得商品名稱
* 該名稱被用來決定是否移除

---

### 4️⃣ 從 Market Watch 移除商品

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

若商品不在 `keep_symbols` 清單中：

* 以 `select=False` 呼叫 `symbol_select()`
* 向終端機送出一個將商品從 Market Watch 移除的指令

---

### 5️⃣ 檢查操作結果

```python
if data.success:
```

此方法回傳一個包含 `success` 旗標的物件：

* `True` — 操作成功完成
* `False` — 操作未完成

使用者程式碼決定如何解讀結果。

---

## 底層方法的作用

明確的職責邊界：

**`symbol_select()`**：

* 將商品加入或從 Market Watch 移除
* 執行一個特定的操作
* 回傳操作結果

**`cleanup_market_watch()`**：

* 決定要保留哪些商品
* 管理清單的迭代
* 決定是否移除
* 彙整結果

---

## 摘要

此範例說明了透過底層 API 進行的狀態管理模式：

> **取得目前狀態 → 做出決策 → 變更狀態 → 檢查結果**

`symbol_select()` 方法執行新增或移除商品的原子操作，而所有 Market Watch 管理邏輯都在使用者程式碼端實作。
