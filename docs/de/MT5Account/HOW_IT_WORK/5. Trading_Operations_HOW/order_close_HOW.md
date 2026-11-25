## order_close — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die Low-Level-Methode `order_close()` für das **tatsächliche Schließen einer bereits offenen Handelsposition** verwendet wird.

Im Gegensatz zu den Berechnungs- und Validierungsmethoden initiiert `order_close()` eine **reale Handelsoperation**, die:

* den Kontozustand verändert
* die Position schließt
* das finanzielle Ergebnis festschreibt

Die Methode wird verwendet, wenn eine Position bereits existiert und ihr `ticket` bekannt ist.

---

## Methodensignatur

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Wichtige Punkte:

* die Methode ist asynchron
* führt eine Handelsoperation aus
* arbeitet mit einem konkreten Ticket
* gibt das Ausführungsergebnis zurück

---

## 🧩 Codebeispiel — Schließen der gesamten Position

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = Position vollständig schließen
    slippage=20      # maximal zulässige Slippage
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Position geschlossen")
else:
    print(f"[FAILED] Code: {result.returned_code}")
    print(f"Beschreibung: {result.returned_code_description}")
```

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Angabe des Positions-Tickets

```python
ticket=123456
```

Das Ticket identifiziert die Position eindeutig:

* die Methode sucht die Position nicht automatisch
* prüft ihre Existenz nicht im Voraus
* die Verantwortung für die Korrektheit des Tickets liegt beim Benutzer

Wenn das Ticket fehlerhaft ist — gibt der Server einen Fehler zurück.

---

### 2️⃣ Vollständiges Schließen der Position über `volume = 0`

```python
volume=0
```

Besonderheit des Parameters:

* `0` bedeutet **die Position vollständig schließen**
* der Server bestimmt selbst das aktuelle Positionsvolumen
* es ist nicht erforderlich, die tatsächliche Größe zu kennen

Wenn Sie `volume > 0` angeben, wird ein **teilweises Schließen** durchgeführt.

---

### 3️⃣ Kontrolle der Slippage

```python
slippage=20
```

Dieser Parameter legt fest:

* die maximal zulässige Kursabweichung
* den Schutz vor ungünstiger Ausführung
* eine Handelsbeschränkung, nicht die Logik der API

Wenn der Kurs den zulässigen Bereich überschritten hat — kann das Schließen abgelehnt werden.

---

### 4️⃣ Ausführung der Handelsoperation

```python
result = await account.order_close(request)
```

In dieser Phase:

* wird ein Handelsbefehl an den Server gesendet
* erfolgt ein Versuch, die Position zum Marktkurs zu schließen
* kann sich der Kontozustand ändern

Dies ist eine **unsichere Operation** in dem Sinne, dass sie das Handelsergebnis beeinflusst.

---

### 5️⃣ Prüfung des Ausführungsergebnisses

```python
result.returned_code
```

Der Rückgabecode bestimmt den Ausgang der Operation:

* `10009` — erfolgreiche Ausführung
* jeder andere Wert — Ablehnung

Zusätzlich wird eine Textbeschreibung des Ablehnungsgrundes zurückgegeben.

Die Prüfung des Ergebnisses ist ein obligatorischer Teil der korrekten Verwendung der Methode.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`order_close()`**:

* sendet den Befehl zum Schließen der Position
* versucht, ihn auf dem Server auszuführen
* gibt das technische Ergebnis zurück

**Benutzercode**:

* wählt die zu schließende Position aus
* bestimmt das Schließvolumen
* legt die zulässige Slippage fest
* analysiert das Ergebnis
* trifft weitere Entscheidungen

---

## Zusammenfassung

Die Methode `order_close()` wird für das **explizite und kontrollierte Schließen von Positionen** verwendet.

Korrektes Verwendungsmuster:

> **Anfrage bilden → senden → Ergebnis prüfen → weiter handeln**

Dies ist ein grundlegender Baustein für automatische Handelssysteme, Risikomanagement und Strategien zum Ausstieg aus dem Markt.
