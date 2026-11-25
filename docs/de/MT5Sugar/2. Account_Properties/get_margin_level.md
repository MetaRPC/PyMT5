# Get Margin Level (`get_margin_level`)

> **Sugar-Methode:** Gibt das Margin-Niveau in Prozent (Equity/Margin × 100) in einer Zeile zurück.

**API-Informationen:**

* **Method:** `sugar.get_margin_level()`
* **Returns:** Margin-Niveau als `float` (Prozent)
* **Layer:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Eingabe / Ausgabe

| Eingabe | Typ | Beschreibung |
|-------|------|-------------|
| *Keine* | - | Keine Parameter erforderlich |

| Ausgabe | Typ | Beschreibung |
|--------|------|-------------|
| `margin_level` | `float` | Margin-Niveau in Prozent |

---

## 🏛️ Grundlagen

* **Was es ist:** Das Verhältnis von Equity zu verwendeter Margin, ausgedrückt in Prozent.
* **Warum Sie es brauchen:** Die Kontofunktionsfähigkeit überwachen und Margin Calls vermeiden.
* **Formel:** Margin Level = (Equity / Used Margin) × 100

---

## ⚡ Unter der Haube

```
MT5Sugar.get_margin_level()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**Was passiert:**

1. **Sugar Layer:** Ruft den Service mit der Konstante ACCOUNT_MARGIN_LEVEL auf
2. **Service Layer:** Fordert die Eigenschaft des Margin-Niveaus an
3. **Account Layer:** gRPC-Aufruf an das Terminal
4. **Result:** Vorab berechnetes Margin-Niveau von MT5

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Wann verwenden

**Risikoüberwachung** - die Kontosicherheit kontinuierlich prüfen

**Stop-out-Vermeidung** - erzwungenes Schließen von Positionen vermeiden

**Positionsverwaltung** - entscheiden, wann Positionen geschlossen oder reduziert werden

**Handelslimits** - minimale Schwellenwerte für das Margin-Niveau festlegen

**Automatisierte Systeme** - Benachrichtigungen oder Aktionen basierend auf dem Niveau auslösen

---

## 🔗 Anwendungsbeispiele

### 1) Einfache Prüfung des Margin-Niveaus

```python
margin_level = await sugar.get_margin_level()
print(f"Margin-Level: {margin_level:.2f}%")

if margin_level < 200:
    print("WARNUNG: Niedriger Margin-Level")
# Ausgabe: Margin Level: 450.00%
```

---

### 2) Risikobasierte Positionsverwaltung

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("KRITISCH: Stop-out steht bevor!")
    # Verlustbringende Positionen schließen
    await sugar.close_all_positions()
elif margin_level < 200:
    print("WARNUNG: Exposure reduzieren")
    # 50% der Positionen schließen
elif margin_level > 500:
    print("Sicher zu handeln")
```

---

### 3) Vollständiges Margin-Dashboard

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("MARGIN-ZUSTANDS-DASHBOARD")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"Genutzte Margin:   ${margin:>10,.2f}")
print(f"Freie Margin:   ${free_margin:>10,.2f}")
print(f"Margin-Level:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## Zugehörige Methoden

**Methoden zur Margin-Analyse:**

* `get_equity()` - gesamter Kontowert
* `get_margin()` - verwendete Margin
* `get_free_margin()` - verfügbare Margin
* `get_balance()` - Kontostand
* `get_account_info()` - alle Kontodaten auf einmal

**Margin-Niveaus verstehen:**
```python
# Manuelle Berechnung
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Oder direkt von MT5 abrufen
margin_level = await sugar.get_margin_level()

# Beide sollten übereinstimmen
```

---

## Typische Fehler

### 1) Schwellenwerte des Margin-Niveaus nicht verstehen

```python
# FALSCH - die Broker-Limits nicht kennen
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Positionen müssen geschlossen werden")  # Zu spät!

# RICHTIG - frühzeitig handeln
if margin_level < 200:
    print("Exposure jetzt reduzieren")
elif margin_level < 100:
    print("KRITISCH: Positionen sofort schließen")
```

### 2) Den Fall einer Margin von null ignorieren

```python
# FALSCH - Division durch null, wenn keine Positionen vorhanden sind
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Fehler, wenn margin = 0!

# RICHTIG - verwenden Sie get_margin_level() oder prüfen Sie zuerst
margin_level = await sugar.get_margin_level()
# Oder manuell mit Prüfung:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Profi-Tipps

1. **Broker-Schwellenwerte** - typische Stop-out-Niveaus: 20-50%, Margin Call: 80-100%

2. **Kontinuierlich überwachen** - prüfen Sie im Live-Handel alle paar Minuten

3. **Benachrichtigungen einrichten** - Warnungen bei 200%, 150%, 100% auslösen

4. **Frühzeitig handeln** - warten Sie nicht auf den Margin Call - reduzieren Sie Positionen bei 200%

5. **Null = keine Positionen** - das Margin-Niveau beträgt 0, wenn Sie keine offenen Positionen haben

---

## 📚 Siehe auch

- [get_margin](get_margin.md) - Verwendete Margin abrufen
- [get_free_margin](get_free_margin.md) - Verfügbare Margin für den Handel abrufen
- [get_equity](get_equity.md) - Equity abrufen (Kontostand + schwebender G/V)
