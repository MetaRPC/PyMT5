# Sprawdzenie stanu połączenia (`is_connected`)

> **Metoda Sugar:** Sprawdza, czy połączenie gRPC z serwerem MT5 jest aktywne.

**Informacje o API:**

* **Metoda:** `sugar.is_connected()`
* **Zwraca:** `True`, jeśli połączono, `False` w przeciwnym razie
* **Warstwa:** WYSOKA (MT5Sugar)
* **Typ:** Metoda synchroniczna (bez async/await)

---

## Sygnatura metody

```python
def is_connected(self) -> bool
```

---

## 🔽 Parametry wejściowe

Brak

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `bool` | `True`, jeśli kanał gRPC jest w stanie READY lub IDLE, `False` w przeciwnym razie |

---

## 🏛️ Podstawy

**Co robi:**

- Sprawdza stan łączności kanału gRPC
- Zwraca True dla stanów READY lub IDLE
- Zwraca False, jeśli kanał jest niedostępny lub w stanie błędu
- Nie podejmuje próby połączenia (sprawdzenie nieblokujące)

**Kluczowe zachowania:**

- Metoda synchroniczna (bez await)
- Bezpieczna do wywołania w dowolnym momencie (przechwytuje wyjątki)
- Nie modyfikuje stanu połączenia
- Zwraca False przy dowolnym wyjątku

---

## ⚡ Pod maską

```
MT5Sugar.is_connected()
    ↓ uzyskuje dostęp do
MT5Service.get_account()
    ↓ sprawdza stan kanału
grpc.Channel.get_state(try_to_connect=False)
    ↓ zwraca
ChannelConnectivity enum (READY/IDLE/...)
```

**Łańcuch wywołań:**

1. Sugar uzyskuje dostęp do bazowego MT5Account z usługi
2. Sprawdza, czy konto ma atrybut channel
3. Wywołuje channel.get_state() z try_to_connect=False
4. Porównuje stan z READY lub IDLE
5. Zwraca True, jeśli połączono, w przeciwnym razie False
6. Przechwytuje wszystkie wyjątki i zwraca False

**Powiązane pliki:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Kiedy używać

**Używaj `is_connected()`, gdy:**

- Sprawdzasz połączenie przed operacjami
- Wdrażasz monitorowanie kondycji połączenia
- Walidujesz stan przed krytycznymi operacjami
- Budujesz logikę ponawiania połączenia

**Nie używaj, gdy:**

- Chcesz pingować serwer (użyj `ping()`)
- Musisz sprawdzić faktyczną responsywność serwera
- Chcesz nawiązać połączenie (użyj quick_connect())

---

## 🔗 Przykłady

### Przykład 1: Podstawowe sprawdzenie połączenia

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Utworzenie instancji MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Sprawdzenie połączenia (bez await - synchroniczne)
if sugar.is_connected():
    print("Połączono z serwerem MT5")
else:
    print("Brak połączenia")

# Output:
# Połączono z serwerem MT5
```

### Przykład 2: Operacje warunkowe

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Najpierw połączenie
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Sprawdzenie przed operacją
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
    else:
        print("Nie można pobrać salda - brak połączenia")
```

### Przykład 3: Pętla monitorowania połączenia

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Sprawdzanie połączenia co 10 sekund
    while True:
        if sugar.is_connected():
            print("Połączenie OK")
        else:
            print("Utracono połączenie - ponawianie...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Częste pułapki

**Pułapka 1: Mylenie z ping**
```python
# is_connected() sprawdza tylko stan kanału, nie kondycję serwera
if sugar.is_connected():
    # Kanał jest otwarty, ale serwer może nie odpowiadać
    pass
```

**Rozwiązanie:** Użyj ping() do faktycznego sprawdzenia kondycji serwera
```python
# Sprawdzenie stanu kanału
channel_ok = sugar.is_connected()

# Sprawdzenie responsywności serwera
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("W pełni połączony i responsywny")
```

**Pułapka 2: Użycie await (metoda jest synchroniczna)**
```python
# BŁĄD: is_connected() NIE jest asynchroniczne
connected = await sugar.is_connected()  # SyntaxError
```

**Rozwiązanie:** Wywołuj bez await
```python
# Poprawnie: wywołanie synchroniczne
connected = sugar.is_connected()
```

**Pułapka 3: Zakładanie, że False oznacza trwałą awarię**
```python
if not sugar.is_connected():
    print("Połączenie trwale utracone")
    # Niekoniecznie prawda - może po prostu się inicjalizuje
```

**Rozwiązanie:** Połącz z logiką ponawiania
```python
if not sugar.is_connected():
    print("Brak połączenia - próba połączenia")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Szybkie sprawdzenie wstępne**
```python
# Sprawdzenie przed krytycznymi operacjami
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Kontynuacja operacji
balance = await sugar.get_balance()
```

**Wskazówka 2: Użycie w asercji do debugowania**
```python
# Zapewnienie połączenia w testach
assert sugar.is_connected(), "Przed testem musi być połączenie"

# Uruchomienie operacji testowych
await sugar.buy_market(volume=0.01)
```

**Wskazówka 3: Logowanie zmian stanu połączenia**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Połączenie przywrócone")
        else:
            print("Utracono połączenie")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Zobacz także

- [ping](ping.md) - Testowanie responsywności serwera
- [quick_connect](quick_connect.md) - Łączenie z klastrem MT5
