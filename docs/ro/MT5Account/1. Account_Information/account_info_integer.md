# Citirea proprietăților întregi ale contului

> Trimite identificatorul unei proprietăți întregi pentru a-i citi valoarea din terminalul MT5.

**Date despre API:**

* **API de nivel jos:** `MT5Account.account_info_integer(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.AccountInformation`
* **Definiție Protobuf:** `AccountInfoInteger` (definit în `mt5-term-api-account-information.proto`)

### RPC

* **Serviciu:** `mt5_term_api.AccountInformation`
* **Metodă:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Client generat de nivel jos:** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Citește după identificator o proprietate întreagă a contului, cum ar fi numărul de conectare, levierul sau tipul contului.
* **De ce e utilă.** Verifici o setare individuală printr-un răspuns simplu.
* **Când o folosești.** Alege această metodă pentru o singură proprietate și `account_summary()` pentru mai multe valori.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* Citi numărul de conectare al contului.
* Verifica efectul de levier.
* Verifica dacă tranzacționarea este permisă, inclusiv pentru roboții Expert Advisor.
* Afla dacă folosești un cont demo, real sau de concurs.
* Citi numărul maxim de ordine în așteptare.
* Verifica modul de calcul al marjei.
* Verifica setările de închidere FIFO și de hedging.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [account_info_integer— cum funcționează](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Semnătura metodei

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Mesajul cererii:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Mesajul răspunsului:**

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

## 🔽 Parametri

| Parametru     | Tip                               | Descriere                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Identificatorul proprietății de citit |
| `deadline`    | `datetime` (opțional)             | Termen-limită pentru apelul gRPC (dată și oră în UTC)              |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii                           |

**Opțiuni pentru termenul-limită și anulare:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Cu termen-limită (recomandat)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Cu eveniment de anulare
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Fără termen-limită explicit (se aplică limita implicită, dacă există)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Rezultat

| Câmp              | Tip     | Tip în Python | Descriere                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Valoarea proprietății cerute      |

**Valoare returnată:** Metoda returnează direct `int` (extrasă din `AccountInfoIntegerData.requested_value`).

---

## 🧱 Enumerări din definițiile Protobuf

> **Notă:** Tabelele folosesc numele scurte ale constantelor pentru lizibilitate.
> În Python poți folosi atât forma completă, cât și forma scurtă:
>
> **Forma completă:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Forma scurtă:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Modulele Protobuf pentru Python acceptă ambele forme. Forma scurtă este mai concisă.

### `AccountInfoIntegerPropertyType`

Definiție în `mt5-term-api-account-information.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Numărul contului |
| `ACCOUNT_TRADE_MODE` | 1 | Tipul contului (demo, real sau concurs) |
| `ACCOUNT_LEVERAGE` | 2 | Efectul de levier al contului |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Numărul maxim de ordine active în așteptare |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Modul de exprimare a marjei minime admise |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Indică dacă tranzacționarea este permisă pe cont |
| `ACCOUNT_TRADE_EXPERT` | 6 | Indică dacă roboții Expert Advisor pot tranzacționa |
| `ACCOUNT_MARGIN_MODE` | 7 | Modul de calcul al marjei |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Numărul de zecimale pentru moneda contului |
| `ACCOUNT_FIFO_CLOSE` | 9 | Indică dacă pozițiile trebuie închise în ordinea deschiderii (FIFO) |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Indică dacă hedgingul este permis |

**Utilizare în Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Accesează constantele direct
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# Sau folosește numele complet al enumerării
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` gestionează erorile gRPC temporare și poate restabili conexiunea pentru apelurile MT5Account.
* **Limită de timp implicită:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Mai multe proprietăți:** Folosește `account_summary()` pentru a obține mai multe valori într-un singur apel.
* **Conectare:** Apelează `connect_by_host_port()` sau `connect_by_server_name()` înainte de a folosi metoda.
* **Valori logice:** Proprietăți precum `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE` și `HEDGE_ALLOWED` returnează 1 pentru adevărat și 0 pentru fals.
* **Concurență:** Metodele asincrone pot fi apelate concurent din mai multe sarcini `asyncio`.
* **UUID:** Dacă nu transmiți un UUID pentru instanța terminalului, serverul îl generează automat.
  Pentru a-l stabili explicit, de exemplu în scenarii cu fluxuri de date, transmite `id_=uuid4()` constructorului.

---

## 🔗 Exemple de utilizare

### 1) Citește levierul contului

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Creează instanța MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Conectează-te mai întâi
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Stabilește termenul-limită
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Citește efectul de levier
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Levierul contului: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Citește numărul contului

```python
async def get_account_login(account: MT5Account) -> int:
    """Citește numărul de conectare al contului."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Exemplu de utilizare:
login = await get_account_login(account)
print(f"Numărul contului: {login}")
```

### 3) Verifică dacă tranzacționarea este permisă

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Verifică dacă poți tranzacționa pe acest cont.

    Rezultat:
        True dacă tranzacționarea este permisă, False în caz contrar
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Returnează 1 pentru adevărat sau 0 pentru fals
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Tranzacționarea este permisă")
    else:
        print("[EROARE] Tranzacționarea este dezactivată")

    return is_allowed

# Exemplu de utilizare:
if await is_trading_allowed(account):
    # Plasează ordine
    pass
else:
    print("Tranzacționarea nu este permisă pe acest cont")
```

### 4) Verifică permisiunile roboților Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Verifică dacă roboții Expert Advisor au dreptul să tranzacționeze."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Exemplu de utilizare:
if await is_ea_allowed(account):
    print("[OK] Roboții Expert Advisor pot tranzacționa")
else:
    print("[EROARE] Tranzacționarea prin Expert Advisor este dezactivată")
```

### 5) Citește limita de ordine în așteptare

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Citește numărul maxim de ordine permise în așteptare."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Exemplu de utilizare:
max_orders = await get_max_pending_orders(account)
print(f"Număr maxim de ordine în așteptare: {max_orders}")

if max_orders == 0:
    print("[ATENȚIE] Contul nu are o limită de ordine în așteptare")
```

### 6) Verifică tipul contului (demo, real sau concurs)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Citește tipul contului.

    Rezultat:
        "DEMO", "CONCURS" sau "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Asociază codurile cu nume ușor de citit
    mode_map = {
        0: "DEMO",
        1: "CONCURS",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"NECUNOSCUT ({trade_mode})")
    print(f"Tipul contului: {mode_name}")

    return mode_name

# Exemplu de utilizare:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[ATENȚIE] Rulezi pe un cont demo")
elif account_type == "REAL":
    print("[CRITIC] Rulezi pe un cont real. Verifică ordinele înainte de a le trimite.")
```

### 7) Verifică setările pentru hedging

```python
async def check_hedging_settings(account: MT5Account):
    """Verifică dacă sunt permise hedgingul și închiderea FIFO."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Verifică dacă hedgingul este permis
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Verifică regula de închidere FIFO
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Setări de hedging:")
    print(f"  Hedging permis: {'Da' if hedge_allowed else 'Nu'}")
    print(f"  Închidere FIFO: {'Activată' if fifo_close else 'Dezactivată'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Exemplu de utilizare:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Poți deschide poziții opuse pe același instrument")
else:
    print("[INFO] Hedgingul este dezactivat. Contul folosește modul netting.")
```

---

## Situații frecvente

### Validarea contului înainte de tranzacționare

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Verifică dacă setările contului permit tranzacționarea.

    Rezultat:
        True dacă verificările permit tranzacționarea
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Verifică dacă tranzacționarea este permisă
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[EROARE] Tranzacționarea este dezactivată pe acest cont")
        return False

    # Verifică dacă levierul este valid
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[EROARE] Valoare nevalidă pentru levier")
        return False

    print(f"[OK] Contul a trecut verificările pentru tranzacționare (levier: 1:{leverage})")
    return True
```

### Verificarea tipului contului

```python
async def require_demo_account(account: MT5Account):
    """Verifică dacă scriptul rulează pe un cont demo."""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITIC] Scriptul necesită un cont demo. Codul tipului curent: {trade_mode}"
        )

    print("[OK] Scriptul rulează pe un cont demo")
```

---

## 📚 Vezi și

* [account_summary](./account_summary.md) - Citește datele principale într-un singur apel (recomandat)
* [account_info_double](./account_info_double.md) - Citește proprietăți ale contului de tip double
* [account_info_string](./account_info_string.md) - Citește proprietăți text ale contului
