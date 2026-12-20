# Úprava pouze Take Profit pozice (`modify_position_tp`)

> **Sugar metoda:** Pomocná metoda pro úpravu pouze Take Profit pozice.

**Informace o API:**

* **Metoda:** `sugar.modify_position_tp(ticket, tp)`
* **Vrací:** `True` při úspěšné úpravě, jinak `False`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ano | - | Číslo ticketu pozice |
| `tp` | `float` | Ano | - | Nová cena Take Profit |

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

- Upravuje pouze cenu Take Profit
- Ponechává Stop Loss beze změny
- Pohodlný wrapper kolem `modify_position_sltp()`
- Čistší syntaxe pro úpravy pouze TP

**Klíčové chování:**

- Stop Loss zůstává beze změny
- Musí respektovat minimální stop level brokera
- TP musí být platný pro směr pozice
- Interně volá `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Pod kapotou

```
MT5Sugar.modify_position_tp()
    ↓ volá
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ načte pozici
MT5Service.get_opened_orders()
    ↓ sestaví OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar zavolá modify_position_sltp() s parametrem tp a sl=None
2. Kompletní řetězec viz [modify_position_sltp](modify_position_sltp.md)
3. Hodnota Stop Loss se zachová z aktuální pozice

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Interní volání: `src/pymt5/mt5_sugar.py:1196`

---

## Kdy použít

**Použijte `modify_position_tp()`, když:**

- Potřebujete změnit pouze Take Profit
- Rozšiřujete cíl zisku
- Přidáváte TP k pozici bez TP
- Stop Loss má zůstat beze změny

**Nepoužívejte, když:**

- Potřebujete upravit SL i TP (použijte `modify_position_sltp()`)
- Chcete upravit pouze SL (použijte `modify_position_sl()`)

---

## 🔗 Příklady

### Příklad 1: Přidání TP k pozici

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít pozici bez TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Zpočátku bez TP
    )

    print(f"Pozice otevřena: #{ticket} pouze s SL")

    # Později přidat Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # TP 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP přidán na {tp_price}")

```

### Příklad 2: Rozšíření cíle zisku

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít s konzervativním TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Konzervativní poměr R/R 1:1
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Počáteční TP: {initial_tp} (50 pips)")

    # Pokud trend pokračuje, rozšířit TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Rozšířit TP na 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP rozšířen na {new_tp} (100 pips)")

```

### Příklad 3: Dynamický TP podle volatility

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít pozici
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Vypočítat TP podle nedávného pohybu ceny (zjednodušeně)
    # V reálném scénáři použijte ATR nebo jinou míru volatility
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Nastavit TP na 3násobek aktuálního spread
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynamický TP nastaven na {tp_price}")
        print(f"Vzdálenost TP: {tp_distance:.5f}")

```

---

## Časté chyby

**Chyba 1: Zapomenutí, že SL zůstává beze změny**
```python
# Pokud pozice měla SL na 1.0800, zůstane na 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL je stále 1.0800, neodstraněn
```

**Řešení:** Pro úpravu i SL použijte modify_position_sltp()
```python
# Upravit obojí
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Chyba 2: Špatný směr TP**
```python
# BUY pozice na 1.0850
ticket = await sugar.buy_market()

# CHYBA: TP pod vstupní cenou
await sugar.modify_position_tp(ticket, tp=1.0800)  # Špatný směr
```

**Řešení:** Pamatujte na BUY: TP nad vstupem
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Správně
```

**Chyba 3: Nastavení TP příliš blízko**
```python
# Broker vyžaduje minimální vzdálenost
bid = await sugar.get_bid()  # 1.0850

# CHYBA: TP pouze 2 pips daleko (minimum brokera je 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Vrátí False
```

**Řešení:** Respektujte minimální stop level brokera
```python
bid = await sugar.get_bid()

# Použijte alespoň minimum brokera (např. 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Tipy od profíků

**Tip 1: Odstranění TP nastavením na 0**
```python
# Odstranit Take Profit (ponechat SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Tip 2: Škálování TP podle velikosti pozice**
```python
# Větší pozice = bližší TP (nižší riziko)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Velká pozice: konzervativní TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Malá pozice: agresivní TP (100 pips)
        tp = pos.price_open + 0.0100

    # Pro BUY pozice
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Tip 3: Progresivní úprava TP**
```python
# Rozšiřovat TP, jak se pozice posouvá do zisku
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Progresivní cíle

for new_tp in tps:
    # Počkat, až se cena přiblíží k aktuálnímu TP
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP rozšířen na {new_tp}")
```

---

## 📚 Viz také

- [modify_position_sl](modify_position_sl.md) - Upravit pouze Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - Upravit SL i TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Otevřít s SL/TP
- [close_position](close_position.md) - Uzavřít pozici
