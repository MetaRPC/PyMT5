# Obtener el margen libre (`get_free_margin`)

> **Método Sugar:** devuelve en una sola llamada el margen disponible para abrir posiciones.

**Información de la API:**

* **Método:** `sugar.get_free_margin()`
* **Devuelve:** margen libre como `float`.
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def get_free_margin(self) -> float
```


---

## ℹ️ Entrada y salida

| Entrada | Tipo | Descripción |
|---------|------|-------------|
| *Ninguna* | — | No se requieren parámetros. |

| Salida | Tipo | Descripción |
|--------|------|-------------|
| `free_margin` | `float` | Margen disponible para operar. |

---

## 🏛️ Conceptos básicos

* **Qué es:** capital menos margen utilizado; son los fondos disponibles para abrir nuevas posiciones.
* **Para qué sirve:** comprobar si hay margen suficiente antes de abrir operaciones.
* **Fórmula:** margen libre = capital − margen utilizado.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_free_margin()
    ↓ llama a
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ llama a
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ protobuf por gRPC
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ terminal MT5
```


**Qué ocurre:**

1. **Capa Sugar:** llama al servicio con la constante `ACCOUNT_MARGIN_FREE`.
2. **Capa Service:** solicita a la cuenta una propiedad concreta.
3. **Capa Account:** realiza una llamada gRPC con el enum de la propiedad.
4. **Resultado:** MT5 devuelve el margen disponible.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Cuándo utilizarlo

- **Antes de operar:** comprobarlo antes de abrir posiciones.
- **Tamaño de la posición:** calcular un volumen máximo prudente.
- **Gestión del riesgo:** mantener un colchón de margen suficiente.
- **Varias órdenes:** comprobar el margen de las operaciones previstas.
- **Prevención de errores:** evitar rechazos por fondos insuficientes.

---

## 🔗 Ejemplos de uso

### 1) Comprobar antes de abrir una posición

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Margen insuficiente para operar")
    return

# Se puede continuar
ticket = await sugar.buy_market("EURUSD", 0.1)
```


### 2) Calcular el tamaño máximo de posición

```python
free_margin = await sugar.get_free_margin()
# Supongamos que un lote requiere aproximadamente 1000 unidades de margen
max_lots = free_margin / 1000

print(f"Margen libre:       ${free_margin:.2f}")
print(f"Lotes máximos:      {max_lots:.2f}")

# Alternativa recomendada: utilizar calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```


### 3) Supervisar el estado del margen

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Capital:           ${equity:.2f}")
print(f"Margen utilizado:  ${margin:.2f}")
print(f"Margen libre:      ${free_margin:.2f}")
print(f"Nivel de margen:   {margin_level:.0f}%")

if free_margin < 500:
    print("ADVERTENCIA: el margen libre es bajo")
```


---

## Métodos relacionados

**Métodos relacionados con el margen:**

* `get_margin()`: margen utilizado actualmente.
* `get_equity()`: valor total actual de la cuenta.
* `get_margin_level()`: nivel de margen en porcentaje.
* `calculate_required_margin()`: calcular el margen de una operación prevista.
* `can_open_position()`: comprobar si se puede abrir una operación.

**Patrón de comprobación del margen:**

```python
# Comprobación manual
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Hay margen suficiente para continuar
    pass

# O utilizar el método auxiliar
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```


---

## Errores frecuentes

### 1) No comprobar el margen antes de operar

```python
# INCORRECTO: operar sin comprobar el margen
ticket = await sugar.buy_market("EURUSD", 1.0)  # Puede fallar

# CORRECTO: comprobar primero el margen libre
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Estimación aproximada
    ticket = await sugar.buy_market("EURUSD", 1.0)
```


### 2) Utilizar un valor de margen desactualizado

```python
# INCORRECTO: comprobar una vez y reutilizar el valor
free_margin = await sugar.get_free_margin()
# ... más adelante ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # El margen podría haber cambiado

# CORRECTO: volver a comprobar antes de operar
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
   ticket = await sugar.buy_market("EURUSD", 0.1)
```


---

## Consejos

1. **Compruébalo siempre:** verifica que haya margen libre antes de operar.
2. **Utiliza `calculate_required_margin()`:** ofrece un cálculo más preciso que una estimación general.
3. **Conserva un colchón:** no utilices todo el margen libre; mantén un 20-30 % de reserva.
4. **El margen cambia:** el margen libre se actualiza con los precios del mercado.
5. **Utiliza `can_open_position()`:** combina la comprobación del margen con otras validaciones.

---

## 📚 Véase también

- [get_margin](get_margin.md): obtener el margen utilizado.
- [get_margin_level](get_margin_level.md): obtener el nivel de margen.
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md): calcular el margen necesario para una operación.

