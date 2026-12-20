## symbol_select — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `symbol_select()` para **gerenciar o conteúdo do Market Watch** — adicionar e remover símbolos.

O exemplo implementa uma tarefa prática: limpar o Market Watch de todos os símbolos, exceto uma lista predefinida.

---

## Assinatura do método

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos principais:

* O método é assíncrono e chamado com `await`
* `symbol` — nome do símbolo de trading
* `select=True` adiciona o símbolo ao Market Watch
* `select=False` remove o símbolo do Market Watch
* O método retorna o resultado da operação

---

## 🧩 Exemplo de código — Limpeza do Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Removido: {symbol}")

    print(f"{len(removed)} símbolos removidos do Market Watch")
    return removed
```

Este exemplo demonstra o uso prático de `symbol_select()` para gerenciar a lista de símbolos exibidos.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Obtendo a contagem de símbolos selecionados

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

Nesta etapa:

* o número de símbolos no Market Watch é solicitado
* esse valor é usado como limite da iteração

---

### 2️⃣ Iterando pelos símbolos por índice

```python
for i in range(total):
```

O código percorre sequencialmente todos os símbolos atualmente adicionados ao Market Watch.

---

### 3️⃣ Obtendo o nome do símbolo

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

Nesta etapa:

* o nome do símbolo é obtido por índice
* o nome é usado para decidir sobre a remoção

---

### 4️⃣ Removendo o símbolo do Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Se o símbolo não estiver na lista `keep_symbols`:

* `symbol_select()` é chamado com `select=False`
* um comando é enviado ao terminal para remover o símbolo do Market Watch

---

### 5️⃣ Verificando o resultado da operação

```python
if data.success:
```

O método retorna um objeto com um flag `success`:

* `True` — operação concluída com sucesso
* `False` — operação não foi concluída

O código do usuário decide como interpretar o resultado.

---

## O papel do método de baixo nível

Limite claro de responsabilidade:

**`symbol_select()`**:

* adiciona ou remove um símbolo do Market Watch
* realiza uma operação específica
* retorna o resultado da operação

**`cleanup_market_watch()`**:

* determina quais símbolos manter
* gerencia a iteração da lista
* decide sobre a remoção
* agrega o resultado

---

## Resumo

Este exemplo ilustra o padrão de gerenciamento de estado por meio da API de baixo nível:

> **obter estado atual → tomar decisão → alterar estado → verificar resultado**

O método `symbol_select()` realiza uma operação atômica de adicionar ou remover um símbolo, enquanto toda a lógica de gerenciamento do Market Watch é implementada do lado do código do usuário.
