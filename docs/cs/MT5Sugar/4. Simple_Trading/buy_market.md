# Otevření BUY pozice za tržní cenu (`buy_market`)

> **Sugar metoda:** Otevře BUY pozici za aktuální tržní cenu jedním voláním.

**Informace o API:**

* **Metoda:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Vrací:** Číslo ticketu pozice (`int`)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def buy_market(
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

- Načte aktuální ASK cenu z terminálu
- Vytvoří požadavek na BUY market pokyn
- Provede pokyn s tolerancí slippage 10 bodů
- Vrátí číslo ticketu při úspěchu

**Klíčové chování:**

- BUY = zisk, když cena ROSTE
- Používá ASK cenu (vyšší cena)
- Výchozí slippage: 10 bodů
- Vyvolá výjimku, pokud pokyn selže
- Pozice se otevře okamžitě za tržní cenu

---

## ⚡ Pod kapotou

```
MT5Sugar.buy_market()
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
2. Sugar sestaví OrderSendRequest s TMT5_ORDER_TYPE_BUY
3. Sugar zavolá Service.place_order() s požadavkem
4. Service předá volání Account.order_send()
5. Account odešle gRPC požadavek do terminálu
6. Sugar ověří returned_code == 10009 (TRADE_RETCODE_DONE)
7. Vrátí číslo ticketu z result.order

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kdy použít

**Použijte `buy_market()`, když:**

- Očekáváte, že cena půjde NAHORU
- Potřebujete okamžité provedení pozice
- Nepotřebujete Stop Loss ani Take Profit (jednoduchý vstup)
- Stavíte základní obchodní strategie

**Nepoužívejte, když:**

- Potřebujete SL/TP při vstupu (použijte `buy_market_with_sltp()`)
- Chcete vstoupit za konkrétní cenu (použijte `buy_limit()` nebo `buy_stop()`)
- Trh je zavřený nebo nelikvidní
- Cena se pohybuje příliš rychle (zvažte čekající pokyny)

---

## 🔗 Příklady

### Příklad 1: Základní BUY pozice

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevře BUY pozici s výchozím objemem (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Pozice otevřena: #{ticket}")

# Výstup:
# Pozice otevřena: #123456789
```

### Příklad 2: BUY s vlastními parametry

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Otevře BUY pozici 0.1 lot na GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Příklad 3: Ošetření chyb

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Úspěch! Ticket: {ticket}")

        # Zjistí aktuální zůstatek po obchodu
        balance = await sugar.get_balance()
        print(f"Nový zůstatek: ${balance}")

    except RuntimeError as e:
        print(f"Pokyn selhal: {e}")
        # Ošetřete selhání (např. nedostatečná marže, zavřený trh)
```

---

## Časté chyby

**Chyba 1: Není zadán symbol**
```python
# CHYBA: Není nastaven výchozí symbol
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Vyvolá ValueError
```

**Řešení:** Vždy nastavte výchozí symbol nebo jej předejte explicitně
```python
# Možnost 1: Nastavit výchozí
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Možnost 2: Předat explicitně
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Chyba 2: Nedostatečná marže**
```python
# CHYBA: Pokus o otevření pozice větší, než umožňuje marže účtu
try:
    ticket = await sugar.buy_market(volume=10.0)  # Příliš velký objem
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Řešení:** Před obchodováním zkontrolujte volnou marži
```python
free_margin = await sugar.get_free_margin()
# Vypočítá bezpečný objem na základě volné marže
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Chyba 3: Zavřený trh**
```python
# CHYBA: Pokus o obchodování o víkendu nebo o svátcích
try:
    ticket = await sugar.buy_market()  # Trh je zavřený
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Řešení:** Zkontrolujte obchodní hodiny nebo situaci ošetřete elegantně
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Trh je zavřený, zkusím to znovu později")
    else:
        raise
```

---

## Profi tipy

**Tip 1: Uložte ticket pro pozdější operace**
```python
# Otevře pozici a uloží ticket
ticket = await sugar.buy_market(volume=0.1)

# Později: zavře tuto konkrétní pozici
await sugar.close_position(ticket)
```

**Tip 2: Použijte magic numbers pro seskupení obchodů**
```python
# Obchody strategie 1 používají magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Obchody strategie 2 používají magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Zavřete pouze obchody strategie 1 filtrováním podle magic number
```

**Tip 3: Zkontrolujte cenu před otevřením**
```python
# Ověří, že vstupní cena je rozumná
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Obchoduje pouze, pokud je spread rozumný
if spread < 0.0005:  # 5 pips pro EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread je příliš široký: {spread}")
```

---

## 📚 Viz také

- [sell_market](sell_market.md) - Otevření SELL pozice za tržní cenu
- [buy_limit](buy_limit.md) - Zadání čekajícího pokynu BUY LIMIT
- [buy_stop](buy_stop.md) - Zadání čekajícího pokynu BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Otevření BUY se SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Zavření pozice podle ticketu
