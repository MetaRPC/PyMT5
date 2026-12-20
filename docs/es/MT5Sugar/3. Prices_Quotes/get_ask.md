# Obtener el precio ASK (`get_ask`)

> **Método Sugar:** devuelve el precio ASK actual de un símbolo.

**Información de la API:**

* **Método:** `sugar.get_ask(symbol)`
* **Devuelve:** precio ASK como `float`.
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```


---

## ℹ️ Entrada y salida

| Entrada | Tipo | Descripción |
|---------|------|-------------|
| `symbol` | `Optional[str]` | Símbolo de trading (por ejemplo, `"EURUSD"`). Si es `None`, se utiliza `default_symbol`. |

| Salida | Tipo | Descripción |
|--------|------|-------------|
| `ask` | `float` | Precio ASK actual. |

---

## 🏛️ Conceptos básicos

* **Qué es:** precio al que se puede comprar (abrir una posición larga o cerrar una corta).
* **Para qué sirve:** abrir posiciones largas, cerrar posiciones cortas y consultar el precio de ejecución.
* **Recuerda:** ASK suele ser superior a BID; la diferencia es el spread.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_ask(symbol)
    ↓ llama a
MT5Service.get_symbol_tick(symbol)
    ↓ llama a
MT5Account.symbol_info_tick(symbol)
    ↓ protobuf por gRPC
MarketInfoService.SymbolInfoTick()
    ↓ terminal MT5
```


**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Cuándo utilizarlo

- **Abrir posiciones largas:** las compras se ejecutan al precio ASK.
- **Cerrar posiciones cortas:** las posiciones cortas se cierran al ASK.
- **Consultar el precio de entrada:** obtener el precio ASK actual.
- **Supervisar el spread:** comparar ASK con BID.
- **Validar una orden:** comprobar el precio antes de operar.

---

## 🔗 Ejemplos de uso

### 1) Consultar el ASK actual antes de abrir una posición larga

```python
ask = await sugar.get_ask("EURUSD")
print(f"Precio ASK para abrir una posición larga: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# La posición larga se abre al precio ASK
```


### 2) Comparar los precios BID y ASK

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Precio de compra: {ask:.5f} (el spread ya está reflejado en ASK)")
```


### 3) Esperar a que el ASK alcance un nivel favorable

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Precio favorable. ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```


---

## Métodos relacionados

**Métodos de precios:**

* `get_bid()`: precio BID (precio de venta).
* `get_spread()`: spread en unidades de precio.
* `get_price_info()`: información completa del precio.
* `wait_for_price()`: esperar la respuesta con información de precio.

**Relación entre precios:**

```python
# ASK: precio al que se compra
ask = await sugar.get_ask("EURUSD")

# BID: precio al que se vende
bid = await sugar.get_bid("EURUSD")

# Normalmente, ASK es mayor que BID
assert ask > bid
```


---

## Errores frecuentes

### 1) Utilizar ASK cuando hace falta BID

```python
# INCORRECTO: utilizar ASK para cerrar una posición larga
ask = await sugar.get_ask("EURUSD")
# Las posiciones largas se cierran al BID

# CORRECTO: cerrar posiciones largas al BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```


### 2) No tener en cuenta el coste del spread

```python
# El precio ASK incluye el spread respecto al BID
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"El spread equivale a {spread_pips:.1f} pips")
```


---

## Consejos

1. **ASK para abrir posiciones largas:** las compras se realizan al ASK.
2. **ASK para cerrar posiciones cortas:** el cierre se realiza al ASK.
3. **ASK suele ser mayor que BID:** la diferencia es el spread.
4. **El spread afecta al resultado:** el precio debe avanzar lo suficiente para compensarlo.
5. **Utiliza `get_price_info()`:** obtén BID y ASK juntos.

---

## 📚 Véase también

- [get_bid](get_bid.md): obtener el precio BID.
- [get_spread](get_spread.md): obtener el spread entre BID y ASK.
- [get_price_info](get_price_info.md): obtener BID, ASK y spread juntos.
