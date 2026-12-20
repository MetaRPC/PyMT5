# Získání kompletního souhrnu účtu

> **Požadavek:** kompletní snímek účtu se **všemi základními vlastnostmi** v jediném volání (zůstatek, vlastní kapitál, páka, měna, čas serveru atd.).

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.account_summary(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **Proto definice:** `AccountSummary` (definováno v `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Metoda:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Nízkoúrovňový klient (generovaný):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získá kompletní snímek účtu se všemi základními vlastnostmi v jediném volání.
* **Proč to potřebujete.** Nejefektivnější způsob, jak získat více vlastností účtu (zůstatek, vlastní kapitál, páka atd.).
* **Kdy použít.** Použijte ji pro obecné informace o účtu. Metody `account_info_*` použijte pouze pro jednotlivé konkrétní vlastnosti.

---

## 🎯 Účel

Použijte ji k získání komplexních informací o účtu:

* **DOPORUČENÁ** metoda pro získání přehledu o účtu
* Získání zůstatku, vlastního kapitálu, kreditu v jediném volání
* Kontrola loginu, jména, serveru a společnosti účtu
* Získání páky a obchodního režimu (demo/real)
* Získání měny účtu
* Získání času serveru s posunem vůči UTC
* Efektivní - jeden round-trip místo více volání

---

## 📚 Návod

Pro detailní vysvětlení řádek po řádku s příklady viz:
**-> [account_summary - Jak to funguje](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Signatura metody

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Zpráva požadavku:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Zpráva odpovědi:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 Vstup

| Parametr      | Typ                     | Popis                                                   |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (volitelné)  | Deadline pro volání gRPC (datetime v UTC)              |
| `cancellation_event` | `asyncio.Event` (volitelné) | Event pro zrušení operace                        |

**Není vyžadováno property_id** - tato metoda vrací všechny dostupné vlastnosti.

**Možnosti deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. S deadline (doporučeno)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. S cancellation eventem
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Bez deadline (použije výchozí timeout, pokud je nakonfigurován)
summary = await account.account_summary()
```

---

## ⬆️ Výstup - `AccountSummaryData`

| Pole                                   | Typ                         | Typ v Pythonu | Popis                                                |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Číslo účtu                                           |
| `account_balance`                      | `double`                    | `float`     | Zůstatek účtu v měně vkladu                          |
| `account_equity`                       | `double`                    | `float`     | Vlastní kapitál účtu (zůstatek + plovoucí zisk/ztráta) |
| `account_user_name`                    | `string`                    | `str`       | Jméno majitele účtu                                  |
| `account_leverage`                     | `int64`                     | `int`       | Páka účtu (např. 100 pro 1:100)                     |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Obchodní režim: 0=DEMO, 1=CONTEST, 2=REAL           |
| `account_company_name`                 | `string`                    | `str`       | Název brokera/společnosti                           |
| `account_currency`                     | `string`                    | `str`       | Měna účtu (USD, EUR atd.)                            |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Aktuální čas serveru                                 |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Posun časového pásma serveru vůči UTC (v minutách)   |
| `account_credit`                       | `double`                    | `float`     | Kredit účtu v měně vkladu                            |
| `account_margin`                       | `double`                    | `float`     | Aktuálně použitá marže (měna vkladu)                 |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Posun časového pásma serveru vůči UTC (v sekundách)  |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Aktuální čas serveru v UTC                           |
| `account_margin_free`                  | `double`                    | `float`     | Dostupná volná marže (měna vkladu)                   |
| `account_margin_level`                 | `double`                    | `float`     | Úroveň marže v procentech                            |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Režim výpočtu marže                                  |
| `account_trade_allowed`                | `bool`                      | `bool`      | Zda je na účtu povoleno obchodování                  |
| `account_trade_expert`                 | `bool`                      | `bool`      | Zda je povoleno obchodování pomocí Expert Advisorů   |
| `terminal_connected`                   | `bool`                      | `bool`      | Zda je terminál připojen k serveru                   |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Zda je obchodování v terminálu povoleno              |

**Návratová hodnota:** Metoda vrací objekt `AccountSummaryData` se všemi poli přístupnými jako atributy.

---

## 🧱 Související enumy (z proto)

> **Poznámka:** Tabulky uvádějí zjednodušené názvy konstant pro lepší čitelnost.
> V Python kódu použijte plnou cestu enumu z modulu account_helper.

### `MrpcEnumAccountTradeMode`

Definováno v `mt5-term-api-account-helper.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Demo účet |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Contest účet |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Reálný účet |

**Použití v Pythonu:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Přístup ke konstantám
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Kontrola režimu účtu
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Reálný účet - buďte opatrní!")
```

---

## 🧩 Poznámky a tipy

* **DOPORUČENÁ metoda:** Toto je nejefektivnější způsob, jak získat informace o účtu - použijte ji místo více volání `account_info_*`.
* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, metoda bude čekat neomezeně dlouho (nebo do timeoutu serveru).
* **Vyžadováno připojení:** Před použitím této metody musíte zavolat `connect_by_host_port()` nebo `connect_by_server_name()`.
* **Zahrnuty informace o marži:** Tato metoda již vrací `account_margin`, `account_margin_free` a `account_margin_level` (plus `account_margin_mode`) — pro tyto hodnoty nejsou potřeba samostatná volání `account_info_double()`.
* **Čas serveru:** Pole `server_time` je protobuf Timestamp - převeďte pomocí `.ToDatetime()` nebo `.seconds`.

---

## 🔗 Příklady použití

### 1) Získání kompletního souhrnu účtu

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Vytvoření instance účtu
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Nejprve se připojte
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Nastavení deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Získání souhrnu
        summary = await account.account_summary(deadline=deadline)

        # Přístup k polím
        print(f"Souhrn účtu:")
        print(f"  Login: {summary.account_login}")
        print(f"  Jméno: {summary.account_user_name}")
        print(f"  Zůstatek: ${summary.account_balance:.2f}")
        print(f"  Vlastní kapitál: ${summary.account_equity:.2f}")
        print(f"  Kredit: ${summary.account_credit:.2f}")
        print(f"  Měna: {summary.account_currency}")
        print(f"  Páka: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Obchodní režim
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Režim: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Výpis naformátovaných informací o účtu

```python
async def print_account_info(account: MT5Account):
    """Vypiš pěkně naformátované informace o účtu"""
    summary = await account.account_summary()

    # Určení typu účtu
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Výpočet plovoucího P-L
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"INFORMACE O ÚČTU")
    print(f"{'='*60}")
    print(f"Účet:        #{summary.account_login} ({summary.account_user_name})")
    print(f"Typ:         {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Měna:        {summary.account_currency}")
    print(f"Páka:        1:{summary.account_leverage}")
    print(f"")
    print(f"Zůstatek:    ${summary.account_balance:,.2f}")
    print(f"Kredit:      ${summary.account_credit:,.2f}")
    print(f"Vlastní kap.:${summary.account_equity:,.2f}")
    print(f"Plovoucí:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Použití:
await print_account_info(account)
```

### 3) Kontrola stavu účtu

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Komplexní kontrola stavu účtu.

    Returns:
        Slovník s metrikami stavu a statusem
    """
    summary = await account.account_summary()

    # Výpočet metrik
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Určení stavu
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Vyhodnocení stavu
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"Stav účtu: {status}")
    print(f"  Zůstatek: ${balance:,.2f}")
    print(f"  Vlastní kapitál: ${equity:,.2f}")
    print(f"  P-L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Použití:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Účet vyžaduje pozornost!")
```

### 4) Získání času serveru

```python
async def get_server_time(account: MT5Account):
    """Získej čas serveru a informace o časovém pásmu"""
    summary = await account.account_summary()

    # Aktuální čas serveru v UTC (jednoznačný, s informací o časovém pásmu)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Posun časového pásma serveru vůči UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Lokální "nástěnný" čas serveru = čas serveru v UTC + posun
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Čas serveru (UTC): {server_utc}")
    print(f"Posun vůči UTC: {tz_offset_hours:+.1f} hodin")
    print(f"Lokální čas serveru: {server_local}")

    return server_utc

# Použití:
server_time = await get_server_time(account)
```

### 5) Validace účtu před obchodováním

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Validuj, že účet je připraven k obchodování.

    Returns:
        True, pokud účet projde všemi kontrolami
    """
    summary = await account.account_summary()

    # Kontrola 1: Minimální zůstatek
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Příliš nízký zůstatek: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Kontrola 2: Vlastní kapitál > Zůstatek (bez těžkých ztrát)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Těžké ztráty: ${pnl:.2f}")
        return False

    # Kontrola 3: Rozumná páka
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Neobvyklá páka: 1:{summary.account_leverage}")

    # Kontrola 4: Podporovaná měna
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Nepodporovaná měna: {summary.account_currency}")

    print(f"[OK] Validace účtu prošla:")
    print(f"   Zůstatek: ${summary.account_balance:.2f}")
    print(f"   Vlastní kapitál: ${summary.account_equity:.2f}")
    print(f"   Páka: 1:{summary.account_leverage}")

    return True

# Použití:
if await validate_for_trading(account):
    # Začít obchodovat
    pass
else:
    print("Na tomto účtu nelze obchodovat")
```

### 6) Logování zahájení session

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Zaloguj zahájení session s úplnými detaily účtu"""
    summary = await account.account_summary()

    # Nastavení logování
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Získání názvu režimu
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Logování informací o session
    logging.info("=" * 60)
    logging.info("OBCHODNÍ SESSION ZAHÁJENA")
    logging.info(f"Účet: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Režim: {mode}")
    logging.info(f"Zůstatek: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Páka: 1:{summary.account_leverage}")

    # Čas serveru
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Čas serveru: {server_time}")
    logging.info("=" * 60)

# Použití:
await log_session_start(account)
```

### 7) Monitorování vlastního kapitálu účtu

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Monitoruj změny vlastního kapitálu účtu.

    Args:
        account: instance MT5Account
        interval: Interval aktualizace v sekundách
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Výpočet změny
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Vlastní kapitál: ${equity:,.2f} | "
                      f"Plovoucí: ${floating:+,.2f} | "
                      f"Změna: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Vlastní kapitál: ${equity:,.2f} | "
                      f"Plovoucí: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Chyba: {e}")

        await asyncio.sleep(interval)

# Použití:
# await monitor_equity(account, interval=10.0)  # Aktualizace každých 10 sekund
```

### 8) Porovnání více účtů

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    Získej souhrny pro více účtů.

    Args:
        accounts: Seznam instancí MT5Account

    Returns:
        Seznam objektů AccountSummary
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # Výpis porovnání
    print("\nPorovnání účtů:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Použití:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Běžné vzory

### Kontrola inicializace účtu

```python
async def initialize_account(account: MT5Account):
    """Inicializuj a validuj připojení k účtu"""
    # Připojení
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Získání souhrnu pro ověření připojení
    summary = await account.account_summary()

    print(f"[OK] Připojeno k účtu #{summary.account_login}")
    print(f"   Zůstatek: ${summary.account_balance:.2f} {summary.account_currency}")

    # Vrácení souhrnu pro další použití
    return summary
```

### Posouzení rizika

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Posuď úroveň obchodního rizika"""
    summary = await account.account_summary()

    # Výpočet rizikových faktorů
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Skóre rizika
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Kontrola aktuálních ztrát
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Posouzení rizika: {risk}")
    print(f"  Páka: 1:{leverage}")
    print(f"  Zůstatek: ${balance:.2f}")
    print(f"  Vlastní kapitál: ${equity:.2f}")

    return risk
```

---

## 📚 Viz také

* [account_info_double](./account_info_double.md) - Získání konkrétních vlastností účtu typu double (marže atd.)
* [account_info_integer](./account_info_integer.md) - Získání konkrétních celočíselných vlastností účtu
* [account_info_string](./account_info_string.md) - Získání konkrétních řetězcových vlastností účtu
