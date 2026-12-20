# Hämta heltals-egenskaper för kontot

> **Begäran:** en specifik kontoegenskap av typen heltal från **MT5**-terminalen med hjälp av egenskapsidentifieraren.

**API-information:**

* **Lågnivå-API:** `MT5Account.account_info_integer(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.AccountInformation`
* **Proto-definition:** `AccountInfoInteger` (definierad i `mt5-term-api-account-information.proto`)

### RPC

* **Tjänst:** `mt5_term_api.AccountInformation`
* **Metod:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Lågnivåklient (genererad):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta en specifik kontoegenskap av typen heltal via dess ID (login, hävstång, handelsläge, osv.).
* **Varför du behöver det.** Hämta enskilda kontoinställningar utan att hämta alla data. Användbart för konfigurationskontroller.
* **När du ska använda det.** Använd `account_summary()` för flera egenskaper. Använd den här metoden för frågor om en enskild egenskap.

---

## 🎯 Syfte

Använd den för att fråga efter specifika heltalsegenskaper för kontot:

* Hämta kontots login-nummer
* Kontrollera kontots hävstång
* Verifiera handelsbehörigheter (handel tillåten, expert tillåten)
* Kontrollera kontots handelsläge (demo/real/contest)
* Hämta maxgränsen för väntande order
* Verifiera marginalberäkningsläge
* Kontrollera FIFO-stängning och hedge-inställningar

---

## 📚 Handledning

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [account_info_integer - Så fungerar det](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Metodsignatur

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Begäranmeddelande:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter     | Typ                               | Beskrivning                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Egenskapsidentifierare som anger vilken egenskap som ska hämtas |
| `deadline`    | `datetime` (optional)             | Deadline för gRPC-anropet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event för att avbryta operationen                       |

**Deadline-alternativ:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Med deadline (rekommenderas)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Med avbrytningshändelse
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Ingen deadline (använder standard-timeout om konfigurerad)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Utdata

| Fält              | Typ     | Python-typ  | Beskrivning                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Värdet på den begärda kontoegenskapen            |

**Returvärde:** Metoden returnerar direkt `int` (extraherat från `AccountInfoIntegerData.requested_value`).

---

## 🧱 Relaterade enums (från proto)

> **Obs:** Tabellerna visar förenklade konstantnamn för läsbarhet.
> I Python-kod kan du använda antingen den fullständiga eller den korta formen:
>
> **Fullständigt format:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Kort format:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Båda formerna är giltiga i Python-protobuf. Vi rekommenderar det **korta formatet** för enkelhetens skull.

### `AccountInfoIntegerPropertyType`

Definierad i `mt5-term-api-account-information.proto`.

| Konstant | Värde | Beskrivning |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Kontonummer |
| `ACCOUNT_TRADE_MODE` | 1 | Kontots handelsläge (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Kontots hävstång |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Maximalt tillåtet antal aktiva väntande order |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Läge för inställning av lägsta tillåtna marginal |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Handel tillåten för det aktuella kontot |
| `ACCOUNT_TRADE_EXPERT` | 6 | Handel tillåten för en Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | Läge för marginalberäkning |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Antal decimaler för kontovalutan |
| `ACCOUNT_FIFO_CLOSE` | 9 | Flagga som anger att en position endast kan stängas enligt FIFO-regeln |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging är tillåten |

**Användning i Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Åtkomst till konstanterna direkt
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# eller använd det fullständiga enum-namnet
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Anmärkningar & tips

* **Automatisk återanslutning:** Alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout löper ut).
* **Föredra account_summary:** För flera egenskaper, använd `account_summary()` i stället för att undvika flera tur- och returanrop.
* **Anslutning krävs:** Du måste anropa `connect_by_host_port()` eller `connect_by_server_name()` innan du använder den här metoden.
* **Booleska värden:** Egenskaper som `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` returnerar 1 (true) eller 0 (false).
* **Trådsäkerhet:** Alla asynkrona metoder är säkra att anropa samtidigt från flera asyncio-tasks.
* **UUID-hantering:** Terminalinstansens UUID genereras automatiskt av servern om det inte anges. 
  För explicit kontroll (t.ex. i streaming-scenarier), skicka `id_=uuid4()` till konstruktorn.

---

## 🔗 Användningsexempel

### 1) Hämta kontots hävstång

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Skapa en kontoinstans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Anslut först
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Ange deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hämta hävstång
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Kontots hävstång: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hämta kontots login-nummer

```python
async def get_account_login(account: MT5Account) -> int:
    """Hämta kontots login-nummer"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Användning:
login = await get_account_login(account)
print(f"Kontots login: {login}")
```

### 3) Kontrollera om handel är tillåten

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Kontrollera om handel är tillåten för det här kontot.

    Returnerar:
        True om handel är tillåten, annars False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Returnerar 1 (true) eller 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Handel är tillåten")
    else:
        print("[ERROR] Handel är inaktiverad")

    return is_allowed

# Användning:
if await is_trading_allowed(account):
    # Lägg order
    pass
else:
    print("Kan inte handla på det här kontot")
```

### 4) Kontrollera behörigheter för Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Kontrollera om Expert Advisors får handla"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Användning:
if await is_ea_allowed(account):
    print("[OK] Expert Advisors kan handla")
else:
    print("[ERROR] Expert Advisors är inaktiverade")
```

### 5) Hämta maxgränsen för väntande order

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Hämta det maximalt tillåtna antalet väntande order"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Användning:
max_orders = await get_max_pending_orders(account)
print(f"Maximalt antal väntande order: {max_orders}")

if max_orders == 0:
    print("[WARNING] Ingen gräns för väntande order (eller obegränsat)")
```

### 6) Kontrollera kontotyp (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Hämta kontots handelsläge.

    Returnerar:
        "DEMO", "TÄVLING" eller "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Mappa till läsbara namn
    mode_map = {
        0: "DEMO",
        1: "TÄVLING",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"OKÄND ({trade_mode})")
    print(f"Kontotyp: {mode_name}")

    return mode_name

# Användning:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Körs på ett demokonto")
elif account_type == "REAL":
    print("[CRITICAL] Körs på ett riktigt konto - var försiktig!")
```

### 7) Kontrollera hedge-inställningar

```python
async def check_hedging_settings(account: MT5Account):
    """Kontrollera om hedging och FIFO-stängning är aktiverade"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Kontrollera om hedging är tillåten
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Kontrollera FIFO-stängningsregeln
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Hedge-inställningar:")
    print(f"  Hedging tillåten: {'Ja' if hedge_allowed else 'Nej'}")
    print(f"  FIFO-stängning: {'Aktiverad' if fifo_close else 'Inaktiverad'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Användning:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Kan öppna motsatta positioner på samma symbol")
else:
    print("[INFO] Kan inte hedga - endast netting-läge")
```

---

## Vanliga mönster

### Validering före handel

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Validera att kontot är redo för handel.

    Returnerar:
        True om kontot är redo för handel
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Kontrollera att handel är tillåten
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Handel är inaktiverad på det här kontot")
        return False

    # Kontrollera att hävstången är rimlig
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Ogiltig hävstångsinställning")
        return False

    print(f"[OK] Kontot är redo för handel (Hävstång: 1:{leverage})")
    return True
```

### Kontotypskontroll

```python
async def require_demo_account(account: MT5Account):
    """Säkerställ att vi körs på ett demokonto (säkerhetskontroll)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Det här skriptet kräver ett DEMO-konto! Aktuellt läge: {trade_mode}"
        )

    print("[OK] Bekräftat: Körs på ett DEMO-konto")
```

---

## 📚 Se även

* [account_summary](./account_summary.md) - Hämta alla kontoegenskaper i ett anrop (REKOMMENDERAS)
* [account_info_double](./account_info_double.md) - Hämta specifika double-kontoegenskaper
* [account_info_string](./account_info_string.md) - Hämta specifika sträng-kontoegenskaper
