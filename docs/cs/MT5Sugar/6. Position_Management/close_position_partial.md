# Částečné uzavření pozice (`close_position_partial`)

> **Sugar metoda:** Uzavře část pozice o zadaném objemu.

**Informace o API:**

* **Metoda:** `sugar.close_position_partial(ticket, volume)`
* **Vrací:** `True` při úspěšném částečném uzavření, jinak `False`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ano | - | Číslo ticketu pozice |
| `volume` | `float` | Ano | - | Objem k uzavření (musí být menší než objem pozice) |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `bool` | `True` při úspěšném částečném uzavření (return_code == 10009), jinak `False` |

**Vyvolává:**

- `ValueError`, pokud pozice není nalezena
- `ValueError`, pokud volume >= objem pozice

---

## 🏛️ Základy

**Co dělá:**

- Uzavře zadaný objem otevřené pozice
- Zbývající objem zůstává jako původní pozice
- Vytvoří opačný tržní pokyn pro zadaný objem
- Ticket původní pozice zůstává se sníženým objemem

**Klíčové chování:**

- Objem musí být menší než objem pozice
- BUY pozice: uzavírají se pomocí SELL za cenu BID
- SELL pozice: uzavírají se pomocí BUY za cenu ASK
- Zbývající pozice si ponechá stejné číslo ticketu
- Používá výchozí slippage 10 points

---

## ⚡ Pod kapotou

```
MT5Sugar.close_position_partial()
    ↓ načte pozici
MT5Service.get_opened_orders()
    ↓ ověří volume < position.volume
    ↓ určí opačný typ pokynu
    ↓ načte aktuální cenu
MT5Service.get_symbol_tick()
    ↓ sestaví OrderSendRequest (opačný směr)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar načte všechny pozice, aby našel odpovídající ticket
2. Vyvolá ValueError, pokud pozice není nalezena
3. Ověří volume < position.volume (vyvolá, pokud >=)
4. Určí opačný typ pokynu (BUY→SELL, SELL→BUY)
5. Načte aktuální cenu ticku (BID pro SELL, ASK pro BUY)
6. Vytvoří OrderSendRequest s opačnou operací a částečným objemem
7. Odešle pokyn přes Service.place_order()
8. Vrátí True, pokud returned_code == 10009

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kdy použít

**Použijte `close_position_partial()`, když:**

- Vybíráte částečný zisk na cílových úrovních
- Postupně vystupujete z pozic
- Snižujete expozici při ponechání pozice otevřené
- Implementujete odstupňované výstupní strategie

**Nepoužívejte, když:**

- Chcete uzavřít celou pozici (použijte `close_position()`)
- Objem se rovná nebo přesahuje objem pozice
- Pozice je již uzavřena

---

## 🔗 Příklady

### Příklad 1: Vybrání poloviny zisku

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít pozici 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Pozice otevřena: #{ticket}, 0.10 lots")

    # Počkat na zisk (zjednodušeně)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Uzavřít polovinu pozice
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Uzavřeno 0.05 lots, zbývá 0.05 lots")
    else:
        print("Částečné uzavření selhalo")

```

### Příklad 2: Odstupňovaná výstupní strategie

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít pozici 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Pozice: #{ticket}, 0.30 lots za {entry_price}")

    # Výstup ve 3 fázích
    targets = [
        (entry_price + 0.0030, 0.10, "Cíl 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Cíl 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Cíl 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Počkat, až cena dosáhne cíle
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Uzavřeno {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("Všechny cíle zasaženy, pozice zcela uzavřena")

```

### Příklad 3: Snížení rizika při zisku

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevřít pozici
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Uzavřít 75 % při zisku 50 pips, nechat 25 % běžet
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Uzavřít 0.15 lots (75 %), ponechat 0.05 lots (25 %)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Uzavřeno 75 %, 25 % necháváme běžet s trailing stop")

                # Přesunout zbývajících 0.05 lots na break-even
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Časté chyby

**Chyba 1: Příliš velký objem**
```python
# Pozice má 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# CHYBA: Nelze uzavřít 0.10 nebo více
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Řešení:** Vždy uzavírejte méně, než je objem pozice
```python
# Uzavřít část, ne vše
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Chyba 2: Nesledování zbývajícího objemu**
```python
# Otevřít 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Uzavřít 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# CHYBA: Nelze uzavřít 0.06 (zbývá pouze 0.05)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Řešení:** Sledujte nebo kontrolujte zbývající objem
```python
# Zkontrolovat objem pozice před uzavřením
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Zbývající objem: {remaining}")

        # Uzavřít pouze to, co zbývá
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Chyba 3: Několik částečných uzavření neaktualizuje objem**
```python
# Otevřít 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Uzavírat po krocích
await sugar.close_position_partial(ticket, 0.10)  # zbývá 0.20
await sugar.close_position_partial(ticket, 0.10)  # zbývá 0.10
await sugar.close_position_partial(ticket, 0.10)  # zbývá 0.00

# CHYBA: Pozice je zcela uzavřena, ticket je pro další částečná uzavření neplatný
await sugar.close_position_partial(ticket, 0.05)
```

**Řešení:** Zkontrolujte, zda pozice stále existuje
```python
# Po každém částečném uzavření ověřte, že pozice existuje
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Zkontrolovat, zda pozice stále existuje
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Pozice zcela uzavřena")
```

---

## Tipy od profíků

**Tip 1: Postupný výstup pomocí procent**
```python
# Získat aktuální objem pozice
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Uzavřít 50 % pozice
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Uzavřeno 50 %: {close_volume} lots")
```

**Tip 2: Kombinace s úpravou SL**
```python
# Uzavřít část a přesunout SL na break-even
entry_price = 1.0850

# Uzavřít 50 %
await sugar.close_position_partial(ticket, volume=0.05)

# Přesunout SL na break-even pro zbytek
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Tip 3: Pyramidová výstupní strategie**
```python
# Výstup pyramidovým způsobem (nejprve větší objemy)
total_volume = 0.30

exits = [
    (0.15, "50 %"),  # Uzavřít polovinu
    (0.10, "33 %"),  # Uzavřít třetinu zbytku
    (0.05, "17 %")   # Nechat malý objem běžet
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Uzavřeno {label}: {volume} lots")

    await asyncio.sleep(60)  # Počkat mezi výstupy
```

---

## 📚 Viz také

- [close_position](close_position.md) - Uzavřít celou pozici
- [close_all_positions](close_all_positions.md) - Uzavřít všechny pozice
- [modify_position_sltp](modify_position_sltp.md) - Upravit SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Otevřít BUY pozici
