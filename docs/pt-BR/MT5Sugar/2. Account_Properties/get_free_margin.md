# Obter margem livre (`get_free_margin`)

> **Método Sugar:** Retorna a margem disponível para novas posições em uma linha.

**Informações da API:**

* **Método:** `sugar.get_free_margin()`
* **Retorna:** Margem livre como `float`
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Entrada / Saída

| Entrada | Tipo | Descrição |
|-------|------|-------------|
| *Nenhuma* | - | Nenhum parâmetro necessário |

| Saída | Tipo | Descrição |
|--------|------|-------------|
| `free_margin` | `float` | Margem disponível para operar |

---

## 🏛️ Fundamentos

* **O que é:** Patrimônio líquido menos a margem usada - os fundos disponíveis para abrir novas posições.
* **Por que você precisa:** Verificar se há margem suficiente antes de abrir operações.
* **Fórmula:** Margem livre = Patrimônio líquido - Margem usada

---

## ⚡ Nos bastidores

```
MT5Sugar.get_free_margin()
    ↓ chama
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ chama
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**O que acontece:**

1. **Camada Sugar:** Chama o service com a constante ACCOUNT_MARGIN_FREE
2. **Camada Service:** Solicita a propriedade específica da conta
3. **Camada Account:** Chamada gRPC com o enum da propriedade
4. **Resultado:** Margem disponível calculada pelo MT5

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Quando usar

**Antes de operar** - Sempre verifique antes de abrir novas posições

**Dimensionamento de posições** - Calcular o volume máximo seguro

**Gestão de risco** - Garantir uma margem de folga suficiente

**Várias ordens** - Verificar a margem para operações planejadas

**Evitar falhas** - Evitar erros de "dinheiro insuficiente"

---

## 🔗 Exemplos de uso

### 1) Verificar antes de abrir posição

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Margem insuficiente para operar")
    return

# Seguro para prosseguir
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Calcular o tamanho máximo da posição

```python
free_margin = await sugar.get_free_margin()
# Suponha que 1 lote exija ~1000 de margem
max_lots = free_margin / 1000

print(f"Margem livre: ${free_margin:.2f}")
print(f"Lotes máx.:   {max_lots:.2f}")

# Melhor: use calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Monitorar a saúde da margem

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Patrimônio líquido: ${equity:.2f}")
print(f"Margem usada: ${margin:.2f}")
print(f"Margem livre: ${free_margin:.2f}")
print(f"Nível de margem: {margin_level:.0f}%")

if free_margin < 500:
    print("AVISO: Margem livre baixa!")
```

---

## Métodos relacionados

**Métodos relacionados à margem:**

* `get_margin()` - Margem usada atualmente
* `get_equity()` - Valor total da conta
* `get_margin_level()` - Percentual do nível de margem
* `calculate_required_margin()` - Calcula a margem para uma operação planejada
* `can_open_position()` - Valida se a operação é possível

**Padrão de verificação de margem:**
```python
# Verificação manual
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Seguro para operar
    pass

# Ou use o método auxiliar
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Armadilhas comuns

### 1) Não verificar a margem antes de operar

```python
# ERRADO - operar sem verificar a margem
ticket = await sugar.buy_market("EURUSD", 1.0)  # Pode falhar!

# CORRETO - verifique a margem livre primeiro
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Estimativa aproximada
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Usar um valor de margem desatualizado

```python
# ERRADO - verificar uma vez e reutilizar
free_margin = await sugar.get_free_margin()
# ... mais tarde ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # A margem pode ter mudado!

# CORRETO - verifique antes de cada operação
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Dicas profissionais

1. **Sempre verifique** - Nunca opere sem confirmar a margem livre

2. **Use calculate_required_margin()** - Mais preciso do que estimativas aproximadas

3. **Mantenha uma folga** - Não use 100% da margem livre (mantenha 20-30% de segurança)

4. **A margem muda** - A margem livre é atualizada a cada tick de preço

5. **Use can_open_position()** - Combina a verificação de margem com outras validações

---

## 📚 Veja também

- [get_margin](get_margin.md) - Obtém a margem usada
- [get_margin_level](get_margin_level.md) - Obtém o percentual do nível de margem
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Calcula a margem necessária para uma operação
