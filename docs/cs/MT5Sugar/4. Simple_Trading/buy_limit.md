# Zadání pokynu BUY LIMIT (`buy_limit`)

> **Sugar metoda:** Zadá čekající pokyn BUY LIMIT pro nákup pod aktuální cenou.

**Informace o API:**

* **Metoda:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Vrací:** Číslo ticketu pokynu (`int`)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def buy_limit(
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
| `price` | `float` | Ano | `0.0` | Limitní cena (musí být POD aktuálním ASK) |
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

- Vytvoří čekající pokyn BUY LIMIT
- Pokyn se spustí, když ASK cena klesne na zadanou úroveň
- Při spuštění se automaticky převede na BUY pozici
- Pokyn zůstává čekající, dokud není spuštěn nebo zrušen

**Klíčové chování:**

- Cena BUY LIMIT musí být POD aktuálním ASK
- Pokyn se provede pouze za zadanou cenu nebo lepší
- Používá se k nákupu za nižší cenu (buy the dip)
- Nepoužívá slippage (limitní pokyn se vyplní za přesnou cenu)

---

## ⚡ Pod kapotou

```
MT5Sugar.buy_limit()
    ↓ sestavuje OrderSendRequest
MT5Service.place_order()
    ↓ volá
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar sestaví OrderSendRequest s TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar zavolá Service.place_order() s požadavkem
3. Service předá volání Account.order_send()
4. Account odešle gRPC požadavek do terminálu
5. Sugar ověří returned_code == 10009 (TRADE_RETCODE_DONE)
6. Vrátí ticket pokynu z result.order
7. Pokyn zůstává v terminálu čekající, dokud není dosaženo ceny

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kdy použít

**Použijte `buy_limit()`, když:**

- Chcete nakoupit za nižší cenu (čekat na pullback)
- Plánujete vstup předtím, než cena dosáhne úrovně
- Chcete se vyhnout placení spreadu při okamžitém provedení
- Implementujete strategii buy the dip

**Nepoužívejte, když:**

- Potřebujete okamžitou pozici (použijte `buy_market()`)
- Chcete nakoupit nad aktuální cenou (použijte `buy_stop()`)
- Cena nemusí nikdy dosáhnout limitní úrovně (zvažte market pokyn)

---

## 🔗 Příklady

### Příklad 1: Základní pokyn Buy Limit

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuální ASK: 1.0850
    # Zadá BUY LIMIT na 1.0840 (pod aktuální cenou)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"Pokyn BUY LIMIT zadán: #{ticket}")

# Výstup:
# Pokyn BUY LIMIT zadán: #123456791
```

### Příklad 2: Více limitních pokynů (grid trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuální cena: 1.0850
    # Zadá pokyny BUY LIMIT na více úrovních
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Pokyn #{ticket} na {price}")

    print(f"Celkem zadaných pokynů: {len(tickets)}")
```

### Příklad 3: Podmíněný limitní pokyn

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Zjistí aktuální cenu
    ask = await sugar.get_ask()

    # Zadá limit 20 pips pod aktuální cenou
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips níže

    # Zajistí, že cena je rozumná
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT nastaven na {limit_price}")
    else:
        print("Vypočtena neplatná limitní cena")
```

---

## Časté chyby

**Chyba 1: Cena nad aktuálním ASK**
```python
# CHYBA: BUY LIMIT musí být POD aktuální cenou
# Aktuální ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Nad aktuální cenou
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Řešení:** Zajistěte, aby limitní cena byla pod aktuálním ASK
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (pod aktuální)
ticket = await sugar.buy_limit(price=limit_price)
```

**Chyba 2: Špatný formát ceny**
```python
# CHYBA: Použití pips místo ceny
ticket = await sugar.buy_limit(price=20)  # ŠPATNĚ: 20 není cena
```

**Řešení:** Použijte skutečnou cenu, ne pips
```python
# Nejprve zjistěte aktuální cenu
ask = await sugar.get_ask()  # 1.0850

# Vypočítejte cílovou cenu
target = ask - 0.0020  # 20 pips níže pro EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Profi tipy

**Tip 1: Použijte digits symbolu pro přesnost ceny**
```python
# Zajistí, že cena má správný počet desetinných míst
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Zaokrouhlí limitní cenu na digits symbolu
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Tip 2: Sledujte čekající pokyny**
```python
# Zadá limitní pokyn
ticket = await sugar.buy_limit(price=1.0840)

# Zkontroluje, zda je pokyn stále čekající, nebo vyplněný
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Pokyn {ticket} je stále čekající")
        break
else:
    print(f"Pokyn {ticket} byl vyplněn (stal se pozicí)")
```

**Tip 3: Kombinujte se Stop Loss**
```python
# Zadá limitní pokyn, poté jej po vyplnění upraví přidáním SL
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Počkejte, až se pokyn vyplní (stane se pozicí)
# Poté přidejte stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # SL 20 pips
    )
except ValueError:
    print("Pokyn ještě není vyplněn")
```

---

## 📚 Viz také

- [sell_limit](sell_limit.md) - Zadání čekajícího pokynu SELL LIMIT
- [buy_stop](buy_stop.md) - Zadání čekajícího pokynu BUY STOP
- [buy_market](buy_market.md) - Okamžité otevření BUY pozice
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT se SL/TP
