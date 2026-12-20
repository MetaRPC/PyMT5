# Otevření pozice SELL s SL/TP (`sell_market_with_sltp`)

> **Sugar metoda:** Otevře pozici SELL za tržní cenu se Stop Loss a Take Profit jediným voláním.

**Informace o API:**

* **Metoda:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Vrací:** Číslo ticketu pozice (`int`)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | Ne | `0.01` | Objem pozice v lots |
| `sl` | `Optional[float]` | Ne | `None` | Cena Stop Loss (absolutní cena) |
| `tp` | `Optional[float]` | Ne | `None` | Cena Take Profit (absolutní cena) |
| `sl_pips` | `Optional[float]` | Ne | `None` | Stop Loss v pips (alternativa k sl) |
| `tp_pips` | `Optional[float]` | Ne | `None` | Take Profit v pips (alternativa k tp) |
| `comment` | `str` | Ne | `""` | Komentář pokynu (viditelný v terminálu) |
| `magic` | `int` | Ne | `0` | Magic number pro identifikaci pokynu |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `int` | Číslo ticketu pozice (jedinečný identifikátor) |

**Vyvolá:**

- `ValueError`, pokud symbol není uveden a není nastaven žádný výchozí
- `RuntimeError`, pokud provedení pokynu selže (returned_code != 10009)

---

## 🏛️ Základy

**Co dělá:**

- Otevře pozici SELL za aktuální cenu BID
- Automaticky nastaví Stop Loss a Take Profit
- Podporuje jak absolutní ceny, tak zápis v pips
- Vypočítá SL/TP z pips pomocí hodnoty point symbolu

**Klíčové chování:**

- SELL: SL nad vstupem, TP pod vstupem
- Lze použít absolutní ceny (sl, tp) NEBO pips (sl_pips, tp_pips)
- Výpočet pips: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Pokud se použijí pips, načte informace o symbolu
- Výchozí slippage: 10 points

---

## ⚡ Pod kapotou

```
MT5Sugar.sell_market_with_sltp()
    ↓ načte cenu
MT5Service.get_symbol_tick()
    ↓ pokud jsou zadány pips, načte
MT5Sugar.get_symbol_info()
    ↓ vypočítá ceny SL/TP
    ↓ sestaví OrderSendRequest s SL/TP
MT5Service.place_order()
    ↓ volá
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar načte aktuální tick (cena BID)
2. Pokud jsou zadány sl_pips nebo tp_pips, načte informace o symbolu pro hodnotu point
3. Vypočítá ceny SL/TP: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Sestaví OrderSendRequest s poli stop_loss a take_profit
5. Odešle pokyn přes Service → Account → gRPC
6. Při úspěchu vrátí číslo ticketu

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kdy použít

**Použijte `sell_market_with_sltp()`, když:**

- Potřebujete řízení rizika hned od vstupu (SL/TP jsou povinné)
- Chcete nastavit SL/TP v pips (snazší než výpočet cen)
- Implementujete automatizované strategie s pevným risk/reward
- Očekáváte pokles ceny s definovaným rizikem

**Nepoužívejte, když:**

- Chcete přidat SL/TP později (použijte `sell_market()`, pak `modify_position_sltp()`)
- Potřebujete složitou logiku úprav pokynů
- SL/TP zpočátku nejsou potřeba

---

## 🔗 Příklady

### Příklad 1: Použití pips (doporučeno)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevření SELL s 50 pips SL a 100 pips TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips nad vstupem
        tp_pips=100,  # Take Profit 100 pips pod vstupem
        comment="1:2 risk/reward"
    )

    print(f"Pozice SELL otevřena: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Výstup:
# Pozice SELL otevřena: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Příklad 2: Použití absolutních cen

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Získání aktuální ceny
    bid = await sugar.get_bid()  # 1.0850

    # Otevření SELL s konkrétními cenami SL/TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss na 1.0900 (nad vstupem)
        tp=1.0750,  # Take Profit na 1.0750 (pod vstupem)
        comment="Resistance/Support levels"
    )

    print(f"SELL na {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Příklad 3: Strategie klesajícího trendu

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Kontrola, zda jsme v klesajícím trendu (zjednodušeno)
    bid = await sugar.get_bid()

    # Otevření SELL v očekávání pokračování
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Těsný stop
        tp_pips=120,  # 3x reward
        comment="Downtrend continuation"
    )

    print(f"Pozice SELL: #{ticket}")
    print(f"Risk/Reward: 1:3")

    # Sledování pozice
    floating_profit = await sugar.get_floating_profit()
    print(f"Aktuální P&L: ${floating_profit:.2f}")
```

---

## Časté chyby

**Chyba 1: Špatný směr SL/TP pro SELL**
```python
# CHYBA: SL pod vstupem, TP nad vstupem (obráceně!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # ŠPATNĚ: SL pod vstupem
    tp=1.0900   # ŠPATNĚ: TP nad vstupem
)
# Pokyn pravděpodobně selže nebo se spustí okamžitě
```

**Řešení:** Pamatujte na SELL: SL nad, TP pod
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Správně: SL nad vstupem (50 pips)
    tp=1.0750   # Správně: TP pod vstupem (100 pips)
)
```

**Chyba 2: Záměna logiky SL/TP pro BUY a SELL**
```python
# BUY: SL pod, TP nad
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips POD vstupem
    tp_pips=100  # 100 pips NAD vstupem
)

# SELL: SL nad, TP pod (opačně!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips NAD vstupem
    tp_pips=100  # 100 pips POD vstupem
)
```

**Chyba 3: Použití stejných absolutních cen pro více obchodů**
```python
# CHYBA: Trh se pohnul, staré ceny SL/TP jsou neplatné
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# O 1 hodinu později, cena na 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Stále platné, ale velmi daleko (100 pips!)
    tp=1.0750   # Již zasaženo! Pokyn selže
)
```

**Řešení:** Pro konzistentní chování použijte pips
```python
# Funguje bez ohledu na aktuální cenu
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Později stále funguje správně
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Pro tipy

**Tip 1: Trailing SELL s lepším vstupem**
```python
# Pokud cena klesá, počkejte na lepší vstup
initial_bid = await sugar.get_bid()  # 1.0850

# Počkejte 60 sekund
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Lepší vstup (cena klesla)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Tip 2: Kombinace s úrovněmi resistance**
```python
# Prodej na resistance s SL nad resistance
resistance = 1.0900
bid = await sugar.get_bid()

# Obchodujte jen poblíž resistance
if abs(bid - resistance) < 0.0010:  # V rozmezí 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips nad resistance
        tp=resistance - 0.0100,  # TP 100 pips pod
        comment="Sell at resistance"
    )
```

**Tip 3: Škálování pomocí více pozic**
```python
# Otevřete více pozic SELL s různými úrovněmi TP
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # TP 50, 75, 100 pips

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"Otevřeno {len(tickets)} škálovaných pozic")
```

---

## 📚 Viz také

- [buy_market_with_sltp](buy_market_with_sltp.md) - Otevření BUY s SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT s SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Otevření SELL bez SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Úprava SL/TP po otevření
