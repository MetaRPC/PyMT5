## symbols_total — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `symbols_total()` para obter **o número de símbolos de trading** e, com base nisso, calcular a utilização do Market Watch.

O método `symbols_total()` retorna apenas um valor numérico — o número total de símbolos. Toda a análise e interpretação são realizadas do lado do código do usuário.

---

## Assinatura do método

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos principais:

* O método é assíncrono e chamado com `await`
* `selected_only=True` — conta apenas os símbolos do Market Watch
* `selected_only=False` — conta todos os símbolos disponíveis no servidor
* O método retorna um objeto com o valor numérico `total`

---

## 🧩 Exemplo de código — Cálculo da utilização do Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Utilização do Market Watch:")
    print(f"  Usando {used} de {total} símbolos ({usage_pct:.1f}%)")

    return result
```

Neste exemplo, o método é chamado duas vezes com parâmetros diferentes para comparar o número total de símbolos e o número de símbolos adicionados ao Market Watch.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Obtendo a contagem total de símbolos

```python
all_data = await account.symbols_total(selected_only=False)
```

Nesta etapa:

* uma chamada assíncrona é realizada
* o servidor retorna a contagem de todos os símbolos disponíveis na plataforma
* o valor está disponível no campo `all_data.total`

---

### 2️⃣ Obtendo a contagem de símbolos do Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Aqui o método é usado novamente, mas para um recorte diferente dos dados:

* apenas os símbolos adicionados ao Market Watch são contados
* o resultado também é retornado no campo `mw_data.total`

---

### 3️⃣ Extraindo os valores numéricos

```python
total = all_data.total
used = mw_data.total
```

Nesta fase:

* a API não é mais usada
* segue o trabalho normal com números em Python

---

### 4️⃣ Calculando o percentual de utilização

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

O código do usuário:

* protege contra a divisão por zero
* calcula o percentual de símbolos adicionados ao Market Watch

---

### 5️⃣ Montando o resultado

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

O método `symbols_total()` retorna apenas um número, enquanto a estrutura do resultado é formada inteiramente do lado do usuário.

---

## O papel do método de baixo nível

Limite claro de responsabilidade:

**`symbols_total()`**:

* retorna a contagem de símbolos
* não compara valores
* não calcula percentuais
* não tira conclusões

**`calculate_mw_usage()`**:

* chama o método com parâmetros diferentes
* compara os resultados
* realiza os cálculos
* forma as estatísticas

---

## Resumo

Este exemplo ilustra um padrão simples, mas importante, de trabalho com a API de baixo nível:

> **obter valores numéricos → realizar cálculo → interpretar resultado**

O método `symbols_total()` fornece os dados básicos, enquanto toda a análise e as conclusões permanecem do lado do código do usuário.
