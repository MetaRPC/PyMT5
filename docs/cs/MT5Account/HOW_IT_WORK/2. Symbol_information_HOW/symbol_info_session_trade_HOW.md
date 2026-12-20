## symbol_info_session_trade — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak zjistit, **zda je v daném okamžiku povoleno obchodování se symbolem**, pomocí nízkoúrovňové asynchronní metody `symbol_info_session_trade()`.

Na rozdíl od kotačních sessions odpovídají obchodní sessions na jinou otázku:

> *Můžete pro tento symbol právě teď **otevírat a zavírat obchody**?*

Jde o typickou bezpečnostní kontrolu používanou před odesláním pokynů.

---

## Signatura metody

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a volá se s `await`
* `symbol` — název obchodního symbolu
* `day_of_week` — den v týdnu, pro který se kontroluje obchodní session
* `session_index` — index obchodní session v rámci dne (číslováno od `0`)
* Metoda vrací objekt s časem začátku a konce obchodní session

---

## 🧩 Příklad kódu — Kontrola, zda je obchodování nyní povoleno

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Neděle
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

V tomto příkladu se metoda používá ke kontrole **jedné obchodní session** v aktuálním okamžiku.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Určení aktuálního dne v týdnu

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Zde se připravují data pro volání API.

* `datetime.weekday()` vrací číslo od `0` (pondělí) do `6` (neděle)
* Enum `DayOfWeek` v MT5 používá:

  * `0` — neděle
  * `1` — pondělí
  * …

Kód převádí hodnotu do formátu očekávaného metodou `symbol_info_session_trade()`.

---

### 2️⃣ Požadavek na obchodní session

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

V tomto kroku se provede jedno asynchronní volání.

Metoda odpovídá na otázku:

> *Existuje pro tento symbol v tento den obchodní session s indexem 0?*

Pokud session existuje:

* je vrácen objekt s časem začátku a konce obchodování

Pokud session neexistuje:

* server vrátí chybu
* řízení přejde do bloku `except`

---

### 3️⃣ Převod aktuálního času do formátu API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Čas obchodní session je vrácen jako **počet sekund od začátku dne**.

Aby bylo možné správně porovnat aktuální čas s hranicemi session, převede se do stejného formátu.

---

### 4️⃣ Kontrola shody s časovým intervalem

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Toto je klíčová kontrola v příkladu.

* pokud je aktuální čas v rámci obchodní session
* obchodování je považováno za povolené

Pokud aktuální čas spadá mimo interval — obchodování je uzavřeno.

---

### 5️⃣ Zpracování absence obchodní session

```python
except Exception:
    return False
```

Pokud:

* obchodní session neexistuje
* den je neobchodní
* index session chybí

Funkce vrátí `False`.

Absence obchodní session je považována za běžnou situaci.

---

## Shrnutí

V tomto příkladu se `symbol_info_session_trade()` používá ke kontrole, zda je v daném okamžiku povoleno obchodování se symbolem.

Metoda vrací časové hranice jedné obchodní session, zatímco veškerá logika určení aktuálního času, porovnání a interpretace výsledku se provádí na straně uživatelského kódu.
