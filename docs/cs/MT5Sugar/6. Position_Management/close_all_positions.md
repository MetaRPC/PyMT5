# Uzavření všech pozic (`close_all_positions`)

> **Sugar metoda:** Uzavře všechny otevřené pozice, volitelně filtrované podle symbolu.

**Informace o API:**

* **Metoda:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Vrací:** Počet uzavřených pozic (`int`)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ne | `None` | Pokud je zadán, uzavře pouze pozice pro tento symbol |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `int` | Počet úspěšně uzavřených pozic |

---

## 🏛️ Základy

**Co dělá:**

- Načte všechny otevřené pozice z terminálu
- Uzavírá každou pozici jednu po druhé
- Volitelně filtruje podle symbolu
- Pokračuje v uzavírání, i když některá uzavření selžou

**Klíčové chování:**

- Vrací počet úspěšně uzavřených pozic
- Filtruje podle symbolu, pokud je zadán
- Pokračuje i při jednotlivých selháních (chyba se zaloguje)
- Bezpečné pro prázdný seznam pozic (vrátí 0)

---

## ⚡ Pod kapotou

```
MT5Sugar.close_all_positions()
    ↓ načte všechny pozice
MT5Service.get_opened_orders()
    ↓ iteruje a uzavírá každou
MT5Sugar.close_position() (pro každou)
    ↓ volá
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar zavolá Service.get_opened_orders() pro načtení všech pozic
2. Sugar iteruje seznamem position_infos
3. Pokud je zadán filtr symbolu, přeskočí pozice, které symbolu neodpovídají
4. Pro každou pozici interně zavolá close_position()
5. Počítá úspěšná uzavření (kde close_position vrátilo True)
6. Pokračuje, i když jednotlivá uzavření selžou (zaloguje chybu)
7. Vrátí celkový počet úspěšných uzavření

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Interní uzavření: `src/pymt5/mt5_sugar.py:1141`

---

## Kdy použít

**Použijte `close_all_positions()`, když:**

- Uklízíte na konci obchodního dne/seance
- Jde o nouzové opuštění všech pozic
- Resetujete nebo restartujete strategii
- Řídíte riziko napříč celým účtem

**Nepoužívejte, když:**

- Chcete uzavřít konkrétní pozici (použijte `close_position()`)
- Potřebujete částečná uzavření (použijte `close_position_partial()`)
- Chcete některé pozice ponechat otevřené

---

## 🔗 Příklady

### Příklad 1: Uzavření všech pozic (bez filtru)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít několik pozic
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Otevřené pozice: #{ticket1}, #{ticket2}, #{ticket3}")

    # Uzavřít všechny pozice
    closed_count = await sugar.close_all_positions()

    print(f"Uzavřeno {closed_count} pozic")

# Výstup:
# Otevřené pozice: #123456, #123457, #123458
# Uzavřeno 3 pozice
```

### Příklad 2: Uzavření pozic pro konkrétní symbol

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít pozice na různých symbolech
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Uzavřít pouze EURUSD pozice
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Uzavřeno {eurusd_closed} EURUSD pozic")
    print("GBPUSD pozice stále otevřená")

# Výstup:
# Uzavřeno 2 EURUSD pozice
# GBPUSD pozice stále otevřená
```

### Příklad 3: Úklid na konci dne

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obchodní logika během dne...
    # (otevírání pozic, sledování atd.)

    # V 17:00 uzavřít všechny pozice
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 17:00

        if now >= close_time:
            print("Konec dne - uzavírám všechny pozice")

            closed_count = await sugar.close_all_positions()
            print(f"Uzavřeno {closed_count} pozic")

            # Zobrazit konečný zůstatek
            balance = await sugar.get_balance()
            print(f"Konečný zůstatek: ${balance}")

            break

        await asyncio.sleep(60)  # Kontrola každou minutu
```

---

## Časté chyby

**Chyba 1: Očekávání, že se uzavřou všechny pozice**
```python
# Některé pozice se nemusí podařit uzavřít
closed = await sugar.close_all_positions()

# Pokud jste měli 5 pozic, closed může být 4 nebo 3
# (některé mohou selhat kvůli tržním podmínkám atd.)
```

**Řešení:** Zkontrolujte návratovou hodnotu a ověřte
```python
# Získat počet před uzavřením
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Uzavřít všechny
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Varování: Uzavřeno pouze {closed_count}/{initial_count}")
    # Opakovat nebo prošetřit
```

**Chyba 2: Uzavírání pozic s čekajícími pokyny**
```python
# close_all_positions() uzavírá pouze POZICE, nikoli ČEKAJÍCÍ POKYNY
await sugar.buy_limit(price=1.0840)  # Čekající pokyn
await sugar.buy_market()              # Otevřená pozice

closed = await sugar.close_all_positions()  # Uzavře pouze pozici
# Čekající pokyn je stále aktivní!
```

**Řešení:** Čekající pokyny rušte samostatně
```python
# Uzavřít pozice
await sugar.close_all_positions()

# Poznámka: close_all_positions() uzavírá pouze otevřené pozice; čekající pokyny
# nejsou ovlivněny a musí být zrušeny přes vrstvu service/account.
```

**Chyba 3: Neošetření částečných selhání**
```python
# Pokud 1 z 5 selže, nemusíte si toho všimnout
closed = await sugar.close_all_positions()
# Tiše pokračuje, vrátí 4 místo 5
```

**Řešení:** Logujte a kontrolujte
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Nepodařilo se uzavřít {initial - closed} pozic")

    # Zkontrolovat, které pozice zůstávají
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Pozice #{pos.ticket} stále otevřená")
```

---

## Tipy od profíků

**Tip 1: Získejte celkový zisk před uzavřením**
```python
# Zkontrolovat celkový zisk/ztrátu před uzavřením všech
total_profit = await sugar.get_floating_profit()

print(f"Celkové P&L: ${total_profit:.2f}")

# Uzavřít všechny pozice
closed = await sugar.close_all_positions()

print(f"Uzavřeno {closed} pozic s P&L ${total_profit:.2f}")
```

**Tip 2: Uzavírejte podle symbolu v pořadí**
```python
# Uzavírejte pozice symbol po symbolu pro lepší kontrolu
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: uzavřeno {count} pozic")
    total_closed += count

print(f"Celkem uzavřeno: {total_closed}")
```

**Tip 3: Opakování při částečném selhání**
```python
# Opakovat uzavírání zbývajících pozic
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Všechny pozice uzavřeny")
        break

    print(f"Pokus {attempt + 1}: Uzavírám {remaining} pozic")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Všechny pozice uzavřeny")
        break

    await asyncio.sleep(2)  # Počkat před opakováním
```

---

## 📚 Viz také

- [close_position](close_position.md) - Uzavřít konkrétní pozici podle ticketu
- [close_position_partial](close_position_partial.md) - Částečně uzavřít pozici
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Získat celkový nerealizovaný zisk
