## positions_history — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `positions_history()` para recuperar **o histórico de posições fechadas em um período determinado** e usá-lo para **exportar dados para um formato externo (CSV)**.

Neste cenário, o método serve como fonte de dados históricos, enquanto toda a lógica de formatação, cálculo e salvamento do resultado é implementada do lado do código do usuário.

---

## Assinatura do método

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* o método é assíncrono e chamado com `await`
* `open_from` / `open_to` definem o intervalo de tempo de abertura das posições
* `size=0` significa que todos os registros são retornados em uma única resposta
* o método retorna apenas dados históricos, sem qualquer agregação

---

## 🧩 Exemplo de código — Exportando o histórico de posições para CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Exporta as posições fechadas para CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Exportadas {len(data.history_positions)} posições para {filename}")
```

Este exemplo demonstra um cenário completo de exportação de dados em nível de usuário construído sobre um método de baixo nível.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Chamando o método positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

Nesta etapa:

* uma única solicitação assíncrona é feita ao servidor
* o servidor filtra as posições históricas pelo horário de abertura
* os dados são retornados como uma lista `history_positions`

O método não realiza nenhum cálculo nem modifica os dados.

---

### 2️⃣ Preparando o arquivo CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Isto é inteiramente lógica do usuário:

* seleção do formato (CSV)
* codificação
* método de escrita dos dados

A API não participa desse processo.

---

### 3️⃣ Escrevendo o cabeçalho

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

Os cabeçalhos das colunas:

* são definidos pelo usuário
* refletem o conjunto de campos selecionado

---

### 4️⃣ Iterando pelas posições históricas

```python
for pos in data.history_positions:
```

Cada elemento `pos` representa uma posição fechada e contém:

* identificadores
* preços de abertura e fechamento
* métricas financeiras

---

### 5️⃣ Conversão de tempo

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Os valores de tempo:

* chegam no formato protobuf
* são convertidos para `datetime` para uma formatação conveniente

---

### 6️⃣ Cálculos do usuário

```python
total = pos.profit - pos.commission + pos.swap
```

Calculando o resultado final da posição:

* realizado no lado do cliente
* a API não calcula valores agregados

---

### 7️⃣ Escrevendo uma linha no CSV

```python
writer.writerow([...])
```

Nesta etapa:

* os campos necessários da posição são selecionados
* os dados são convertidos para formato de string
* uma linha do arquivo CSV é formada

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`positions_history()`**:

* retorna o histórico de posições com base nos filtros especificados
* realiza a ordenação e a filtragem por tempo
* não analisa nem formata os dados

**Código do usuário**:

* define o formato de exportação
* realiza os cálculos
* gerencia a saída dos dados

---

## Resumo

Este exemplo ilustra o padrão habitual de trabalho com dados históricos:

> **recuperar histórico → transformar dados → salvar em formato externo**

O método `positions_history()` fornece acesso às posições históricas, enquanto toda a lógica de exportação e processamento de dados é implementada integralmente do lado do usuário.
