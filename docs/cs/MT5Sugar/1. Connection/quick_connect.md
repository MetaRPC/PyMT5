# Rychlé připojení k MT5 clusteru (`quick_connect`)

> **Sugar metoda:** Nejsnazší způsob připojení k serveru MT5 podle názvu clusteru.

**Informace o API:**

* **Metoda:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Vrací:** None (při selhání vyvolá výjimku)
* **Vrstva:** VYSOKÁ (MT5Sugar)

---

## Signatura metody

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Ano | - | Identifikátor MT5 clusteru (např. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Ne | `30` | Počet sekund čekání, než bude terminál připraven |
| `**kwargs` | - | Ne | - | Rezervováno pro dopředně kompatibilní možnosti připojení |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `None` | Při úspěchu nevrací nic, při selhání vyvolá výjimku |

**Vyvolává:**

- `RuntimeError`, pokud nejsou v MT5Account přístupné přihlašovací údaje
- `Exception`, pokud připojení ke clusteru selže

---

## 🏛️ Základy

**Co dělá:**

- Připojí se k serveru MT5 pomocí názvu clusteru
- Používá přihlašovací údaje z MT5Account
- Validuje spojení s terminálem
- Čeká až 30 sekund na připravenost terminálu
- Aktualizuje GUID relace ze serveru

**Klíčové chování:**

- Nejjednodušší metoda připojení (jen název clusteru)
- Interně používá connect_by_server_name
- Blokuje, dokud není terminál připraven nebo nenastane timeout
- Ideální pro opětovné připojení nebo přepínání účtů

---

## ⚡ Pod kapotou

```
MT5Sugar.quick_connect()
    ↓ validuje přihlašovací údaje
    ↓ volá
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ terminál MT5
    ↓ čeká na připravenost terminálu (timeout 30 s)
    ↓ aktualizuje GUID relace
```

**Řetězec volání:**

1. Sugar přistupuje k podkladovému MT5Account
2. Validuje existenci atributů user a password
3. Volá Account.connect_by_server_name() s názvem clusteru
4. Account odesílá gRPC požadavek ConnectEx do terminálu
5. Terminál validuje přihlašovací údaje a připojuje se
6. Čeká na terminal_is_alive s timeoutem 30 sekund
7. Aktualizuje GUID relace z odpovědi serveru
8. Při úspěchu vrací, jinak vyvolá výjimku

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Kdy použít

**Použijte `quick_connect()`, když:**

- Jde o první připojení k serveru MT5
- Se znovu připojujete po odpojení
- Přepínáte mezi demo/live clustery
- Chcete jednoduché připojení bez složitého nastavení

**Nepoužívejte, když:**

- Potřebujete vlastní parametry připojení
- Neznáte název clusteru
- Chcete neblokující připojení

---

## 🔗 Příklady

### Příklad 1: Základní připojení

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Vytvoření účtu s přihlašovacími údaji
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Připojení k demo clusteru FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Úspěšně připojeno")

    # Kontrola připojení
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Zůstatek: ${balance}")
```

### Příklad 2: Připojení s vlastním timeoutem

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Povolit až 60 sekund na připravenost terminálu
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Připojeno")
```

### Příklad 3: Automatické opětovné připojení při selhání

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
            print(f"Pokus o připojení {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Úspěšně připojeno")
            break

        except Exception as e:
            print(f"Pokus {attempt} selhal: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 sekund
                print(f"Opakování za {wait_time} sekund...")
                await asyncio.sleep(wait_time)
            else:
                print("Všechny pokusy o připojení selhaly")
                raise

    # Ověření připojení
    if await sugar.ping():
        print("Server odpovídá")
```

---

## Časté chyby

**Chyba 1: Nesprávný název clusteru**
```python
# CHYBA: Název clusteru neexistuje nebo obsahuje překlep
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Nesprávná pomlčka
except Exception as e:
    print(e)  # Připojení selhalo
```

**Řešení:** Použijte přesný název clusteru od brokera
```python
# Název clusteru najdete v dokumentaci svého brokera
await sugar.quick_connect("FxPro-MT5 Demo")  # Správně
```

**Chyba 2: Nenastavené přihlašovací údaje**
```python
# CHYBA: MT5Account vytvořen bez přihlašovacích údajů
account = MT5Account(id_=uuid4())  # Bez user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Řešení:** Vždy používejte create() s přihlašovacími údaji
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Chyba 3: Neošetřené selhání připojení**

```python
# Žádné ošetření chyb
await sugar.quick_connect("FxPro-MT5 Demo")
# Při selhání program spadne
```

**Řešení:** Zabalte do try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Připojeno")
except Exception as e:
    print(f"Připojení selhalo: {e}")
    # Ošetřete elegantně
```

---

## Tipy pro profíky

**Tip 1: Uložte název clusteru do konfigurace**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Tip 2: Ověřte připojení po připojení**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Ověřte kanál i server
assert sugar.is_connected(), "Kanál není připojen"
assert await sugar.ping(), "Server neodpovídá"

print("Plně připojeno a ověřeno")
```

**Tip 3: Přepínání mezi demo a live**
```python
# Připojení k demu
await sugar.quick_connect("FxPro-MT5 Demo")
print("Obchodování na DEMU")

# Později: přepnutí na live (pokud používáte jiný účet)
# Pozn.: Je třeba vytvořit nový MT5Account s live přihlašovacími údaji
# quick_connect() používá existující přihlašovací údaje
```

**Tip 4: Použijte context pro automatický úklid**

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

        # Provádějte obchodní operace
        balance = await sugar.get_balance()
        print(f"Zůstatek: ${balance}")

    finally:
        # Úklid, je-li potřeba
        print("Relace ukončena")
```

---

## 📚 Viz také

- [is_connected](is_connected.md) - Kontrola stavu připojení
- [ping](ping.md) - Test odezvy serveru
