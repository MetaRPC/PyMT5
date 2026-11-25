## symbol_info_margin_rate — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel demonstriert, wie man die **Margin-Anforderungen für ein Handelssymbol** in Abhängigkeit von der Handelsrichtung mit der asynchronen Low-Level-Methode `symbol_info_margin_rate()` abruft.

Im Gegensatz zu Symbolparametern, die nicht von der Richtung abhängen (digits, Spread, Swap usw.), können sich die Margin-Anforderungen **für BUY und SELL unterscheiden**.

Die Methode wird verwendet, wenn man verstehen muss:

* Wie viel Margin zum Eröffnen einer Position erforderlich ist
* Ob die Bedingungen für Kauf und Verkauf gleich sind
* Wie der Kontotyp oder das Instrument die Margin-Berechnung beeinflusst

---

## Methodensignatur

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und muss mit `await` aufgerufen werden
* `symbol` — Name des Handelssymbols (z. B. `"XAUUSD"`)
* `order_type` gibt die Handelsrichtung an (`BUY`, `SELL` usw.)
* `deadline` und `cancellation_event` steuern die Ausführungszeit
* Die Methode gibt ein Objekt mit Margin-Koeffizienten zurück

---

## 🧩 Codebeispiel — Margin für BUY und SELL vergleichen

```python
# Margin-Sätze für BUY abrufen
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Margin-Sätze für SELL abrufen
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD Margin-Sätze:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Gleiche Margin-Sätze für beide Richtungen (Hedge-Konto)")
else:
    print("  Unterschiedliche Margin-Sätze (Kontotyp prüfen)")
```

In diesem Beispiel wird die Methode zweimal für dasselbe Symbol aufgerufen, jedoch mit unterschiedlichen Handelsrichtungen.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Die Margin-Parameter für BUY anfragen

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

In diesem Schritt:

* Wird ein asynchroner Aufruf ausgeführt
* Werden der Symbolname und der Ordertyp BUY an das Terminal übergeben
* Wird ein Objekt mit den Margin-Parametern für den Kauf zurückgegeben

Das zurückgegebene Objekt enthält Koeffizienten, die das Terminal bei der Berechnung der Margin für eine BUY-Position verwendet.

---

### 2️⃣ Die Margin-Parameter für SELL anfragen

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Die Methode wird erneut aufgerufen:

* Dasselbe Symbol
* Dieselbe Methode
* Eine andere Handelsrichtung

Das Ergebnis ist ein zweites Objekt mit Margin-Parametern — nun für eine SELL-Position.

Jeder Aufruf:

* Ist unabhängig
* Wird mit einer separaten Anfrage ausgeführt
* Gibt Daten nur für die angegebene Richtung zurück

---

### 3️⃣ Arbeiten mit den abgerufenen Daten

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Beide Objekte (`buy_rates` und `sell_rates`) enthalten dieselben Felder:

* `initial_margin_rate` — Koeffizient der Initial-Margin
* `maintenance_margin_rate` — Koeffizient der Maintenance-Margin

Dies sind numerische Werte, die man:

* Vergleichen
* Protokollieren
* In eigenen Berechnungen verwenden kann

---

### 4️⃣ Die Margin-Anforderungen vergleichen

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Die Anwendungslogik beginnt.

Im Beispiel wird die **Initial-Margin** für BUY und SELL verglichen:

* Sind die Werte gleich — sind die Margin-Bedingungen symmetrisch
* Unterscheiden sie sich — hängen die Anforderungen von der Handelsrichtung ab

Dieser Vergleich ist nicht Teil der API — es ist eine Entscheidung des Benutzercodes.

---

### 5️⃣ Die Ergebnisse interpretieren

```python
print("Gleiche Margin-Sätze für beide Richtungen (Hedge-Konto)")
```

Wenn die Werte übereinstimmen, kann man in der Regel schließen, dass:

* Das Konto im Hedge-Modus arbeitet
* Die Margin-Anforderungen für BUY und SELL gleich sind

---

```python
print("Unterschiedliche Margin-Sätze (Kontotyp prüfen)")
```

Wenn sich die Werte unterscheiden:

* Hängt die Margin von der Richtung der Position ab
* Dies kann mit dem Kontotyp oder dem Instrument zusammenhängen

Der Code trifft keine Annahmen, sondern hält nur den Umstand des Unterschieds fest.

---

## Zusammenfassung

In diesem Beispiel wird `symbol_info_margin_rate()` verwendet, um die Margin-Anforderungen für ein Symbol über verschiedene Handelsrichtungen hinweg abzurufen und zu vergleichen.

Die Methode gibt die Margin-Koeffizienten für das angegebene Symbol und den angegebenen Ordertyp zurück, und die gesamte Analyse- und Interpretationslogik verbleibt auf der Seite des aufrufenden Codes.
