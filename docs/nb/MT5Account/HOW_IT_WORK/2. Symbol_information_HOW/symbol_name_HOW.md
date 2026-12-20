## symbol_name — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du henter **navn på handelssymboler etter indeks** med den asynkrone lavnivåmetoden `symbol_name()`, og hvordan du trygt bygger en liste med symboler med feilhåndtering ut fra det.

Selve metoden `symbol_name()` er svært enkel — den returnerer symbolnavnet for en gitt indeks. I praksis brukes den likevel nesten alltid **sammen med `symbols_total()`** og inne i en løkke.

---

## Metodesignatur

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og kalles med `await`
* `index` — symbolindeks (nummereringen starter fra `0`)
* `selected` avgjør hvor listen med symboler hentes fra:

  * `True` — bare symboler fra Market Watch
  * `False` — alle tilgjengelige symboler
* Metoden returnerer et objekt med symbolnavnet

---

## 🧩 Kodeeksempel — Trygg henting av symbolliste

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Feil ved henting av symbol på indeks {i}: {e}")
                continue

        print(f"Hentet {len(symbols)} av {total} symboler")

    except Exception as e:
        print(f"Feil ved henting av antall symboler: {e}")

    return symbols
```

Dette eksempelet viser en feiltolerant måte å gå gjennom listen med symboler på.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Hente antall symboler

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

I dette steget:

* utføres et eget lavnivå-kall
* serveren returnerer det totale antallet symboler
* denne verdien brukes som grense for løkken

Uten dette steget er det umulig å bruke `symbol_name()` riktig.

---

### 2️⃣ Gå gjennom indeksene

```python
for i in range(total):
```

Koden går gjennom alle mulige indekser:

* hver indeks tilsvarer ett symbol
* rekkefølgen bestemmes av serveren

Indekser er ikke stabile identifikatorer for symboler.

---

### 3️⃣ Hente symbolnavn etter indeks

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

I dette steget:

* utføres ett asynkront kall
* serveren returnerer symbolnavnet for den gitte indeksen
* navnet er tilgjengelig i feltet `symbol_data.name`

Metoden returnerer ingen ekstra informasjon om symbolet.

---

### 4️⃣ Lokal feilhåndtering

```python
except Exception as e:
    print(f"Feil ved henting av symbol på indeks {i}: {e}")
    continue
```

Her er viktig beskyttelseslogikk implementert:

* en feil ved henting av ett symbol avbryter ikke hele prosessen
* den problematiske indeksen hoppes bare over
* løkken fortsetter

Dette er særlig viktig når du arbeider med store symbollister.

---

### 5️⃣ Håndtere feil ved henting av antall symboler

```python
except Exception as e:
    print(f"Feil ved henting av antall symboler: {e}")
```

Hvis det totale antallet symboler ikke kunne hentes:

* er videre gjennomgang umulig
* returnerer funksjonen en tom liste

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`symbol_name()`**:

* returnerer symbolnavnet etter indeks
* kjenner ikke det totale antallet symboler
* styrer ikke gjennomgangen av listen
* håndterer ikke feil under gjennomgangen

**`get_symbols_safe()`**:

* henter antallet symboler
* styrer løkken
* håndterer feil
* danner den endelige listen

---

## Oppsummering

Dette eksempelet illustrerer standardmønsteret for arbeid med indeksbaserte lavnivåmetoder:

> **hent størrelse → gå gjennom → håndter feil → samle resultatet**

Metoden `symbol_name()` gir minimal datatilgang, mens all logikk for gjennomgang og robusthet er implementert i brukerkoden.
