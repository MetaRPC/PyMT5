## account_summary — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `account_summary()` 攞**交易帳戶摘要**。

同只傳返單一數值嘅 `account_info_*` 方法唔同，`account_summary()` 用於需要**一次過攞多個相關帳戶參數**嘅情況。

佢會做**一個請求**，傳返一個包含已預先彙整帳戶狀態資料嘅物件。

---

## 方法簽章

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 呢個方法係非同步，要用 `await` 呼叫
* `deadline` 同 `cancellation_event` 參數控制執行時間
* 呢個方法唔接受 `property_id`，因為佢傳返嘅係**一組數值**，而唔係單一欄位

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

喺呢個範例入面，`account_summary()` 用嚟攞目前帳戶狀態，再評估交易風險等級。

---

## 🟢 詳細說明

---

### 1️⃣ 攞帳戶摘要資料

```python
summary = await account.account_summary()
```

呢一步做一次非同步呼叫。

* 呢個方法請求成個帳戶狀態
* 結果係一個 `summary` 物件
* 讀個別欄位唔使重複呼叫 API

過咗呢一行，所有需要嘅資料都已經喺本機度有得用。

---

### 2️⃣ 由摘要擷取數值

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

呢度唔會同伺服器通訊。

* `summary` 係一般 Python 物件
* 數值可以當屬性存取
* 讀欄位係本機操作

每一行只係由已攞到嘅帳戶狀態快照擷取所需參數。

---

### 3️⃣ 按槓桿做初步風險評估

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

開始做風險評估嘅應用程式邏輯。

* 只用槓桿數值
* 定義門檻值
* 揀基礎風險等級

呢啲門檻屬於使用者邏輯，同 API 點運作無關。

---

### 4️⃣ 對目前虧損做額外檢查

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

第二項檢查補足初步評估。

* 將目前 Equity 同餘額比較
* 虧損超過指定門檻就提升風險等級

呢度用一般算術比較，冇特殊規則。

---

### 5️⃣ 輸出同傳返結果

```python
print(f"風險評估：{risk}")
...
return risk
```

喺函式結尾：

* 印出最終風險評估
* 傳返風險等級嘅字串值

跟住點處理呢個結果，由呼叫端程式碼決定。

---

## 摘要

喺呢個範例入面，`account_summary()` 當做**帳戶狀態快照**嘅來源。

一次 API 呼叫傳返一組相關參數，之後所有分析同決策邏輯都喺本機執行，唔使再請求伺服器。