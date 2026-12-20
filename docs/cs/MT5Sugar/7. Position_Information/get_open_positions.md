# Get All Open Positions (`get_open_positions`)

> **Sugar metoda:** Vrací seznam všech aktuálně otevřených pozic.

**Informace o API:**

* **Metoda:** `sugar.get_open_positions()`
* **Vrací:** Seznam objektů pozic
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_open_positions(self)
```

---

## 🔽 Vstupní parametry

Žádné

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `list[PositionInfo]` | Seznam všech otevřených pozic (prázdný seznam, pokud žádné nejsou) |

---

## 🏛️ Základy

**Co dělá:**

- Načítá všechny aktuálně otevřené pozice z terminálu
- Vrací je jako seznam v Pythonu
- Každá pozice obsahuje úplné informace (ticket, symbol, objem, zisk atd.)
- Vrací prázdný seznam, pokud nejsou otevřeny žádné pozice

**Klíčové chování:**

- Vrací skutečné objekty pozic (ne souhrn)
- Seznam může být prázdný (žádné pozice)
- Každá pozice má: ticket, symbol, type, volume, price_open, profit, sl, tp atd.
- Seřazeno podle výchozího režimu řazení (0)

---

## ⚡ Pod kapotou

```
MT5Sugar.get_open_positions()
    ↓ volá
MT5Service.get_opened_orders(sort_mode=0)
    ↓ volá
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ vrací seznam position_infos
```

**Řetězec volání:**

1. Sugar volá Service.get_opened_orders() se sort_mode=0
2. Service předá dál na Account.opened_orders()
3. Account odešle gRPC požadavek do terminálu
4. Terminál vrátí všechny otevřené pozice
5. Sugar převede position_infos na seznam v Pythonu
6. Vrací seznam (může být prázdný)

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Kdy použít

**Použijte `get_open_positions()`, když:**

- Potřebujete procházet všechny pozice
- Kontrolujete detaily pozic
- Vytváříte vlastní filtry pozic
- Sledujete všechny aktivní obchody

**Nepoužívejte, když:**

- Potřebujete jen počet pozic (použijte `count_open_positions()`)
- Pouze kontrolujete, zda pozice existují (použijte `has_open_position()`)
- Potřebujete jen konkrétní pozici (použijte `get_position_by_ticket()`)

---

## 🔗 Příklady

### Příklad 1: Výpis všech pozic

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Získat všechny pozice
    positions = await sugar.get_open_positions()

    if not positions:
        print("Žádné otevřené pozice")
    else:
        print(f"Otevřené pozice: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Zisk: ${pos.profit:.2f}")

# Výstup:
# Otevřené pozice: 3
# #123456: EURUSD 0.1 lots, Zisk: $12.50
# #123457: GBPUSD 0.05 lots, Zisk: -$5.30
# #123458: USDJPY 0.2 lots, Zisk: $25.80
```

### Příklad 2: Výpočet statistik

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Vypočítat statistiky
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Celkem pozic: {len(positions)}")
        print(f"Celkový objem: {total_volume} lots")
        print(f"Celkový zisk: ${total_profit:.2f}")
        print(f"Ziskové: {profitable}, Ztrátové: {losing}")
```

### Příklad 3: Zavření všech ziskových pozic

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Zavřena #{pos.ticket} se ziskem ${pos.profit:.2f}")

    print(f"Zavřeno {closed_count} ziskových pozic")
```

---

## Časté chyby

**Chyba 1: Předpoklad, že seznam pozic nikdy není prázdný**
```python
# CHYBA: Spadne, pokud nejsou žádné pozice
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError, pokud je prázdný
```

**Řešení:** Vždy zkontrolujte, zda je seznam prázdný
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Žádné otevřené pozice")
```

**Chyba 2: Úprava během iterace**
```python
# CHYBA: Úprava seznamu během iterace
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Seznam se může během iterace změnit
```

**Řešení:** Iterujte přes kopii nebo nejprve posbírejte tickety
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Chyba 3: Neošetření typů pozic**
```python
# Zacházení se všemi pozicemi jako s BUY
for pos in positions:
    # pos.type může být SELL!
    pass
```

**Řešení:** Zkontrolujte typ pozice
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY pozice: {pos.symbol}")
    else:  # SELL
        print(f"SELL pozice: {pos.symbol}")
```

---

## Profi tipy

**Tip 1: Filtrování podle více kritérií**
```python
positions = await sugar.get_open_positions()

# Získat velké ziskové pozice EUR
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Nalezeno {len(eur_profitable)} velkých ziskových pozic EUR")
```

**Tip 2: Seskupení podle symbolu**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Seskupit pozice podle symbolu
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} poz, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Tip 3: Řazení podle zisku**

```python
positions = await sugar.get_open_positions()

# Seřadit podle zisku (sestupně)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Nejlepší výsledky:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Viz také

- [get_position_by_ticket](get_position_by_ticket.md) - Získat konkrétní pozici
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtrovat podle symbolu
- [count_open_positions](count_open_positions.md) - Získat počet pozic
- [has_open_position](has_open_position.md) - Zkontrolovat, zda pozice existují
