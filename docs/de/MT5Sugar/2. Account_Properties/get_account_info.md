# Get Account Info (`get_account_info`)

> **Sugar-Methode:** Gibt vollständige Kontoinformationen als strukturierte dataclass zurück.

**API-Informationen:**

* **Method:** `sugar.get_account_info()`
* **Returns:** dataclass `AccountInfo` mit 10 Feldern
* **Layer:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Eingabe / Ausgabe

| Eingabe | Typ | Beschreibung |
|-------|------|-------------|
| *Keine* | - | Keine Parameter erforderlich |

| Ausgabe | Typ | Beschreibung |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Vollständige Kontoinformationen |

**AccountInfo-Felder:**

- `login` (int) - Kontonummer
- `balance` (float) - Kontostand
- `equity` (float) - Aktuelle Equity
- `profit` (float) - Schwebender G/V
- `margin` (float) - Verwendete Margin
- `free_margin` (float) - Freie Margin
- `margin_level` (float) - Margin-Niveau %
- `leverage` (int) - Konto-Hebel
- `currency` (str) - Kontowährung
- `company` (str) - Name des Brokers

---

## 🏛️ Grundlagen

* **Was es ist:** Eine einzelne Methode, um ALLE Kontodaten auf einmal abzurufen.
* **Warum Sie es brauchen:** Effizienter als der Aufruf von mehr als 10 separaten Methoden.
* **Vorteil:** Ein API-Aufruf statt mehrerer Anfragen.

---

## ⚡ Unter der Haube

```
MT5Sugar.get_account_info()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls multiple
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**Was passiert:**

1. **Sugar Layer:** Ruft den Service auf, verpackt das Ergebnis in eine AccountInfo-dataclass
2. **Service Layer:** Macht 5 interne gRPC-Aufrufe, gibt AccountSummary zurück
3. **Account Layer:** Kombiniert account_summary() + 4 account_info_double()-Aufrufe
4. **Result:** Vollständige Momentaufnahme des Kontos in einer dataclass

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Wann verwenden

**Konto-Dashboard** - alle Kontometriken anzeigen

**Risikoprüfungen** - mehrere Parameter auf einmal prüfen

**Protokollierung** - den vollständigen Kontostatus aufzeichnen

**Entscheidungsfindung** - Zugriff auf alle Daten für die Handelslogik

**Effizienz** - mehrere einzelne Aufrufe ersetzen

---

## 🔗 Anwendungsbeispiele

### 1) Alle Kontodaten auf einmal abrufen

```python
info = await sugar.get_account_info()

print(f"Konto:      {info.login}")
print(f"Kontostand:      ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"Gewinn:       ${info.profit:+.2f}")
print(f"Freie Margin:  ${info.free_margin:.2f}")
print(f"Margin-Level: {info.margin_level:.2f}%")
print(f"Hebel:     1:{info.leverage}")
print(f"Währung:     {info.currency}")
```

---

### 2) Effizienter gegenüber ineffizientem Ansatz

```python
# INEFFIZIENT - 6 separate Aufrufe
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFFIZIENT - 1 Aufruf holt alles
info = await sugar.get_account_info()
# Zugriff: info.balance, info.equity, info.margin usw.
```

---

### 3) Vollständige Prüfung der Kontofunktionsfähigkeit

```python
info = await sugar.get_account_info()

print("=" * 50)
print("KONTO-ZUSTANDSBERICHT")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"Konto:       {info.login}")
print(f"Währung:      {info.currency}")
print(f"Hebel:      1:{info.leverage}")
print("-" * 50)
print(f"Kontostand:       ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"Gewinn/Verlust:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Genutzte Margin:   ${info.margin:>12,.2f}")
print(f"Freie Margin:   ${info.free_margin:>12,.2f}")
print(f"Margin-Level:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Bewertung der Funktionsfähigkeit
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LOW MARGIN"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## Zugehörige Methoden

**Einzelne Getter (weniger effizient):**

* `get_balance()` - nur Kontostand
* `get_equity()` - nur Equity
* `get_margin()` - nur Margin
* `get_free_margin()` - nur freie Margin
* `get_margin_level()` - nur Margin-Niveau
* `get_floating_profit()` - nur schwebender G/V

**Bewährte Vorgehensweise:**

```python
# Wenn Sie 1-2 Werte benötigen:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Wenn Sie 3 oder mehr Werte benötigen:
info = await sugar.get_account_info()
# Verwenden Sie info.balance, info.equity, info.margin usw.
```

---

## Typische Fehler

### 1) Mehrere Aufrufe machen, wenn einer ausreicht

```python
# FALSCH - verschwenderisch
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 separate gRPC-Roundtrips!

# RICHTIG - effizient
info = await sugar.get_account_info()
# 1 Aufruf, Zugriff auf alle Felder
```

### 2) dataclass nicht richtig verwenden

```python
# FALSCH - neu erstellen, was bereits vorhanden ist
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Verwenden Sie info einfach direkt!

# RICHTIG - dataclass unverändert verwenden
info = await sugar.get_account_info()
print(f"Kontostand: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Profi-Tipps

1. **Für Dashboards verwenden** - ideal zur Anzeige des vollständigen Kontostatus

2. **Zur Effizienz zwischenspeichern** - wenn Sie mehrere Felder benötigen, einmal aufrufen und wiederverwenden

3. **Vorteile der dataclass** - Typ-Hinweise, Autovervollständigung in der IDE

4. **Margin-Funktionsfähigkeit prüfen** - verwenden Sie `margin_level` und `free_margin` zur Risikoüberwachung

5. **Vorteil eines einzigen Aufrufs** - effizienter als mehrere einzelne Methodenaufrufe

---

## 📚 Siehe auch

- [get_balance](get_balance.md) - Aktuellen Kontostand abrufen
- [get_equity](get_equity.md) - Equity abrufen (Kontostand + schwebender G/V)
- [get_margin](get_margin.md) - Verwendete Margin abrufen
