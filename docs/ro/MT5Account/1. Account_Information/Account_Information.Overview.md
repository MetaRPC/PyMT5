# MT5Account: informații despre cont

> Sold, capital propriu, marjă, efect de levier, monedă și alte proprietăți ale contului. Alege metoda în funcție de datele de care ai nevoie.

## 📁 Metode disponibile

* **[account_summary](./account_summary.md)** — obține printr-un singur apel datele principale ale contului, precum soldul, capitalul propriu, levierul, creditul și ora serverului. Este metoda recomandată pentru o imagine de ansamblu.
* **[account_info_double](./account_info_double.md)** — citește o singură valoare de tip `double`, cum ar fi soldul, capitalul propriu, marja, profitul, creditul sau nivelul marjei.
* **[account_info_integer](./account_info_integer.md)** — citește o singură valoare întreagă, cum ar fi numărul contului, levierul, tipul contului, limita de ordine sau permisiunea de tranzacționare.
* **[account_info_string](./account_info_string.md)** — citește o singură valoare text, cum ar fi numele titularului, serverul, moneda sau numele brokerului.

---

## 📚 Tutoriale pas cu pas

În aceste tutoriale găsești exemple explicate linie cu linie:

* **[Cum funcționează account_summary](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[Cum funcționează account_info_double](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[Cum funcționează account_info_integer](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[Cum funcționează account_info_string](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Pe scurt

* **account_summary** — vezi starea contului în ansamblu.
* **account_info_double** — citești o valoare numerică, de exemplu soldul sau marja.
* **account_info_integer** — citești un număr întreg, de exemplu numărul contului sau levierul.
* **account_info_string** — citești un text, de exemplu numele titularului sau moneda.

> Pentru un rezumat, apelează `account_summary()`. Pentru o singură proprietate, alege metoda `account_info_*` corespunzătoare tipului.

---

## Alegerea metodei

| Dacă ai nevoie de | Metodă | Rezultat | Parametru principal |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Starea generală a contului | `account_summary` | `AccountSummaryData` | Niciunul |
| O valoare numerică (sold, capital propriu, marjă etc.) | `account_info_double` | `float` | Enumerarea proprietății (BALANCE, EQUITY etc.) |
| Un număr întreg (numărul contului, levierul etc.) | `account_info_integer` | `int` | Enumerarea proprietății (LOGIN, LEVERAGE etc.) |
| O valoare text (nume, monedă, server etc.) | `account_info_string` | `str` | Enumerarea proprietății (NAME, CURRENCY etc.) |

---

## ℹ️ Detalii de utilizare

* **Nivelul marjei** se poate citi ca procent cu `account_info_double(ACCOUNT_MARGIN_LEVEL)`.
* **Marja disponibilă** se poate citi cu `account_info_double(ACCOUNT_MARGIN_FREE)`.
* **`account_summary()`** include soldul, capitalul propriu, levierul și datele despre marjă. Poți citi separat o singură valoare cu `account_info_double()`.
* **Metodele `account_info_*`** sunt mai potrivite când ai nevoie de o singură proprietate.
* **Moneda contului** influențează calculul profitului. Verifică în ce monedă sunt exprimate rezultatele.
* **Efectul de levier** influențează marja necesară. La același volum, un levier mai mare înseamnă o marjă mai mică.
* **Termenul-limită** pentru apelurile asincrone se stabilește prin parametrul `deadline`.

---

## 🟢 Exemple scurte

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Citește rezumatul contului
summary = await account.account_summary()

print(f"Sold: ${summary.account_balance:.2f}, "
      f"capital propriu: ${summary.account_equity:.2f}, "
      f"levier: 1:{summary.account_leverage}")
```

```python
# Citește o singură proprietate: soldul contului
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Sold: ${balance:.2f}")
```

```python
# Citește levierul contului
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Levier: 1:{leverage}")
```

```python
# Citește moneda contului
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Monedă: {currency}")
```

```python
# Verifică starea contului
summary = await account.account_summary()

# Citește separat nivelul marjei, ca exemplu de interogare a unei singure proprietăți
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[ATENȚIE] Nivel critic al marjei")
elif margin_level < 200:
    print("[ATENȚIE] Nivel scăzut al marjei")
else:
    print("[OK] Nivelul marjei este adecvat")
```

```python
# Verifică starea contului înainte de tranzacționare
summary = await account.account_summary()

# Verifică dacă tranzacționarea este permisă
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Tranzacționarea este dezactivată pe acest cont")

# Verifică soldul minim
if summary.account_balance < 100:
    raise ValueError(f"Sold prea mic: ${summary.account_balance:.2f}")

print(f"[OK] Contul a trecut verificările pentru tranzacționare")
print(f"   Sold: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Levier: 1:{summary.account_leverage}")
```

```python
# Urmărește capitalul propriu în timp real
async def monitor_equity(interval: float = 5.0):
    """Citește capitalul propriu la fiecare N secunde."""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Capital propriu: ${summary.account_equity:,.2f} | "
              f"Rezultat nerealizat: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Colectează detaliile contului pentru jurnal
async def log_account_details():
    """Înregistrează informațiile despre cont."""
    summary = await account.account_summary()

    # Citește separat nivelul marjei și marja disponibilă
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONCURS", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "NECUNOSCUT")

    print(f"{'='*60}")
    print(f"DETALIILE CONTULUI")
    print(f"{'='*60}")
    print(f"Nr. cont:       #{summary.account_login}")
    print(f"Titular:        {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Tip:            {mode}")
    print(f"Monedă:         {summary.account_currency}")
    print(f"Levier:         1:{summary.account_leverage}")
    print(f"")
    print(f"Sold:           ${summary.account_balance:,.2f}")
    print(f"Capital propriu: ${summary.account_equity:,.2f}")
    print(f"Credit:         ${summary.account_credit:,.2f}")
    print(f"Marjă disponibilă: ${free_margin:,.2f}")
    print(f"Nivelul marjei: {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Vezi și

* **Informații despre instrumente:** [Prezentare](../2. Symbol_Information/Symbol_Information.Overview.md) — citește cotațiile și datele instrumentelor.
* **Poziții și ordine:** [Prezentare](../3. Positions_Orders/Positions_Orders.Overview.md) — gestionează pozițiile și ordinele.
* **Tranzacționare:** [Prezentare](../5. Trading_Operations/Trading_Operations.Overview.md) — plasează și gestionează tranzacții.
