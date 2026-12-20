## opened_orders — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `opened_orders()` 攞**交易帳戶狀態嘅目前快照**：

* 掛單清單
* 未平倉部位清單

用呢個方法做帳戶監控、顯示交易狀態同跟住決策。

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

* 呢個方法係非同步，要用 `await` 呼叫
* `sort_mode` **只影響掛單順序**
* 部位傳返時唔排序
* 呢個方法傳返彙整狀態物件

---

## 🧩 程式碼範例 — 攞已開啟訂單同部位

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

呢個範例示範唔做額外篩選或者轉換嘅情況下處理結果。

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

呢一步：

* 執行一個非同步請求
* 伺服器砌出帳戶目前交易狀態
* 資料以一個物件形式傳返

呢個物件代表**特定時刻嘅狀態快照**。

---

### 2️⃣ 結果結構

回應有兩個獨立清單：

```python
data.opened_orders     # 掛單
data.position_infos    # 未平倉部位
```

呢兩種係本質唔同嘅實體：

* 部位 — 已開啟嘅交易
* 訂單 — 等候執行嘅指令

一齊傳返，因為反映同一個帳戶狀態。

---

### 3️⃣ 計算訂單同部位數量

```python
len(data.opened_orders)
len(data.position_infos)
```

呢度：

* 清單已由伺服器組好
* 客戶端只係計元素數量

呢個方法唔會篩選或者隱藏資料。

---

### 4️⃣ 迭代未平倉部位

```python
for pos in data.position_infos:
```

部位清單每個元素有欄位，例如：

* `ticket` — 部位識別碼
* `symbol` — 交易商品
* `volume` — 部位數量
* `price_open` — 開倉價格
* `profit` — 目前獲利或者虧損

使用者程式碼：

* 揀所需欄位
* 格式化輸出
* 決定邊啲重要

---

### 5️⃣ 迭代掛單

```python
for order in data.opened_orders:
```

掛單：

* 冇目前獲利
* 用 `volume_initial` 而唔係 `volume`
* 同部位分開存在

呢點凸顯點解呢個方法傳返兩個唔同清單。

---

### 6️⃣ sort_mode 參數嘅作用

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

重點：

* 排序**只套用喺掛單**
* 部位唔排序
* 排序喺伺服器端做

客戶端收到已排序嘅訂單清單。

---

## 底層方法嘅作用

清楚嘅職責邊界：

**`opened_orders()`**：

* 傳返訂單同房部位目前狀態
* 喺伺服器端彙整資料
* 唔篩選或者分析
* 唔做交易決定

**使用者程式碼**：

* 決定用邊啲欄位
* 點顯示資料
* 跟住做咩動作

---

## 摘要

呢個範例說明處理彙整型底層方法嘅基本模式：

> **攞狀態快照 → 解析資料 → 作決定**

`opened_orders()` 提供目前交易狀態，所有分析邏輯同後續動作都留喺使用者程式碼度。