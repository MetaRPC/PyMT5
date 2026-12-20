# Kontrola stavu připojení (`is_connected`)

> **Sugar metoda:** Zjišťuje, zda je gRPC připojení k serveru MT5 aktivní.

**Informace o API:**

* **Metoda:** `sugar.is_connected()`
* **Vrací:** `True`, pokud je připojeno, jinak `False`
* **Vrstva:** VYSOKÁ (MT5Sugar)
* **Typ:** Synchronní metoda (bez async/await)

---

## Signatura metody

```python
def is_connected(self) -> bool
```

---

## 🔽 Vstupní parametry

Žádné

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `bool` | `True`, pokud je gRPC kanál ve stavu READY nebo IDLE, jinak `False` |

---

## 🏛️ Základy

**Co dělá:**

- Kontroluje stav konektivity gRPC kanálu
- Vrací True pro stavy READY nebo IDLE
- Vrací False, pokud je kanál nedostupný nebo v chybovém stavu
- Nepokouší se o připojení (neblokující kontrola)

**Klíčové chování:**

- Synchronní metoda (není třeba await)
- Lze bezpečně volat kdykoli (zachytává výjimky)
- Nemění stav připojení
- Při jakékoli výjimce vrací False

---

## ⚡ Pod kapotou

```
MT5Sugar.is_connected()
    ↓ přistupuje k
MT5Service.get_account()
    ↓ kontroluje stav kanálu
grpc.Channel.get_state(try_to_connect=False)
    ↓ vrací
ChannelConnectivity enum (READY/IDLE/...)
```

**Řetězec volání:**

1. Sugar přistupuje k podkladovému MT5Account ze service
2. Kontroluje, zda má account atribut channel
3. Volá channel.get_state() s try_to_connect=False
4. Porovnává stav se stavy READY nebo IDLE
5. Vrací True, pokud je připojeno, jinak False
6. Zachytává všechny výjimky a vrací False

**Související soubory:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Kdy použít

**Použijte `is_connected()`, když:**

- Kontrolujete připojení před operacemi
- Implementujete sledování stavu připojení
- Validujete stav před kritickými operacemi
- Vytváříte logiku opětovného připojení

**Nepoužívejte, když:**

- Chcete pingnout server (použijte `ping()`)
- Potřebujete otestovat skutečnou odezvu serveru
- Chcete navázat připojení (použijte quick_connect())

---

## 🔗 Příklady

### Příklad 1: Základní kontrola připojení

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Vytvoření instance MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Kontrola připojení (není třeba await - synchronní)
if sugar.is_connected():
    print("Připojeno k serveru MT5")
else:
    print("Nepřipojeno")

# Výstup:
# Připojeno k serveru MT5
```

### Příklad 2: Podmíněné operace

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Nejprve připojení
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Kontrola před operací
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Zůstatek: ${balance}")
    else:
        print("Nelze získat zůstatek - nepřipojeno")
```

### Příklad 3: Smyčka pro sledování připojení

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

    # Sledování připojení každých 10 sekund
    while True:
        if sugar.is_connected():
            print("Připojení OK")
        else:
            print("Připojení ztraceno - opětovné připojování...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Časté chyby

**Chyba 1: Záměna s ping**
```python
# is_connected() kontroluje pouze stav kanálu, ne zdraví serveru
if sugar.is_connected():
    # Kanál je otevřený, ale server nemusí odpovídat
    pass
```

**Řešení:** Pro skutečnou kontrolu zdraví serveru použijte ping()
```python
# Kontrola stavu kanálu
channel_ok = sugar.is_connected()

# Kontrola odezvy serveru
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Plně připojeno a odpovídá")
```

**Chyba 2: Použití await (metoda je synchronní)**
```python
# CHYBA: is_connected() NENÍ async
connected = await sugar.is_connected()  # SyntaxError
```

**Řešení:** Volejte bez await
```python
# Správně: synchronní volání
connected = sugar.is_connected()
```

**Chyba 3: Předpoklad, že False znamená trvalé selhání**
```python
if not sugar.is_connected():
    print("Připojení trvale ztraceno")
    # Nemusí to být pravda - může se jen inicializovat
```

**Řešení:** Zkombinujte s logikou opakování
```python
if not sugar.is_connected():
    print("Nepřipojeno - pokouším se připojit")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Tipy pro profíky

**Tip 1: Rychlá předletová kontrola**
```python
# Kontrola před kritickými operacemi
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Pokračujte v operacích
balance = await sugar.get_balance()
```

**Tip 2: Použití v assertu pro ladění**
```python
# Zajištění připojení v testech
assert sugar.is_connected(), "Před testem musí být připojeno"

# Spuštění testovacích operací
await sugar.buy_market(volume=0.01)
```

**Tip 3: Logování změn stavu připojení**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Připojení obnoveno")
        else:
            print("Připojení ztraceno")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Viz také

- [ping](ping.md) - Test odezvy serveru
- [quick_connect](quick_connect.md) - Připojení k MT5 clusteru
