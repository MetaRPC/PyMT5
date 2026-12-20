# Obter o Número Total de Símbolos

> **Solicitação:** contagem total de símbolos disponíveis na plataforma de trading.

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbols_total(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.MarketInfo`
* **Definição proto:** `SymbolsTotal` (definida em `mt5-term-api-market-info.proto`)

### RPC

* **Serviço:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Obtém a contagem total de símbolos disponíveis na plataforma.
* **Por que você precisa.** Verificar quantos símbolos estão disponíveis, sejam todos os símbolos ou apenas os do Market Watch.
* **Quando usar.** Use para uma contagem rápida de símbolos. Para iterar símbolos, prefira `symbol_params_many()` (uma única chamada) a várias chamadas `symbol_name()`.

---

## 🎯 Finalidade

Use-o para obter a contagem de símbolos:

* Verificar o número total de símbolos na plataforma
* Contar os símbolos no Market Watch
* Validar a disponibilidade de símbolos
* Fazer uma verificação rápida antes de iterar símbolos
* Monitorar mudanças na lista de símbolos

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbols_total - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Assinatura do método

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Mensagem de solicitação:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Mensagem de resposta:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Mapeamento de parâmetros:**
- O parâmetro Python `selected_only` mapeia para o campo protobuf `mode`

---

## 🔽 Entrada

| Parâmetro     | Tipo                    | Descrição                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (obrigatório)  | True = contar apenas os símbolos do Market Watch, False = contar todos |
| `deadline`    | `datetime` (opcional)   | Deadline para a chamada gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                   |

**Uso:**

```python
from datetime import datetime, timedelta

# Contar todos os símbolos
data = await account.symbols_total(selected_only=False)

# Contar apenas os símbolos do Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Saída - `SymbolsTotalData`

| Campo   | Tipo    | Tipo Python | Descrição                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Número total de símbolos                         |

**Valor de retorno:** O método retorna um objeto `SymbolsTotalData` com o campo `total`.

---

## 🧱 Enums relacionados (do proto)

Nenhum enum é usado por este método.

---

## 🧩 Notas e dicas

* **Reconexão automática:** Proteção integrada contra erros transitórios de gRPC.
* **Market Watch vs Todos:** `selected_only=True` conta apenas os símbolos visíveis no Market Watch; `False` conta todos os símbolos disponíveis.
* **Conexão necessária:** Chame `connect_by_host_port()` ou `connect_by_server_name()` primeiro.
* **Segurança de threads:** Seguro para chamar simultaneamente de várias tasks asyncio.
* **Desempenho:** Esta é uma chamada leve - use-a livremente para validação antes das operações.
* **Tipo de retorno:** O método retorna um objeto protobuf `SymbolsTotalData` (o tipo Python corresponde aos tipos dos campos).

---

## 🔗 Exemplos de uso

### 1) Obter a contagem total de símbolos

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Contar todos os símbolos
        data_all = await account.symbols_total(selected_only=False)
        print(f"Total de símbolos disponíveis: {data_all.total}")

        # Contar os símbolos do Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Símbolos do Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Comparar o Market Watch com todos os símbolos

```python
async def compare_symbol_counts(account: MT5Account):
    """Compara o Market Watch com todos os símbolos disponíveis"""
    # Obter as contagens
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nEstatísticas de símbolos:")
    print(f"  Todos os disponíveis: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Fora do Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Uso:
stats = await compare_symbol_counts(account)
```

### 3) Verificar se há símbolos disponíveis

```python
async def has_symbols(account: MT5Account) -> bool:
    """Verifica se há algum símbolo disponível"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} símbolos disponíveis")
        return True
    else:
        print("[AVISO] Nenhum símbolo disponível")
        return False

# Uso:
if await has_symbols(account):
    print("Pronto para operar")
```

### 4) Monitorar mudanças na contagem de símbolos

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Monitora mudanças na contagem de símbolos"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Símbolo adicionado ao Market Watch: {count} no total")
                else:
                    print(f"[-] Símbolo removido do Market Watch: {count} no total")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} símbolos")

            previous_count = count

        except Exception as e:
            print(f"[ERRO] {e}")

        await asyncio.sleep(interval)

# Uso:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Validar antes de iterar

```python
async def iterate_symbols_safe(account: MT5Account):
    """Itera com segurança pelos símbolos com validação"""
    # Verificar a contagem primeiro
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[AVISO] Nenhum símbolo no Market Watch")
        return []

    print(f"[OK] Encontrados {data.total} símbolos")

    # Agora é seguro iterar
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Uso:
symbols = await iterate_symbols_safe(account)
print(f"Símbolos: {symbols}")
```

### 6) Calcular o uso do Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Calcula estatísticas de uso do Market Watch"""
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

    print(f"\nUso do Market Watch:")
    print(f"  Usando {used} de {total} símbolos ({usage_pct:.1f}%)")

    return result

# Uso:
usage = await calculate_mw_usage(account)
```

### 7) Aguardar o carregamento dos símbolos

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Aguarda até que o número mínimo de símbolos esteja disponível"""
    import time
    start_time = time.time()

    print(f"Aguardando pelo menos {min_symbols} símbolo(s)...")

    while True:
        # Verificar o timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: símbolos não carregados após {timeout_seconds}s")

        # Verificar a contagem de símbolos
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} símbolos carregados")
            return count

        print(f"[INFO] Aguardando... ({count} símbolos)")
        await asyncio.sleep(check_interval)

# Uso:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERRO] {e}")
```

### 8) Registrar estatísticas de símbolos

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Registra estatísticas abrangentes de símbolos"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("ESTATÍSTICAS DE SÍMBOLOS")
    logging.info("=" * 60)
    logging.info(f"Total de símbolos disponíveis: {all_data.total}")
    logging.info(f"Símbolos do Market Watch: {mw_data.total}")
    logging.info(f"Símbolos ocultos: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Uso:
await log_symbol_statistics(account)
```

---

## Padrões comuns

### Verificação rápida de contagem

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Obtém a contagem de símbolos do Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Validar que os símbolos foram carregados

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Verifica se os símbolos foram carregados"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Veja também

* [symbol_params_many](./symbol_params_many.md) - Obter parâmetros abrangentes de todos os símbolos (RECOMENDADO para iteração)
* [symbol_name](./symbol_name.md) - Obter o nome do símbolo pelo índice
* [symbol_exist](./symbol_exist.md) - Verificar se um símbolo específico existe
* [symbol_select](./symbol_select.md) - Adicionar/remover símbolo do Market Watch
