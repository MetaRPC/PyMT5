# Zadání pokynu BUY STOP (`buy_stop`)

> **Sugar metoda:** Zadá čekající pokyn BUY STOP pro nákup nad aktuální cenou (vstup na breakout).

**Informace o API:**

* **Metoda:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Vrací:** Číslo ticketu pokynu (`int`)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def buy_stop(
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
| `price` | `float` | Ano | `0.0` | Stop cena (musí být NAD aktuálním ASK) |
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

- Vytvoří čekající pokyn BUY STOP
- Pokyn se spustí, když ASK cena vzroste na zadanou úroveň
- Při spuštění se automaticky převede na BUY pozici
- Pokyn zůstává čekající, dokud není spuštěn nebo zrušen

**Klíčové chování:**

- Cena BUY STOP musí být NAD aktuálním ASK
- Používá se pro breakout obchodování (nákup, když cena prolomí rezistenci)
- Provede se za tržní cenu, jakmile je dosaženo stop ceny (ne za přesnou cenu)
- Užitečné pro strategie sledování trendu

---

## ⚡ Pod kapotou

```
MT5Sugar.buy_stop()
    ↓ sestavuje OrderSendRequest
MT5Service.place_order()
    ↓ volá
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar sestaví OrderSendRequest s TMT5_ORDER_TYPE_BUY_STOP
2. Sugar zavolá Service.place_order() s požadavkem
3. Service předá volání Account.order_send()
4. Account odešle gRPC požadavek do terminálu
5. Sugar ověří returned_code == 10009 (TRADE_RETCODE_DONE)
6. Vrátí ticket pokynu z result.order
7. Pokyn zůstává čekající, dokud cena nedosáhne stop úrovně

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kdy použít

**Použijte `buy_stop()`, když:**

- Obchodujete breakouty nad rezistencí
- Sledujete vzestupný trend (nákup na momentum)
- Chcete vstoupit pouze, pokud cena potvrdí směr
- Implementujete breakout strategie

**Nepoužívejte, když:**

- Potřebujete okamžitou pozici (použijte `buy_market()`)
- Chcete nakoupit za nižší cenu (použijte `buy_limit()`)
- Cena se může obrátit, než dosáhne stopu
- Na trhu v pásmu (falešné breakouty)

---

## 🔗 Příklady

### Příklad 1: Základní vstup na breakout

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuální ASK: 1.0850
    # Rezistence na 1.0870
    # Zadá BUY STOP nad rezistencí
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"Pokyn BUY STOP zadán: #{ticket}")

# Výstup:
# Pokyn BUY STOP zadán: #123456793
```

### Příklad 2: Více úrovní breakoutu

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuální cena: 1.0850
    # Klíčové úrovně rezistence
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Zadá BUY STOP mírně nad každou rezistencí
        stop_price = resistance + 0.0005  # 5 pips nad

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP na {stop_price}: #{ticket}")

    print(f"Celkem breakout pokynů: {len(tickets)}")
```

### Příklad 3: Sledování trendu pomocí BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Zjistí aktuální high
    ask = await sugar.get_ask()

    # Zadá BUY STOP 20 pips nad aktuální cenou
    # (vstoupí pouze, pokud vzestupný trend pokračuje)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips nad

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP na {stop_price} (potvrzuje vzestupný trend)")
    print(f"Pokyn: #{ticket}")
```

---

## Časté chyby

**Chyba 1: Cena pod aktuálním ASK**
```python
# CHYBA: BUY STOP musí být NAD aktuální cenou
# Aktuální ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Pod aktuální cenou
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Řešení:** Zajistěte, aby stop cena byla nad aktuálním ASK
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (nad aktuální)
ticket = await sugar.buy_stop(price=stop_price)
```

**Chyba 2: Záměna BUY STOP s BUY LIMIT**
```python
# BUY LIMIT: Nákup POD aktuální cenou (lepší cena)
# BUY STOP: Nákup NAD aktuální cenou (breakout)

# Aktuální cena: 1.0850

# LIMIT: Nákup, pokud cena klesne na 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Nákup, pokud cena vzroste na 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Chyba 3: Falešné breakouty**
```python
# Cena se dotkne stop úrovně, poté se obrátí
# Pokyn se spustí na 1.0870, poté cena klesne na 1.0850
# Výsledek: Okamžitá ztráta

# Stop pokyn zadán na 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Cena vyskočí na 1.0871 (spustí pokyn)
# Cena klesne zpět na 1.0850 (ztráta)
```

**Řešení:** Umístěte stop za významnou úroveň s rezervou
```python
# Přidejte rezervu za rezistenci
resistance = 1.0870
buffer = 0.0005  # rezerva 5 pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Profi tipy

**Tip 1: Kombinujte se Stop Loss**
```python
# Zadá BUY STOP s okamžitým plánem SL
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips pod vstupem

# Zadá pokyn
ticket = await sugar.buy_stop(price=stop_price)

# Po vyplnění pokynu (stane se pozicí) přidejte SL
# Sledujte a upravte, jakmile se pozice otevře
```

**Tip 2: Použijte s denním high**
```python
# Breakout strategie: nákup nad včerejším high
yesterday_high = 1.0865

# Zadá BUY STOP 5 pips nad
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Viz také

- [sell_stop](sell_stop.md) - Zadání čekajícího pokynu SELL STOP
- [buy_limit](buy_limit.md) - Zadání čekajícího pokynu BUY LIMIT
- [buy_market](buy_market.md) - Okamžité otevření BUY pozice
