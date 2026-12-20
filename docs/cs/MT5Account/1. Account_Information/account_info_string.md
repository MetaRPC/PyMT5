# Získání řetězcových vlastností účtu

> **Požadavek:** konkrétní vlastnost účtu řetězcového typu z terminálu **MT5** pomocí identifikátoru vlastnosti.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.account_info_string(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountInformation`
* **Proto definice:** `AccountInfoString` (definováno v `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Metoda:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Nízkoúrovňový klient (generovaný):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získá konkrétní vlastnost účtu řetězcového typu podle ID (jméno, server, měna, společnost).
* **Proč to potřebujete.** Získání jednotlivých textových vlastností účtu bez stahování všech dat. Užitečné pro logování a konfiguraci.
* **Kdy použít.** Pro více vlastností použijte `account_summary()`. Tuto metodu použijte pro dotazy na jednu vlastnost.

---

## 🎯 Účel

Použijte ji k dotazování na konkrétní řetězcové vlastnosti účtu:

* Získání jména majitele účtu
* Získání názvu obchodního serveru
* Získání měny účtu (USD, EUR atd.)
* Získání názvu brokera/společnosti
* Ověření připojení k serveru
* Logování detailů účtu

---

## 📚 Návod

Pro detailní vysvětlení řádek po řádku s příklady viz:
**-> [account_info_string - Jak to funguje](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Signatura metody

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Zpráva požadavku:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Zpráva odpovědi:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 Vstup

| Parametr      | Typ                               | Popis                                                   |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Identifikátor vlastnosti určující, kterou vlastnost získat |
| `deadline`    | `datetime` (volitelné)            | Deadline pro volání gRPC (datetime v UTC)              |
| `cancellation_event` | `asyncio.Event` (volitelné) | Event pro zrušení operace                               |

**Možnosti deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. S deadline (doporučeno)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. S cancellation eventem
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Bez deadline (použije výchozí timeout, pokud je nakonfigurován)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Výstup

| Pole              | Typ      | Typ v Pythonu | Popis                                            |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Hodnota požadované vlastnosti účtu               |

**Návratová hodnota:** Metoda přímo vrací `str` (extrahovaný z `AccountInfoStringData.requested_value`).

---

## 🧱 Související enumy (z proto)

> **Poznámka:** V Python kódu byste měli používat plnou cestu třídy enumu pro typovou bezpečnost a přehlednost:
>
> **Doporučeno:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Rovněž platné:** `account_info_pb2.ACCOUNT_CURRENCY` (přímý přístup)
>
> Doporučujeme **plný formát** pro lepší podporu v IDE a zamezení záměny mezi různými typy vlastností.

### `AccountInfoStringPropertyType`

Definováno v `mt5-term-api-account-information.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Jméno klienta |
| `ACCOUNT_SERVER` | 1 | Název obchodního serveru |
| `ACCOUNT_CURRENCY` | 2 | Měna účtu (USD, EUR atd.) |
| `ACCOUNT_COMPANY` | 3 | Název společnosti, která účet obsluhuje |

**Použití v Pythonu:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Doporučeno: použijte plnou cestu třídy enumu
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Rovněž platné: přímý přístup (ale méně přehledné)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Poznámky a tipy

* **Preferujte account_summary:** Pro více vlastností použijte místo toho `account_summary()`, abyste se vyhnuli opakovaným round-tripům.
* **Vyžadováno připojení:** Před použitím této metody musíte zavolat `connect_by_host_port()` nebo `connect_by_server_name()`.
* **Formát měny:** Měna se vrací jako třípísmenný kód (USD, EUR, GBP atd.).

---

## 🔗 Příklady použití

### 1) Získání měny účtu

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

        # Získání měny
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Měna účtu: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Získání jména majitele účtu

```python
async def get_account_name(account: MT5Account) -> str:
    """Získej jméno majitele účtu"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Použití:
name = await get_account_name(account)
print(f"Jméno účtu: {name}")
```

### 3) Získání názvu obchodního serveru

```python
async def get_server_name(account: MT5Account) -> str:
    """Získej název obchodního serveru"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Použití:
server = await get_server_name(account)
print(f"Obchodní server: {server}")
```

### 4) Získání názvu brokerské společnosti

```python
async def get_broker_name(account: MT5Account) -> str:
    """Získej název brokera/společnosti"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Použití:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Logování detailů účtu

```python
async def log_account_details(account: MT5Account):
    """Zaloguj všechny řetězcové vlastnosti účtu"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Získání všech řetězcových vlastností
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # Logování detailů
    print(f"=" * 50)
    print(f"Detaily účtu:")
    print(f"  Majitel: {name}")
    print(f"  Server: {server}")
    print(f"  Měna: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Použití:
await log_account_details(account)
```

### 6) Ověření připojení k serveru

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Ověř, že jsme připojeni k očekávanému serveru.

    Args:
        account: instance MT5Account
        expected_server: Očekávaný název serveru

    Returns:
        True, pokud jsme připojeni ke správnému serveru
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Připojeno k {server}, očekáváno {expected_server}")
        return False

    print(f"[OK] Potvrzeno: Připojeno k {server}")
    return True

# Použití:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Nesprávný server!")
```

### 7) Formátování podle měny

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Naformátuj zůstatek se symbolem měny účtu.

    Args:
        account: instance MT5Account
        balance: Částka zůstatku

    Returns:
        Naformátovaný řetězec zůstatku
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Mapování kódů měn na symboly
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # Formátování podle měny
    if currency == "JPY":
        # JPY nepoužívá desetinná místa
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Použití:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Zůstatek: {formatted}")  # Výstup: Zůstatek: $10000.50
```

### 8) Generování hlavičky session

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """Získej komplexní informace o session pro logování"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Získání všech řetězcových vlastností
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# Použití:
session = await get_session_info(account)
print(f"Session zahájena: {session.timestamp}")
print(f"Účet: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Měna: {session.currency}")
```

---

## Běžné vzory

### Identifikace účtu

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Vygeneruj unikátní identifikátor účtu pro logování.

    Returns:
        Řetězec identifikátoru: "jméno@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# Použití:
account_id = await get_account_identifier(account)
print(f"Obchoduje se jako: {account_id}")
# Výstup: Obchoduje se jako: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Validátor měny

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Validuj, že měna účtu je v seznamu povolených.

    Args:
        account: instance MT5Account
        allowed_currencies: Seznam povolených kódů měn (např. ["USD", "EUR"])

    Returns:
        True, pokud je měna povolena
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Měna {currency} není povolena. Povolené: {allowed_currencies}")
        return False

    print(f"[OK] Měna {currency} je platná")
    return True

# Použití:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Měna účtu není podporována")
```

### Kontrola prostředí serveru

```python
async def get_environment(account: MT5Account) -> str:
    """
    Urči prostředí (produkční/demo) podle názvu serveru.

    Returns:
        "PRODUCTION", "DEMO" nebo "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# Použití:
env = await get_environment(account)
print(f"Prostředí: {env}")

if env == "PRODUCTION":
    print("[WARNING] Obchodování na PRODUKČNÍM serveru!")
```

---

## 📚 Viz také

* [account_summary](./account_summary.md) - Získání všech vlastností účtu v jediném volání (DOPORUČENO)
* [account_info_double](./account_info_double.md) - Získání konkrétních vlastností účtu typu double
* [account_info_integer](./account_info_integer.md) - Získání konkrétních celočíselných vlastností účtu
