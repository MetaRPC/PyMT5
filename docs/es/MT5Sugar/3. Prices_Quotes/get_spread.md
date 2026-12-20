# Obtener el spread (`get_spread`)

> **Método Sugar:** devuelve el spread actual (ASK − BID) en unidades de precio.

**Información de la API:**

* **Método:** `sugar.get_spread(symbol)`
* **Devuelve:** spread como `float` (en unidades de precio, no en pips).
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```


---

## ℹ️ Entrada y salida

| Entrada | Tipo | Descripción |
|---------|------|-------------|
| `symbol` | `Optional[str]` | Símbolo de trading (por ejemplo, `"EURUSD"`). Si es `None`, se utiliza `default_symbol`. |

| Salida | Tipo | Descripción |
|--------|------|-------------|
| `spread` | `float` | Spread actual (`ASK - BID`) en unidades de precio. |

---

## 🏛️ Conceptos básicos

* **Qué es:** la diferencia entre ASK y BID. Es un coste de operación, no una comisión fija.
* **Para qué sirve:** evaluar el coste de trading y elegir períodos con spreads más bajos.
* **Conversión:** para EURUSD, según la convención habitual, spread en pips = (`ASK - BID`) × 10 000.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_spread(symbol)
    ↓ llama a
MT5Service.get_symbol_tick(symbol)
    ↓ llama a
MT5Account.symbol_info_tick(symbol)
    ↓ protobuf por gRPC
MarketInfoService.SymbolInfoTick()
    ↓ terminal MT5
```


La capa Sugar calcula `tick.ask - tick.bid`.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Cuándo utilizarlo

- **Analizar costes:** consultar el coste variable del spread.
- **Elegir el momento de operar:** buscar períodos con spreads menores.
- **Comparar brókeres:** comparar costes de ejecución.
- **Scalping:** tener en cuenta el spread en estrategias de corto plazo.
- **Calcular el riesgo:** incorporar el efecto del spread en el P/L.

---

## 🔗 Ejemplos de uso

### 1) Consultar el spread actual

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Convertir a pips para EURUSD

print(f"Spread de EURUSD: {spread:.5f}")
print(f"Spread en pips: {spread_pips:.1f}")
# Salida: Spread en pips: 1.2
```


### 2) Comprobar si el spread está dentro del límite antes de operar

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Spread aceptable: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread demasiado alto: {spread_pips:.1f} pips; esperar")
```


### 3) Calcular el precio de equilibrio aproximado

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Al comprar al ASK, el precio debe avanzar para cubrir el spread
breakeven = ask + spread

print(f"Entrada (ASK): {ask:.5f}")
print(f"Spread:        {spread:.5f}")
print(f"Equilibrio aprox.: {breakeven:.5f}")
print(f"Movimiento del spread: {spread * 10000:.1f} pips")
```


---

## Métodos relacionados

**Métodos de precios:**

* `get_bid()`: precio BID.
* `get_ask()`: precio ASK.
* `get_price_info()`: datos completos, incluido el spread.
* `get_symbol_info()`: parámetros del símbolo, incluido el spread habitual.

**Cálculo manual:**

```python
# El método calcula esta diferencia:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# O bien, consultar directamente el spread:
spread = await sugar.get_spread("EURUSD")
```


---

## Errores frecuentes

### 1) Confundir unidades de precio con pips

```python
# INCORRECTO: el spread está en unidades de precio, no en pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Muestra 0.00012, no 1.2

# CORRECTO: convertir a pips para EURUSD
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```


### 2) No tener en cuenta el spread al calcular el resultado

```python
# Al comprar al ASK y vender al BID, el spread ya queda incluido
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Incluye el coste del spread
```


---

## Consejos

1. **Varía según el mercado:** el spread puede ampliarse cuando baja la liquidez, por ejemplo, durante noticias o al abrir y cerrar el mercado.
2. **Un spread menor reduce el coste:** los valores dependen del bróker y las condiciones del mercado.
3. **Es un coste variable:** afecta al resultado de la operación; no es una comisión fija.
4. **Puede afectar al scalping:** un spread amplio dificulta la rentabilidad de estrategias de corto plazo.
5. **Utiliza `get_price_info()`:** obtén BID, ASK y spread en una sola llamada.

---

## 📚 Véase también

- [get_bid](get_bid.md): obtener el precio BID.
- [get_ask](get_ask.md): obtener el precio ASK.
- [get_price_info](get_price_info.md): obtener BID, ASK y spread juntos.
