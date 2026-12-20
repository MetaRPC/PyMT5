## account_summary — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `account_summary()` 取得**交易帳戶摘要**。

與回傳單一特定數值的 `account_info_*` 方法不同，`account_summary()` 用於需要**一次取得多個相關帳戶參數**的情況。

此方法執行**一個請求**，並回傳一個包含已預先彙整的帳戶狀態資料的物件。

---

## 方法簽章

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，必須以 `await` 呼叫
* `deadline` 與 `cancellation_event` 參數控制執行時間
* 此方法不接受 `property_id`，因為它回傳的是**一組數值**，而非單一欄位

---

## 🧩 程式碼範例 — 評估交易風險

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # 計算風險因子
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # 風險分數
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # 檢查目前虧損
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"風險評估：{risk}")
    print(f"  槓桿：1:{leverage}")
    print(f"  餘額：${balance:.2f}")
    print(f"  Equity：${equity:.2f}")

    return risk
```

在此範例中，`account_summary()` 被用來取得目前的帳戶狀態，隨後評估交易風險等級。

---

## 🟢 詳細說明

---

### 1️⃣ 取得帳戶摘要資料

```python
summary = await account.account_summary()
```

在此步驟中，執行一次非同步呼叫。

* 此方法請求整個帳戶狀態
* 結果為一個 `summary` 物件
* 讀取個別欄位時不需要重複的 API 呼叫

在這一行之後，所有必要的資料都已在本機可用。

---

### 2️⃣ 從摘要中擷取數值

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

此處不會發生任何與伺服器的通訊。

* `summary` 是一般的 Python 物件
* 數值可作為屬性存取
* 讀取欄位是本機操作

每一行只是從已取得的帳戶狀態快照中擷取所需的參數。

---

### 3️⃣ 依槓桿進行初步風險評估

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

開始風險評估的應用程式邏輯。

* 僅使用槓桿數值
* 定義門檻值
* 選定基礎風險等級

這些門檻屬於使用者邏輯，與 API 的運作無關。

---

### 4️⃣ 對目前虧損進行額外檢查

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

第二項檢查補充了初步評估。

* 將目前的 Equity 與餘額比較
* 若虧損超過指定門檻，則提升風險等級

此處使用一般的算術比較，沒有任何特殊規則。

---

### 5️⃣ 輸出與回傳結果

```python
print(f"風險評估：{risk}")
...
return risk
```

在函式結尾：

* 印出最終的風險評估
* 回傳風險等級的字串值

接下來要如何處理此結果，由呼叫端程式碼決定。

---

## 摘要

在此範例中，`account_summary()` 被用作**帳戶狀態快照**的來源。

一次 API 呼叫回傳一組相關參數，之後所有的分析與決策邏輯都在本機執行，無需額外的伺服器請求。
