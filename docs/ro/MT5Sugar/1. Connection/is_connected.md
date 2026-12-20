# Verificarea stării conexiunii (`is_connected`)

> **Metodă MT5Sugar:** verifică starea canalului gRPC folosit pentru conexiunea la serverul MT5.

**Informații despre API**

* **Metodă:** `sugar.is_connected()`
* **Rezultat:** `True` pentru `READY` sau `IDLE`, `False` în celelalte cazuri.
* **Nivel:** înalt (MT5Sugar).
* **Tip:** metodă sincronă, apelată fără `await`.

---

## Semnătura metodei

```python
def is_connected(self) -> bool
```

---

## 🔽 Parametri

Metoda nu primește parametri.

---

## Valoare returnată

| Tip | Descriere |
|------|-------------|
| `bool` | `True` dacă starea canalului gRPC este `READY` sau `IDLE`. În celelalte cazuri returnează `False`. |

---

## 🏛️ Comportament

**Ce verifică metoda:**

- Citește starea canalului gRPC.
- Returnează `True` pentru stările `READY` și `IDLE`.
- Returnează `False` dacă nu există canal sau dacă acesta este într-o altă stare.
- Citește starea fără să inițieze o conexiune.

**Caracteristici:**

- Se apelează sincron, fără `await`.
- Poate fi apelată și înainte de conectare.
- Păstrează starea curentă a canalului.
- Returnează `False` dacă verificarea ridică o excepție.

---

## ⚡ Implementare

```
MT5Sugar.is_connected()
    ↓ accesează contul
MT5Service.get_account()
    ↓ citește starea canalului
grpc.Channel.get_state(try_to_connect=False)
    ↓ returnează
O valoare ChannelConnectivity (READY, IDLE etc.)
```

**Ordinea apelurilor:**

1. MT5Sugar preia instanța MT5Account de la MT5Service.
2. Verifică dacă instanța are atributul `channel`.
3. Apelează `channel.get_state()` cu `try_to_connect=False`.
4. Compară starea cu `READY` și `IDLE`.
5. Returnează `True` dacă starea este una dintre cele două.
6. Dacă apare o excepție în timpul verificării, returnează `False`.

**Fișier relevant**
- MT5Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Când se folosește

**Folosește `is_connected()` când:**

- Verifici starea canalului înaintea unei operațiuni.
- Urmărești schimbările de stare ale canalului.
- Decizi dacă trebuie să verifici conexiunea înainte de a continua.
- Implementezi o logică de reconectare.

**Verificări și acțiuni conexe:**

- Pentru un răspuns efectiv de la server, apelează `ping()`.
- Un canal în starea `IDLE` poate trece verificarea fără ca serverul să fi răspuns la o cerere.
- Pentru a deschide conexiunea, apelează `quick_connect()`.

---

## 🔗 Exemple

### Exemplul 1. Verificarea stării canalului

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Creează instanța MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Citește starea canalului printr-un apel sincron
if sugar.is_connected():
    print("Canalul gRPC este în starea READY sau IDLE")
else:
    print("Canalul gRPC nu este disponibil")

# Exemplu de rezultat:
# Canalul gRPC este în starea READY sau IDLE
```

### Exemplul 2. Citirea soldului după verificare

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Conectează-te mai întâi
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Verifică starea canalului înainte de apel
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Sold: ${balance}")
    else:
        print("Soldul nu poate fi citit: canalul gRPC nu este disponibil")
```

### Exemplul 3. Monitorizarea conexiunii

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

    # Verifică starea canalului la fiecare 10 secunde
    while True:
        if sugar.is_connected():
            print("Canalul gRPC este disponibil")
        else:
            print("Canal indisponibil. Se încearcă reconectarea...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Greșeli frecvente

**1. Confundarea stării canalului cu răspunsul serverului**
```python
# is_connected() citește doar starea canalului
if sugar.is_connected():
    # Pentru răspunsul serverului este nevoie de o cerere
    pass
```

Pentru a verifica dacă serverul răspunde, apelează `ping()`.
```python
# Citește starea canalului
channel_ok = sugar.is_connected()

# Verifică dacă serverul răspunde
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Canal disponibil, iar serverul răspunde")
```

**2. Folosirea lui `await` cu o metodă sincronă**
```python
# Apel incorect: is_connected() returnează direct o valoare bool
connected = await sugar.is_connected()  # Ridică TypeError într-o funcție asincronă
```

Apelează metoda fără `await`.
```python
# Apel corect al metodei sincrone
connected = sugar.is_connected()
```

**3. Interpretarea lui `False` ca o eroare permanentă**
```python
if not sugar.is_connected():
    print("Canalul gRPC nu este încă disponibil")
    # Canalul poate fi încă în curs de inițializare
```

Dacă este cazul, încearcă reconectarea.
```python
if not sugar.is_connected():
    print("Canal indisponibil. Se încearcă conectarea...")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Recomandări de utilizare

**Verifică starea înaintea unui apel**
```python
# Verifică starea canalului înainte de citirea soldului
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Continuă cu citirea soldului
balance = await sugar.get_balance()
```

**Verifică precondiția într-un test**
```python
# Verifică dacă testul poate folosi canalul
assert sugar.is_connected(), "Canalul gRPC trebuie să fie disponibil înainte de test"

# Citește o valoare prin conexiunea de test
await sugar.get_balance()
```

**Jurnalizează schimbările de stare**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Canalul gRPC este din nou disponibil")
        else:
            print("Canalul gRPC a devenit indisponibil")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Vezi și

- [ping](ping.md) — verifică dacă serverul răspunde.
- [quick_connect](quick_connect.md) — deschide conexiunea la clusterul MT5.
