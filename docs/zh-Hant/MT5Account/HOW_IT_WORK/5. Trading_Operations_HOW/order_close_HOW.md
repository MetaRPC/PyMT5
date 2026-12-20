## order_close — 運作方式

---

## 📌 總覽

此範例示範如何使用底層方法 `order_close()` 來**實際關閉一個已開啟的交易部位**。

與計算和驗證方法不同，`order_close()` 會啟動一項**實際的交易操作**，它會：

* 變更帳戶狀態
* 關閉部位
* 鎖定財務結果

此方法在部位已存在且其 `ticket` 已知時使用。

---

## 方法簽章

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

重點：

* 此方法為非同步
* 執行一項交易操作
* 針對特定的 ticket 運作
* 回傳執行結果

---

## 🧩 程式碼範例 — 關閉整個部位

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = 完整關閉部位
    slippage=20      # 最大可接受 slippage
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] 部位已關閉")
else:
    print(f"[FAILED] 代碼：{result.returned_code}")
    print(f"說明：{result.returned_code_description}")
```

---

## 🟢 詳細說明

---

### 1️⃣ 指定部位 ticket

```python
ticket=123456
```

ticket 唯一地識別一個部位：

* 此方法不會自動搜尋部位
* 不會事先檢查其是否存在
* ticket 正確性的責任在於使用者

若 ticket 不正確 — 伺服器會回傳一個 error。

---

### 2️⃣ 透過 `volume = 0` 完整關閉部位

```python
volume=0
```

此參數的特性：

* `0` 表示**完整關閉部位**
* 伺服器自行判斷目前的部位數量
* 無需知道實際大小

若你指定 `volume > 0`，則會執行**部分關閉**。

---

### 3️⃣ slippage 控制

```python
slippage=20
```

此參數設定：

* 最大可接受的價格偏差
* 防範不利執行的保護
* 交易限制，而非 API 邏輯

若價格超出可接受範圍 — 關閉可能被拒絕。

---

### 4️⃣ 執行交易操作

```python
result = await account.order_close(request)
```

在此階段：

* 向伺服器送出一個交易指令
* 嘗試以市價關閉部位
* 帳戶狀態可能改變

從影響交易結果的意義上來說，這是一項**不安全的操作**。

---

### 5️⃣ 檢查執行結果

```python
result.returned_code
```

回傳代碼決定操作的結果：

* `10009` — 成功執行
* 任何其他值 — 遭到拒絕

另外還會回傳拒絕原因的文字說明。

檢查結果是正確使用此方法不可或缺的一部分。

---

## 底層方法的作用

明確的職責邊界：

**`order_close()`**：

* 送出部位關閉指令
* 嘗試在伺服器上執行
* 回傳技術性結果

**使用者程式碼**：

* 選取要關閉的部位
* 決定關閉的數量
* 設定可接受的 slippage
* 分析結果
* 做出進一步決策

---

## 摘要

`order_close()` 方法用於**明確且受控的部位關閉**。

正確的使用模式：

> **組出請求 → 送出 → 檢查結果 → 進一步行動**

這是自動化交易系統、風險管理與市場出場策略的基礎元件。
