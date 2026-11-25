## order_calc_profit — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die Low-Level-Methode `order_calc_profit()` verwendet wird, um **den potenziellen Gewinn oder Verlust vor der Ausführung eines Trades zu berechnen**.

Wichtig: In diesem Beispiel wird **keine einzige Handelsoperation durchgeführt**. Die Methode wird ausschließlich zur Berechnung verwendet — als Rechner, nicht als Aktion.

Die Hauptaufgabe des Beispiels:

> das Verhältnis von Risiko/Gewinn berechnen, um die Sinnhaftigkeit des Trades vor der Eröffnung einer Position zu bewerten.

---

## Methodensignatur

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Wichtige Punkte:

* die Methode ist asynchron
* eröffnet keine Trades
* reserviert keine Mittel
* verändert den Kontozustand nicht
* gibt nur den berechneten Gewinn-/Verlustwert zurück

---

## 🧩 Codebeispiel — Berechnung von Risiko/Gewinn

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # 50 Pips SL
        take_profit = 1.10100  # 100 Pips TP

        # Potenziellen Verlust berechnen (Auslösen des SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Potenziellen Gewinn berechnen (Auslösen des TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Einstieg: {entry}")
        print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Gewinnziel: ${reward:.2f})")
        print(f"  R:R-Verhältnis: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Verbindung und Einrichtung

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

In diesem Schritt:

* wird eine MT5Account-Instanz mit den Anmeldedaten für die Verbindung erstellt
* wird die Verbindung zum MetaTrader-5-Terminal über gRPC hergestellt
* wird das Basis-Chart-Symbol für die Initialisierung angegeben

Dies ist das Standard-Verbindungsverfahren, das vor allen Operationen erforderlich ist.

---

### 2️⃣ Festlegen der Trade-Parameter

```python
entry = 1.10000
stop_loss = 1.09950  # 50 Pips SL
take_profit = 1.10100  # 100 Pips TP
```

Hier:

* wird der Einstiegskurs festgelegt (geplanter Eröffnungskurs)
* wird das Stop-Loss-Niveau 50 Pips unter dem Einstieg gesetzt
* wird das Take-Profit-Niveau 100 Pips über dem Einstieg gesetzt

Dies sind **hypothetische Werte** zu Planungszwecken. Es wird noch kein Trade eröffnet.

---

### 3️⃣ Berechnung des potenziellen Verlusts (Risiko)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

Wichtig zu verstehen:

* der Trade wird **nicht eröffnet**
* wir berechnen, was passieren würde, wenn der Stop Loss ausgelöst wird
* `open_price=entry` und `close_price=stop_loss` simulieren das Worst-Case-Szenario
* `abs()` wird verwendet, weil der Verlust als negativer Wert zurückgegeben wird

Die Anfrage beschreibt eine *geplante*, keine reale Operation.

---

### 4️⃣ Berechnung des potenziellen Gewinns (Reward)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

In diesem Schritt:

* berechnet der Server den Gewinn bei Auslösen des Take Profit
* dieselben Trade-Parameter (Symbol, Volumen, Order-Typ)
* nur `close_price` unterscheidet sich — jetzt ist es das Take-Profit-Niveau
* das Ergebnis ist ein positiver Wert, der den potenziellen Gewinn darstellt

Dabei wird der Kontozustand nicht verändert.

---

### 5️⃣ Berechnung des Risiko-/Gewinn-Verhältnisses

```python
rr_ratio = reward / risk
```

Hier macht der Benutzercode Folgendes:

* teilt den potenziellen Gewinn durch das potenzielle Risiko
* ermittelt das Verhältnis von Risiko/Gewinn
* Beispiel: wenn reward=$100 und risk=$50, dann R:R = 2.0 (oder 1:2)

Die API ist an diesem Schritt nicht beteiligt — dies ist reine Geschäftslogik.

---

### 6️⃣ Anzeige der Ergebnisse

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  Einstieg: {entry}")
print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
print(f"  TP: {take_profit} (Gewinnziel: ${reward:.2f})")
print(f"  R:R-Verhältnis: 1:{rr_ratio:.2f}")
```

Beispielausgabe:

```
[RISK/REWARD ANALYSIS]
  Entry: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R Ratio: 1:2.00
```

Dies zeigt dem Trader, dass er für jeden riskierten $1 $2 gewinnen könnte — ein günstiges Risiko-/Gewinn-Verhältnis von 1:2.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`order_calc_profit()`**:

* führt die serverseitige Gewinnberechnung durch
* berücksichtigt die Eigenschaften des Symbols, die Lot-Größe und die Kursbewegung
* eröffnet nichts
* beeinflusst das Konto nicht

**Benutzercode**:

* legt die Niveaus für Einstieg, Stop Loss und Take Profit fest
* führt zwei Berechnungen durch (Risiko und Gewinn)
* interpretiert das Ergebnis
* trifft Handelsentscheidungen auf Grundlage des R:R-Verhältnisses

---

## Zusammenfassung

Dieses Beispiel veranschaulicht ein professionelles Handelsmuster:

> **Trade planen → Risiko berechnen → Gewinn berechnen → Verhältnis bewerten → Entscheidung treffen**

Die Methode `order_calc_profit()` ist genau für die Planungsphase gedacht und sollte **vor der Eröffnung eines Trades** verwendet werden, nicht danach.

Sie ermöglicht fundierte Entscheidungen, ohne den Kontozustand zu riskieren.

**Typische Anwendungsfälle:**

* Berechnung des Risiko-/Gewinn-Verhältnisses vor dem Einstieg in einen Trade
* Feststellen, ob das Trade-Setup Ihren Handelsregeln entspricht (z. B. mindestens 1:2 R:R)
* Berechnung des Pip-Werts für verschiedene Lot-Größen
* Vergleich der Rentabilität zwischen verschiedenen Symbolen
* Planung von Ausstiegsstrategien auf Grundlage des erwarteten Gewinns/Verlusts
