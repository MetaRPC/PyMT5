## symbol_name — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan du henter **navne på handelssymboler efter indeks** ved hjælp af den lav-niveau asynkrone metode `symbol_name()`, og hvordan du ud fra det på en sikker måde bygger en liste over symboler med fejlhåndtering.

Selve metoden `symbol_name()` er meget enkel — den returnerer symbolnavnet ud fra et givet indeks. I praksis bruges den dog næsten altid **sammen med `symbols_total()`** og inde i en løkke.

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

Vigtige punkter:

* Metoden er asynkron og kaldes med `await`
* `index` — symbolets indeks (nummereringen starter fra `0`)
* `selected` bestemmer, hvor symbollisten hentes fra:

  * `True` — kun symboler fra Market Watch
  * `False` — alle tilgængelige symboler
* Metoden returnerer et objekt med symbolnavnet

---

## 🧩 Kodeeksempel — Sikker hentning af symbolliste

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
                print(f"Fejl ved hentning af symbol på indeks {i}: {e}")
                continue

        print(f"Hentede {len(symbols)} ud af {total} symboler korrekt")

    except Exception as e:
        print(f"Fejl ved hentning af symbolantal: {e}")

    return symbols
```

Dette eksempel demonstrerer en fejlrobust måde at gennemløbe symbollisten på.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Hentning af symbolantal

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

På dette trin:

* udføres et separat lav-niveau kald
* returnerer serveren det samlede antal symboler
* denne værdi bruges som løkkens grænse

Uden dette trin er det umuligt at bruge `symbol_name()` korrekt.

---

### 2️⃣ Gennemløb af indekser

```python
for i in range(total):
```

Koden gennemløber alle mulige indekser:

* hvert indeks svarer til ét symbol
* rækkefølgen bestemmes af serveren

Indekser er ikke stabile identifikatorer for symboler.

---

### 3️⃣ Hentning af symbolnavn efter indeks

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

På dette trin:

* udføres ét asynkront kald
* returnerer serveren symbolnavnet for det givne indeks
* navnet er tilgængeligt i feltet `symbol_data.name`

Metoden returnerer ikke yderligere information om symbolet.

---

### 4️⃣ Lokal fejlhåndtering

```python
except Exception as e:
    print(f"Fejl ved hentning af symbol på indeks {i}: {e}")
    continue
```

Her er der implementeret vigtig beskyttende logik:

* en fejl ved hentning af ét symbol afbryder ikke hele processen
* det problematiske indeks springes simpelthen over
* løkken fortsætter

Dette er særligt vigtigt ved arbejde med store symbollister.

---

### 5️⃣ Håndtering af fejl ved symbolantal

```python
except Exception as e:
    print(f"Fejl ved hentning af symbolantal: {e}")
```

Hvis det samlede antal symboler ikke kunne hentes:

* er yderligere gennemløb umuligt
* returnerer funktionen en tom liste

---

## Den lav-niveau metodes rolle

Klar ansvarsgrænse:

**`symbol_name()`**:

* returnerer symbolnavnet efter indeks
* kender ikke det samlede antal symboler
* styrer ikke gennemløb af listen
* håndterer ikke fejl under gennemløb

**`get_symbols_safe()`**:

* henter antallet af symboler
* styrer løkken
* håndterer fejl
* danner den endelige liste

---

## Opsummering

Dette eksempel illustrerer standardmønsteret for arbejde med indeksbaserede lav-niveau metoder:

> **hent størrelse → gennemløb → håndtér fejl → saml resultat**

Metoden `symbol_name()` giver minimal dataadgang, mens al logik til gennemløb og robusthed implementeres på brugerkodens side.
