# BUY-Position mit SL/TP eröffnen (`buy_market_with_sltp`)

> **Sugar-Methode:** Eröffnet eine BUY-Position zum Markt mit Stop Loss und Take Profit in einem einzigen Aufruf.

**API-Informationen:**

* **Methode:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Gibt zurück:** Ticketnummer der Position (`int`)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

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

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nein | `None` | Handelssymbol (verwendet Standardwert, falls nicht angegeben) |
| `volume` | `float` | Nein | `0.01` | Positionsvolumen in Lots |
| `sl` | `Optional[float]` | Nein | `None` | Stop-Loss-Preis (absoluter Preis) |
| `tp` | `Optional[float]` | Nein | `None` | Take-Profit-Preis (absoluter Preis) |
| `sl_pips` | `Optional[float]` | Nein | `None` | Stop Loss in Pips (Alternative zu sl) |
| `tp_pips` | `Optional[float]` | Nein | `None` | Take Profit in Pips (Alternative zu tp) |
| `comment` | `str` | Nein | `""` | Order-Kommentar (im Terminal sichtbar) |
| `magic` | `int` | Nein | `0` | Magic number zur Order-Identifikation |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `int` | Ticketnummer der Position (eindeutiger Bezeichner) |

**Raises:**

- `ValueError`, wenn Symbol nicht angegeben und kein Standard gesetzt ist
- `RuntimeError`, wenn die Order-Ausführung fehlschlägt (returned_code != 10009)

---

## 🏛️ Grundlagen

**Was sie tut:**

- Eröffnet eine BUY-Position zum aktuellen ASK-Kurs
- Setzt Stop Loss und Take Profit automatisch
- Unterstützt sowohl absolute Preise als auch die Pips-Notation
- Berechnet SL/TP aus Pips unter Verwendung des Point-Werts des Symbols

**Wichtige Verhaltensweisen:**

- BUY: SL unter dem Einstieg, TP über dem Einstieg
- Es können absolute Preise (sl, tp) ODER Pips (sl_pips, tp_pips) verwendet werden
- Pips-Berechnung: `price ± (pips × point × 10)`
- Ruft Symbolinformationen ab, wenn Pips verwendet werden
- Standard-Slippage: 10 Points

---

## ⚡ Unter der Haube

```
MT5Sugar.buy_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar ruft den aktuellen Tick ab (ASK-Kurs)
2. Falls sl_pips oder tp_pips übergeben wurden, ruft es die Symbolinformationen für den Point-Wert ab
3. Berechnet die SL/TP-Preise: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Baut einen OrderSendRequest mit den Feldern stop_loss und take_profit
5. Sendet die Order über Service → Account → gRPC
6. Gibt bei Erfolg die Ticketnummer zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wann zu verwenden

**Verwenden Sie `buy_market_with_sltp()`, wenn:**

- Sie Risikomanagement ab dem Einstieg benötigen (SL/TP erforderlich)
- Sie SL/TP in Pips angeben möchten (einfacher als Preise zu berechnen)
- Sie automatisierte Strategien mit festem Chance-Risiko-Verhältnis umsetzen
- Sie eine Position sofort mit Absicherung eröffnen müssen

**Nicht verwenden, wenn:**

- Sie SL/TP später hinzufügen möchten (verwenden Sie `buy_market()`, dann `modify_position_sltp()`)
- Sie komplexe Logik zur Order-Änderung benötigen
- SL/TP zunächst nicht erforderlich sind

---

## 🔗 Beispiele

### Beispiel 1: Pips verwenden (empfohlen)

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

    # BUY mit SL von 50 Pips und TP von 100 Pips eröffnen
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 Pips unter dem Einstieg
        tp_pips=100,  # Take Profit 100 Pips über dem Einstieg
        comment="1:2 risk/reward"
    )

    print(f"BUY-Position eröffnet: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Ausgabe:
# BUY position opened: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Beispiel 2: Absolute Preise verwenden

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

    # Aktuellen Kurs abrufen
    ask = await sugar.get_ask()  # 1.0850

    # BUY mit bestimmten SL/TP-Preisen eröffnen
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss bei 1.0800
        tp=1.0950,  # Take Profit bei 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY bei {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Beispiel 3: Risikomanagement-Strategie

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

    # Fester Risikobetrag: 1% des Kontostands
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% Risiko

    # Volumen auf Basis von 50 Pips SL berechnen
    # Für EURUSD: 1 Pip = $1 pro 0.1 Lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # vereinfacht

    # Mit Chance-Risiko-Verhältnis 1:2 eröffnen
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x Gewinn
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Position: #{ticket}")
    print(f"Risiko: ${risk_amount:.2f} (1% von ${balance})")
    print(f"Volumen: {volume:.2f} lots")
```

---

## Häufige Fallstricke

**Fallstrick 1: Pips und Preise mischen**
```python
# FEHLER: sl/tp nicht mit sl_pips/tp_pips mischen
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # absoluter Preis
    tp_pips=100     # Pips
)
# Beide werden verwendet, tp_pips überschreibt tp
```

**Lösung:** Verwenden Sie entweder absolute Werte ODER Pips, nicht beides
```python
# Variante 1: alles in Pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Variante 2: alles absolut
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Fallstrick 2: Falsche SL/TP-Richtung für BUY**
```python
# FEHLER: SL über dem Einstieg, TP unter dem Einstieg (verkehrt herum!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # FALSCH: SL über dem Einstieg
    tp=1.0800   # FALSCH: TP unter dem Einstieg
)
# Die Order schlägt wahrscheinlich fehl oder wird sofort ausgelöst
```

**Lösung:** Merken Sie sich BUY: SL darunter, TP darüber
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Richtig: SL unter dem Einstieg (50 Pips)
    tp=1.0950   # Richtig: TP über dem Einstieg (100 Pips)
)
```

**Fallstrick 3: SL/TP zu nah am Einstieg**
```python
# FEHLER: minimales Stop-Level des Brokers nicht eingehalten
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # zu nah (Broker-Minimum ist 10 Pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Lösung:** Prüfen Sie das minimale Stop-Level des Brokers
```python
# Verwenden Sie sinnvolle SL/TP-Abstände
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # über dem Broker-Minimum
    tp_pips=40
)
```

---

## Profi-Tipps

**Tipp 1: Schnelles Chance-Risiko-Verhältnis 1:2**
```python
# TP auf das 2-Fache des SL setzen für ein R/R von 1:2
sl_pips = 50
tp_pips = sl_pips * 2  # 100 Pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Tipp 2: Verwenden Sie Pips für einheitliches Risiko über alle Symbole**
```python
# Dieselben Pip-Werte funktionieren für verschiedene Symbole
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol}-Position: #{ticket}")
```

**Tipp 3: Berechnen Sie den tatsächlichen Risikobetrag**
```python
# Prüfen Sie das tatsächliche Dollar-Risiko vor dem Handel
sl_pips = 50
volume = 0.1

# Für EURUSD: 1 Pip ≈ $1 pro 0.1 Lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Risiko: ${risk_dollars} für {volume} lots mit {sl_pips} pip SL")

if risk_dollars <= 100:  # Prüfung des maximalen Risikos
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Siehe auch

- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL mit SL/TP eröffnen
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT mit SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY ohne SL/TP eröffnen
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - SL/TP nach dem Eröffnen ändern
