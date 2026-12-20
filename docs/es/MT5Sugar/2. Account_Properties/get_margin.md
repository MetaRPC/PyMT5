# Obtener el margen utilizado (`get_margin`)

> **Método Sugar:** devuelve en una sola llamada el margen que está utilizando la cuenta.

**Información de la API:**

* **Método:** `sugar.get_margin()`
* **Devuelve:** margen utilizado como `float`.
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def get_margin(self) -> float
```


---

## ℹ️ Entrada y salida

| Entrada | Tipo | Descripción |
|---------|------|-------------|
| *Ninguna* | — | No se requieren parámetros. |

| Salida | Tipo | Descripción |
|--------|------|-------------|
| `margin` | `float` | Margen utilizado actualmente. |

---

## 🏛️ Conceptos básicos

* **Qué es:** suma del margen reservado para las posiciones abiertas.
* **Para qué sirve:** consultar el margen disponible antes de abrir operaciones y calcular el nivel de margen.
* **Definición:** margen total necesario para mantener las posiciones abiertas actuales.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_margin()
    ↓ llama a
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ llama a
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ protobuf por gRPC
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ terminal MT5
```


**Qué ocurre:**

1. **Capa Sugar:** llama al servicio con la constante `ACCOUNT_MARGIN`.
2. **Capa Service:** solicita a la cuenta la propiedad del margen.
3. **Capa Account:** realiza una llamada gRPC con el enum de la propiedad.
4. **Resultado:** devuelve el margen utilizado como `float`.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Cuándo utilizarlo

- **Antes de operar:** comprobar el margen libre para nuevas posiciones.
- **Gestión del riesgo:** supervisar el uso del margen en relación con el tamaño de la cuenta.
- **Cálculo del nivel de margen:** calcular (capital / margen) × 100.
- **Tamaño de posición:** evitar superar los límites de margen.
- **Varias posiciones:** seguir el compromiso de margen total.

---

## 🔗 Ejemplos de uso

### 1) Uso básico

```python
margin = await sugar.get_margin()
print(f"Margen utilizado: ${margin:.2f}")
# Salida: Margen utilizado: $500.00
```


### 2) Comprobar el margen disponible antes de operar

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Capital:          ${equity:.2f}")
print(f"Margen utilizado: ${margin:.2f}")
print(f"Margen libre:     ${free_margin:.2f}")

if free_margin < 100:
    print("Margen libre insuficiente para operar")
```


### 3) Calcular el nivel de margen

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Nivel de margen: {margin_level:.2f}%")

    if margin_level < 100:
        print("PELIGRO: riesgo de stop out")
    elif margin_level < 200:
        print("ADVERTENCIA: nivel de margen bajo")
else:
    print("No hay posiciones abiertas")
```


---

## Métodos relacionados

**Métodos relacionados con el margen:**

* `get_free_margin()`: margen disponible para operar.
* `get_margin_level()`: nivel de margen en porcentaje.
* `get_equity()`: valor actual de la cuenta.
* `calculate_required_margin()`: calcular el margen de una operación prevista.
* `get_account_info()`: obtener todos los datos de la cuenta, incluido el margen.

**Cálculo del margen:**

```python
# Cálculo manual
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# O utilizar los métodos específicos
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```


---

## Errores frecuentes

### 1) Confundir el margen con el balance

```python
# INCORRECTO: el margen no es el balance
margin = await sugar.get_margin()
print(f"Tengo ${margin:.2f}")  # Está reservado, no disponible

# CORRECTO: consultar el balance o el capital
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
```


### 2) No comprobar el margen antes de operar

```python
# INCORRECTO: abrir una operación sin comprobar el margen
ticket = await sugar.buy_market("EURUSD", 1.0)  # Puede fallar

# CORRECTO: comprobar primero el margen libre
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Margen insuficiente")
```


---

## Consejos

1. **Margen cero significa que no hay margen utilizado:** suele ocurrir cuando no hay posiciones abiertas.
2. **El apalancamiento afecta al margen:** un apalancamiento menor requiere más margen.
3. **Vigila el nivel de margen:** procura mantenerlo por encima del umbral que corresponda a tu bróker y estrategia.
4. **Utiliza `get_free_margin()`:** es más sencillo que calcular capital menos margen.
5. **Calcula antes de operar:** utiliza `calculate_required_margin()` para planificar las operaciones.

---

## 📚 Véase también

- [get_free_margin](get_free_margin.md): obtener el margen libre.
- [get_margin_level](get_margin_level.md): obtener el nivel de margen.
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md): calcular el margen necesario para una operación.
