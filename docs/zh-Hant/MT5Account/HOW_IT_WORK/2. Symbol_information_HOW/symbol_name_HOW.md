## symbol_name — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbol_name()` 依索引取得**交易商品名稱**，以及如何以此為基礎安全地建構一份帶 error 處理的商品清單。

`symbol_name()` 方法本身非常簡單 — 它依給定的索引回傳商品名稱。然而實務上，它幾乎總是**與 `symbols_total()` 搭配使用**，並置於迴圈之中。

---

## 方法簽章

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* `index` — 商品索引（編號從 `0` 開始）
* `selected` 決定商品清單的來源：

  * `True` — 僅取 Market Watch 中的商品
  * `False` — 所有可用的商品
* 此方法回傳一個包含商品名稱的物件

---

## 🧩 程式碼範例 — 安全地取得商品清單

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"取得索引 {i} 的商品時發生 error：{e}")
                continue

        print(f"成功取得 {total} 個商品中的 {len(symbols)} 個")

    except Exception as e:
        print(f"取得商品數量時發生 error：{e}")

    return symbols
```

此範例示範一種能抵抗 error 的方式來迭代商品清單。

---

## 🟢 詳細說明

---

### 1️⃣ 取得商品數量

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

在此步驟中：

* 執行一次獨立的底層呼叫
* 伺服器回傳商品的總數量
* 此數值被用作迴圈的邊界

若沒有這一步，便無法正確使用 `symbol_name()`。

---

### 2️⃣ 迭代索引

```python
for i in range(total):
```

程式碼迭代所有可能的索引：

* 每個索引對應一個商品
* 順序由伺服器決定

索引並非商品的穩定識別碼。

---

### 3️⃣ 依索引取得商品名稱

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

在此步驟中：

* 執行一次非同步呼叫
* 伺服器回傳給定索引的商品名稱
* 名稱可在 `symbol_data.name` 欄位取得

此方法不回傳任何關於該商品的額外資訊。

---

### 4️⃣ 本機 error 處理

```python
except Exception as e:
    print(f"取得索引 {i} 的商品時發生 error：{e}")
    continue
```

此處實作了重要的保護邏輯：

* 取得某一個商品時發生的 error 不會中斷整個程序
* 有問題的索引會直接被略過
* 迴圈繼續進行

在處理大型商品清單時，這一點尤其重要。

---

### 5️⃣ 處理商品數量的 error

```python
except Exception as e:
    print(f"取得商品數量時發生 error：{e}")
```

若無法取得商品的總數量：

* 進一步的迭代便不可能進行
* 函式回傳一個空清單

---

## 底層方法的作用

明確的職責邊界：

**`symbol_name()`**：

* 依索引回傳商品名稱
* 不知道商品的總數量
* 不管理清單的迭代
* 不處理迭代的 error

**`get_symbols_safe()`**：

* 取得商品的數量
* 管理迴圈
* 處理 error
* 組出最終清單

---

## 摘要

此範例說明了使用以索引為基礎的底層方法時的標準模式：

> **取得大小 → 迭代 → 處理 error → 收集結果**

`symbol_name()` 方法提供最基本的資料存取，而所有迭代與穩健性邏輯都在使用者程式碼端實作。
