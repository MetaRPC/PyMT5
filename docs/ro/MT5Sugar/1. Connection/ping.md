# Verificarea răspunsului serverului MT5 (`ping`)

> **Metodă MT5Sugar:** trimite o cerere simplă pentru a verifica dacă serverul răspunde.

**Informații despre API**

* **Metodă:** `sugar.ping(timeout: float = 5.0)`
* **Rezultat:** `True` dacă cererea reușește în timpul alocat, `False` în caz contrar.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Parametri

| Parametru | Tip | Obligatoriu | Valoare implicită | Descriere |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Nu | `5.0` | Timpul maxim de așteptare pentru cerere, în secunde. |

---

## Valoare returnată

| Tip | Descriere |
|------|-------------|
| `bool` | `True` dacă cererea reușește înainte de expirarea termenului, `False` în caz contrar. |

---

## 🏛️ Comportament

**Ce face metoda:**

- Trimite o cerere simplă către serverul MT5.
- Așteaptă răspunsul în limita timpului configurat.
- Verifică dacă o cerere către server poate fi finalizată.
- Returnează `False` la expirarea termenului sau dacă apare o eroare.

**Caracteristici:**

- Folosește `get_symbols_total()` pentru cererea de verificare.
- Termenul implicit este de cinci secunde.
- Tratează expirarea termenului și erorile cererii.
- Cererea citește date, fără a modifica starea contului.

---

## ⚡ Implementare

```
MT5Sugar.ping()
    ↓ stabilește termenul prin asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ apelează
MT5Account.symbols_total()
    ↓ trimite cererea gRPC
MarketInfoService.SymbolsTotal()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar folosește `asyncio.timeout()` pentru a limita durata cererii.
2. Apelează `MT5Service.get_symbols_total()` cu `selected_only=True`.
3. MT5Service transmite apelul către `MT5Account.symbols_total()`.
4. MT5Account trimite cererea gRPC către terminal.
5. Dacă operațiunea reușește în timpul alocat, metoda returnează `True`.
6. La expirarea termenului sau la o eroare, returnează `False`.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:318`
- MT5Service: `src/pymt5/mt5_service.py:377`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Când se folosește

**Folosește `ping()` când:**

- Vrei să confirmi că serverul răspunde la o cerere.
- Verifici conexiunea după expirarea unei alte cereri.
- Implementezi verificări periodice ale conexiunii.
- Vrei să verifici disponibilitatea înaintea unei operațiuni importante.

**Costul verificării:**

- Dacă ai nevoie doar de starea canalului, apelează `is_connected()`.
- Fiecare `ping()` trimite o cerere RPC suplimentară.
- Alege frecvența verificărilor în funcție de cât de repede trebuie detectată o întrerupere.

---

## 🔗 Exemple

### Exemplul 1. Verificarea răspunsului serverului

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Verifică dacă serverul răspunde
    responsive = await sugar.ping()

    if responsive:
        print("Serverul răspunde")
    else:
        print("Verificarea serverului a eșuat")

# Exemplu de rezultat:
# Serverul răspunde
```

### Exemplul 2. Verificarea cu un termen de așteptare ales

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Așteaptă cel mult două secunde
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Serverul a răspuns în cel mult două secunde")
    else:
        print("Cererea a eșuat sau a depășit două secunde")
```

### Exemplul 3. Monitorizarea conexiunii

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Verifică starea canalului și răspunsul serverului
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Conexiune disponibilă")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Verificare eșuată ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Se încearcă reconectarea...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Greșeli frecvente

**1. Verificarea înaintea fiecărei operațiuni**
```python
# Fiecare verificare adaugă un apel RPC
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Pentru citiri repetate, costul verificărilor se acumulează
```

În acest caz, poți verifica serverul o dată la început.
```python
# Verifică dacă serverul răspunde înainte de serie
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Citește soldul fără verificări suplimentare între apeluri
for _ in range(100):
    balance = await sugar.get_balance()
```

**2. Alegerea unui termen prea scurt**
```python
# Un termen de 0,1 secunde poate fi prea scurt
responsive = await sugar.ping(timeout=0.1)
# Chiar și o conexiune funcțională poate depăși acest termen
```

Alege un termen potrivit latenței rețelei, de exemplu între două și cinci secunde.
```python
# Lasă timp pentru deplasarea cererii și a răspunsului
responsive = await sugar.ping(timeout=3.0)
```

**3. Ignorarea rezultatului `False`**
```python
# Verificarea a eșuat și ramura nu tratează rezultatul
if not await sugar.ping():
    pass  # Aici poți trata eșecul
```

Tratează eșecul în funcție de logica aplicației, de exemplu prin reconectare.
```python
if not await sugar.ping():
    print("Verificarea a eșuat. Se încearcă reconectarea...")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Reconectarea a eșuat: {e}")
```

---

## Recomandări de utilizare

**Combină verificarea canalului cu o cerere către server**

```python
# Citește starea canalului și verifică răspunsul serverului
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Verificare locală a canalului
    server_ok = await sugar.ping()     # Cerere către server

    return channel_ok and server_ok

# Verifică înainte de a citi soldul
if await is_fully_connected(sugar):
    await sugar.get_balance()
```

**Încearcă termene de așteptare progresive**
```python
# Încearcă întâi cu un termen scurt, apoi cu unul mai lung
async def smart_ping(sugar):
    # Prima încercare: o secundă
    if await sugar.ping(timeout=1.0):
        return True

    # A doua încercare: cinci secunde
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Jurnalizează durata cererii**
```python
import time

async def ping_with_latency(sugar):
    start = time.perf_counter()
    responsive = await sugar.ping()
    latency = (time.perf_counter() - start) * 1000  # Durata în milisecunde

    if responsive:
        print(f"Ping: {latency:.1f} ms")
    else:
        print("Ping: cererea a eșuat sau a expirat")

    return responsive
```

---

## 📚 Vezi și

- [is_connected](is_connected.md) — citește starea canalului.
- [quick_connect](quick_connect.md) — deschide conexiunea la clusterul MT5.
