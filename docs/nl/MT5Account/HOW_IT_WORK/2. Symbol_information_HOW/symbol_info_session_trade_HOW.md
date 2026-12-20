## symbol_info_session_trade — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je kunt bepalen **of traden op dit moment is toegestaan voor een symbool** met de asynchrone low-level methode `symbol_info_session_trade()`.

In tegenstelling tot koerssessies beantwoorden trading-sessies een andere vraag:

> *Kun je op dit moment **trades openen en sluiten** voor dit symbool?*

Dit is een typische veiligheidscontrole die wordt gebruikt voordat er orders worden verzonden.

---

## Methodesignatuur

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en wordt met `await` aangeroepen
* `symbol` — naam van het trading-symbool
* `day_of_week` — de dag van de week waarvoor de trading-sessie moet worden gecontroleerd
* `session_index` — index van de trading-sessie binnen de dag (genummerd vanaf `0`)
* De methode geeft een object terug met de start- en eindtijd van de trading-sessie

---

## 🧩 Codevoorbeeld — Controleren of traden nu is toegestaan

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Zondag
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

In dit voorbeeld wordt de methode gebruikt om **een enkele trading-sessie** op het huidige moment te controleren.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De huidige dag van de week bepalen

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Hier worden de gegevens voor de API-aanroep voorbereid.

* `datetime.weekday()` geeft een getal terug van `0` (maandag) tot `6` (zondag)
* De `DayOfWeek`-enum in MT5 gebruikt:

  * `0` — zondag
  * `1` — maandag
  * …

De code zet de waarde om naar het formaat dat de methode `symbol_info_session_trade()` verwacht.

---

### 2️⃣ Een trading-sessie opvragen

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

Bij deze stap wordt één asynchrone aanroep uitgevoerd.

De methode beantwoordt de vraag:

> *Is er een trading-sessie met index 0 voor dit symbool op deze dag?*

Als de sessie bestaat:

* wordt een object met de start- en eindtijd van het traden teruggegeven

Als de sessie niet bestaat:

* geeft de server een error terug
* gaat de besturing over naar het `except`-blok

---

### 3️⃣ De huidige tijd omzetten naar het API-formaat

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

De tijd van de trading-sessie wordt teruggegeven als **aantal seconden vanaf het begin van de dag**.

Om de huidige tijd correct met de sessiegrenzen te vergelijken, wordt die naar hetzelfde formaat omgezet.

---

### 4️⃣ Controleren of de tijd binnen het interval valt

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Dit is de belangrijkste controle in het voorbeeld.

* als de huidige tijd binnen de trading-sessie valt
* wordt traden als toegestaan beschouwd

Als de huidige tijd buiten het interval valt — is het traden gesloten.

---

### 5️⃣ De afwezigheid van een trading-sessie afhandelen

```python
except Exception:
    return False
```

Als:

* de trading-sessie niet bestaat
* de dag een niet-handelsdag is
* de sessie-index ontbreekt

Geeft de functie `False` terug.

De afwezigheid van een trading-sessie wordt behandeld als een normale situatie.

---

## Samenvatting

In dit voorbeeld wordt `symbol_info_session_trade()` gebruikt om te controleren of traden op het huidige moment is toegestaan voor het symbool.

De methode geeft de tijdgrenzen van een enkele trading-sessie terug, terwijl alle logica voor het bepalen van de huidige tijd, de vergelijking en de interpretatie van het resultaat aan de kant van de gebruikerscode wordt uitgevoerd.
