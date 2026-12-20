## symbol_info_session_quote — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du henter **kursøkter** for et handelssymbol med den asynkrone lavnivåmetoden `symbol_info_session_quote()`.

Metoden brukes til å avgjøre **i hvilke timer terminalen publiserer kurser** for et bestemt symbol på en bestemt ukedag.

Viktig:

* Dette gjelder *kurser*, ikke om handel er tilgjengelig
* Øktene kan variere etter ukedag
* Én dag kan ha flere økter

---

## Metodesignatur

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og må kalles med `await`
* `symbol` — navn på handelssymbolet (f.eks. `"EURUSD"`)
* `day_of_week` — bestemt ukedag
* `session_index` — øktindeks innenfor dagen (nummereringen starter fra `0`)
* Metoden returnerer et objekt med start- og sluttid for økten

---

## 🧩 Kodeeksempel — Hente alle kursøkter i uken

```python
days = {
    market_info_pb2.SUNDAY: "Søndag",
    market_info_pb2.MONDAY: "Mandag",
    market_info_pb2.TUESDAY: "Tirsdag",
    market_info_pb2.WEDNESDAY: "Onsdag",
    market_info_pb2.THURSDAY: "Torsdag",
    market_info_pb2.FRIDAY: "Fredag",
    market_info_pb2.SATURDAY: "Lørdag"
}

print("EURUSD-kursøkter:")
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
        print(f"  {day_name:10s} Ingen økt")
```

I dette eksempelet forespørres **den første kursøkten (`session_index = 0`)** for hver ukedag.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Gå gjennom ukedagene

```python
for day_enum, day_name in days.items():
```

Koden går etter hverandre gjennom alle ukedagene.

* `day_enum` brukes når API-et kalles
* `day_name` brukes bare til formatert utskrift

Hver dag behandles uavhengig.

---

### 2️⃣ Be om kursøkt

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

I dette steget utføres ett asynkront kall.

Metoden svarer på spørsmålet:

> *Finnes det en kursøkt med indeks 0 for dette symbolet på denne dagen?*

Hvis økten finnes:

* returneres et objekt med start- og sluttid

Hvis det ikke finnes noen økt:

* returnerer serveren en feil
* går kontrollen over til `except`

---

### 3️⃣ Tidsformat for økten

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Start- og sluttid for økten returneres som **antall sekunder fra starten av dagen**.

Konvertering til formatet `HH:MM` skjer helt i brukerkoden.

API-et returnerer bare rå tidsverdier.

---

### 4️⃣ Vise øktinformasjon

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Hvis økten finnes:

* vises ukedagen
* vises kursintervallet

Dette er rent visuell fremstilling av data.

---

### 5️⃣ Håndtere manglende økt

```python
except Exception:
    print(f"  {day_name:10s} Ingen økt")
```

Hvis det ikke finnes noen kursøkt med indeks `0` for den gitte dagen:

* fanges unntaket
* vises meldingen `Ingen økt`

At en økt mangler, behandles som en vanlig situasjon.

---

## Oppsummering

I dette eksempelet brukes `symbol_info_session_quote()` til å hente informasjon om kursøkter for et handelssymbol.

Metoden returnerer start- og sluttid for én økt for den angitte ukedagen og indeksen, og all logikk for å gå gjennom dager, formatere tid og håndtere manglende økter blir i brukerkoden.
