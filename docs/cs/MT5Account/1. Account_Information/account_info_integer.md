# Získání celočíselných vlastností účtu

> **Požadavek:** konkrétní vlastnost účtu celočíselného typu z terminálu **MT5** pomocí identifikátoru vlastnosti.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.account_info_integer(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountInformation`
* **Proto definice:** `AccountInfoInteger` (definováno v `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Metoda:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Nízkoúrovňový klient (generovaný):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získá konkrétní vlastnost účtu celočíselného typu podle ID (login, páka, obchodní režim atd.).
* **Proč to potřebujete.** Získání jednotlivých nastavení účtu bez stahování všech dat. Užitečné pro kontroly konfigurace.
* **Kdy použít.** Pro více vlastností použijte `account_summary()`. Tuto metodu použijte pro dotazy na jednu vlastnost.

---

## 🎯 Účel

Použijte ji k dotazování na konkrétní celočíselné vlastnosti účtu:

* Získání čísla loginu účtu
* Kontrola páky účtu
* Ověření oprávnění k obchodování (povolené obchodování, povolení expertů)
* Kontrola obchodního režimu účtu (demo/real/contest)
* Získání maximálního limitu čekajících pokynů
* Ověření režimu výpočtu marže
* Kontrola nastavení FIFO close a hedge

---

## 📚 Návod

Pro detailní vysvětlení řádek po řádku s příklady viz:
**-> [account_info_integer - Jak to funguje](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Signatura metody

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Zpráva požadavku:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Zpráva odpovědi:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 Vstup

| Parametr      | Typ                               | Popis                                                   |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Identifikátor vlastnosti určující, kterou vlastnost získat |
| `deadline`    | `datetime` (volitelné)            | Deadline pro volání gRPC (datetime v UTC)              |
| `cancellation_event` | `asyncio.Event` (volitelné) | Event pro zrušení operace                               |

**Možnosti deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. S deadline (doporučeno)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. S cancellation eventem
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Bez deadline (použije výchozí timeout, pokud je nakonfigurován)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Výstup

| Pole              | Typ     | Typ v Pythonu | Popis                                            |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Hodnota požadované vlastnosti účtu               |

**Návratová hodnota:** Metoda přímo vrací `int` (extrahovaný z `AccountInfoIntegerData.requested_value`).

---

## 🧱 Související enumy (z proto)

> **Poznámka:** Tabulky uvádějí zjednodušené názvy konstant pro lepší čitelnost.
> V Python kódu můžete použít buď plný, nebo zkrácený tvar:
>
> **Plný formát:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Zkrácený formát:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Oba tvary jsou v Python protobuf platné. Pro jednoduchost doporučujeme **zkrácený formát**.

### `AccountInfoIntegerPropertyType`

Definováno v `mt5-term-api-account-information.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Číslo účtu |
| `ACCOUNT_TRADE_MODE` | 1 | Obchodní režim účtu (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Páka účtu |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Maximální povolený počet aktivních čekajících pokynů |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Režim nastavení minimální povolené marže |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Povolené obchodování pro aktuální účet |
| `ACCOUNT_TRADE_EXPERT` | 6 | Povolené obchodování pro Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | Režim výpočtu marže |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Počet číslic za desetinnou čárkou pro měnu účtu |
| `ACCOUNT_FIFO_CLOSE` | 9 | Příznak, že pozici lze uzavřít pouze podle pravidla FIFO |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging je povolen |

**Použití v Pythonu:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Přímý přístup ke konstantám
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# nebo použijte plný název enumu
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, metoda bude čekat neomezeně dlouho (nebo do timeoutu serveru).
* **Preferujte account_summary:** Pro více vlastností použijte místo toho `account_summary()`, abyste se vyhnuli opakovaným round-tripům.
* **Vyžadováno připojení:** Před použitím této metody musíte zavolat `connect_by_host_port()` nebo `connect_by_server_name()`.
* **Booleovské hodnoty:** Vlastnosti jako `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` vracejí 1 (true) nebo 0 (false).
* **Thread safety:** Všechny asynchronní metody lze bezpečně volat souběžně z více asyncio tasků.
* **Zpracování UUID:** UUID instance terminálu je automaticky generováno serverem, pokud není zadáno.
  Pro explicitní kontrolu (např. ve streamovacích scénářích) předejte konstruktoru `id_=uuid4()`.

---

## 🔗 Příklady použití

### 1) Získání páky účtu

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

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

        # Získání páky
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Páka účtu: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Získání čísla loginu účtu

```python
async def get_account_login(account: MT5Account) -> int:
    """Získej číslo loginu účtu"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Použití:
login = await get_account_login(account)
print(f"Login účtu: {login}")
```

### 3) Kontrola, zda je obchodování povoleno

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Zkontroluj, zda je pro tento účet povoleno obchodování.

    Returns:
        True, pokud je obchodování povoleno, jinak False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Vrací 1 (true) nebo 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Obchodování je povoleno")
    else:
        print("[ERROR] Obchodování je zakázáno")

    return is_allowed

# Použití:
if await is_trading_allowed(account):
    # Zadávání pokynů
    pass
else:
    print("Na tomto účtu nelze obchodovat")
```

### 4) Kontrola oprávnění Expert Advisorů

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Zkontroluj, zda smějí Expert Advisory obchodovat"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Použití:
if await is_ea_allowed(account):
    print("[OK] Expert Advisory mohou obchodovat")
else:
    print("[ERROR] Expert Advisory jsou zakázány")
```

### 5) Získání maximálního limitu čekajících pokynů

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Získej maximální povolený počet čekajících pokynů"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Použití:
max_orders = await get_max_pending_orders(account)
print(f"Maximální počet čekajících pokynů: {max_orders}")

if max_orders == 0:
    print("[WARNING] Žádný limit na čekající pokyny (nebo neomezeně)")
```

### 6) Kontrola typu účtu (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Získej obchodní režim účtu.

    Returns:
        "DEMO", "CONTEST" nebo "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Mapování na čitelné názvy
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Typ účtu: {mode_name}")

    return mode_name

# Použití:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Běží na demo účtu")
elif account_type == "REAL":
    print("[CRITICAL] Běží na reálném účtu - buďte opatrní!")
```

### 7) Kontrola nastavení hedgingu

```python
async def check_hedging_settings(account: MT5Account):
    """Zkontroluj, zda jsou povoleny hedging a FIFO close"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Kontrola, zda je hedging povolen
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Kontrola pravidla FIFO close
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Nastavení hedgingu:")
    print(f"  Hedging povolen: {'Ano' if hedge_allowed else 'Ne'}")
    print(f"  FIFO close: {'Povoleno' if fifo_close else 'Zakázáno'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Použití:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Lze otevírat opačné pozice na stejném symbolu")
else:
    print("[INFO] Hedging nelze - pouze netting režim")
```

---

## Běžné vzory

### Validace před obchodem

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Validuj, že účet je připraven k obchodování.

    Returns:
        True, pokud je účet připraven k obchodování
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Kontrola, zda je obchodování povoleno
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Obchodování je na tomto účtu zakázáno")
        return False

    # Kontrola, zda je páka rozumná
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Neplatné nastavení páky")
        return False

    print(f"[OK] Účet připraven k obchodování (Páka: 1:{leverage})")
    return True
```

### Kontrola typu účtu

```python
async def require_demo_account(account: MT5Account):
    """Zajisti, že běžíme na demo účtu (bezpečnostní kontrola)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Tento skript vyžaduje DEMO účet! Aktuální režim: {trade_mode}"
        )

    print("[OK] Potvrzeno: Běží na DEMO účtu")
```

---

## 📚 Viz také

* [account_summary](./account_summary.md) - Získání všech vlastností účtu v jediném volání (DOPORUČENO)
* [account_info_double](./account_info_double.md) - Získání konkrétních vlastností účtu typu double
* [account_info_string](./account_info_string.md) - Získání konkrétních řetězcových vlastností účtu
