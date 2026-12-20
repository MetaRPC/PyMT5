# Estimarea volumului pe baza riscului (`calculate_position_size`)

MT5Sugar estimează volumul în loturi pe baza soldului, a unui procent de risc țintă și a distanței până la Stop Loss.

## Semnătură

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

- `symbol` — instrumentul pentru care se citesc dimensiunea contractului și limitele de volum.
- `risk_percent` — procentul din sold alocat riscului, de exemplu `2.0` pentru 2%.
- `sl_pips` — distanța pozitivă până la Stop Loss, în pips.
- **Rezultat:** volumul calculat, rotunjit la pasul simbolului și limitat la intervalul `volume_min`–`volume_max`.

## Cum funcționează

Metoda calculează suma țintă prin `sold × risk_percent / 100`. După convenția folosită de implementare, valoarea estimată a unui pip per lot este `point × 10 × contract_size`. Volumul brut este suma țintă împărțită la `sl_pips × valoarea pipului`. SDK-ul rotunjește la pasul cel mai apropiat și aplică limitele simbolului. Rotunjirea sau ridicarea volumului la minim poate depăși bugetul țintă. Formula nu convertește automat moneda și presupune zece puncte per pip.

## Exemple

```python
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
print(f"Volum calculat: {volume:.2f} loturi.")
```

```python
for risk_percent in (0.5, 1.0, 2.0):
    volume = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
    print(f"Risc țintă {risk_percent:.1f}%: volum calculat {volume:.2f} loturi.")
```

```python
symbol = "EURUSD"
info = await sugar.get_symbol_info(symbol)
balance = await sugar.get_balance()
risk_percent = 1.0
for sl_pips in (30, 60):
    volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)
    # Estimare cu aceeași convenție ca SDK-ul, fără conversie valutară.
    estimated = sl_pips * info.point * 10 * info.contract_size * volume
    print(f"SL la {sl_pips} pips: {volume:.2f} loturi; pierdere estimată {estimated:.2f}.")
    if estimated > balance * risk_percent / 100:
        print("Estimarea după rotunjire depășește bugetul țintă.")
```

## Verificări și utilizări conexe

- Transmite pips, nu puncte, și verifică dacă distanța este pozitivă. O distanță zero poate cauza o împărțire la zero.
- Verifică dacă volumul minim încape în buget și dacă valoarea pipului este exprimată în moneda potrivită.
- Soldul poate varia în timpul sesiunii. Pentru mai multe poziții, împarte bugetul între ordine și verifică separat marja și cererea finală. Estimarea nu include costurile sau abaterea de la prețul de închidere.

## Vezi și

- [calculate_required_margin](calculate_required_margin.md)
- [can_open_position](can_open_position.md)
- [get_balance](../2.%20Account_Properties/get_balance.md)
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md)
