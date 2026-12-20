# Zadání pokynu SELL STOP (`sell_stop`)

> **Sugar metoda:** Zadá čekající pokyn SELL STOP pro prodej pod aktuální cenou (vstup na breakdown).

**Informace o API:**

* **Metoda:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Vrací:** Číslo ticketu pokynu (`int`)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def sell_stop(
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
| `price` | `float` | Ano | `0.0` | Stop cena (musí být POD aktuálním BID) |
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

- Vytvoří čekající pokyn SELL STOP
- Pokyn se spustí, když BID cena klesne na zadanou úroveň
- Při spuštění se automaticky převede na SELL pozici
- Pokyn zůstává čekající, dokud není spuštěn nebo zrušen

**Klíčové chování:**

- Cena SELL STOP musí být POD aktuálním BID
- Používá se pro breakdown obchodování (prodej, když cena prolomí podporu)
- Provede se za tržní cenu, jakmile je dosaženo stop ceny (ne za přesnou cenu)
- Užitečné pro strategie sledování trendu a prolomení podpory

---

## ⚡ Pod kapotou

```
MT5Sugar.sell_stop()
    ↓ sestavuje OrderSendRequest
MT5Service.place_order()
    ↓ volá
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar sestaví OrderSendRequest s TMT5_ORDER_TYPE_SELL_STOP
2. Sugar zavolá Service.place_order() s požadavkem
3. Service předá volání Account.order_send()
4. Account odešle gRPC požadavek do terminálu
5. Sugar ověří returned_code == 10009 (TRADE_RETCODE_DONE)
6. Vrátí ticket pokynu z result.order
7. Pokyn zůstává čekající, dokud cena nedosáhne stop úrovně

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kdy použít

**Použijte `sell_stop()`, když:**

- Obchodujete breakdowny pod podporou
- Sledujete sestupný trend (prodej na momentum)
- Chcete vstoupit pouze, pokud cena potvrdí směr
- Implementujete breakdown strategie

**Nepoužívejte, když:**

- Potřebujete okamžitou pozici (použijte `sell_market()`)
- Chcete prodat za vyšší cenu (použijte `sell_limit()`)
- Cena se může obrátit, než dosáhne stopu
- Na trhu v pásmu (falešné breakdowny)

---

## 🔗 Příklady

### Příklad 1: Základní vstup na breakdown

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuální BID: 1.0850
    # Podpora na 1.0830
    # Zadá SELL STOP pod podporou
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"Pokyn SELL STOP zadán: #{ticket}")

# Výstup:
# Pokyn SELL STOP zadán: #123456794
```

### Příklad 2: Více úrovní podpory

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuální cena: 1.0850
    # Klíčové úrovně podpory
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Zadá SELL STOP mírně pod každou podporou
        stop_price = support - 0.0005  # 5 pips pod

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP na {stop_price}: #{ticket}")

    print(f"Celkem breakdown pokynů: {len(tickets)}")
```

### Příklad 3: Sledování trendu pomocí SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Zjistí aktuální low
    bid = await sugar.get_bid()

    # Zadá SELL STOP 20 pips pod aktuální cenou
    # (vstoupí pouze, pokud sestupný trend pokračuje)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips pod

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP na {stop_price} (potvrzuje sestupný trend)")
    print(f"Pokyn: #{ticket}")
```

---

## Časté chyby

**Chyba 1: Cena nad aktuálním BID**
```python
# CHYBA: SELL STOP musí být POD aktuální cenou
# Aktuální BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Nad aktuální cenou
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Řešení:** Zajistěte, aby stop cena byla pod aktuálním BID
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (pod aktuální)
ticket = await sugar.sell_stop(price=stop_price)
```

**Chyba 2: Záměna SELL STOP se SELL LIMIT**
```python
# SELL LIMIT: Prodej NAD aktuální cenou (lepší cena)
# SELL STOP: Prodej POD aktuální cenou (breakdown)

# Aktuální cena: 1.0850

# LIMIT: Prodej, pokud cena vzroste na 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Prodej, pokud cena klesne na 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Chyba 3: Falešné breakdowny**
```python
# Cena se dotkne stop úrovně, poté se obrátí
# Pokyn se spustí na 1.0830, poté cena vzroste na 1.0850
# Výsledek: Okamžitá ztráta

# Stop pokyn zadán na 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Cena klesne na 1.0829 (spustí pokyn)
# Cena vzroste zpět na 1.0850 (ztráta)
```

**Řešení:** Umístěte stop za významnou úroveň s rezervou
```python
# Přidejte rezervu za podporu
support = 1.0830
buffer = 0.0005  # rezerva 5 pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Profi tipy

**Tip 1: Použijte s denním low**
```python
# Breakdown strategie: prodej pod včerejším low
yesterday_low = 1.0835

# Zadá SELL STOP 5 pips pod
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Tip 2: Kombinujte s více časovými rámci**
```python
# Zadá SELL STOP pod podporou na více časových rámcích
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Použije nejsilnější (nejnižší) podporu
main_support = min(h4_support, h1_support, m15_support)

# Zadá pod nejsilnější podporou
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Viz také

- [buy_stop](buy_stop.md) - Zadání čekajícího pokynu BUY STOP
- [sell_limit](sell_limit.md) - Zadání čekajícího pokynu SELL LIMIT
- [sell_market](sell_market.md) - Okamžité otevření SELL pozice

