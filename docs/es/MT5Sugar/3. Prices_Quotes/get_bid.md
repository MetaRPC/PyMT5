# Obtener el precio BID (`get_bid`)

> **Método Sugar:** devuelve el precio BID actual de un símbolo.

**Información de la API:**

* **Método:** `sugar.get_bid(symbol)`
* **Devuelve:** precio BID como `float`.
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```


---

## ℹ️ Entrada y salida

| Entrada | Tipo | Descripción |
|---------|------|-------------|
| `symbol` | `Optional[str]` | Símbolo de trading (por ejemplo, `"EURUSD"`). Si es `None`, se utiliza `default_symbol`. |

| Salida | Tipo | Descripción |
|--------|------|-------------|
| `bid` | `float` | Precio BID actual. |

---

## 🏛️ Conceptos básicos

* **Qué es:** precio al que se puede vender (cerrar una posición larga o abrir una corta).
* **Para qué sirve:** consultar el precio de mercado y calcular puntos de entrada y salida.
* **Recuerda:** BID suele ser inferior a ASK; spread = ASK − BID.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_bid(symbol)
    ↓ llama a
MT5Service.get_symbol_tick(symbol)
    ↓ llama a
MT5Account.symbol_info_tick(symbol)
    ↓ protobuf por gRPC
MarketInfoService.SymbolInfoTick()
    ↓ terminal MT5
```


**Qué ocurre:**

1. **Capa Sugar:** valida el símbolo y extrae el campo `bid` del tick.
2. **Capa Service:** devuelve un dataclass `SymbolTick`.
3. **Capa Account:** realiza una llamada gRPC para obtener el último tick.
4. **Resultado:** devuelve el precio BID actual.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Cuándo utilizarlo

- **Cerrar posiciones largas:** se venden al precio BID.
- **Abrir posiciones cortas:** el precio BID es el de entrada.
- **Supervisar precios:** seguir el precio de mercado actual.
- **Calcular el spread:** comparar BID y ASK.
- **Validar órdenes:** comprobar el precio antes de operar.

---

## 🔗 Ejemplos de uso

### 1) Obtener el precio BID actual

```python
bid = await sugar.get_bid("EURUSD")
print(f"BID de EURUSD: {bid:.5f}")
# Salida: BID de EURUSD: 1.08530
```


### 2) Comprobar si el precio es favorable antes de cerrar una posición larga

```python
# La posición larga se abrió a 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"¡Objetivo alcanzado! Beneficio: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"En espera... Beneficio actual: {profit_pips:.1f} pips")
```


### 3) Calcular el spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Convertir a pips para este par

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```


---

## Métodos relacionados

**Métodos de precios:**

* `get_ask()`: precio ASK (precio de compra).
* `get_spread()`: spread en unidades de precio.
* `get_price_info()`: datos completos (BID, ASK, spread y hora).
* `wait_for_price()`: obtener información de precio con un tiempo de espera.

**BID frente a ASK:**

```python
# BID: precio de venta (cerrar una posición larga o abrir una corta)
bid = await sugar.get_bid("EURUSD")

# ASK: precio de compra (abrir una posición larga o cerrar una corta)
ask = await sugar.get_ask("EURUSD")

# El spread es una parte del coste de operar, no la comisión
spread = ask - bid
```


---

## Errores frecuentes

### 1) Utilizar BID cuando hace falta ASK

```python
# INCORRECTO: utilizar BID para abrir una posición larga
bid = await sugar.get_bid("EURUSD")
# Las posiciones largas se abren al ASK

# CORRECTO: consultar ASK al abrir una posición larga
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```


### 2) No indicar el símbolo

```python
# INCORRECTO: no se ha definido un símbolo predeterminado
sugar = MT5Sugar(service)  # Sin default_symbol
bid = await sugar.get_bid()  # ValueError

# CORRECTO: indicar el símbolo o configurar un valor predeterminado
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Funciona
# O bien:
bid = await sugar.get_bid("EURUSD")  # También funciona
```


---

## Consejos

1. **BID para cerrar posiciones largas:** se vende al precio BID.
2. **BID para abrir posiciones cortas:** la entrada se realiza al BID.
3. **BID suele ser inferior a ASK:** BID más el spread da ASK.
4. **Utiliza `get_price_info()`:** obtén BID, ASK y spread juntos.
5. **Los precios cambian con el mercado:** consulta un valor actualizado antes de usarlo.

---

## 📚 Véase también

- [get_ask](get_ask.md): obtener el precio ASK.
- [get_spread](get_spread.md): obtener el spread entre BID y ASK.
- [get_price_info](get_price_info.md): obtener BID, ASK y spread juntos.
