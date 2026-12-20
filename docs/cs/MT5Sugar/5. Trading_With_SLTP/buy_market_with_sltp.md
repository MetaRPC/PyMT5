# Otevření pozice BUY s SL/TP (`buy_market_with_sltp`)

> **Sugar metoda:** Otevře pozici BUY za tržní cenu se Stop Loss a Take Profit jediným voláním.

**Informace o API:**

* **Metoda:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Vrací:** Číslo ticketu pozice (`int`)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def buy_market_with_sltp(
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

- Otevře pozici BUY za aktuální cenu ASK
- Automaticky nastaví Stop Loss a Take Profit
- Podporuje jak absolutní ceny, tak zápis v pips
- Vypočítá SL/TP z pips pomocí hodnoty point symbolu

**Klíčové chování:**

- BUY: SL pod vstupem, TP nad vstupem
- Lze použít absolutní ceny (sl, tp) NEBO pips (sl_pips, tp_pips)
- Výpočet pips: `price ± (pips × point × 10)`
- Pokud se použijí pips, načte informace o symbolu
- Výchozí slippage: 10 points

---

## ⚡ Pod kapotou

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar načte aktuální tick (cena ASK)
2. Pokud jsou zadány sl_pips nebo tp_pips, načte informace o symbolu pro hodnotu point
3. Vypočítá ceny SL/TP: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Sestaví OrderSendRequest s poli stop_loss a take_profit
5. Odešle pokyn přes Service → Account → gRPC
6. Při úspěchu vrátí číslo ticketu

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kdy použít

**Použijte `buy_market_with_sltp()`, když:**

- Potřebujete řízení rizika hned od vstupu (SL/TP jsou povinné)
- Chcete nastavit SL/TP v pips (snazší než výpočet cen)
- Implementujete automatizované strategie s pevným risk/reward
- Potřebujete pozici otevřenou okamžitě s ochranou

**Nepoužívejte, když:**

- Chcete přidat SL/TP později (použijte `buy_market()`, pak `modify_position_sltp()`)
- Potřebujete složitou logiku úprav pokynů
- SL/TP zpočátku nejsou potřeba

---

## 🔗 Příklady

### Příklad 1: Použití pips (doporučeno)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otevření BUY s 50 pips SL a 100 pips TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips pod vstupem
        tp_pips=100,  # Take Profit 100 pips nad vstupem
        comment="1:2 risk/reward"
    )

    print(f"Pozice BUY otevřena: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Výstup:
# Pozice BUY otevřena: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Příklad 2: Použití absolutních cen

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Získání aktuální ceny
    ask = await sugar.get_ask()  # 1.0850

    # Otevření BUY s konkrétními cenami SL/TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss na 1.0800
        tp=1.0950,  # Take Profit na 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY na {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Příklad 3: Strategie řízení rizika

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pevné riziko: 1 % zůstatku účtu
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% riziko

    # Výpočet objemu na základě 50 pip SL
    # Pro EURUSD: 1 pip = $1 na 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Zjednodušeno

    # Otevření s 1:2 risk/reward
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x reward
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Pozice: #{ticket}")
    print(f"Riziko: ${risk_amount:.2f} (1 % z ${balance})")
    print(f"Objem: {volume:.2f} lots")
```

---

## Časté chyby

**Chyba 1: Míchání pips a cen**
```python
# CHYBA: Nemíchejte sl/tp se sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absolutní cena
    tp_pips=100     # Pips
)
# Obě se použijí, tp_pips přepíše tp
```

**Řešení:** Použijte buď absolutní ceny, NEBO pips, ne obojí
```python
# Možnost 1: Vše v pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Možnost 2: Vše v absolutních cenách
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Chyba 2: Špatný směr SL/TP pro BUY**
```python
# CHYBA: SL nad vstupem, TP pod vstupem (obráceně!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # ŠPATNĚ: SL nad vstupem
    tp=1.0800   # ŠPATNĚ: TP pod vstupem
)
# Pokyn pravděpodobně selže nebo se spustí okamžitě
```

**Řešení:** Pamatujte na BUY: SL pod, TP nad
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Správně: SL pod vstupem (50 pips)
    tp=1.0950   # Správně: TP nad vstupem (100 pips)
)
```

**Chyba 3: SL/TP příliš blízko vstupu**
```python
# CHYBA: Nedodržena minimální stop úroveň brokera
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Příliš blízko (minimum brokera je 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Pokyn selhal: Neplatné stopy"
```

**Řešení:** Zkontrolujte minimální stop úroveň brokera
```python
# Používejte rozumné vzdálenosti SL/TP
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Nad minimem brokera
    tp_pips=40
)
```

---

## Pro tipy

**Tip 1: Rychlý poměr risk/reward 1:2**
```python
# Nastavte TP na 2x SL pro 1:2 R/R
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Tip 2: Používejte pips pro konzistentní riziko napříč symboly**
```python
# Stejné hodnoty pips fungují napříč různými symboly
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} pozice: #{ticket}")
```

**Tip 3: Vypočítejte skutečnou výši rizika**
```python
# Zkontrolujte skutečné dolarové riziko před obchodováním
sl_pips = 50
volume = 0.1

# Pro EURUSD: 1 pip ≈ $1 na 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Riziko: ${risk_dollars} pro {volume} lots s {sl_pips} pip SL")

if risk_dollars <= 100:  # Kontrola maximálního rizika
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Viz také

- [sell_market_with_sltp](sell_market_with_sltp.md) - Otevření SELL s SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT s SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Otevření BUY bez SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Úprava SL/TP po otevření
