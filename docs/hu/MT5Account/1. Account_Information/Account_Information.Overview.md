# MT5Account – Számlainformáció – Áttekintés

> Számlaegyenleg, equity, margin, tőkeáttétel, pénznem és egyéb számlatulajdonságok. Ezen az oldalon válaszd ki a megfelelő API-t a számla állapotához.

## 📁 Mi található itt

* **[account_summary](./account_summary.md)** – **minden számlaadat** egyszerre (egyenleg, equity, tőkeáttétel, hitel, szerveridő stb.). **AJÁNLOTT**
* **[account_info_double](./account_info_double.md)** – **egyetlen double érték** a számláról (egyenleg, equity, margin, profit, hitel, margin szint stb.).
* **[account_info_integer](./account_info_integer.md)** – **egyetlen egész érték** (login, tőkeáttétel, kereskedési mód, limit megbízások, kereskedés engedélyezve stb.).
* **[account_info_string](./account_info_string.md)** – **egyetlen szöveges érték** (név, szerver, pénznem, bróker).

---

## 📚 Lépésről lépésre oktatóanyagok

Részletes magyarázatot és sorról sorra kódbontást keresel? Ezeket a HOW útmutatókat nézd:

* **[account_summary – hogyan működik](../HOW_IT_WORK/1.%20Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double – hogyan működik](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer – hogyan működik](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string – hogyan működik](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Egyszerűen

* **account_summary** – a **minden-egyben** teljes számla pillanatkép (egyenleg, equity, tőkeáttétel, pénznem stb.).
* **account_info_double** – **egy numerikus tulajdonság** lekérése, ha csak az egyenlegre vagy marginra van szükséged.
* **account_info_integer** – **egy egész tulajdonság**, pl. login szám vagy tőkeáttétel.
* **account_info_string** – **egy szöveges tulajdonság**, pl. számlanév vagy pénznem.

> Ökölszabály: **teljes pillanatkép** kell – `account_summary()`; **egy konkrét érték** – `account_info_*` (double/integer/string).

---

## Gyors választás

| Ha erre van szükséged                                     | Használd                    | Visszatér                    | Fő bemenetek                          |
| --------------------------------------------------------- | --------------------------- | ---------------------------- | ------------------------------------- |
| Teljes számla pillanatkép (minden érték)                  | `account_summary`           | AccountSummaryData           | *(nincs)*                             |
| Egy numerikus érték (egyenleg, equity, margin stb.)       | `account_info_double`       | Egy `float`                  | Tulajdonság enum (BALANCE, EQUITY stb.) |
| Egy egész érték (login, tőkeáttétel stb.)                 | `account_info_integer`      | Egy `int`                    | Tulajdonság enum (LOGIN, LEVERAGE stb.) |
| Egy szöveges érték (név, pénznem, szerver stb.)          | `account_info_string`       | Egy `str`                    | Tulajdonság enum (NAME, CURRENCY stb.) |

---

## ℹ️ Kereszthivatkozások és buktatók

* **Margin szint** – `account_info_double(ACCOUNT_MARGIN_LEVEL)` százalékban.
* **Szabad margin** – `account_info_double(ACCOUNT_MARGIN_FREE)` a rendelkezésre álló marginhoz.
* Az **account_summary** alapadatokat ad (egyenleg, equity, tőkeáttétel); marginhoz használj `account_info_double`-t.
* Az **account_info_*** metódusok könnyebbek, ha csak egy tulajdonság kell.
* A **pénznem** befolyásolja a profit számítását – mindig ellenőrizd a számla pénznemét.
* A **tőkeáttétel** határozza meg a margin igényt – magasabb tőkeáttétel = kevesebb margin kell.
* **Deadline/timeout** – Állíts megfelelő deadline-ot az async hívásokhoz.

---

## 🟢 Minimális példák

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Teljes számla pillanatkép
summary = await account.account_summary()

print(f"Balance: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Leverage: 1:{summary.account_leverage}")
```

```python
# Egy tulajdonság – számlaegyenleg
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Balance: ${balance:.2f}")
```

```python
# Számla tőkeáttétel
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Leverage: 1:{leverage}")
```

```python
# Számla pénznem
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Currency: {currency}")
```

```python
# Számla állapot ellenőrzése
summary = await account.account_summary()

# Margin szint (account_summary nem tartalmazza a margint, külön hívás kell)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Margin level critical!")
elif margin_level < 200:
    print("[WARNING] Low margin level")
else:
    print("[OK] Healthy margin level")
```

```python
# Számla validálása kereskedés előtt
summary = await account.account_summary()

# Engedélyezett-e a kereskedés
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Trading is disabled on this account")

# Minimum egyenleg
if summary.account_balance < 100:
    raise ValueError(f"Balance too low: ${summary.account_balance:.2f}")

print(f"[OK] Account ready to trade")
print(f"   Balance: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Leverage: 1:{summary.account_leverage}")
```

```python
# Equity monitorozása valós időben
async def monitor_equity(interval: float = 5.0):
    """Equity figyelése N másodpercenként"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Floating P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Minden számlarészlet naplózása
async def log_account_details():
    """Átfogó számlainformáció naplózása"""
    summary = await account.account_summary()

    # További margin adatok
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"ACCOUNT DETAILS")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Name:           {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Mode:           {mode}")
    print(f"Currency:       {summary.account_currency}")
    print(f"Leverage:       1:{summary.account_leverage}")
    print(f"")
    print(f"Balance:        ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Credit:         ${summary.account_credit:,.2f}")
    print(f"Free Margin:    ${free_margin:,.2f}")
    print(f"Margin Level:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Lásd még

* **Szimbóluminformáció:** [Symbol_Information.Overview](../2.%20Symbol_Information/Symbol_Information.Overview.md) – szimbólum/piaci adatok
* **Pozíciók és megbízások:** [Positions_Orders.Overview](../3.%20Positions_Orders/Positions_Orders.Overview.md) – pozíciók és megbízások kezelése
* **Kereskedés:** [Trading_Operations.Overview](../5.%20Trading_Operations/Trading_Operations.Overview.md) – kereskedések küldése és kezelése