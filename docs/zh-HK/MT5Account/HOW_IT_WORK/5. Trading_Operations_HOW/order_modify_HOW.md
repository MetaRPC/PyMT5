## order_modify — 點樣運作

---

## 📌 總覽

呢個範例示範點用底層方法 `order_modify()` **改已存在訂單嘅參數**，特別係**改掛單嘅入場價**。

要明白：

* 訂單**已經存在**
* 有 `ticket`
* 方法**唔會開新訂單**
* 方法**唔會開倉**

當你要將之前落嘅單調整到符合而家市況時就用佢。

---

## 方法簽章

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

重點：

* 非同步方法
* 執行真實交易動作
* 用 `ticket` 對已存在訂單操作
* 只改**明確指定**嘅參數

---

## 🧩 程式碼範例 — 改掛單價格

```python
# 攞目前品種價格
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# 計新價（市價下面 15 pips）
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# 組修改請求
request = OrderModifyRequest(
    ticket=789012,      # 已存在掛單嘅 ticket
    stop_loss=0,        # SL 唔改
    take_profit=0,      # TP 唔改
    price=new_price     # 新入場價
)

result = await account.order_modify(request)
```

---

## 🟢 詳細說明

---

### 1️⃣ 攞目前市價

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

呢一步：

* 請求該品種最後一個 tick
* 用目前 Bid
* API 只回市場資料，冇交易邏輯

價格用嚟計新訂單價。

---

### 2️⃣ 計掛單新價

```python
new_price = current_bid - (15 * pip_size)
```

呢度係你嘅交易邏輯：

* 將訂單移到目前價下面
* BUY LIMIT 常見做法
* 偏移量（15 pips）由策略定

API 唔參與呢步。

---

### 3️⃣ 組 OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

重點：

* `ticket` — 要改嘅訂單識別
* **只改 `price`**
* SL、TP 明確標示唔改

`order_modify()` 唔會猜，唔會改你冇傳嘅參數。

---

### 4️⃣ 送修改指令

```python
result = await account.order_modify(request)
```

呢個階段：

* 交易指令送去伺服器
* 伺服器檢查新價是否合法
* 會計經紀商限制同交易規則

訂單要唔改到，或者操作被拒，都係伺服器決定。

---

### 5️⃣ 操作結果

回應包含：

* 執行碼
* 結果描述
* 更新後訂單資訊

結果**一定要**喺你程式檢查。

---

## 底層方法嘅角色

職責界線要清晰：

**`order_modify()`**：

* 接收訂單修改請求
* 嘗試喺伺服器套用變更
* 回傳技術結果
* 唔計交易邏輯

**你嘅程式碼**：

* 決定幾時同點解改單
* 計新價
* 揀要改嘅參數
* 分析操作結果

---

## 摘要

`order_modify()` 用嚟**精準改已存在訂單參數**。

正確模式：

> **攞市場資料 → 計新參數 → 送修改 → 檢查結果**

佢係自動化策略入面動態管理掛單嘅關鍵工具。