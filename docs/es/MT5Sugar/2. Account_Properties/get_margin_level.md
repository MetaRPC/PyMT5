# Obtener el nivel de margen (`get_margin_level`)

> **Método Sugar:** devuelve en una sola llamada el nivel de margen en porcentaje (capital / margen × 100).

**Información de la API:**

* **Método:** `sugar.get_margin_level()`
* **Devuelve:** nivel de margen como `float` (porcentaje).
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def get_margin_level(self) -> float
```


---

## ℹ️ Entrada y salida

| Entrada | Tipo | Descripción |
|---------|------|-------------|
| *Ninguna* | — | No se requieren parámetros. |

| Salida | Tipo | Descripción |
|--------|------|-------------|
| `margin_level` | `float` | Nivel de margen, expresado en porcentaje. |

---

## 🏛️ Conceptos básicos

* **Qué es:** relación entre el capital y el margen utilizado, expresada como porcentaje.
* **Para qué sirve:** supervisar el estado de la cuenta y evitar llamadas de margen.
* **Fórmula:** nivel de margen = (capital / margen utilizado) × 100.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_margin_level()
    ↓ llama a
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ llama a
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ protobuf por gRPC
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ terminal MT5
```


**Qué ocurre:**

1. **Capa Sugar:** llama al servicio con la constante `ACCOUNT_MARGIN_LEVEL`.
2. **Capa Service:** solicita la propiedad del nivel de margen.
3. **Capa Account:** realiza una llamada gRPC al terminal.
4. **Resultado:** MT5 devuelve el nivel de margen ya calculado.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Cuándo utilizarlo

- **Supervisión del riesgo:** comprobar continuamente el estado de la cuenta.
- **Prevención del stop out:** evitar cierres forzosos de posiciones.
- **Gestión de posiciones:** decidir cuándo cerrar posiciones o reducir su tamaño.
- **Límites de trading:** establecer umbrales mínimos para el nivel de margen.
- **Sistemas automatizados:** activar alertas o acciones según el nivel.

---

## 🔗 Ejemplos de uso

### 1) Comprobar el nivel de margen

```python
margin_level = await sugar.get_margin_level()
print(f"Nivel de margen: {margin_level:.2f}%")

if margin_level < 200:
    print("ADVERTENCIA: nivel de margen bajo")
# Salida: Nivel de margen: 450.00%
```


### 2) Gestionar posiciones según el riesgo

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("CRÍTICO: riesgo inminente de stop out")
    # Cerrar las posiciones con pérdidas
    await sugar.close_all_positions()
elif margin_level < 200:
    print("ADVERTENCIA: reducir la exposición")
    # Cerrar el 50 % de las posiciones
elif margin_level > 500:
    print("El nivel de margen permite operar según este ejemplo")
```


### 3) Panel completo del estado del margen

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("PANEL DEL ESTADO DEL MARGEN")
print("=" * 40)
print(f"Capital:          ${equity:>10,.2f}")
print(f"Margen utilizado: ${margin:>10,.2f}")
print(f"Margen libre:     ${free_margin:>10,.2f}")
print(f"Nivel de margen:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "PELIGRO"
elif margin_level < 200:
    status = "ADVERTENCIA"
else:
    status = "SALUDABLE"

print(f"Estado: {status}")
```


---

## Métodos relacionados

**Métodos para analizar el margen:**

* `get_equity()`: valor total actual de la cuenta.
* `get_margin()`: margen utilizado.
* `get_free_margin()`: margen disponible.
* `get_balance()`: balance de la cuenta.
* `get_account_info()`: todos los datos de la cuenta.

**Comprender el nivel de margen:**

```python
# Cálculo manual
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# O solicitarlo directamente a MT5
margin_level = await sugar.get_margin_level()

# Ambos valores deberían coincidir
```


---

## Errores frecuentes

### 1) No entender los umbrales del nivel de margen

```python
# INCORRECTO: actuar demasiado tarde
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Hay que cerrar posiciones")

# CORRECTO: actuar antes de llegar a un nivel crítico
if margin_level < 100:
    print("CRÍTICO: cerrar posiciones inmediatamente")
elif margin_level < 200:
    print("Reducir la exposición")
```


### 2) No tener en cuenta que el margen puede ser cero

```python
# INCORRECTO: puede producir una división entre cero si no hay posiciones
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Error si margin = 0

# CORRECTO: utilizar get_margin_level() o comprobar el divisor
margin_level = await sugar.get_margin_level()
# O calcularlo manualmente con una comprobación:
level = (equity / margin * 100) if margin > 0 else 0
```


---

## Consejos

1. **Consulta los umbrales del bróker:** los niveles habituales de stop out rondan el 20-50 % y las llamadas de margen el 80-100 %, pero varían.
2. **Supervisa la cuenta con regularidad:** en trading real, comprueba el nivel con la frecuencia adecuada para tu estrategia.
3. **Configura alertas:** puedes activar avisos en niveles como 200 %, 150 % y 100 %.
4. **Actúa con anticipación:** no esperes a una llamada de margen para reducir posiciones.
5. **Nivel cero:** el valor puede ser cero cuando no hay margen utilizado, por ejemplo, sin posiciones abiertas.

---

## 📚 Véase también

- [get_margin](get_margin.md): obtener el margen utilizado.
- [get_free_margin](get_free_margin.md): obtener el margen libre.
- [get_equity](get_equity.md): obtener el capital (balance más P/L flotante).
