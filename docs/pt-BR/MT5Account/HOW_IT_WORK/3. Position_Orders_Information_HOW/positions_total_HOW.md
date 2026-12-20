## positions_total — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `positions_total()` para obter **o número atual de posições abertas** na conta e compará-lo com um valor-alvo especificado.

Este cenário é típico para gestão de risco e controle do estado de trading:

* limitar o número máximo de posições
* manter um número especificado de trades
* controlar a sobrecarga da conta

O método é usado exclusivamente como fonte do estado real.

---

## Assinatura do método

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* o método é assíncrono e chamado com `await`
* não aceita filtros nem parâmetros
* retorna **apenas o número de posições abertas**
* não realiza verificações nem comparações

---

## 🧩 Exemplo de código — Comparando a contagem de posições com um valor-alvo

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Exatamente no alvo: {current} posições")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} acima do alvo ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} abaixo do alvo ({current}/{target_positions})")

    return result
```

Este exemplo demonstra uma verificação aplicada do estado de trading em relação a um limite especificado.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Obtendo a contagem atual de posições

```python
data = await account.positions_total()
current = data.total_positions
```

Nesta etapa:

* uma única solicitação assíncrona é realizada
* o servidor retorna o número de posições **abertas**
* nenhuma informação adicional é transmitida

O método retorna o estado atual, não o histórico.

---

### 2️⃣ Comparando com o valor-alvo

```python
difference = current - target_positions
```

A lógica do usuário começa aqui:

* o desvio em relação ao valor-alvo é calculado
* um valor positivo significa que o limite foi excedido
* um valor negativo significa que há posições insuficientes

---

### 3️⃣ Formando o status

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

O status é totalmente definido pelo usuário:

* `exact` — a contagem atual corresponde ao alvo
* `above` — mais posições do que o necessário
* `below` — menos posições do que o exigido

A API não interpreta o resultado.

---

### 4️⃣ Reagindo ao resultado

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

Nesta etapa:

* uma decisão é tomada
* o log é registrado
* se necessário, a lógica de trading pode ficar aqui (fechamento / abertura de posições)

---

### 5️⃣ Retornando o resultado agregado

```python
return result
```

A função retorna uma estrutura com o estado já interpretado.

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`positions_total()`**:

* retorna apenas o número de posições abertas
* não sabe o que significa "target" ou "limit"
* não toma decisões

**Código do usuário**:

* define o valor-alvo
* compara o estado atual com o alvo
* interpreta o resultado
* realiza as ações seguintes

---

## Resumo

Este exemplo ilustra um padrão simples, porém importante, de controle de estado:

> **obter valor atual → comparar com o alvo → tomar decisão**

O método `positions_total()` fornece o estado real da conta, enquanto toda a lógica de controle e gerenciamento é implementada do lado do usuário.
