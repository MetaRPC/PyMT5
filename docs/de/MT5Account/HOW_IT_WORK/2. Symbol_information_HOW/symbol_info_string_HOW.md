## symbol_info_string — Wie es funktioniert (SYMBOL_PATH)

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie man die asynchrone Low-Level-Methode `symbol_info_string()` verwendet, um eine String-Eigenschaft eines Symbols abzurufen und sie auf der Ebene des Anwendungscodes zu parsen.

Das Beispiel verwendet die Eigenschaft `SYMBOL_PATH`, die den Ort des Symbols in der Hierarchie des Fensters „Marktübersicht“ (Market Watch) des MetaTrader-Terminals beschreibt.

---

## Methodensignatur

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und wird mit `await` aufgerufen
* `symbol` — Name des Handelssymbols
* `property` gibt an, welche String-Eigenschaft des Symbols abgerufen werden soll
* Die Methode gibt ein Objekt zurück, das den Wert der String-Eigenschaft enthält

---

## 🧩 Codebeispiel — Symbolpfad abrufen und parsen

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Symbol-Pfad: {path}")
print(f"Hierarchie: {' > '.join(folders)}")
```

In diesem Beispiel wird die Methode `symbol_info_string()` verwendet, um den Symbolpfad abzurufen, woraufhin der String in einzelne Ebenen zerlegt wird.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Die String-Eigenschaft des Symbols anfragen

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

In diesem Schritt:

* wird ein asynchroner Aufruf ausgeführt
* werden der Symbolname und der Typ der String-Eigenschaft an das Terminal übergeben
* wird ein Antwortobjekt zurückgegeben

Die Methode selbst interpretiert den Wert nicht — sie gibt nur den mit dem Symbol verknüpften String zurück.

---

### 2️⃣ Den Wert extrahieren

```python
path = result.value
```

Hier:

* `result.value` — ein gewöhnlicher Python-String
* Beispielwert:

```
Forex\\Majors\\EURUSD
```

Nach dieser Zeile ist die Arbeit mit der API abgeschlossen, danach wird nur noch der lokale Wert verwendet.

---

### 3️⃣ Den String in Ebenen zerlegen

```python
folders = path.split("\\")
```

Das Trennzeichen der Ebenen ist das Zeichen `\\`.

Das Ergebnis ist eine Liste von Strings:

```python
["Forex", "Majors", "EURUSD"]
```

Das Parsen des Strings erfolgt vollständig auf der Seite des Benutzercodes.

---

### 4️⃣ Für Menschen lesbare Darstellung

```python
print(f"Hierarchie: {' > '.join(folders)}")
```

Dieser Schritt steht nicht im Zusammenhang mit der API.

Er wird nur benötigt für:

* die visuelle Darstellung der Hierarchie
* das Debugging
* die Ausgabe in einer Oberfläche

---

## Was SYMBOL_PATH bedeutet

`SYMBOL_PATH` ist eine String-Beschreibung davon, **wo sich das Symbol im Baum „Marktübersicht“ (Market Watch)** des MetaTrader-Terminals befindet.

Das letzte Element des Pfads entspricht immer dem Symbol selbst, während alle vorherigen Elemente die Gruppen sind, in denen es angezeigt wird.

Zum Beispiel:

```
Forex\\Majors\\EURUSD
```

bedeutet:

> das Symbol `EURUSD` befindet sich in der Gruppe `Majors`, die sich in der Gruppe `Forex` befindet

---

## Wichtiger Hinweis

Die Struktur von `SYMBOL_PATH`:

* ist nicht standardisiert
* kann sich zwischen verschiedenen Brokern unterscheiden
* kann eine unterschiedliche Tiefe haben

Daher sollte der Pfad als **beschreibende Metadaten** betrachtet werden und nicht als striktes Format.

---

## Zusammenfassung

In diesem Beispiel wird `symbol_info_string()` verwendet, um eine String-Eigenschaft eines Symbols abzurufen und sie im Anwendungscode zu parsen.

Die Methode gibt den String ohne Interpretation zurück, während die gesamte Logik zur Analyse und Verwendung des Werts vollständig auf der Seite des Benutzers liegt.
