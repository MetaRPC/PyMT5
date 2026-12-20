## symbol_info_tick — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `symbol_info_tick()` gebruikt om de huidige tick voor een symbool op te halen en **eigen validatie van marktgegevens vóór het traden** uit te voeren.

Een tick is de meest recent beschikbare marktinformatie (Bid, Ask, tijd enz.). Op zichzelf garandeert deze niet dat de gegevens geschikt zijn om te traden, dus het voorbeeld demonstreert direct hoe deze gegevens aan de gebruikerskant worden gevalideerd.

---

## Methodesignatuur

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en wordt met `await` aangeroepen
* `symbol` — naam van het trading-symbool
* De methode geeft een object terug met de laatst bekende tick
* De methode voert geen controles uit op de juistheid van de gegevens

---

## 🧩 Codevoorbeeld — Tick-validatie vóór het traden

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Ongeldige koersen: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Ongeldige spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick te oud: {age} seconden")
                return False

        print("Tick-validatie geslaagd")
        return True

    except Exception as e:
        print(f"Validatiefout: {e}")
        return False
```

Dit voorbeeld demonstreert een typische veiligheidscontrole die wordt uitgevoerd **voordat er trading-operaties worden verzonden**.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De laatste tick ophalen

```python
tick = await account.symbol_info_tick(symbol)
```

Bij deze stap:

* wordt één asynchrone aanroep uitgevoerd
* geeft de terminal de laatst bekende tick voor het symbool terug
* bevat het `tick`-object de koersen en de tijd

De methode geeft de gegevens "as is" terug, zonder interpretatie.

---

### 2️⃣ De Bid- en Ask-koersen controleren

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Er wordt gecontroleerd of er geldige koersen aanwezig zijn:

* waarden `<= 0` wijzen op de afwezigheid van geldige koersen
* dergelijke gegevens kunnen niet worden gebruikt om te traden

---

### 3️⃣ De spread controleren

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Hier wordt de logische juistheid van de koersen gecontroleerd:

* Ask moet groter zijn dan Bid
* de spread moet positief zijn

---

### 4️⃣ De versheid van de tick controleren

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

De tijd van de tick wordt vergeleken met de huidige tijd:

* `tick.time_utc` — Unix-timestamp
* de leeftijd van de tick wordt in seconden berekend

---

```python
if age > 10:
```

Het voorbeeld gebruikt een eigen regel:

* een tick die ouder is dan 10 seconden wordt als ongeschikt om te traden beschouwd

Dit is geen API-regel, maar een beslissing van de applicatiecode.

---

### 5️⃣ Geslaagde validatie

```python
print("Tick-validatie geslaagd")
return True
```

Als alle controles slagen, wordt de tick als geldig beschouwd.

---

### 6️⃣ Error-afhandeling

```python
except Exception:
    return False
```

Elke error bij het ophalen of controleren van de tick leidt tot een handelsverbod.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`symbol_info_tick()`**:

* geeft de laatste tick terug
* controleert de juistheid ervan niet
* beoordeelt de versheid van de gegevens niet

**`validate_tick()`**:

* controleert de koersen
* controleert de spread
* controleert de leeftijd van de tick
* neemt de beslissing of traden is toegestaan

---

## Samenvatting

Dit voorbeeld illustreert het basispatroon van het werken met de low-level API:

> **low-level gegevens → eigen validatie → trading-beslissing**

De methode `symbol_info_tick()` levert ruwe marktgegevens, terwijl alle logica voor de interpretatie en validatie ervan aan de gebruikerskant blijft.
