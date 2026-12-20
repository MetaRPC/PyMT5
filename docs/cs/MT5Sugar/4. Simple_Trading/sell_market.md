# Otevření SELL pozice za tržní cenu (`sell_market`)

> **Sugar metoda:** Otevře SELL pozici za aktuální tržní cenu jedním voláním.

**Informace o API:**

* **Metoda:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Vrací:** Číslo ticketu pozice (`int`)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ne | `None` | Obchodní symbol (použije výchozí, pokud není zadán) |
| `volume` | `float` | Ne | `0.01` | Objem pozice v lots |
| `comment` | `str` | Ne | `""` | Komentář k pokynu (viditelný v terminálu) |
| `magic` | `int` | Ne | `0` | Magic number pro identifikaci pokynu |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `int` | Číslo ticketu pozice (jedinečný identifikátor) |

**Vyvolává:**

- `ValueError`, pokud není zadán symbol a není nastaven výchozí
- `RuntimeError`, pokud provedení pokynu selže (returned_code != 10009)

---

## 🏛️ Základy

**Co dělá:**

- Načte aktuální BID cenu z terminálu
- Vytvoří požadavek na SELL market pokyn
- Provede pokyn s tolerancí slippage 10 bodů
- Vrátí číslo ticketu při úspěchu

**Klíčové chování:**

- SELL = zisk, když cena KLESÁ
- Používá BID cenu (nižší cena)
- Výchozí slippage: 10 bodů
- Vyvolá výjimku, pokud pokyn selže
- Pozice se otevře okamžitě za tržní cenu

---

## ⚡ Pod kapotou

```
MT5Sugar.sell_market()
    ↓ načítá cenu
MT5Service.get_symbol_tick()
    ↓ sestavuje OrderSendRequest
MT5Service.place_order()
    ↓ volá
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar načte aktuální tick přes vrstvu Service
2. Sugar sestaví OrderSendRequest s TMT5_ORDER_TYPE_SELL
3. Sugar zavolá Service.place_order() s požadavkem
4. Service předá volání Account.order_send()
5. Account odešle gRPC požadavek do terminálu
6. Sugar ověří returned_code == 10009 (TRADE_RETCODE_DONE)
7. Vrátí číslo ticketu z result.order

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kdy použít

**Použijte `sell_market()`, když:**

- Očekáváte, že cena půjde DOLŮ
- Potřebujete okamžité provedení pozice
- Nepotřebujete Stop Loss ani Take Profit (jednoduchý vstup)
- Stavíte základní obchodní strategie

**Nepoužívejte, když:**

- Potřebujete SL/TP při vstupu (použijte `sell_market_with_sltp()`)
- Chcete vstoupit za konkrétní cenu (použijte `sell_limit()` nebo `sell_stop()`)
- Trh je zavřený nebo nelikvidní
- Cena se pohybuje příliš rychle (zvažte čekající pokyny)

---

## 🔗 Příklady

### Příklad 1: Základní SELL pozice

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevře SELL pozici s výchozím objemem (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Pozice otevřena: #{ticket}")

# Výstup:
# Pozice otevřena: #123456790
```

### Příklad 2: SELL s vlastními parametry

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Otevře SELL pozici 0.1 lot na GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Příklad 3: Zajišťovací strategie (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Otevře opačné pozice pro zajištění (hedge)
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Zajištění otevřeno: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Sledujte a později zavřete ziskovou stranu
        balance = await sugar.get_balance()
        print(f"Zůstatek: ${balance}")

    except RuntimeError as e:
        print(f"Zajištění selhalo: {e}")
```

---

## Časté chyby

**Chyba 1: Záměna BUY a SELL**
```python
# ŠPATNĚ: Domněnka, že SELL znamená "prodat a zavřít" pozici
# SELL otevírá NOVOU pozici, která profituje z poklesu ceny
ticket = await sugar.sell_market()  # Otevře novou SELL pozici

# Pro zavření pozice použijte místo toho close_position()
await sugar.close_position(ticket)
```

**Řešení:** Pamatujte: SELL = otevření short pozice
```python
# Otevře short (SELL) pozici
sell_ticket = await sugar.sell_market()  # Zisk, pokud cena klesne

# Zavře tuto pozici
await sugar.close_position(sell_ticket)
```

**Chyba 2: Myšlenková záměna ASK za BID**
```python
# SELL používá BID cenu (nižší)
# Pokud aktuální ceny: BID=1.08430, ASK=1.08445
# SELL otevře za 1.08430 (BID)
# Zisk, pokud cena klesne pod 1.08430
```

**Řešení:** Pamatujte: SELL používá BID, BUY používá ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL otevře za BID
sell_ticket = await sugar.sell_market()  # Otevře za 1.08430
```

**Chyba 3: Mylná očekávání ohledně směru zisku**
```python
# ŠPATNĚ: Očekávání zisku při růstu ceny
ticket = await sugar.sell_market()
# Cena jde z 1.0843 → 1.0850
# Výsledek: ZTRÁTA (ne zisk)

# SPRÁVNĚ: Zisk při poklesu ceny
ticket = await sugar.sell_market()
# Cena jde z 1.0843 → 1.0835
# Výsledek: ZISK
```

---

## Profi tipy

**Tip 1: Zkontrolujte trend před SELL**
```python
# Jednoduché křížení klouzavého průměru pro určení trendu
current_price = await sugar.get_bid()

# SELL, když je cena pod klouzavým průměrem (sestupný trend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Tip 2: Kombinujte se sledováním pozice**
```python
import asyncio

# Otevře SELL a sleduje zisk
ticket = await sugar.sell_market(volume=0.1)

# Dotazuje se na zisk pozice, dokud není dosažen cíl
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # pozice už není otevřená
    print(f"Aktuální zisk: ${pos.profit:.2f}")

    # Zavře, pokud je dosažen cílový zisk
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Tip 3: Použijte kontrolu spreadu před SELL**
```python
# Zajistí úzký spread před prodejem
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips pro EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread je příliš široký pro SELL: {spread}")
```

---

## 📚 Viz také

- [buy_market](buy_market.md) - Otevření BUY pozice za tržní cenu
- [sell_limit](sell_limit.md) - Zadání čekajícího pokynu SELL LIMIT
- [sell_stop](sell_stop.md) - Zadání čekajícího pokynu SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Otevření SELL se SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Zavření pozice podle ticketu
