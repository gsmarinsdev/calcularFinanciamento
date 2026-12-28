import React, {useState} from 'react'
import {schedule, headers, format} from './price.js'

function Row({values}) {
  return <tr>{values.map((v,i)=><td key={i}>{format(v,i)}</td>)}</tr>
}

export default function TabelaPrice({result}) {
  const [busy,setBusy] = useState('')
  const [error,setError] = useState('')
  if (result.months > 1200 || result.amounts.capital < .01)
    return <p>O demonstrativo aceita até 1.200 meses e saldo a partir de R$ 0,01.</p>
  const table = schedule(result)
  async function save(type) {
    setBusy(type)
    setError('')
    try {
      const {download} = await import('./export.js')
      await download(type,table,result)
    } catch (e) {
      console.error(e)
      setError('Não foi possível gerar o arquivo. Tente novamente.')
    } finally { setBusy('') }
  }
  return <details className="price" open>
    <summary>Tabela Price · {result.months} parcelas</summary>
    <div className="actions">
      {['PDF','XLSX'].map(t=><button key={t} disabled={!!busy} onClick={()=>save(t)}>
        {busy===t?'Gerando…':'Baixar '+t}
      </button>)}
    </div>
    {error && <p role="alert">{error}</p>}
    <small>Valores em R$. Saldo após cada pagamento. Os centavos são distribuídos entre as parcelas para fechar os totais.</small>
    <div className="scroll" tabIndex={0}>
      <table aria-label="Evolução do financiamento">
        <thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead>
        <tbody>{table.rows.map(row=><Row key={row[0]} values={row}/>)}</tbody>
        <tfoot><Row values={table.total}/></tfoot>
      </table>
    </div>
  </details>
}
