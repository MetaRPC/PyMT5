# Citirea proprietăților numerice ale contului (double)

> Trimite identificatorul unei proprietăți de tip `double` pentru a-i citi valoarea din terminalul MT5.

**Date despre API:**

* **API de nivel jos:** `MT5Account.account_info_double(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.AccountInformation`
* **Definiție Protobuf:** `AccountInfoDouble` (definit în `mt5-term-api-account-information.proto`)

### RPC

* **Serviciu:** `mt5_term_api.AccountInformation`
* **Metodă:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Client generat de nivel jos:** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Citește după identificator o proprietate numerică a contului, cum ar fi soldul, capitalul propriu sau marja.
* **De ce e utilă.** Poți verifica direct valoarea care te interesează, printr-un răspuns simplu.
* **Când o folosești.** Alege această metodă pentru o singură proprietate și `account_summary()` pentru mai multe valori.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* Verifica soldul înainte de tranzacționare.
* Urmări marja utilizată și nivelul marjei.
* Verifica marja disponibilă.
* Urmări profitul sau pierderea nerealizată.
* Verifica pragurile de apel în marjă și de Stop Out.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [account_info_double— cum funcționează](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Semnătura metodei

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Mesajul cererii:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Mesajul răspunsului:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Parametri

| Parametru     | Tip                               | Descriere                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Identificatorul proprietății de citit |
| `deadline`    | `datetime` (opțional)             | Termen-limită pentru apelul gRPC (dată și oră în UTC)              |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii                           |

**Opțiuni pentru termenul-limită și anulare:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Cu termen-limită (recomandat)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Cu eveniment de anulare
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Ulterior: cancel_event.set()

# 3. Fără termen-limită explicit (se aplică limita implicită, dacă există)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Rezultat

| Câmp              | Tip       | Tip în Python | Descriere                                      |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Valoarea proprietății cerute      |

**Valoare returnată:** Metoda returnează direct `float` (extrasă din `AccountInfoDoubleData.requested_value`).

---

## 🧱 Enumerări din definițiile Protobuf

> **💡 Notă:** Tabelele folosesc numele scurte ale constantelor pentru lizibilitate.
> În Python poți folosi atât forma completă, cât și forma scurtă:
>
> **Forma completă:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Forma scurtă:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Modulele Protobuf pentru Python acceptă ambele forme. Forma scurtă este mai concisă.

### `AccountInfoDoublePropertyType`

Definiție în `mt5-term-api-account-information.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Soldul în moneda de depozit |
| `ACCOUNT_CREDIT` | 1 | Creditul în moneda de depozit |
| `ACCOUNT_PROFIT` | 2 | Profitul sau pierderea curentă, în moneda de depozit |
| `ACCOUNT_EQUITY` | 3 | Capitalul propriu în moneda de depozit |
| `ACCOUNT_MARGIN` | 4 | Marja utilizată, în moneda de depozit |
| `ACCOUNT_MARGIN_FREE` | 5 | Marja disponibilă, în moneda de depozit |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Nivelul marjei, în procente |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Pragul de apel în marjă, în procente sau în moneda de depozit |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Pragul de Stop Out, în procente sau în moneda de depozit |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Marja inițială rezervată pentru ordinele în așteptare |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Marja de menținere, adică valoarea minimă rezervată din capitalul propriu |
| `ACCOUNT_ASSETS` | 11 | Activele curente ale contului |
| `ACCOUNT_LIABILITIES` | 12 | Datoriile curente ale contului |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Suma blocată în prezent pentru comisioane |

**Utilizare în Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Accesează constantele direct
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# Sau folosește numele complet al enumerării
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` gestionează erorile gRPC temporare și poate restabili conexiunea pentru apelurile MT5Account.
* **Limită de timp implicită:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Praguri de marjă:** În funcție de cont, pragurile de apel în marjă și de Stop Out se exprimă în procente sau în moneda de depozit.
* **Concurență:** Metodele asincrone pot fi apelate concurent din mai multe sarcini `asyncio`.

---

## 🔗 Exemple de utilizare

### 1) Citește soldul contului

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

        # Citește soldul
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Soldul contului: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Citește capitalul propriu curent

```python
async def get_equity(account: MT5Account) -> float:
    """Citește capitalul propriu curent al contului."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Exemplu de utilizare:
equity = await get_equity(account)
print(f"Capital propriu curent: ${equity:.2f}")
```

### 3) Verifică nivelul marjei înainte de tranzacționare

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Verifică dacă nivelul marjei atinge pragul minim.

    Parametri:
        account: Instanța MT5Account
        min_level: Nivelul minim de marjă necesar (%)

    Rezultat:
        True dacă nivelul marjei este suficient

    Excepții:
        ValueError: Nivelul marjei este sub minimul necesar
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Nivelul marjei: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Nivelul marjei ({margin_level:.2f}%) este sub minimul de {min_level:.2f}%"
        )

    return True

# Exemplu de utilizare:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Nivelul marjei atinge pragul stabilit")
except ValueError as e:
    print(f"[EROARE] Verificarea marjei a eșuat: {e}")
```

### 4) Citește marja disponibilă

```python
async def get_free_margin(account: MT5Account) -> float:
    """Citește marja disponibilă."""
    # Fără termen-limită explicit; se aplică limita implicită
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Exemplu de utilizare:
free_margin = await get_free_margin(account)
print(f"Marjă disponibilă: ${free_margin:.2f}")
```

### 5) Urmărește profitul sau pierderea nerealizată

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Urmărește rezultatul nerealizat la fiecare N secunde."""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Rezultat nerealizat: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Eroare: {e}")

        await asyncio.sleep(interval)

# Exemplu de utilizare:
# await monitor_profit(account, interval=5.0)  # Actualizează la fiecare 5 secunde
```

### 6) Citește mai multe proprietăți pe rând

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Colectează datele despre marjă."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Citește marja utilizată
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Citește marja disponibilă
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Citește nivelul marjei
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Exemplu de utilizare:
info = await get_margin_info(account)
print(f"Date despre marjă:")
print(f"  Utilizată: ${info.used_margin:.2f}")
print(f"  Disponibilă: ${info.free_margin:.2f}")
print(f"  Nivel: {info.margin_level:.2f}%")

# Pentru mai puține apeluri, folosește account_summary()
# ca să obții toate aceste valori dintr-un singur răspuns
```

### 7) Anulează un apel printr-un eveniment

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Citește soldul cu posibilitatea de a anula cererea."""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operațiune anulată")
        raise

# Exemplu de utilizare:
cancel_event = asyncio.Event()

# Pornește operațiunea
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Anulează după o secundă
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Operațiune anulată de utilizator")
```

---

## 🔧 Situații frecvente

### Verificarea marjei disponibile înainte de tranzacționare

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Verifică dacă marja disponibilă acoperă operațiunea.

    Parametri:
        account: Instanța MT5Account
        required_margin: Marja necesară pentru tranzacție

    Rezultat:
        True dacă marja disponibilă este suficientă
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[EROARE] Marjă insuficientă: necesar ${required_margin:.2f}, disponibil ${free_margin:.2f}")
        return False

    print(f"[OK] Marjă suficientă: ${free_margin:.2f} disponibili")
    return True
```

### Avertismente în funcție de nivelul marjei

```python
async def check_margin_warning(account: MT5Account):
    """Verifică nivelul marjei și afișează un avertisment dacă este prea mic."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITIC] Nivelul marjei: {level:.2f}% — aproape de Stop Out")
    elif level < 200:
        print(f"[AVERTISMENT] Nivelul marjei: {level:.2f}% — zona de apel în marjă")
    elif level < 500:
        print(f"[ATENȚIE] Nivelul marjei: {level:.2f}% — urmărește evoluția")
    else:
        print(f"[OK] Nivelul marjei: {level:.2f}%")
```

### Verificarea stării contului

```python
async def check_account_health(account: MT5Account):
    """Evaluează starea contului pe baza indicatorilor principali."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Citește indicatorii principali
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Starea contului:")
    print(f"  Sold: ${balance:.2f}")
    print(f"  Capital propriu: ${equity:.2f}")
    print(f"  Rezultat nerealizat: ${profit:+.2f}")
    print(f"  Nivelul marjei: {margin_level:.2f}%")

    # Clasifică starea contului
    if margin_level > 500 and equity >= balance:
        print("  Stare: [BUNĂ]")
    elif margin_level > 200:
        print("  Stare: [MODERATĂ]")
    else:
        print("  Stare: [RISC RIDICAT]")
```

---

## 📚 Vezi și

* [account_summary](./account_summary.md) - Citește datele principale într-un singur apel (recomandat)
* [account_info_integer](./account_info_integer.md) - Citește proprietăți întregi ale contului
* [account_info_string](./account_info_string.md) - Citește proprietăți text ale contului
