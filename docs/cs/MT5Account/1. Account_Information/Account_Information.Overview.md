# MT5Account - Account Information - Přehled

> Zůstatek, vlastní kapitál, marže, páka, měna a další vlastnosti účtu. Tuto stránku použijte k výběru správného API pro přístup ke stavu účtu.

## 📁 Co zde najdete

* **[account_summary](./account_summary.md)** - **všechny informace o účtu** najednou (zůstatek, vlastní kapitál, páka, kredit, čas serveru atd.). **DOPORUČENO**
* **[account_info_double](./account_info_double.md)** - **jedna hodnota typu double** z účtu (zůstatek, vlastní kapitál, marže, zisk, kredit, úroveň marže atd.).
* **[account_info_integer](./account_info_integer.md)** - **jedna celočíselná hodnota** z účtu (login, páka, obchodní režim, limit pokynů, povolení obchodování atd.).
* **[account_info_string](./account_info_string.md)** - **jedna řetězcová hodnota** z účtu (jméno, server, měna, společnost).

---

## 📚 Podrobné návody krok za krokem

Chcete detailní vysvětlení s rozborem kódu řádek po řádku? Podívejte se na tyto průvodce:

* **[account_summary - Jak to funguje](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Jak to funguje](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Jak to funguje](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Jak to funguje](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Jednoduše řečeno

* **account_summary** - **univerzální řešení** pro kompletní snímek účtu (zůstatek, vlastní kapitál, páka, měna atd.).
* **account_info_double** - získejte **jednu číselnou vlastnost**, když potřebujete jen zůstatek nebo marži.
* **account_info_integer** - získejte **jednu celočíselnou vlastnost**, jako je číslo loginu nebo páka.
* **account_info_string** - získejte **jednu textovou vlastnost**, jako je jméno účtu nebo měna.

> Orientační pravidlo: potřebujete **úplný snímek** - `account_summary()`; potřebujete **jednu konkrétní hodnotu** - `account_info_*` (double/integer/string).

---

## Rychlá volba

| Pokud potřebujete                                    | Použijte                  | Vrací                      | Klíčové vstupy                      |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Kompletní snímek účtu (všechny hodnoty)              | `account_summary`         | AccountSummaryData         | *(žádné)*                           |
| Jedna číselná hodnota (zůstatek, vlastní kapitál, marže atd.) | `account_info_double`     | Jeden `float`      | Enum vlastnosti (BALANCE, EQUITY atd.) |
| Jedna celočíselná hodnota (login, páka atd.)         | `account_info_integer`    | Jeden `int`                | Enum vlastnosti (LOGIN, LEVERAGE atd.) |
| Jedna textová hodnota (jméno, měna, server atd.)     | `account_info_string`     | Jeden `str`                | Enum vlastnosti (NAME, CURRENCY atd.) |

---

## ℹ️ Křížové odkazy a úskalí

* **Úroveň marže** - použijte `account_info_double(ACCOUNT_MARGIN_LEVEL)` pro získání v procentech.
* **Volná marže** - použijte `account_info_double(ACCOUNT_MARGIN_FREE)` pro dostupnou marži.
* **account_summary** zahrnuje základní informace (zůstatek, vlastní kapitál, páka); pro marži použijte `account_info_double`.
* **account_info_*** metody jsou lehčí, pokud potřebujete jen jednu vlastnost.
* **Měna** ovlivňuje způsob výpočtu zisků - vždy kontrolujte měnu účtu.
* **Páka** určuje požadavky na marži - vyšší páka = méně potřebné marže.
* **Deadline/timeout** - Nezapomeňte nastavit vhodný deadline pro asynchronní volání.

---

## 🟢 Minimální úryvky

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Získání kompletního snímku účtu
summary = await account.account_summary()

print(f"Zůstatek: ${summary.account_balance:.2f}, "
      f"Vlastní kapitál: ${summary.account_equity:.2f}, "
      f"Páka: 1:{summary.account_leverage}")
```

```python
# Získání jediné vlastnosti - zůstatek účtu
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Zůstatek: ${balance:.2f}")
```

```python
# Získání páky účtu
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Páka: 1:{leverage}")
```

```python
# Získání měny účtu
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Měna: {currency}")
```

```python
# Kontrola stavu účtu
summary = await account.account_summary()

# Získání úrovně marže (account_summary marži nezahrnuje, je nutné samostatné volání)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Úroveň marže kritická!")
elif margin_level < 200:
    print("[WARNING] Nízká úroveň marže")
else:
    print("[OK] Zdravá úroveň marže")
```

```python
# Validace účtu před obchodováním
summary = await account.account_summary()

# Kontrola, zda je obchodování povoleno
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Obchodování je na tomto účtu zakázáno")

# Kontrola minimálního zůstatku
if summary.account_balance < 100:
    raise ValueError(f"Příliš nízký zůstatek: ${summary.account_balance:.2f}")

print(f"[OK] Účet připraven k obchodování")
print(f"   Zůstatek: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Páka: 1:{summary.account_leverage}")
```

```python
# Monitorování vlastního kapitálu účtu v reálném čase
async def monitor_equity(interval: float = 5.0):
    """Monitoruj vlastní kapitál každých N sekund"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Vlastní kapitál: ${summary.account_equity:,.2f} | "
              f"Plovoucí P-L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Získání všech detailů účtu pro logování
async def log_account_details():
    """Zaloguj kompletní informace o účtu"""
    summary = await account.account_summary()

    # Získání doplňkových informací o marži
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"DETAILY ÚČTU")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Jméno:          {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Režim:          {mode}")
    print(f"Měna:           {summary.account_currency}")
    print(f"Páka:           1:{summary.account_leverage}")
    print(f"")
    print(f"Zůstatek:       ${summary.account_balance:,.2f}")
    print(f"Vlastní kapitál:${summary.account_equity:,.2f}")
    print(f"Kredit:         ${summary.account_credit:,.2f}")
    print(f"Volná marže:    ${free_margin:,.2f}")
    print(f"Úroveň marže:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Viz také

* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - získání dat o symbolu/trhu
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - správa pozic a pokynů
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - zadávání a správa obchodů
