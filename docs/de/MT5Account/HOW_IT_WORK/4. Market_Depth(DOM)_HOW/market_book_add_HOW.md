## market_book_add / market_book_get / market_book_release — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt **den vollständigen Lebenszyklus der Arbeit mit dem Orderbuch (Depth of Market, DOM)**:

1. Abonnieren des DOM für ein Symbol
2. periodisches Abrufen des aktuellen Orderbuchzustands
3. Anzeigen der Order-Ebenen
4. korrektes Schließen des Abonnements

Hier wird das DOM als **ein lebendiger Marktzustand** verwendet, der sich im Laufe der Zeit ändert, während die Low-Level-Methoden als Datenquellen und Steuerungsoperationen dienen.

---

## Verwendete Methoden

In diesem Beispiel werden drei Low-Level-Methoden verwendet:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Ihre Rollen:

* `market_book_add` — öffnet das DOM und registriert das Abonnement
* `market_book_get` — gibt die aktuelle Momentaufnahme des Orderbuchs zurück
* `market_book_release` — schließt das DOM und gibt Ressourcen frei

---

## 🧩 Codebeispiel — DOM abonnieren und überwachen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Subscribe and monitor DOM for specified duration"""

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
        # 1. DOM abonnieren
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] {symbol} DOM konnte nicht abonniert werden")
            return

        print(f"[SUBSCRIBED] Überwache {symbol} DOM für {duration} Sekunden\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Periodisch die DOM-Momentaufnahme lesen
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # Bildschirm löschen

            print(f"=== {symbol} Markttiefe ===")
            print(f"Level gesamt: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. DOM abbestellen
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Überwachung von {symbol} DOM beendet")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Abonnieren des DOM

```python
result = await account.market_book_add(symbol)
```

In diesem Schritt:

* öffnet das Terminal das Orderbuch für das Symbol
* der Server beginnt, den DOM-Zustand zu pflegen
* ein Erfolgs-Flag der Operation wird zurückgegeben

Ohne diesen Schritt funktioniert `market_book_get` nicht.

---

### 2️⃣ Überwachungsschleife

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Die Schleife:

* läuft für die angegebene Zeit
* fragt regelmäßig den aktuellen DOM-Zustand ab
* speichert keine Historie — nur die aktuelle Momentaufnahme

---

### 3️⃣ Abrufen des aktuellen Orderbuchzustands

```python
dom_data = await account.market_book_get(symbol)
```

Die Methode gibt zurück:

* eine Liste von Order-Ebenen
* jede Ebene enthält Kurs, Volumen und Typ

Dies ist **eine Momentaufnahme des Marktzustands zum aktuellen Zeitpunkt**.

---

### 4️⃣ Anzeigen der Ebenen

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Der Benutzercode:

* wählt aus, wie viele Ebenen angezeigt werden
* interpretiert den Order-Typ (BUY / SELL)
* formatiert die Ausgabe

Die API ist an der Visualisierung nicht beteiligt.

---

### 5️⃣ Schließen des Abonnements

```python
await account.market_book_release(symbol)
```

Wichtig:

* das DOM muss explizit geschlossen werden
* dies gibt Ressourcen auf dem Server und im Terminal frei
* ohne dies bleibt das Abonnement aktiv

---

## Die Rolle der Low-Level-Methoden

Klare Verantwortungsgrenze:

**`market_book_add`**:

* öffnet das DOM
* registriert das Abonnement

**`market_book_get`**:

* gibt die aktuelle Momentaufnahme des Orderbuchs zurück
* streamt keine Daten

**`market_book_release`**:

* schließt das DOM
* gibt Ressourcen frei

**Benutzercode**:

* bestimmt die Abfragehäufigkeit
* formatiert die Daten
* entscheidet, wie lange der Markt beobachtet wird

---

## Zusammenfassung

Dieses Beispiel veranschaulicht das Standardmuster der Arbeit mit dem DOM:

> **abonnieren → regelmäßig den Zustand abrufen → verarbeiten → korrekt abbestellen**

Die Low-Level-Methoden steuern den Zugriff auf das DOM, während die gesamte Logik der Überwachung und Datennutzung auf Seiten des Benutzers verbleibt.
