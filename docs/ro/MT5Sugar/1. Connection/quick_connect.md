# Conectarea rapidă la un cluster MT5 (`quick_connect`)

> **Metodă MT5Sugar:** se conectează la serverul MT5 folosind numele clusterului.

**Informații despre API**

* **Metodă:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Rezultat:** `None` la succes. Dacă apelul eșuează, ridică o excepție.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Parametri

| Parametru | Tip | Obligatoriu | Valoare implicită | Descriere |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Da | — | Numele clusterului MT5, de exemplu `"FxPro-MT5 Demo"`. |
| `timeout_seconds` | `int` | Nu | `30` | Timpul maxim de așteptare ca terminalul să fie disponibil, în secunde. |
| `**kwargs` | — | Nu | — | Argumente suplimentare rezervate pentru utilizare viitoare. Implementarea curentă nu le transmite către MT5Account. |

---

## Valoare returnată

| Tip | Descriere |
|------|-------------|
| `None` | Apelul se încheie cu succes sau ridică o excepție dacă nu se poate conecta. |

**Excepții:**

- `RuntimeError` dacă datele de autentificare nu sunt accesibile în MT5Account.
- O excepție de conectare dacă accesul la cluster eșuează.

---

## 🏛️ Comportament

**Ce face metoda:**

- Deschide conexiunea folosind numele clusterului MT5.
- Folosește datele de autentificare din MT5Account.
- Solicită verificarea disponibilității terminalului.
- Așteaptă terminalul în limita `timeout_seconds`, implicit 30 de secunde.
- Actualizează identificatorul de sesiune pe baza răspunsului serverului.

**Caracteristici:**

- Numele clusterului este singurul argument obligatoriu al metodei.
- Apelează intern `connect_by_server_name()`.
- Apelul asincron se încheie când terminalul este disponibil sau când apare o eroare.
- Poate fi folosită și la reconectare, cu aceleași date de autentificare.

---

## ⚡ Implementare

```
MT5Sugar.quick_connect()
    ↓ verifică dacă are acces la datele de autentificare
    ↓ apelează
MT5Account.connect_by_server_name()
    ↓ trimite cererea gRPC
AccountHelperService.ConnectEx()
    ↓ terminalul MT5
    ↓ așteaptă disponibilitatea terminalului (implicit, 30 s)
    ↓ actualizează identificatorul de sesiune
```

**Ordinea apelurilor:**

1. MT5Sugar preia instanța MT5Account.
2. Verifică dacă sunt disponibile atributele `user` și `password`.
3. Apelează `MT5Account.connect_by_server_name()` cu numele clusterului.
4. MT5Account trimite cererea gRPC `ConnectEx`.
5. Terminalul validează datele de autentificare și stabilește conexiunea.
6. Apelul așteaptă ca terminalul să fie disponibil, în limita configurată.
7. Identificatorul de sesiune se actualizează pe baza răspunsului serverului.
8. Apelul se încheie cu succes sau ridică o excepție.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:340`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Când se folosește

**Folosește `quick_connect()` când:**

- Te conectezi pentru prima dată la serverul MT5.
- Restabilești o conexiune întreruptă.
- Alegi clusterul pentru datele de autentificare configurate.
- Ai nevoie de opțiunile implicite ale conexiunii.

**Alegerea parametrilor:**

- Pentru opțiuni specifice conexiunii, folosește direct `connect_by_server_name()`.
- Verifică numele exact al clusterului în informațiile furnizate de broker.
- Apelează metoda cu `await` într-o funcție asincronă.

---

## 🔗 Exemple

### Exemplul 1. Conectare de bază

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Creează instanța contului cu datele de autentificare
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Conectează-te la clusterul demo FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Conectare reușită")

    # Verifică starea canalului
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Sold: ${balance}")
```

### Exemplul 2. Conectare cu un termen de așteptare ales

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Așteaptă cel mult 60 de secunde ca terminalul să devină disponibil
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Conexiune stabilită")
```

### Exemplul 3. Reîncercarea după o eroare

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
            print(f"Încercarea de conectare {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Conectare reușită")
            break

        except Exception as e:
            print(f"Încercarea {attempt} a eșuat: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # Așteaptă două secunde, apoi patru
                print(f"Încercăm din nou peste {wait_time} secunde...")
                await asyncio.sleep(wait_time)
            else:
                print("Toate încercările de conectare au eșuat")
                raise

    # Confirmă că serverul răspunde
    if await sugar.ping():
        print("Serverul răspunde")
```

---

## Greșeli frecvente

**1. Numele de cluster scris greșit**
```python
# Exemplu de nume de cluster scris greșit
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Cratima înlocuiește spațiul
except Exception as e:
    print(f"Conectarea a eșuat: {e}")
```

Folosește numele exact dat de broker.
```python
# Verifică numele clusterului în documentația brokerului
await sugar.quick_connect("FxPro-MT5 Demo")  # Numele folosit în acest exemplu
```

**2. Lipsa datelor de autentificare**
```python
# Exemplu de instanță creată fără date de autentificare
from uuid import uuid4
account = MT5Account(id_=uuid4())  # Fără utilizator și parolă
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(f"Datele de autentificare nu sunt accesibile: {e}")
```

Creează instanța cu `create()` și furnizează datele de autentificare.
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**3. O eroare de conectare rămasă netratată**

```python
# Apel fără tratarea excepției
await sugar.quick_connect("FxPro-MT5 Demo")
# Dacă apelul eșuează, excepția se propagă
```

Tratează excepția într-un bloc `try`/`except`.
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Conexiune stabilită")
except Exception as e:
    print(f"Conectarea a eșuat: {e}")
    # Tratează eroarea conform logicii aplicației
```

---

## Recomandări de utilizare

**Păstrează numele clusterului în configurație**
```python
# Setările din config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# Apelul din main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Verifică dacă serverul răspunde după conectare**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Verifică starea canalului și răspunsul serverului
assert sugar.is_connected(), "Canalul gRPC nu este disponibil"
assert await sugar.ping(), "Serverul nu răspunde"

print("Conexiune stabilită și verificată")
```

**Folosește datele de autentificare pentru contul ales**
```python
# Conectează-te la clusterul demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Conectat la contul demo")

# Pentru un alt cont, creează o instanță MT5Account cu datele acelui cont.
# Creează MT5Service și MT5Sugar pentru noua instanță.
# quick_connect() folosește datele instanței curente.
```

**Închide conexiunea la terminarea sesiunii**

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

        # Citește soldul în cadrul sesiunii
        balance = await sugar.get_balance()
        print(f"Sold: ${balance}")

    finally:
        # Închide conexiunea și dacă operațiunea eșuează
        await service.disconnect()
        print("Sesiunea s-a încheiat")
```

---

## 📚 Vezi și

- [is_connected](is_connected.md) — citește starea canalului.
- [ping](ping.md) — verifică dacă serverul răspunde.
