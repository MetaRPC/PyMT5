## symbol_select — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbol_select()` **管理 Market Watch 內容** — 新增同移除商品。

呢個範例實作一項實用任務：清理 Market Watch，只保留預先定義清單以外嘅所有商品。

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

* 呢個方法係非同步，要用 `await` 呼叫
* `symbol` — 交易商品名稱
* `select=True` 將商品加入 Market Watch
* `select=False` 將商品由 Market Watch 移除
* 呢個方法傳返操作結果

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

呢個範例示範 `symbol_select()` 用嚟管理顯示商品清單嘅實際用途。

---

## 🟢 詳細說明

---

### 1️⃣ 攞已選商品數量

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

呢一步：

* 請求 Market Watch 入面嘅商品數量
* 呢個數值用作迭代邊界

---

### 2️⃣ 按索引迭代商品

```python
for i in range(total):
```

程式碼依次遍歷而家 Market Watch 入面嘅所有商品。

---

### 3️⃣ 攞商品名稱

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

呢一步：

* 按索引攞商品名稱
* 用個名決定係咪移除

---

### 4️⃣ 由 Market Watch 移除商品

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

如果商品唔喺 `keep_symbols` 清單入面：

* 用 `select=False` 呼叫 `symbol_select()`
* 向終端機送出將商品由 Market Watch 移除嘅指令

---

### 5️⃣ 檢查操作結果

```python
if data.success:
```

呢個方法傳返有 `success` 旗標嘅物件：

* `True` — 操作成功完成
* `False` — 操作未完成

點解讀結果由使用者程式碼決定。

---

## 底層方法嘅作用

清楚嘅職責邊界：

**`symbol_select()`**：

* 將商品加入或者由 Market Watch 移除
* 執行一個特定操作
* 傳返操作結果

**`cleanup_market_watch()`**：

* 決定要保留邊啲商品
* 管理清單迭代
* 決定係咪移除
* 彙整結果

---

## 摘要

呢個範例說明透過底層 API 做狀態管理嘅模式：

> **攞目前狀態 → 作決定 → 改變狀態 → 檢查結果**

`symbol_select()` 做加入或者移除商品嘅原子操作，所有 Market Watch 管理邏輯都喺使用者程式碼度實作。