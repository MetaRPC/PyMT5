## opened_orders — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `opened_orders()` 取得**交易帳戶狀態的目前快照**：

* 掛單清單
* 未平倉部位清單

此方法用於帳戶監控、顯示交易狀態以及做出後續決策。

---

## 方法簽章

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* `sort_mode` **僅影響掛單的順序**
* 部位回傳時不排序
* 此方法回傳一個彙整的狀態物件

---

## 🧩 程式碼範例 — 取得已開啟的訂單與部位

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"掛單：{len(data.opened_orders)}")
print(f"未平倉部位：{len(data.position_infos)}")

# 顯示部位
for pos in data.position_infos:
    print(
        f"部位 #{pos.ticket} {pos.symbol}："
        f"{pos.volume} lots @ {pos.price_open}，P/L：${pos.profit:.2f}"
    )

# 顯示訂單
for order in data.opened_orders:
    print(
        f"訂單 #{order.ticket} {order.symbol}："
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

此範例示範在不進行額外篩選或轉換的情況下處理結果。

---

## 🟢 詳細說明

---

### 1️⃣ 呼叫 opened_orders 方法

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

在此步驟中：

* 執行一個非同步請求
* 伺服器組出帳戶目前的交易狀態
* 資料以一個物件形式回傳

此物件代表**特定時刻的狀態快照**。

---

### 2️⃣ 結果結構

回應包含兩個獨立的清單：

```python
data.opened_orders     # 掛單
data.position_infos    # 未平倉部位
```

這是兩種本質不同的實體：

* 部位 — 已開啟的交易
* 訂單 — 等待執行的指令

它們一起回傳，因為它們反映的是同一個帳戶狀態。

---

### 3️⃣ 計算訂單與部位的數量

```python
len(data.opened_orders)
len(data.position_infos)
```

此處：

* 清單已由伺服器組好
* 用戶端只是計算元素數量

此方法不篩選或隱藏資料。

---

### 4️⃣ 迭代未平倉部位

```python
for pos in data.position_infos:
```

部位清單中的每個元素都包含一組欄位，例如：

* `ticket` — 部位識別碼
* `symbol` — 交易商品
* `volume` — 部位數量
* `price_open` — 開倉價格
* `profit` — 目前的獲利或虧損

使用者程式碼：

* 選取所需欄位
* 格式化輸出
* 決定哪些是重要的

---

### 5️⃣ 迭代掛單

```python
for order in data.opened_orders:
```

掛單：

* 沒有目前的獲利
* 使用 `volume_initial` 而非 `volume`
* 與部位分開存在

這凸顯了為何此方法回傳兩個不同的清單。

---

### 6️⃣ sort_mode 參數的作用

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

重點：

* 排序**僅套用於掛單**
* 部位不排序
* 排序在伺服器端執行

用戶端收到的是一份已排序的訂單清單。

---

## 底層方法的作用

明確的職責邊界：

**`opened_orders()`**：

* 回傳訂單與部位的目前狀態
* 在伺服器端彙整資料
* 不篩選或分析它們
* 不做出交易決策

**使用者程式碼**：

* 決定要使用哪些欄位
* 如何顯示資料
* 接下來要執行哪些動作

---

## 摘要

此範例說明了處理彙整型底層方法的基本模式：

> **取得狀態快照 → 解析資料 → 做出決策**

`opened_orders()` 方法提供目前的交易狀態，而所有分析邏輯與後續動作都保留在使用者程式碼端。
