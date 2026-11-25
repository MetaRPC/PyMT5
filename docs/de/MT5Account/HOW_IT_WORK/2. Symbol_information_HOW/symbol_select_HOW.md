## symbol_select — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie man die asynchrone Low-Level-Methode `symbol_select()` verwendet, um **den Inhalt der Marktübersicht (Market Watch) zu verwalten** — Symbole hinzuzufügen und zu entfernen.

Im Beispiel ist eine praktische Aufgabe umgesetzt: die Marktübersicht von allen Symbolen außer einer vordefinierten Liste zu bereinigen.

---

## Methodensignatur

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und wird mit `await` aufgerufen
* `symbol` — Name des Handelssymbols
* `select=True` fügt das Symbol zur Marktübersicht (Market Watch) hinzu
* `select=False` entfernt das Symbol aus der Marktübersicht (Market Watch)
* Die Methode gibt das Ergebnis der Operation zurück

---

## 🧩 Codebeispiel — Marktübersicht bereinigen

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Entfernt: {symbol}")

    print(f"{len(removed)} Symbole aus Market Watch entfernt")
    return removed
```

Dieses Beispiel demonstriert die praktische Verwendung von `symbol_select()` zur Verwaltung der Liste der angezeigten Symbole.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Die Anzahl der ausgewählten Symbole abrufen

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

In diesem Schritt:

* wird die Anzahl der Symbole in der Marktübersicht (Market Watch) angefragt
* wird dieser Wert als Grenze des Durchlaufs verwendet

---

### 2️⃣ Die Symbole anhand des Index durchlaufen

```python
for i in range(total):
```

Der Code durchläuft nacheinander alle Symbole, die derzeit zur Marktübersicht (Market Watch) hinzugefügt sind.

---

### 3️⃣ Den Symbolnamen abrufen

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

In diesem Schritt:

* wird der Symbolname anhand des Index abgerufen
* wird der Name verwendet, um über das Entfernen zu entscheiden

---

### 4️⃣ Das Symbol aus der Marktübersicht entfernen

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Wenn das Symbol nicht in der Liste `keep_symbols` enthalten ist:

* wird `symbol_select()` mit `select=False` aufgerufen
* wird an das Terminal ein Befehl gesendet, das Symbol aus der Marktübersicht (Market Watch) zu entfernen

---

### 5️⃣ Das Ergebnis der Operation prüfen

```python
if data.success:
```

Die Methode gibt ein Objekt mit einem `success`-Flag zurück:

* `True` — die Operation wurde erfolgreich ausgeführt
* `False` — die Operation wurde nicht ausgeführt

Der Benutzercode entscheidet, wie das Ergebnis zu interpretieren ist.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`symbol_select()`**:

* fügt ein Symbol zur Marktübersicht (Market Watch) hinzu oder entfernt es daraus
* führt eine bestimmte Operation aus
* gibt das Ergebnis der Operation zurück

**`cleanup_market_watch()`**:

* bestimmt, welche Symbole beibehalten werden
* steuert das Durchlaufen der Liste
* entscheidet über das Entfernen
* aggregiert das Ergebnis

---

## Zusammenfassung

Dieses Beispiel veranschaulicht das Muster der Zustandsverwaltung über die Low-Level-API:

> **aktuellen Zustand abrufen → Entscheidung treffen → Zustand ändern → Ergebnis prüfen**

Die Methode `symbol_select()` führt eine atomare Operation zum Hinzufügen oder Entfernen eines Symbols aus, während die gesamte Logik zur Verwaltung der Marktübersicht (Market Watch) auf der Seite des Benutzercodes umgesetzt wird.
