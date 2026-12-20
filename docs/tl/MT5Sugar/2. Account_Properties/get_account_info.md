# Kunin ang Impormasyon ng Account (`get_account_info`)

> **Metodong Sugar:** Nagbabalik ng kumpletong impormasyon ng account bilang structured na `dataclass`.

**Impormasyon ng API:**

* **Metode:** `sugar.get_account_info()`
* **Ibinabalik:** `AccountInfo` na `dataclass` na may 10 field
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Input / Output

| Input | Uri | Paglalarawan |
|-------|------|-------------|
| *Wala* | - | Walang kinakailangang parameter |

| Output | Uri | Paglalarawan |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Kumpletong impormasyon ng account |

**Mga field ng AccountInfo:**

- `login` (int) - Numero ng account
- `balance` (float) - Saldo ng account
- `equity` (float) - Kasalukuyang equity
- `profit` (float) - Floating P/L
- `margin` (float) - Ginamit na margin
- `free_margin` (float) - Free margin
- `margin_level` (float) - Porsyento ng margin level
- `leverage` (int) - Leverage ng account
- `currency` (str) - Currency ng account
- `company` (str) - Pangalan ng broker

---

## 🏛️ Mahahalaga

* **Ano ito:** Isang method para makuha ang LAHAT ng data ng account sa isang tawag.
* **Bakit kailangan:** Mas mahusay kaysa tumawag ng 10+ hiwalay na method.
* **Bentahe:** Isang API call sa halip na maraming request.

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.get_account_info()
    ↓ tumatawag sa
MT5Service.get_account_summary()
    ↓ maraming tawag
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 internal call)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**Ano ang nangyayari:**

1. **Sugar layer:** Tumatawag sa service, binabalot ang resulta sa `AccountInfo`
2. **Service layer:** 5 internal na gRPC call, `AccountSummary`
3. **Account layer:** Pinagsasama ang `account_summary()` + 4× `account_info_double()`
4. **Resulta:** Kumpletong snapshot ng account sa isang `dataclass`

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Kailan Gamitin

**Dashboard ng account** — ipakita ang lahat ng metric

**Risk check** — patunayan ang maraming parameter nang sabay

**Logging** — i-log ang buong status ng account

**Desisyon sa trading** — lahat ng data para sa logic

**Epektibo** — papalit ng maraming individual na tawag

---

## 🔗 Mga Halimbawa

### 1) Kunin ang lahat ng data nang sabay

```python
info = await sugar.get_account_info()

print(f"Account:      {info.login}")
print(f"Saldo:        ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"Kita:         ${info.profit:+.2f}")
print(f"Free margin:  ${info.free_margin:.2f}")
print(f"Margin level: {info.margin_level:.2f}%")
print(f"Leverage:     1:{info.leverage}")
print(f"Currency:     {info.currency}")
```

---

### 2) Epektibo vs hindi epektibo

```python
# HINDI EPEKTIBO — 6 hiwalay na tawag
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EPEKTIBO — isang tawag, lahat nandiyan
info = await sugar.get_account_info()
# Access: info.balance, info.equity, info.margin, atbp.
```

---

### 3) Kumpletong health report ng account

```python
info = await sugar.get_account_info()

print("=" * 50)
print("ULAT NG KALUSUGAN NG ACCOUNT")
print("=" * 50)
print(f"Broker:         {info.company}")
print(f"Account:        {info.login}")
print(f"Currency:       {info.currency}")
print(f"Leverage:       1:{info.leverage}")
print("-" * 50)
print(f"Saldo:          ${info.balance:>12,.2f}")
print(f"Equity:         ${info.equity:>12,.2f}")
print(f"Kita/Lugi:      ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Margin ginamit: ${info.margin:>12,.2f}")
print(f"Free margin:    ${info.free_margin:>12,.2f}")
print(f"Margin level:   {info.margin_level:>11.2f}%")
print("=" * 50)

# Pagtasa
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "MALIIT NA MARGIN"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## Kaugnay na Method

**Individual getters (mas hindi epektibo):**

* `get_balance()` — saldo lang
* `get_equity()` — equity lang
* `get_margin()` — margin lang
* `get_free_margin()` — free margin lang
* `get_margin_level()` — margin level lang
* `get_floating_profit()` — floating P/L lang

**Best practice:**

```python
# Kung 1–2 value lang ang kailangan:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Kung 3+ value:
info = await sugar.get_account_info()
# Gamitin: info.balance, info.equity, info.margin, atbp.
```

---

## Karaniwang Bitag

### 1) Maraming tawag kahit isang sapat na

```python
# MALI — sayang
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 hiwalay na gRPC round-trip!

# TAMA — epektibo
info = await sugar.get_account_info()
# Isang tawag, lahat ng field
```

### 2) Hindi tamang paggamit ng dataclass

```python
# MALI — kinokopya lang ang mayroon na
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Direktang gamitin na lang ang info!

# TAMA
info = await sugar.get_account_info()
print(f"Saldo: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Mga Tip

1. **Para sa dashboard** — mainam para sa buong status ng account

2. **I-cache kung maraming field** — tumawag nang isang beses, gamitin ulit

3. **Benepisyo ng dataclass** — type hints, autocomplete sa IDE

4. **Suriin ang margin** — gamitin ang `margin_level` at `free_margin` para sa risk

5. **Isang tawag** — mas mabuti kaysa maraming individual na method

---

## 📚 Tingnan Rin

- [get_balance](get_balance.md) - Kunin ang kasalukuyang saldo
- [get_equity](get_equity.md) - Kunin ang equity (saldo + floating P/L)
- [get_margin](get_margin.md) - Kunin ang ginamit na margin