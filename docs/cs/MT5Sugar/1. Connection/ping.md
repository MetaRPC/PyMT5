# Ping serveru MT5 (`ping`)

> **Sugar metoda:** Testuje odezvu serveru pomocí odlehčeného požadavku.

**Informace o API:**

* **Metoda:** `sugar.ping(timeout: float = 5.0)`
* **Vrací:** `True`, pokud server odpoví, jinak `False`
* **Vrstva:** VYSOKÁ (MT5Sugar)

---

## Signatura metody

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Ne | `5.0` | Timeout v sekundách pro pokus o ping |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `bool` | `True`, pokud server odpoví v rámci timeoutu, jinak `False` |

---

## 🏛️ Základy

**Co dělá:**

- Odesílá odlehčený požadavek na server MT5
- Čeká na odpověď v rámci timeoutu
- Testuje skutečné zdraví serveru (ne jen stav kanálu)
- Při timeoutu nebo jakékoli chybě vrací False

**Klíčové chování:**

- Jako ping požadavek používá get_symbols_total()
- Výchozí timeout 5 sekund
- Zachytává TimeoutError i všechny výjimky
- Nemění žádný stav

---

## ⚡ Pod kapotou

```
MT5Sugar.ping()
    ↓ obaluje pomocí asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ volá
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ terminál MT5
```

**Řetězec volání:**

1. Sugar obaluje požadavek kontextem asyncio.timeout
2. Volá Service.get_symbols_total() s selected_only=True
3. Service předává dál na Account.symbols_total()
4. Account odesílá gRPC požadavek do terminálu
5. Pokud odpověď přijde v rámci timeoutu, vrací True
6. Při timeoutu nebo výjimce vrací False

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Kdy použít

**Použijte `ping()`, když:**

- Testujete skutečnou odezvu serveru
- Validujete připojení po timeoutu
- Provádíte kontroly zdraví v monitorovacích systémech
- Jste před kritickými operacemi

**Nepoužívejte, když:**

- Potřebujete pouze stav kanálu (použijte `is_connected()`)
- Provádíte skutečné operace (není třeba předem pingovat)
- Jde o vysokofrekvenční kontroly (příliš velká režie)

---

## 🔗 Příklady

### Příklad 1: Základní ping serveru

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

    # Ping serveru
    responsive = await sugar.ping()

    if responsive:
        print("Server odpovídá")
    else:
        print("Server neodpovídá")

# Výstup:
# Server odpovídá
```

### Příklad 2: Ping s vlastním timeoutem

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

    # Rychlý ping s timeoutem 2 sekundy
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Server odpověděl do 2 sekund")
    else:
        print("Server je pomalý nebo neodpovídá")
```

### Příklad 3: Sledování zdraví připojení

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
        # Kontrola kanálu i serveru
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Zdraví: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Zdraví: SELHÁNÍ ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Opětovné připojování...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Časté chyby

**Chyba 1: Použití pro každou operaci**
```python
# ŠPATNĚ: Pingování před každou operací
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Příliš velká režie!
```

**Řešení:** Pingujte pravidelně, ne před každou operací
```python
# Ping jednou na začátku
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Poté provádějte operace bez pingování
for _ in range(100):
    balance = await sugar.get_balance()
```

**Chyba 2: Příliš krátký timeout**
```python
# CHYBA: timeout 0.1 sekundy je příliš krátký
responsive = await sugar.ping(timeout=0.1)
# Může selhat i při dobrém připojení
```

**Řešení:** Použijte rozumný timeout (2-5 sekund)
```python
# Dejte dost času na síťový round-trip
responsive = await sugar.ping(timeout=3.0)
```

**Chyba 3: Neošetření výsledku False**
```python
# Žádná akce při selhání pingu
if not await sugar.ping():
    pass  # Co teď?
```

**Řešení:** Implementujte logiku obnovy
```python
if not await sugar.ping():
    print("Ping selhal - pokouším se o opětovné připojení")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Opětovné připojení selhalo: {e}")
```

---

## Tipy pro profíky

**Tip 1: Zkombinujte s is_connected pro úplnou kontrolu**

```python
# Kompletní kontrola připojení
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Rychlá kontrola kanálu
    server_ok = await sugar.ping()     # Skutečný test serveru

    return channel_ok and server_ok

# Použijte před kritickými operacemi
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Tip 2: Použijte postupné timeouty**
```python
# Nejprve zkuste rychlý ping, pak delší
async def smart_ping(sugar):
    # Rychlý pokus (1 sekunda)
    if await sugar.ping(timeout=1.0):
        return True

    # Pomalejší pokus (5 sekund)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Tip 3: Logujte latenci pingu**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: timeout")

    return responsive
```

---

## 📚 Viz také

- [is_connected](is_connected.md) - Kontrola stavu kanálu
- [quick_connect](quick_connect.md) - Připojení k MT5 clusteru
