# Get Position by Ticket (`get_position_by_ticket`)

> **Sugar metoda:** Vrací konkrétní pozici podle čísla ticketu.

**Informace o API:**

* **Metoda:** `sugar.get_position_by_ticket(ticket)`
* **Vrací:** Objekt pozice nebo `None`, pokud není nalezena
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ano | - | Číslo ticketu pozice, kterou hledat |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `PositionInfo \| None` | Objekt pozice, pokud je nalezena, `None`, pokud není nalezena |

---

## 🏛️ Základy

**Co dělá:**

- Hledá pozici s konkrétním číslem ticketu
- Vrací úplné informace o pozici, pokud je nalezena
- Vrací `None`, pokud pozice nalezena není
- Prohledává všechny otevřené pozice

**Klíčové chování:**

- Vrací None (ne chybu), pokud není nalezena
- Prohledává pouze otevřené pozice (ne zavřené)
- Vrací první shodu (tickety jsou jedinečné)
- Úplný objekt pozice se všemi poli

---

## ⚡ Pod kapotou

```
MT5Sugar.get_position_by_ticket()
    ↓ volá
MT5Service.get_opened_orders(sort_mode=0)
    ↓ prochází position_infos
    ↓ porovnává ticket
    ↓ vrací pozici nebo None
```

**Řetězec volání:**

1. Sugar volá Service.get_opened_orders()
2. Sugar prochází seznam position_infos
3. Porovnává každý pos.ticket s hledaným ticketem
4. Při shodě vrací objekt pozice
5. Vrací None, pokud nedojde ke shodě

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kdy použít

**Použijte `get_position_by_ticket()`, když:**

- Potřebujete detaily konkrétní pozice
- Máte číslo ticketu z předchozí operace
- Kontrolujete, zda je konkrétní pozice stále otevřená
- Sledujete konkrétní obchod

**Nepoužívejte, když:**

- Potřebujete všechny pozice (použijte `get_open_positions()`)
- Pouze kontrolujete existenci (použijte `has_open_position()`)
- Potřebujete pozice podle symbolu (použijte `get_positions_by_symbol()`)

---

## 🔗 Příklady

### Příklad 1: Kontrola stavu pozice

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Otevřít pozici
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Otevřena pozice #{ticket}")

    # Později: získat detaily pozice
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Pozice nalezena:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Objem: {position.volume}")
        print(f"  Zisk: ${position.profit:.2f}")
    else:
        print(f"Pozice #{ticket} nenalezena (již zavřená?)")
```

### Příklad 2: Sledování pozice až k cíli

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Otevřít pozici
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Sleduji pozici #{ticket}, dokud zisk nedosáhne ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Pozice zavřena (zasažen SL/TP nebo zavřena ručně)")
            break

        print(f"Aktuální zisk: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Cíl dosažen, zavírám pozici")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Příklad 3: Ověření více pozic

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Otevřít několik pozic
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Později: ověřit, že jsou všechny stále otevřené
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Stále otevřené: {len(still_open)}")
    print(f"Zavřené: {len(closed)}")
```

---

## Časté chyby

**Chyba 1: Nekontrolování None**
```python
# CHYBA: Spadne, pokud je pozice zavřená
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError, pokud je None
```

**Řešení:** Vždy zkontrolujte None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Pozice nenalezena")
```

**Chyba 2: Použití špatného ticketu**
```python
# Ticket ze zadání pokynu (čekající pokyn)
order_ticket = await sugar.buy_limit(price=1.0840)

# CHYBA: Ticket čekajícího pokynu != ticket pozice
position = await sugar.get_position_by_ticket(order_ticket)
# Vrací None, dokud se pokyn nevyplní
```

**Řešení:** Rozlišujte mezi tickety pokynů a pozic
```python
# Když se limitní pokyn vyplní, stane se pozicí se STEJNÝM ticketem
order_ticket = await sugar.buy_limit(price=1.0840)

# Počkat na vyplnění pokynu...
# Poté se stane pozicí
position = await sugar.get_position_by_ticket(order_ticket)
```

**Chyba 3: Opakovaná volání v těsné smyčce**
```python
# Neefektivní: opakované načítání všech pozic
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Načítá VŠECHNY pozice v každé iteraci
    await asyncio.sleep(0.1)  # 10krát za sekundu!
```

**Řešení:** Použijte rozumný interval dotazování
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Jednou za 5 sekund
```

---

## Profi tipy

**Tip 1: Ukládání dat pozice do mezipaměti**

```python
# Vyhnout se opakovaným vyhledáváním
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Použít data z mezipaměti pro více operací
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Tip 2: Sledování pozice napříč operacemi**
```python
# Otevřít a sledovat pozici
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Po nějaké době
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Posun o {pips_moved:.1f} pips od vstupu")
```

**Tip 3: Dávková kontrola více ticketů**

```python
async def check_tickets(sugar, tickets):
    """Efektivně zkontroluje více ticketů."""
    # Získat všechny pozice najednou
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filtrovat v paměti
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Použití
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Nalezeno {len(positions)} z {len(tickets)} pozic")
```

---

## 📚 Viz také

- [get_open_positions](get_open_positions.md) - Získat všechny pozice
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtrovat podle symbolu
- [has_open_position](has_open_position.md) - Zkontrolovat, zda pozice existují
- [close_position](../6.%20Position_Management/close_position.md) - Zavřít pozici
