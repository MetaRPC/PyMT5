## order_modify — 運作方式

---

## 📌 總覽

此範例示範如何使用底層方法 `order_modify()` 來**修改一個既有訂單的參數**，具體來說 — **變更掛單的進場價格**。

需要理解的重點：

* 訂單**已經存在**
* 它有一個 `ticket`
* 此方法**不會建立新訂單**
* 此方法**不會開倉**

它在你需要將先前所下的訂單調整為配合目前市場狀況時使用。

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

* 此方法為非同步
* 執行一項真實的交易動作
* 透過 `ticket` 針對既有訂單運作
* **只修改明確指定的參數**

---

## 🧩 程式碼範例 — 修改掛單價格

```python
# 取得商品目前的價格
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# 計算新價格（市價下方 15 pips）
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# 組出訂單修改請求
request = OrderModifyRequest(
    ticket=789012,      # 既有掛單的 ticket
    stop_loss=0,        # SL 不變更
    take_profit=0,      # TP 不變更
    price=new_price     # 新的進場價格
)

result = await account.order_modify(request)
```

---

## 🟢 詳細說明

---

### 1️⃣ 取得目前的市場價格

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

在此步驟中：

* 請求該商品的最後一個 tick
* 使用目前的 Bid 價格
* API 只回傳市場資料，不含交易邏輯

此價格被用作計算新訂單價格的基礎。

---

### 2️⃣ 計算掛單的新價格

```python
new_price = current_bid - (15 * pip_size)
```

這是使用者的交易邏輯：

* 訂單被移到目前價格的下方
* 這是 BUY LIMIT 的典型情境
* 移動幅度（15 pips）由策略設定

API 不參與此步驟。

---

### 3️⃣ 組出 OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

重點：

* `ticket` — 被修改訂單的識別碼
* **只變更 `price` 參數**
* SL 與 TP 參數被明確標示為不變更

`order_modify()` 方法不做任何假設，也不變更未傳入的參數。

---

### 4️⃣ 送出修改指令

```python
result = await account.order_modify(request)
```

在此階段：

* 向伺服器送出一個交易指令
* 伺服器檢查新價格的有效性
* 計入 broker 的限制與交易規則

訂單不是被修改，就是操作遭到拒絕。

---

### 5️⃣ 操作結果

回應包含：

* 操作執行代碼
* 結果說明
* 更新後的訂單資訊

結果**必須**由使用者程式碼檢查。

---

## 底層方法的作用

明確的職責邊界：

**`order_modify()`**：

* 接受訂單修改請求
* 嘗試在伺服器上套用變更
* 回傳技術性結果
* 不計算交易邏輯

**使用者程式碼**：

* 決定何時以及為何變更訂單
* 計算新價格
* 選取要修改的參數
* 分析操作結果

---

## 摘要

`order_modify()` 方法用於**精確修改既有訂單的參數**。

正確的使用模式：

> **取得市場資料 → 計算新參數 → 送出修改 → 檢查結果**

它是自動化交易策略中動態管理掛單的關鍵工具。
