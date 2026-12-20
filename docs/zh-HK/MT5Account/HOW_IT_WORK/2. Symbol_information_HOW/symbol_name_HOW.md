## symbol_name — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbol_name()` 按索引攞**交易商品名稱**，同點樣喺上面安全咁砌一份有 error 處理嘅商品清單。

`symbol_name()` 方法本身好簡單 — 按畀定嘅索引傳返商品名稱。不過實際上幾乎一定會**同 `symbols_total()` 一齊用**，放喺迴圈入面。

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

* 呢個方法係非同步，要用 `await` 呼叫
* `index` — 商品索引（由 `0` 開始編號）
* `selected` 決定商品清單來源：

  * `True` — 只拎 Market Watch 入面嘅商品
  * `False` — 所有可用商品
* 呢個方法傳返一個包含商品名稱嘅物件

---

## 🧩 程式碼範例 — 安全咁攞商品清單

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

呢個範例示範一種抗 error 嘅方式嚟遍歷商品清單。

---

## 🟢 詳細說明

---

### 1️⃣ 攞商品數量

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

呢一步：

* 做一次獨立嘅底層呼叫
* 伺服器傳返商品總數
* 呢個數值用作迴圈邊界

冇呢一步，就唔可以用啱 `symbol_name()`。

---

### 2️⃣ 迭代索引

```python
for i in range(total):
```

程式碼遍歷所有可能索引：

* 每個索引對應一個商品
* 順序由伺服器決定

索引唔係商品嘅穩定識別碼。

---

### 3️⃣ 按索引攞商品名稱

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

呢一步：

* 做一次非同步呼叫
* 伺服器傳返該索引嘅商品名稱
* 名稱喺 `symbol_data.name` 欄位攞

呢個方法唔會傳返商品嘅額外資訊。

---

### 4️⃣ 本機 error 處理

```python
except Exception as e:
    print(f"取得索引 {i} 的商品時發生 error：{e}")
    continue
```

呢度實作重要保護邏輯：

* 攞某一個商品出錯唔會中斷成個流程
* 有問題嘅索引會直接略過
* 迴圈繼續跑

處理大型商品清單時尤其重要。

---

### 5️⃣ 處理商品數量嘅 error

```python
except Exception as e:
    print(f"取得商品數量時發生 error：{e}")
```

如果攞唔到商品總數：

* 冇辦法再迭代
* 函式傳返空清單

---

## 底層方法嘅作用

清楚嘅職責邊界：

**`symbol_name()`**：

* 按索引傳返商品名稱
* 唔知商品總數
* 唔管理清單迭代
* 唔處理迭代嘅 error

**`get_symbols_safe()`**：

* 攞商品數量
* 管理迴圈
* 處理 error
* 砌出最終清單

---

## 摘要

呢個範例說明用索引型底層方法時嘅標準模式：

> **攞數量 → 迭代 → 處理 error → 收集結果**

`symbol_name()` 提供最基本嘅資料存取，所有迭代同穩健性邏輯都喺使用者程式碼度實作。