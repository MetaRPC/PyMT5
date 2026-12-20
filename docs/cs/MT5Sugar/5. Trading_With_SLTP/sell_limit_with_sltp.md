# Zadání pokynu SELL LIMIT s SL/TP (`sell_limit_with_sltp`)

> **Sugar metoda:** Zadá čekající pokyn SELL LIMIT se Stop Loss a Take Profit.

**Informace o API:**

* **Metoda:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Vrací:** Číslo ticketu pokynu (`int`)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | Ano | `0.0` | Limitní cena (musí být NAD aktuálním BID) |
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

- Zadá pokyn SELL LIMIT nad aktuální cenou
- Nastaví SL/TP na čekajícím pokynu
- Když se pokyn vyplní, SL/TP se automaticky aktivuje
- Podporuje jak absolutní ceny, tak pips od vstupu

**Klíčové chování:**

- Cena SELL LIMIT musí být NAD aktuálním BID
- SL/TP se počítá ze vstupní ceny (ne z aktuální ceny)
- SELL: SL nad vstupem, TP pod vstupem
- Výpočet pips používá jako referenci vstupní cenu
- Pokyn zůstává čekající, dokud není dosaženo ceny

---

## ⚡ Pod kapotou

```
MT5Sugar.sell_limit_with_sltp()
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
3. Vypočítá SL/TP ze vstupní ceny: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Sestaví OrderSendRequest s TMT5_ORDER_TYPE_SELL_LIMIT a SL/TP
5. Odešle pokyn přes Service → Account → gRPC
6. Vrátí ticket pokynu, pokyn zůstává čekající

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kdy použít

**Použijte `sell_limit_with_sltp()`, když:**

- Chcete prodat za vyšší cenu s automatickým řízením rizika
- Plánujete vstup s předem definovanými SL/TP
- Používáte strategii sell the rally s ochranou
- Nastavujete pokyny dříve, než se trh pohne

**Nepoužívejte, když:**

- Potřebujete okamžitý vstup (použijte `sell_market_with_sltp()`)
- Chcete upravit SL/TP po vyplnění pokynu
- Cena se nemusí nikdy dostat na limitní úroveň

---

## 🔗 Příklady

### Příklad 1: Sell the rally s ochranou v pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuální BID: 1.0850
    # Zadání SELL LIMIT na 1.0870 s SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips nad vstupem 1.0870
        tp_pips=100,  # 100 pips pod vstupem 1.0870
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT pokyn: #{ticket} na 1.0870")
    print(f"Po vyplnění: SL=1.0920, TP=1.0770")
```

### Příklad 2: Vstup na úrovni resistance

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

    # Resistance na 1.0900
    resistance = 1.0900

    # Zadání SELL LIMIT na resistance s absolutními SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips nad resistance
        tp=resistance - 0.0100,  # TP 100 pips pod
        comment="Resistance rejection"
    )

    print(f"Pokyn na resistance {resistance}: #{ticket}")
```

### Příklad 3: Žebřík ziskových cílů

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nejprve otevření pozice SELL
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Poté zadání pokynů SELL LIMIT jako ziskových cílů
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: zavřít 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: zavřít 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: zavřít 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Ziskový cíl #{ticket} na {entry}")
```

---

## Časté chyby

**Chyba 1: Vstupní cena pod aktuálním BID**
```python
# CHYBA: SELL LIMIT musí být NAD aktuální cenou
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Pod aktuálním BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Pokyn selhal: Neplatná cena"
```

**Řešení:** Zajistěte, aby limitní cena byla nad aktuálním BID
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (nad)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Chyba 2: Špatný směr SL/TP pro SELL**
```python
# CHYBA: SL pod vstupem, TP nad vstupem (obráceně!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # ŠPATNĚ: Pod vstupem
    tp=1.0900   # ŠPATNĚ: Nad vstupem
)
```

**Řešení:** SELL = SL nad, TP pod
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Nad vstupem (1.0920)
    tp=entry - 0.0100   # Pod vstupem (1.0770)
)
```

**Chyba 3: Výpočet z aktuální ceny místo ze vstupu**
```python
# ŠPATNĚ: SL/TP relativní k aktuální ceně, ne ke vstupu
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # ŠPATNĚ: Od aktuální ceny (1.0900)
    tp=bid - 0.0100   # ŠPATNĚ: Od aktuální ceny (1.0750)
)
# Když se pokyn vyplní na 1.0870, SL je vzdálen jen 30 pips!
```

**Řešení:** Použijte pips nebo počítejte ze vstupní ceny
```python
entry = 1.0870

# Možnost 1: Použijte pips (automaticky)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips od vstupu
    tp_pips=100   # 100 pips od vstupu
)

# Možnost 2: Výpočet ze vstupu
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Od vstupu
    tp=entry - 0.0100   # Od vstupu
)
```

---

## Pro tipy

**Tip 1: Předzadávejte pokyny na klíčových úrovních**
```python
# Zadejte pokyny dříve, než trh dosáhne resistance
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"Zadáno {len(tickets)} pokynů na resistance")
```

**Tip 2: Dynamický SL podle vzdálenosti vstupu**
```python
# Těsnější SL pro bližší cíle
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Blízký cíl = těsný SL
    (1.0880, 40),  # Střední cíl = střední SL
    (1.0900, 50)   # Vzdálený cíl = širší SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**Tip 3: Kombinace se škálováním pozice**
```python
# Otevřete malou pozici, přidávejte další pomocí limitů
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Přidat více, pokud cena vystoupá na resistance
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips nad
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Počáteční: #{initial}, Přidaná: #{add_on}")
```

---

## 📚 Viz také

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT s SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL za tržní cenu s SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT bez SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Úprava SL/TP po vyplnění
