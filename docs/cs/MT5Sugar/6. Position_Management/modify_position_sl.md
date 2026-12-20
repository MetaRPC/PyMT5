# Úprava pouze Stop Loss pozice (`modify_position_sl`)

> **Sugar metoda:** Pomocná metoda pro úpravu pouze Stop Loss pozice.

**Informace o API:**

* **Metoda:** `sugar.modify_position_sl(ticket, sl)`
* **Vrací:** `True` při úspěšné úpravě, jinak `False`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ano | - | Číslo ticketu pozice |
| `sl` | `float` | Ano | - | Nová cena Stop Loss |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `bool` | `True` při úspěšné úpravě (return_code == 10009), jinak `False` |

**Vyvolává:**
- `ValueError`, pokud pozice se zadaným ticketem není nalezena

---

## 🏛️ Základy

**Co dělá:**

- Upravuje pouze cenu Stop Loss
- Ponechává Take Profit beze změny
- Pohodlný wrapper kolem `modify_position_sltp()`
- Čistší syntaxe pro úpravy pouze SL

**Klíčové chování:**

- Take Profit zůstává beze změny
- Musí respektovat minimální stop level brokera
- SL musí být platný pro směr pozice
- Interně volá `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Pod kapotou

```
MT5Sugar.modify_position_sl()
    ↓ volá
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ načte pozici
MT5Service.get_opened_orders()
    ↓ sestaví OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar zavolá modify_position_sltp() s parametrem sl a tp=None
2. Kompletní řetězec viz [modify_position_sltp](modify_position_sltp.md)
3. Hodnota Take Profit se zachová z aktuální pozice

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Interní volání: `src/pymt5/mt5_sugar.py:1196`

---

## Kdy použít

**Použijte `modify_position_sl()`, když:**

- Potřebujete změnit pouze Stop Loss
- Implementujete trailing stops
- Přesouváte SL na break-even
- Take Profit má zůstat beze změny

**Nepoužívejte, když:**

- Potřebujete upravit SL i TP (použijte `modify_position_sltp()`)
- Chcete upravit pouze TP (použijte `modify_position_tp()`)

---

## 🔗 Příklady

### Příklad 1: Přesun SL na break-even

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít pozici na 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Počkat na zisk 30 pips
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Přesunout SL na break-even (TP zůstává na původním cíli)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL přesunut na break-even: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Příklad 2: Zúžení Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít s SL 50 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"Počáteční SL: {initial_sl}")

    # Po nějaké době zúžit na 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL zúžen na: {new_sl}")

```

### Příklad 3: Jednoduchý trailing stop

```python
async def simple_trailing():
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

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Počáteční SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Posouvat stop za cenou
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # SL posouvat pouze nahoru
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL posunut na: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Časté chyby

**Chyba 1: Zapomenutí, že TP zůstává beze změny**
```python
# Pokud pozice měla TP na 1.0950, zůstane na 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP je stále 1.0950, neodstraněn
```

**Řešení:** Pro úpravu i TP použijte modify_position_sltp()
```python
# Upravit obojí
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Chyba 2: Špatný směr SL**
```python
# BUY pozice na 1.0850
ticket = await sugar.buy_market()

# CHYBA: SL nad vstupní cenou
await sugar.modify_position_sl(ticket, sl=1.0900)  # Špatný směr
```

**Řešení:** Pamatujte na BUY: SL pod vstupem
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Správně
```

**Chyba 3: Nekontrolování návratové hodnoty**
```python
# Úprava může selhat (limity brokera atd.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# SL se nemusel změnit, pokud úprava selhala
```

**Řešení:** Zkontrolujte návratovou hodnotu
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("Úprava SL selhala")
```

---

## Tipy od profíků

**Tip 1: Odstranění SL nastavením na 0**
```python
# Odstranit Stop Loss (ponechat TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Tip 2: Hromadná úprava SL pro všechny pozice**
```python
# Přesunout všechny pozice na break-even
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Přesunout SL na vstupní cenu
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Pozice #{pos.ticket} přesunuta na break-even")
```

**Tip 3: Postupné zužování SL**
```python
# Postupně zužovat SL podle pohybu ceny
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Progresivně těsnější

for new_sl in stops:
    # Počkat, až cena ospravedlní těsnější SL
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL zúžen na {new_sl}")
```

---

## 📚 Viz také

- [modify_position_tp](modify_position_tp.md) - Upravit pouze Take Profit
- [modify_position_sltp](modify_position_sltp.md) - Upravit SL i TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Otevřít s SL/TP
- [close_position](close_position.md) - Uzavřít pozici
