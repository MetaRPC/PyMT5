# Zadání pokynu BUY LIMIT s SL/TP (`buy_limit_with_sltp`)

> **Sugar metoda:** Zadá čekající pokyn BUY LIMIT se Stop Loss a Take Profit.

**Informace o API:**

* **Metoda:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Vrací:** Číslo ticketu pokynu (`int`)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ne | `None` | Obchodní symbol (použije výchozí, pokud není uveden) |
| `volume` | `float` | Ne | `0.01` | Objem pokynu v lots |
| `price` | `float` | Ano | `0.0` | Limitní cena (musí být POD aktuálním ASK) |
| `sl` | `Optional[float]` | Ne | `None` | Cena Stop Loss (absolutní cena) |
| `tp` | `Optional[float]` | Ne | `None` | Cena Take Profit (absolutní cena) |
| `sl_pips` | `Optional[float]` | Ne | `None` | Stop Loss v pips od vstupu (alternativa k sl) |
| `tp_pips` | `Optional[float]` | Ne | `None` | Take Profit v pips od vstupu (alternativa k tp) |
| `comment` | `str` | Ne | `""` | Komentář pokynu (viditelný v terminálu) |
| `magic` | `int` | Ne | `0` | Magic number pro identifikaci pokynu |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `int` | Číslo ticketu pokynu (jedinečný identifikátor) |

**Vyvolá:**

- `ValueError`, pokud symbol není uveden a není nastaven žádný výchozí
- `RuntimeError`, pokud zadání pokynu selže (returned_code != 10009)

---

## 🏛️ Základy

**Co dělá:**

- Zadá pokyn BUY LIMIT pod aktuální cenou
- Nastaví SL/TP na čekajícím pokynu
- Když se pokyn vyplní, SL/TP se automaticky aktivuje
- Podporuje jak absolutní ceny, tak pips od vstupu

**Klíčové chování:**

- Cena BUY LIMIT musí být POD aktuálním ASK
- SL/TP se počítá ze vstupní ceny (ne z aktuální ceny)
- BUY: SL pod vstupem, TP nad vstupem
- Výpočet pips používá jako referenci vstupní cenu
- Pokyn zůstává čekající, dokud není dosaženo ceny

---

## ⚡ Pod kapotou

```
MT5Sugar.buy_limit_with_sltp()
    ↓ pokud jsou zadány pips, načte
MT5Sugar.get_symbol_info()
    ↓ vypočítá SL/TP ze vstupní ceny
    ↓ sestaví OrderSendRequest s SL/TP
MT5Service.place_order()
    ↓ volá
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar ověří parametr vstupní ceny
2. Pokud jsou zadány sl_pips nebo tp_pips, načte informace o symbolu pro hodnotu point
3. Vypočítá SL/TP ze vstupní ceny: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Sestaví OrderSendRequest s TMT5_ORDER_TYPE_BUY_LIMIT a SL/TP
5. Odešle pokyn přes Service → Account → gRPC
6. Vrátí ticket pokynu, pokyn zůstává čekající

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kdy použít

**Použijte `buy_limit_with_sltp()`, když:**

- Chcete nakoupit za nižší cenu s automatickým řízením rizika
- Plánujete vstup s předem definovanými SL/TP
- Používáte strategii buy the dip s ochranou
- Nastavujete pokyny dříve, než se trh pohne

**Nepoužívejte, když:**

- Potřebujete okamžitý vstup (použijte `buy_market_with_sltp()`)
- Chcete upravit SL/TP po vyplnění pokynu
- Cena se nemusí nikdy dostat na limitní úroveň

---

## 🔗 Příklady

### Příklad 1: Buy the dip s ochranou v pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuální ASK: 1.0850
    # Zadání BUY LIMIT na 1.0840 s SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips pod vstupem 1.0840
        tp_pips=100,  # 100 pips nad vstupem 1.0840
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT pokyn: #{ticket} na 1.0840")
    print(f"Po vyplnění: SL=1.0790, TP=1.0940")
```

### Příklad 2: Vstup na úrovni supportu

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Support na 1.0820
    support = 1.0820

    # Zadání BUY LIMIT na supportu s absolutními SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips pod supportem
        tp=support + 0.0100,  # TP 100 pips nad
        comment="Support bounce"
    )

    print(f"Pokyn na supportu {support}: #{ticket}")
```

### Příklad 3: Gridové obchodování s ochranou

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuální ASK: 1.0850
    # Zadání gridu pokynů BUY LIMIT níže
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Grid pokyn #{ticket} na {entry_price}")

    print(f"Celkem grid pokynů: {len(tickets)}")
```

---

## Časté chyby

**Chyba 1: Použití aktuální ceny pro výpočet SL/TP**
```python
# ŠPATNĚ: Výpočet SL/TP z aktuální ceny
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# CHYBA: SL/TP by měl být relativní ke vstupu (1.0840), ne k aktuální ceně (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # ŠPATNĚ: Založeno na aktuální ceně
    tp=ask + 0.0100   # ŠPATNĚ: Založeno na aktuální ceně
)
```

**Řešení:** Vypočítejte SL/TP ze vstupní ceny nebo použijte pips
```python
entry_price = 1.0840

# Možnost 1: Použijte pips (automatický výpočet od vstupu)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Možnost 2: Výpočet ze vstupní ceny
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Od vstupu
    tp=entry_price + 0.0100   # Od vstupu
)
```

**Chyba 2: Vstupní cena nad aktuálním ASK**
```python
# CHYBA: BUY LIMIT musí být POD aktuální cenou
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Nad aktuálním ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Pokyn selhal: Neplatná cena"
```

**Řešení:** Zajistěte, aby limitní cena byla pod aktuálním ASK
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (pod)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Chyba 3: Zapomenutý směr SL/TP**
```python
# CHYBA: SL nad vstupem, TP pod vstupem (obráceně!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # ŠPATNĚ: Nad vstupem
    tp=1.0830   # ŠPATNĚ: Pod vstupem
)
```

**Řešení:** BUY = SL pod, TP nad
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Pod vstupem
    tp=entry + 0.0100   # Nad vstupem
)
```

---

## Pro tipy

**Tip 1: Používejte pips pro čisté pokyny**
```python
# Pips automaticky vypočítá správné SL/TP od vstupu
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Bude 1.0790
    tp_pips=100,  # Bude 1.0940
    comment="Clean setup"
)
```

**Tip 2: Zadávejte pokyny před známými úrovněmi**
```python
# Ekonomický kalendář: support na 1.0820
# Zadejte pokyn dříve, než trh dosáhne úrovně
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Pokyn čeká, dokud cena neklesne na 1.0820
```

**Tip 3: Zkontrolujte stav pokynu později**
```python
# Zadejte pokyn
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Později: zkontrolujte, zda je vyplněn
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Pokyn #{ticket} vyplněn a nyní je pozicí")
        break

if not filled:
    print(f"Pokyn #{ticket} stále čeká")
```

---

## 📚 Viz také

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT s SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY za tržní cenu s SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT bez SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Úprava SL/TP po vyplnění
