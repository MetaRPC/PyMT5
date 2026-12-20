# Szybkie połączenie z klastrem MT5 (`quick_connect`)

> **Metoda Sugar:** Najprostszy sposób połączenia z serwerem MT5 przy użyciu nazwy klastra.

**Informacje o API:**

* **Metoda:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Zwraca:** None (zgłasza wyjątek przy niepowodzeniu)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślny | Opis |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Tak | - | Identyfikator klastra MT5 (np. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Nie | `30` | Liczba sekund oczekiwania na gotowość terminala |
| `**kwargs` | - | Nie | - | Zarezerwowane dla zgodnych w przyszłości opcji połączenia |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `None` | Nie zwraca nic przy powodzeniu, zgłasza wyjątek przy niepowodzeniu |

**Zgłasza:**

- `RuntimeError`, jeśli dane uwierzytelniające są niedostępne w MT5Account
- `Exception`, jeśli połączenie z klastrem się nie powiedzie

---

## 🏛️ Podstawy

**Co robi:**

- Łączy z serwerem MT5 przy użyciu nazwy klastra
- Używa danych uwierzytelniających z MT5Account
- Waliduje połączenie z terminalem
- Czeka do 30 sekund na gotowość terminala
- Aktualizuje GUID sesji z serwera

**Kluczowe zachowania:**

- Najprostsza metoda połączenia (tylko nazwa klastra)
- Wewnętrznie używa connect_by_server_name
- Blokuje do momentu gotowości terminala lub przekroczenia limitu czasu
- Idealna do ponownego łączenia lub przełączania kont

---

## ⚡ Pod maską

```
MT5Sugar.quick_connect()
    ↓ waliduje dane uwierzytelniające
    ↓ wywołuje
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ Terminal MT5
    ↓ czeka na gotowość terminala (limit czasu 30 s)
    ↓ aktualizuje GUID sesji
```

**Łańcuch wywołań:**

1. Sugar uzyskuje dostęp do bazowego MT5Account
2. Waliduje istnienie atrybutów user i password
3. Wywołuje Account.connect_by_server_name() z nazwą klastra
4. Account wysyła żądanie gRPC ConnectEx do terminala
5. Terminal waliduje dane uwierzytelniające i łączy się
6. Czeka na terminal_is_alive z limitem czasu 30 sekund
7. Aktualizuje GUID sesji z odpowiedzi serwera
8. Zwraca przy powodzeniu lub zgłasza wyjątek

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Kiedy używać

**Używaj `quick_connect()`, gdy:**

- Jest to pierwsze połączenie z serwerem MT5
- Ponownie łączysz się po rozłączeniu
- Przełączasz się między klastrami demo/live
- Chcesz proste połączenie bez złożonej konfiguracji

**Nie używaj, gdy:**

- Potrzebujesz niestandardowych parametrów połączenia
- Nie znasz nazwy klastra
- Chcesz połączenie nieblokujące

---

## 🔗 Przykłady

### Przykład 1: Podstawowe połączenie

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Utworzenie konta z danymi uwierzytelniającymi
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Połączenie z klastrem demo FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Połączono pomyślnie")

    # Sprawdzenie połączenia
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
```

### Przykład 2: Połączenie z własnym limitem czasu

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Dopuść do 60 sekund na gotowość terminala
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Połączono")
```

### Przykład 3: Automatyczne ponowne połączenie przy niepowodzeniu

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Próba połączenia {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Połączono pomyślnie")
            break

        except Exception as e:
            print(f"Próba {attempt} nieudana: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 sekund
                print(f"Ponawianie za {wait_time} sekund...")
                await asyncio.sleep(wait_time)
            else:
                print("Wszystkie próby połączenia nieudane")
                raise

    # Weryfikacja połączenia
    if await sugar.ping():
        print("Serwer jest responsywny")
```

---

## Częste pułapki

**Pułapka 1: Błędna nazwa klastra**
```python
# BŁĄD: Nazwa klastra nie istnieje lub literówka
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Błędny łącznik
except Exception as e:
    print(e)  # Połączenie nieudane
```

**Rozwiązanie:** Użyj dokładnej nazwy klastra od brokera
```python
# Pobierz nazwę klastra z dokumentacji swojego brokera
await sugar.quick_connect("FxPro-MT5 Demo")  # Poprawnie
```

**Pułapka 2: Nieustawione dane uwierzytelniające**
```python
# BŁĄD: MT5Account utworzone bez danych uwierzytelniających
account = MT5Account(id_=uuid4())  # Brak user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Rozwiązanie:** Zawsze używaj create() z danymi uwierzytelniającymi
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Pułapka 3: Nieobsłużenie niepowodzenia połączenia**

```python
# Brak obsługi błędów
await sugar.quick_connect("FxPro-MT5 Demo")
# Jeśli się nie powiedzie, program ulega awarii
```

**Rozwiązanie:** Opakuj w try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Połączono")
except Exception as e:
    print(f"Połączenie nieudane: {e}")
    # Obsłuż elegancko
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Przechowuj nazwę klastra w konfiguracji**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Wskazówka 2: Zweryfikuj połączenie po połączeniu**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Zweryfikuj zarówno kanał, jak i serwer
assert sugar.is_connected(), "Kanał nie jest połączony"
assert await sugar.ping(), "Serwer nie odpowiada"

print("W pełni połączony i zweryfikowany")
```

**Wskazówka 3: Przełączanie między demo a live**
```python
# Połączenie z demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Handel na DEMO")

# Później: przełączenie na live (jeśli używasz innego konta)
# Uwaga: Trzeba utworzyć nowe MT5Account z danymi uwierzytelniającymi live
# quick_connect() używa istniejących danych uwierzytelniających
```

**Wskazówka 4: Użyj kontekstu do automatycznego sprzątania**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Wykonaj operacje handlowe
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    finally:
        # Sprzątanie w razie potrzeby
        print("Sesja zakończona")
```

---

## 📚 Zobacz także

- [is_connected](is_connected.md) - Sprawdzenie stanu połączenia
- [ping](ping.md) - Testowanie responsywności serwera
