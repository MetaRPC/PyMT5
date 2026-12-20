## symbol_info_session_quote — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak získat **kotační sessions** pro obchodní symbol pomocí nízkoúrovňové asynchronní metody `symbol_info_session_quote()`.

Metoda se používá k určení, **v jakých hodinách terminál publikuje kotace** pro konkrétní symbol v daný den v týdnu.

Důležité:

* Týká se to *kotací*, nikoli dostupnosti obchodování
* Sessions se mohou lišit podle dne v týdnu
* Jeden den může mít více sessions

---

## Signatura metody

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a musí být volána s `await`
* `symbol` — název obchodního symbolu (např. `"EURUSD"`)
* `day_of_week` — konkrétní den v týdnu
* `session_index` — index session v rámci dne (číslování začíná od `0`)
* Metoda vrací objekt s časem začátku a konce session

---

## 🧩 Příklad kódu — Získání všech týdenních kotačních sessions

```python
days = {
    market_info_pb2.SUNDAY: "Neděle",
    market_info_pb2.MONDAY: "Pondělí",
    market_info_pb2.TUESDAY: "Úterý",
    market_info_pb2.WEDNESDAY: "Středa",
    market_info_pb2.THURSDAY: "Čtvrtek",
    market_info_pb2.FRIDAY: "Pátek",
    market_info_pb2.SATURDAY: "Sobota"
}

print("Kotační sessions EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} Žádná session")
```

V tomto příkladu se pro každý den v týdnu vyžádá **první kotační session (`session_index = 0`)**.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Procházení dnů v týdnu

```python
for day_enum, day_name in days.items():
```

Kód postupně prochází všechny dny v týdnu.

* `day_enum` se používá při volání API
* `day_name` se používá pouze pro formátovaný výstup

Každý den se zpracovává nezávisle.

---

### 2️⃣ Požadavek na kotační session

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

V tomto kroku se provede jedno asynchronní volání.

Metoda odpovídá na otázku:

> *Existuje pro tento symbol v tento den kotační session s indexem 0?*

Pokud session existuje:

* Je vrácen objekt s časem začátku a konce

Pokud session neexistuje:

* Server vrátí chybu
* Řízení přejde do `except`

---

### 3️⃣ Formát času session

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Čas začátku a konce session je vrácen jako **počet sekund od začátku dne**.

Převod do formátu `HH:MM` se provádí zcela na straně uživatelského kódu.

API vrací pouze surové časové hodnoty.

---

### 4️⃣ Zobrazení informací o session

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Pokud session existuje:

* Zobrazí se den v týdnu
* Zobrazí se kotační interval

Jde čistě o vizuální reprezentaci dat.

---

### 5️⃣ Zpracování chybějící session

```python
except Exception:
    print(f"  {day_name:10s} Žádná session")
```

Pokud pro daný den neexistuje kotační session s indexem `0`:

* Chyba je zachycena
* Zobrazí se zpráva `Žádná session`

Absence session je považována za běžnou situaci.

---

## Shrnutí

V tomto příkladu se `symbol_info_session_quote()` používá k získání informací o kotačních sessions obchodního symbolu.

Metoda vrací čas začátku a konce jedné session pro zadaný den v týdnu a index a veškerá logika procházení dnů, formátování času a zpracování chybějících sessions zůstává na straně uživatelského kódu.
