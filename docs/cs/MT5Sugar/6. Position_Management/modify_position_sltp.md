# Úprava SL/TP pozice (`modify_position_sltp`)

> **Sugar metoda:** Upravuje Stop Loss a/nebo Take Profit otevřené pozice.

**Informace o API:**

* **Metoda:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Vrací:** `True` při úspěšné úpravě, jinak `False`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ano | - | Číslo ticketu pozice |
| `sl` | `Optional[float]` | Ne | `None` | Nová cena Stop Loss (None pro ponechání aktuální) |
| `tp` | `Optional[float]` | Ne | `None` | Nová cena Take Profit (None pro ponechání aktuální) |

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

- Načte aktuální pozici podle ticketu
- Upravuje Stop Loss a/nebo Take Profit
- Zachovává neupravené hodnoty
- Ověřuje úpravu s terminálem

**Klíčové chování:**

- Předejte `None` pro ponechání aktuálního SL nebo TP beze změny
- Musí respektovat minimální stop level brokera
- SL/TP musí být platné pro směr pozice
- Vrací False, pokud úprava selhala

---

## ⚡ Pod kapotou

```
MT5Sugar.modify_position_sltp()
    ↓ načte pozici
MT5Service.get_opened_orders()
    ↓ najde pozici, zachová aktuální SL/TP
    ↓ sestaví OrderModifyRequest
MT5Service.modify_order()
    ↓ volá
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar načte všechny pozice přes Service.get_opened_orders()
2. Sugar hledá pozici s odpovídajícím ticketem
3. Pokud není nalezena, vyvolá ValueError
4. Sugar zachová aktuální SL/TP, pokud jsou nové hodnoty None
5. Sugar vytvoří OrderModifyRequest s ticketem a novými SL/TP
6. Sugar zavolá Service.modify_order()
7. Service předá volání Account.order_modify()
8. Vrátí True, pokud returned_code == 10009, jinak False

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Kdy použít

**Použijte `modify_position_sltp()`, když:**

- Upravujete Stop Loss poté, co se pozice posune do zisku
- Nastavujete Take Profit po otevření pozice
- Implementujete strategie trailing stop
- Provádíte úpravy řízení rizika

**Nepoužívejte, když:**

- Chcete upravit pouze SL (pro přehlednost použijte `modify_position_sl()`)
- Chcete upravit pouze TP (pro přehlednost použijte `modify_position_tp()`)
- Pozice je již uzavřena

---

## 🔗 Příklady

### Příklad 1: Přidání SL/TP k existující pozici

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít pozici bez SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Pozice otevřena: #{ticket}")

    # Přidat SL/TP po otevření
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss na 1.0800
        tp=1.0950   # Take Profit na 1.0950
    )

    if success:
        print("SL/TP úspěšně přidány")
    else:
        print("Nepodařilo se přidat SL/TP")

```

### Příklad 2: Přesun Stop Loss na break-even

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít BUY pozici na 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Počáteční SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Sledovat pozici
    while True:
        current_price = await sugar.get_bid()

        # Přesunout SL na break-even při zisku 30 pips
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Přesunout SL na vstup (break-even)
                tp=None          # Ponechat TP beze změny
            )

            if success:
                print("Stop Loss přesunut na break-even")
                break

        await asyncio.sleep(5)

```

### Příklad 3: Trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít BUY pozici
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Počáteční SL 50 pips

    # Nastavit počáteční SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Posouvat stop za cenou
    while True:
        current_price = await sugar.get_bid()

        # Aktualizovat nejlepší cenu
        if current_price > best_price:
            best_price = current_price

            # Vypočítat nový SL
            new_sl = best_price - trailing_distance

            # SL posouvat pouze nahoru, nikdy dolů
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL posunut na {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Časté chyby

**Chyba 1: Špatný směr SL/TP**
```python
# BUY pozice otevřená na 1.0850
ticket = await sugar.buy_market()

# CHYBA: SL nad vstupem, TP pod vstupem (obráceně!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # ŠPATNĚ: SL nad vstupem
    tp=1.0800   # ŠPATNĚ: TP pod vstupem
)
# Úprava pravděpodobně selže
```

**Řešení:** Pamatujte na BUY: SL pod, TP nad
```python
# BUY pozice na 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Správně: SL pod vstupem
    tp=1.0950   # Správně: TP nad vstupem
)
```

**Chyba 2: Neošetření nenalezené pozice**
```python
# Pozice již uzavřena nebo neplatný ticket
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Řešení:** Nejprve zkontrolujte, zda pozice existuje
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Pozice {ticket} nenalezena")
```

**Chyba 3: SL/TP příliš blízko aktuální ceny**
```python
# Broker vyžaduje minimální stop level 10 pips
bid = await sugar.get_bid()  # 1.0850

# CHYBA: SL pouze 2 pips daleko (minimum brokera je 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Příliš blízko!
)
# Vrátí False
```

**Řešení:** Respektujte minimální stop level brokera
```python
bid = await sugar.get_bid()

# Použijte alespoň minimum brokera (např. 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips daleko
)
```

---

## Tipy od profíků

**Tip 1: Upravujte pouze to, co potřebujete**
```python
# Upravit pouze SL, ponechat TP beze změny
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Upravit pouze TP, ponechat SL beze změny
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Upravit obojí
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Tip 2: Odstranění SL/TP nastavením na 0**
```python
# Odstranit Stop Loss a Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Tip 3: Hromadná úprava více pozic**
```python
# Upravit SL pro všechny pozice
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Přesunout SL na break-even pro všechny ziskové pozice
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Vstupní cena
            tp=None
        )
        print(f"Pozice #{pos.ticket} přesunuta na break-even")
```

---

## 📚 Viz také

- [modify_position_sl](modify_position_sl.md) - Upravit pouze Stop Loss
- [modify_position_tp](modify_position_tp.md) - Upravit pouze Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Otevřít s SL/TP
- [close_position](close_position.md) - Zcela uzavřít pozici
