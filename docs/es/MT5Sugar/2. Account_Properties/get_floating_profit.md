# Obtener el beneficio o la pérdida flotante (`get_floating_profit`)

> **Método Sugar:** devuelve el P/L no realizado total de todas las posiciones abiertas.

**Información de la API:**

* **Método:** `sugar.get_floating_profit()`
* **Devuelve:** beneficio o pérdida flotante como `float`.
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def get_floating_profit(self) -> float
```


---

## ℹ️ Entrada y salida

| Entrada | Tipo | Descripción |
|---------|------|-------------|
| *Ninguna* | — | No se requieren parámetros. |

| Salida | Tipo | Descripción |
|--------|------|-------------|
| `profit` | `float` | P/L flotante total; positivo si es beneficio y negativo si es pérdida. |

---

## 🏛️ Conceptos básicos

* **Qué es:** suma del beneficio o la pérdida no realizados de todas las posiciones abiertas.
* **Para qué sirve:** seguir el rendimiento en tiempo real sin cerrar posiciones.
* **Fórmula orientativa:** P/L flotante = capital − balance.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_floating_profit()
    ↓ llama a
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ llama a
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ protobuf por gRPC
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ terminal MT5
```


**Qué ocurre:**

1. **Capa Sugar:** llama al servicio con la constante `ACCOUNT_PROFIT`.
2. **Capa Service:** solicita a la cuenta la propiedad de beneficio.
3. **Capa Account:** realiza una llamada gRPC al terminal.
4. **Resultado:** suma del P/L de las posiciones abiertas, que cambia con cada tick.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Cuándo utilizarlo

- **Seguimiento del rendimiento:** supervisar los resultados sin cerrar posiciones.
- **Gestión del riesgo:** comprobar si las pérdidas superan los límites establecidos.
- **Decisiones de Take Profit:** determinar cuándo cerrar posiciones rentables.
- **Supervisión del Stop Loss:** seguir si las pérdidas se mantienen dentro de lo aceptable.
- **Panel de control:** mostrar el P/L actual de la cuenta.

---

## 🔗 Ejemplos de uso

### 1) Comprobar el P/L flotante

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Beneficio: +${profit:.2f}")
else:
    print(f"Pérdida: ${profit:.2f}")

# Salida: Beneficio: +$125.50
```


### 2) Comparar el rendimiento con el balance

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Comprobar: capital = balance + P/L flotante
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Balance inicial: ${balance:.2f}")
print(f"P/L flotante:   ${floating_pl:+.2f}")
print(f"Capital actual: ${equity:.2f}")

if balance > 0:
    profit_percent = (floating_pl / balance) * 100
    print(f"Rendimiento:    {profit_percent:+.2f}%")
```


### 3) Gestión del riesgo: cerrar posiciones al superar el límite de pérdida

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Saldo:        ${balance:.2f}")
print(f"P/L flotante:   ${floating_pl:+.2f}")
print(f"Pérdida máxima: -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Se superó el límite de pérdidas; cerrando todas las posiciones")
    await sugar.close_all_positions()
```


---

## Métodos relacionados

**Métodos para seguir el P/L:**

* `get_balance()`: capital inicial más los resultados de operaciones cerradas.
* `get_equity()`: balance más P/L flotante.
* `get_total_profit()`: alias de `get_floating_profit()`.
* `get_profit_by_symbol()`: P/L de un símbolo concreto.
* `get_profit()`: beneficio histórico de un período.

**Relación entre P/L y capital:**

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Deben cumplirse estas relaciones:
assert abs(equity - (balance + floating_pl)) < 0.01
```


---

## Errores frecuentes

### 1) Confundir el beneficio flotante con el realizado

```python
# INCORRECTO: el beneficio flotante todavía no está realizado
floating_pl = await sugar.get_floating_profit()
print(f"He ganado ${floating_pl:.2f}")  # Aún no necesariamente

# CORRECTO: comparar el balance antes y después de cerrar posiciones
balance_before = await sugar.get_balance()
# ... cerrar posiciones ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Beneficio realizado: ${realized_profit:.2f}")
```


### 2) No tener en cuenta los valores negativos

```python
# INCORRECTO: suponer que el beneficio siempre es positivo
profit = await sugar.get_floating_profit()
print(f"Beneficio: ${profit:.2f}")  # Puede resultar confuso si es negativo

# CORRECTO: mostrar el signo de forma explícita
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Beneficio: +${profit:.2f}")
else:
    print(f"Pérdida: ${profit:.2f}")
```


---

## Consejos

1. **Se actualiza en tiempo real:** el P/L flotante cambia con cada tick.
2. **No se realiza hasta cerrar:** el beneficio flotante puede desaparecer antes del cierre.
3. **Utilízalo para supervisar:** sigue el dato, pero no bases decisiones únicamente en él.
4. **Fórmula del capital:** capital = balance + P/L flotante.
5. **Seguimiento por símbolo:** utiliza `get_profit_by_symbol()` para consultar símbolos concretos.

---

## 📚 Véase también

- [get_equity](get_equity.md): obtener el capital (balance más P/L flotante).
- [get_balance](get_balance.md): obtener el balance actual.
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md): consultar el beneficio de un símbolo.
