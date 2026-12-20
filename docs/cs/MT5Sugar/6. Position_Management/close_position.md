# Úplné uzavření pozice (`close_position`)

> **Sugar metoda:** Uzavře otevřenou pozici podle čísla ticketu jedním voláním.

**Informace o API:**

* **Metoda:** `sugar.close_position(ticket: int)`
* **Vrací:** `True` při úspěšném uzavření, jinak `False`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ano | - | Číslo ticketu pozice, která se má uzavřít |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `bool` | `True` pokud byla pozice uzavřena (return_code == 10009), jinak `False` |

---

## 🏛️ Základy

**Co dělá:**

- Uzavře celou pozici podle čísla ticketu
- Automaticky vytvoří opačný tržní pokyn (BUY→SELL, SELL→BUY)
- Vrací logický stav úspěchu
- Ověřuje návratový kód z terminálu

**Klíčové chování:**

- BUY pozice se uzavírají pomocí SELL za cenu BID
- SELL pozice se uzavírají pomocí BUY za cenu ASK
- Vrací False, pokud se uzavření nezdařilo (bez výjimky)
- Při úspěchu je pozice z terminálu odstraněna

---

## ⚡ Pod kapotou

```
MT5Sugar.close_position()
    ↓ sestaví OrderCloseRequest
MT5Service.close_order()
    ↓ volá
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar vytvoří OrderCloseRequest s ticketem
2. Sugar zavolá Service.close_order()
3. Service předá volání Account.order_close()
4. Account odešle gRPC požadavek do terminálu
5. Terminál vytvoří opačný tržní pokyn k uzavření pozice
6. Sugar zkontroluje return_code == 10009 (TRADE_RETCODE_DONE)
7. Při úspěchu vrátí True, při selhání False

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Kdy použít

**Použijte `close_position()`, když:**

- Potřebujete pozici zcela opustit
- Ručně vybíráte zisk nebo omezujete ztráty
- Jde o nouzové uzavření pozice
- Uklízíte na konci obchodní seance

**Nepoužívejte, když:**

- Chcete částečné uzavření (použijte `close_position_partial()`)
- Chcete uzavřít všechny pozice (použijte `close_all_positions()`)
- Pozice je již uzavřena

---

## 🔗 Příklady

### Příklad 1: Základní uzavření pozice

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít pozici
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Pozice otevřena: #{ticket}")

    # Uzavřít pozici
    success = await sugar.close_position(ticket)

    if success:
        print(f"Pozice #{ticket} úspěšně uzavřena")
    else:
        print(f"Nepodařilo se uzavřít pozici #{ticket}")
```

### Příklad 2: Uzavření s kontrolou zisku

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít pozici
    ticket = await sugar.buy_market(volume=0.1)

    # Sledovat zisk
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Aktuální zisk: ${profit:.2f}")

        # Uzavřít při zisku >= $50 nebo ztrátě >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Pozice uzavřena při ${profit:.2f}")
                break
            else:
                print("Uzavření selhalo, opakuji...")

        await asyncio.sleep(5)
```

### Příklad 3: Uzavření více pozic

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít více pozic
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Pozice {i+1}: #{ticket}")

    # Uzavřít každou pozici
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Uzavřeno #{ticket}")
        else:
            print(f"Selhalo #{ticket}")
```

---

## Časté chyby

**Chyba 1: Nekontrolování návratové hodnoty**
```python
# ŠPATNĚ: Předpoklad, že uzavření vždy uspěje
await sugar.close_position(ticket)
# Pozice může být stále otevřená, pokud uzavření selhalo!
```

**Řešení:** Vždy kontrolujte návratovou hodnotu
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Pozici {ticket} se nepodařilo uzavřít")
    # Ošetřete selhání (opakování, upozornění atd.)
```

**Chyba 2: Pokus o uzavření již uzavřené pozice**
```python
# Uzavřít pozici
await sugar.close_position(ticket)

# CHYBA: Pokus o opětovné uzavření
await sugar.close_position(ticket)  # Vrátí False
```

**Řešení:** Sledujte uzavřené pozice
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Později: zkontrolovat před uzavřením
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Chyba 3: Ignorování tržních podmínek**
```python
# Trh o víkendu uzavřen
success = await sugar.close_position(ticket)  # Vrátí False
```

**Řešení:** Zkontrolujte obchodní hodiny nebo situaci ošetřete elegantně
```python
success = await sugar.close_position(ticket)

if not success:
    # Může jít o zavřený trh, problém s připojením atd.
    print("Uzavření selhalo - zkontrolujte stav trhu")
```

---

## Tipy od profíků

**Tip 1: Používejte s try-except pro robustnost**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Pozice uzavřena")
    else:
        print("Uzavření vrátilo False")

except Exception as e:
    print(f"Výjimka při uzavírání: {e}")
```

**Tip 2: Kombinujte s kontrolou zisku pozice**
```python
# Získat konečný zisk před uzavřením
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Uzavřeno se ziskem: ${profit:.2f}")
```

**Tip 3: Uzavírejte pozice podle magic number**
```python
# Získat všechny pozice
positions_data = await sugar._service.get_opened_orders()

# Uzavřít pouze pozice s konkrétním magic
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Uzavřeno magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Viz také

- [close_all_positions](close_all_positions.md) - Uzavřít všechny otevřené pozice
- [close_position_partial](close_position_partial.md) - Částečně uzavřít pozici
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Otevřít BUY pozici
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Otevřít SELL pozici
