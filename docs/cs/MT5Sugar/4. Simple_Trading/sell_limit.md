# Zadání pokynu SELL LIMIT (`sell_limit`)

> **Sugar metoda:** Zadá čekající pokyn SELL LIMIT pro prodej nad aktuální cenou.

**Informace o API:**

* **Metoda:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Vrací:** Číslo ticketu pokynu (`int`)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ne | `None` | Obchodní symbol (použije výchozí, pokud není zadán) |
| `volume` | `float` | Ne | `0.01` | Objem pokynu v lots |
| `price` | `float` | Ano | `0.0` | Limitní cena (musí být NAD aktuálním BID) |
| `comment` | `str` | Ne | `""` | Komentář k pokynu (viditelný v terminálu) |
| `magic` | `int` | Ne | `0` | Magic number pro identifikaci pokynu |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `int` | Číslo ticketu pokynu (jedinečný identifikátor) |

**Vyvolává:**

- `ValueError`, pokud není zadán symbol a není nastaven výchozí
- `RuntimeError`, pokud zadání pokynu selže (returned_code != 10009)

---

## 🏛️ Základy

**Co dělá:**

- Vytvoří čekající pokyn SELL LIMIT
- Pokyn se spustí, když BID cena vzroste na zadanou úroveň
- Při spuštění se automaticky převede na SELL pozici
- Pokyn zůstává čekající, dokud není spuštěn nebo zrušen

**Klíčové chování:**

- Cena SELL LIMIT musí být NAD aktuálním BID
- Pokyn se provede pouze za zadanou cenu nebo lepší
- Používá se k prodeji za vyšší cenu (sell the rally)
- Nepoužívá slippage (limitní pokyn se vyplní za přesnou cenu)

---

## ⚡ Pod kapotou

```
MT5Sugar.sell_limit()
    ↓ sestavuje OrderSendRequest
MT5Service.place_order()
    ↓ volá
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar sestaví OrderSendRequest s TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar zavolá Service.place_order() s požadavkem
3. Service předá volání Account.order_send()
4. Account odešle gRPC požadavek do terminálu
5. Sugar ověří returned_code == 10009 (TRADE_RETCODE_DONE)
6. Vrátí ticket pokynu z result.order
7. Pokyn zůstává v terminálu čekající, dokud není dosaženo ceny

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kdy použít

**Použijte `sell_limit()`, když:**

- Chcete prodat za vyšší cenu (čekat na rally)
- Plánujete vstup předtím, než cena dosáhne úrovně
- Očekáváte, že cena vzroste a poté klesne (sell the top)
- Implementujete strategii sell the rally

**Nepoužívejte, když:**

- Potřebujete okamžitou pozici (použijte `sell_market()`)
- Chcete prodat pod aktuální cenou (použijte `sell_stop()`)
- Cena nemusí nikdy dosáhnout limitní úrovně (zvažte market pokyn)

---

## 🔗 Příklady

### Příklad 1: Základní pokyn Sell Limit

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuální BID: 1.0850
    # Zadá SELL LIMIT na 1.0860 (nad aktuální cenou)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"Pokyn SELL LIMIT zadán: #{ticket}")

# Výstup:
# Pokyn SELL LIMIT zadán: #123456792
```

### Příklad 2: Cíle pro Take Profit

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nejprve otevře BUY pozici
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY pozice: #{buy_ticket}")

    # Nastaví pokyny SELL LIMIT jako cíle zisku
    # Aktuální cena: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Cíl zisku #{ticket} na {price}")
```

### Příklad 3: Prodej na úrovni rezistence

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Známá úroveň rezistence
    resistance = 1.0900

    # Aktuální cena
    bid = await sugar.get_bid()

    # Zadá pokyn pouze, pokud je pod rezistencí
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT na rezistenci {resistance}: #{ticket}")

        # Vzdálenost k rezistenci
        pips_away = (resistance - bid) / 0.0001
        print(f"Rezistence je vzdálená {pips_away:.1f} pips")
    else:
        print("Již nad úrovní rezistence")
```

---

## Časté chyby

**Chyba 1: Cena pod aktuálním BID**
```python
# CHYBA: SELL LIMIT musí být NAD aktuální cenou
# Aktuální BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Pod aktuální cenou
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Řešení:** Zajistěte, aby limitní cena byla nad aktuálním BID
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (nad aktuální)
ticket = await sugar.sell_limit(price=limit_price)
```

**Chyba 2: Záměna se zavřením BUY**
```python
# ŠPATNĚ: Domněnka, že SELL LIMIT zavře BUY pozici
buy_ticket = await sugar.buy_market()

# Toto NEZAVŘE BUY pozici
# Vytvoří NOVÝ čekající pokyn SELL LIMIT
sell_ticket = await sugar.sell_limit(price=1.0870)

# Pro zavření BUY pozice použijte:
await sugar.close_position(buy_ticket)
```

**Chyba 3: Příliš daleko od aktuální ceny**
```python
# Pokyn se nemusí nikdy vyplnit, pokud je cena příliš daleko
bid = await sugar.get_bid()  # 1.0850

# Zadání 500 pips nad (nemusí být nikdy dosaženo)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Pokyn zůstává čekající donekonečna
```

**Řešení:** Použijte realistické cenové cíle
```python
bid = await sugar.get_bid()

# Rozumný cíl: 20-50 pips nad
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Profi tipy

**Tip 1: Strategie grid selling**
```python
# Zadá více pokynů SELL LIMIT nad aktuální cenou
bid = await sugar.get_bid()

# Vytvoří grid každých 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Úroveň gridu {i}: {price}")
```

**Tip 2: Kombinujte s podporou/rezistencí**
```python
# Technická analýza: zadejte pokyn na rezistenci
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Zadá SELL LIMIT na nejbližší rezistenci nad
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Pokyn zadán na rezistenci: {level}")
        break
```

---

## 📚 Viz také

- [buy_limit](buy_limit.md) - Zadání čekajícího pokynu BUY LIMIT
- [sell_stop](sell_stop.md) - Zadání čekajícího pokynu SELL STOP
- [sell_market](sell_market.md) - Okamžité otevření SELL pozice
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT se SL/TP
