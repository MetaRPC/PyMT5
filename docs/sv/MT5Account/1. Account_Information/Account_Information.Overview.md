# MT5Account - Kontoinformation - Översikt

> Kontots saldo, equity, marginal, hävstång, valuta och andra kontoegenskaper. Använd den här sidan för att välja rätt API för att komma åt kontots tillstånd.

## 📁 Vad som finns här

* **[account_summary](./account_summary.md)** - **all kontoinformation** på en gång (saldo, equity, hävstång, kredit, servertid, osv.). **REKOMMENDERAS**
* **[account_info_double](./account_info_double.md)** - **ett enskilt double-värde** från kontot (saldo, equity, marginal, vinst, kredit, marginalnivå, osv.).
* **[account_info_integer](./account_info_integer.md)** - **ett enskilt heltalsvärde** från kontot (login, hävstång, handelsläge, ordergräns, handel tillåten, osv.).
* **[account_info_string](./account_info_string.md)** - **ett enskilt strängvärde** från kontot (namn, server, valuta, företag).

---

## 📚 Steg-för-steg-handledningar

Vill du ha detaljerade förklaringar med en rad-för-rad-genomgång av koden? Kolla in dessa guider:

* **[account_summary - Så fungerar det](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Så fungerar det](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Så fungerar det](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Så fungerar det](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 I klartext

* **account_summary** - **allt-i-ett-lösningen** för en fullständig ögonblicksbild av kontot (saldo, equity, hävstång, valuta, osv.).
* **account_info_double** - hämta **en numerisk egenskap** när du bara behöver saldo eller marginal.
* **account_info_integer** - hämta **en heltalsegenskap** som login-nummer eller hävstång.
* **account_info_string** - hämta **en textegenskap** som kontonamn eller valuta.

> Tumregel: behöver du en **fullständig ögonblicksbild** - `account_summary()`; behöver du **ett specifikt värde** - `account_info_*` (double/integer/string).

---

## Snabbval

| Om du behöver                                        | Använd                    | Returnerar                 | Viktiga indata                      |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Fullständig ögonblicksbild av kontot (alla värden)   | `account_summary`         | AccountSummaryData         | *(ingen)*                           |
| Ett numeriskt värde (saldo, equity, marginal, osv.)  | `account_info_double`     | Ett enskilt `float`        | Egenskaps-enum (BALANCE, EQUITY, osv.) |
| Ett heltalsvärde (login, hävstång, osv.)             | `account_info_integer`    | Ett enskilt `int`          | Egenskaps-enum (LOGIN, LEVERAGE, osv.) |
| Ett textvärde (namn, valuta, server, osv.)           | `account_info_string`     | Ett enskilt `str`          | Egenskaps-enum (NAME, CURRENCY, osv.) |

---

## ℹ️ Korsreferenser & fallgropar

* **Marginalnivå** - använd `account_info_double(ACCOUNT_MARGIN_LEVEL)` för att få den i procent.
* **Fri marginal** - använd `account_info_double(ACCOUNT_MARGIN_FREE)` för tillgänglig marginal.
* **account_summary** innehåller grundläggande information (saldo, equity, hävstång); för marginal använd `account_info_double`.
* **account_info_***-metoderna är lättare om du bara behöver en egenskap.
* **Valuta** påverkar hur vinster beräknas - kontrollera alltid kontots valuta.
* **Hävstång** avgör marginalkraven - högre hävstång = mindre marginal behövs.
* **Deadline/timeout** - Kom ihåg att ange en lämplig deadline för asynkrona anrop.

---

## 🟢 Minimala kodexempel

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Hämta en fullständig ögonblicksbild av kontot
summary = await account.account_summary()

print(f"Saldo: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Hävstång: 1:{summary.account_leverage}")
```

```python
# Hämta en enskild egenskap - kontots saldo
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Saldo: ${balance:.2f}")
```

```python
# Hämta kontots hävstång
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Hävstång: 1:{leverage}")
```

```python
# Hämta kontots valuta
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Valuta: {currency}")
```

```python
# Kontrollera kontots hälsa
summary = await account.account_summary()

# Hämta marginalnivå (account_summary innehåller inte marginal, separat anrop krävs)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Marginalnivån är kritisk!")
elif margin_level < 200:
    print("[WARNING] Låg marginalnivå")
else:
    print("[OK] Sund marginalnivå")
```

```python
# Validera kontot före handel
summary = await account.account_summary()

# Kontrollera om handel är tillåten
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Handel är inaktiverad på detta konto")

# Kontrollera minimisaldo
if summary.account_balance < 100:
    raise ValueError(f"Saldot är för lågt: ${summary.account_balance:.2f}")

print(f"[OK] Kontot är redo för handel")
print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Hävstång: 1:{summary.account_leverage}")
```

```python
# Övervaka kontots equity i realtid
async def monitor_equity(interval: float = 5.0):
    """Övervaka equity var N:e sekund"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Flytande P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Hämta alla kontouppgifter för loggning
async def log_account_details():
    """Logga fullständig kontoinformation"""
    summary = await account.account_summary()

    # Hämta ytterligare marginalinformation
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "TÄVLING", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "OKÄND")

    print(f"{'='*60}")
    print(f"KONTOUPPGIFTER")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Namn:           {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Läge:           {mode}")
    print(f"Valuta:         {summary.account_currency}")
    print(f"Hävstång:       1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:          ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Kredit:         ${summary.account_credit:,.2f}")
    print(f"Fri marginal:   ${free_margin:,.2f}")
    print(f"Marginalnivå:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Se även

* **Symbolinformation:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - hämta symbol-/marknadsdata
* **Positioner & order:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - hantera positioner och order
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - lägg och hantera handel
