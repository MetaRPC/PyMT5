## order_calc_margin — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die Low-Level-Methode `order_calc_margin()` verwendet wird, um **die zulässige Positionsgröße auf Grundlage eines festgelegten Risikos abzuschätzen**.

Wichtig: In diesem Beispiel wird **keine einzige Handelsoperation durchgeführt**. Die Methode wird ausschließlich zur Berechnung verwendet — als Rechner, nicht als Aktion.

Die Hauptaufgabe des Beispiels:

> verstehen, welches Positionsvolumen eröffnet werden kann, ohne das festgelegte Risiko für das Konto zu überschreiten.

---

## Methodensignatur

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Wichtige Punkte:

* die Methode ist asynchron
* eröffnet keine Trades
* reserviert keine Mittel
* verändert den Kontozustand nicht
* gibt nur den berechneten Margin-Wert zurück

---

## 🧩 Codebeispiel — Positionsgröße auf Grundlage des Risikos berechnen

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Calculate position size based on risk percentage"""

    # Zusammenfassende Informationen über das Konto abrufen
    summary = await account.account_summary()

    # Maximal zulässiges Risiko in Geld
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Risikobasierte Positionsgrößenberechnung für {symbol}:")
    print(f"  Kontostand: ${summary.account_balance:,.2f}")
    print(f"  Risiko: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Mehrere mögliche Volumina prüfen
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # berechneter Kurs
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Abrufen des Kontostands

```python
summary = await account.account_summary()
```

In diesem Schritt:

* wird der aktuelle Kontostand abgerufen
* er wird als Basis für die Risikoberechnung verwendet

Dies sind Ausgangsdaten, die nicht mit dem Handel in Zusammenhang stehen.

---

### 2️⃣ Umrechnung des Risikos von Prozent in Geld

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Beispiel:

* Kontostand = $10,000
* Risiko = 2%
* zulässiges Risiko = $200

Dies ist **reine Benutzer-Geschäftslogik** und nicht Teil der API.

---

### 3️⃣ Bildung eines hypothetischen Trades

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Wichtig zu verstehen:

* der Trade wird **nicht eröffnet**
* die Parameter werden nur zur Berechnung verwendet
* `open_price` kann ein bedingter Wert sein

Die Anfrage beschreibt eine *geplante*, keine reale Operation.

---

### 4️⃣ Berechnung der erforderlichen Margin

```python
result = await account.order_calc_margin(request)
```

In diesem Schritt:

* berechnet der Server die Margin
* die Kontoeinstellungen, das Symbol und der Order-Typ werden berücksichtigt
* eine einzige Zahl wird zurückgegeben — `result.margin`

Dabei wird der Kontozustand nicht verändert.

---

### 5️⃣ Vergleich mit dem zulässigen Risiko

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Hier macht der Benutzercode Folgendes:

* vergleicht die berechnete Margin mit dem zulässigen Risiko
* trifft eine Entscheidung, ob dieses Volumen akzeptabel ist

Die API ist an diesem Schritt nicht beteiligt.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`order_calc_margin()`**:

* führt die serverseitige Margin-Berechnung durch
* eröffnet nichts
* beeinflusst das Konto nicht

**Benutzercode**:

* legt das Risiko fest
* wählt die Volumina aus
* interpretiert das Ergebnis
* trifft Handelsentscheidungen

---

## Zusammenfassung

Dieses Beispiel veranschaulicht ein sicheres und korrektes Muster:

> **Trade planen → Margin berechnen → Risiko bewerten → Entscheidung treffen**

Die Methode `order_calc_margin()` ist genau für die Planungsphase gedacht und sollte **vor der Eröffnung eines Trades** verwendet werden, nicht danach.

Sie ermöglicht fundierte Entscheidungen, ohne den Kontozustand zu riskieren.
