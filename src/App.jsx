import TabelaPrice from './TabelaPrice.jsx'
import React, { useState } from 'react'
import { simulate } from './finance.js'

const initial = {
  mode: 'direct', principal: '60.000,00', installment: '',
  rate: '0,99', period: 'm', term: '48'
}

function Field({ id, label, children }) {
  return <div>
    <label htmlFor={id}>{label}</label>
    <div className="field">{children}</div>
  </div>
}

function Results({ result }) {
  const { display, headline, annual, share, error } = result
  return <article className="result" aria-live="polite">
    <div>
      <h2>Resultado da simulação</h2>
      <div>{headline}</div>
      <div className="amount">{display.payment}</div>
      {annual && <div>{annual}</div>}
    </div>
    <div>
      <div className="line"><span>Crédito antes do IOF</span><strong>{display.net}</strong></div>
      <div className="bar"><i style={{ width: share }} /></div>
      <div className="line"><span><i className="dot" />Saldo financiado com IOF</span><strong>{display.capital}</strong></div>
      <div className="line"><span><i className="dot green" />Total de juros</span><strong>{display.interest}</strong></div>
      <div className="line"><span>IOF incluído no saldo</span><strong>{display.tax}</strong></div>
      <div className="line total"><span>Total das parcelas</span><strong>{display.total}</strong></div>
      <span id="error">{error}</span>
    </div>
  </article>
}

export default function App() {
  const [fields, setFields] = useState(initial)
  const result = simulate(fields)
  function bind(id) {
    return {
      id, value: fields[id],
      onChange(event) {
        const value = event.target.value
        setFields(previous => ({ ...previous, [id]: value }))
      }
    }
  }

  return <>
    <header><b aria-hidden="true">≋</b>Parcela</header>
    <main>
      <h1>Simulador de financiamento</h1>
      <p>Veja a parcela mensal e quanto você pagará em juros ao longo do prazo.</p>
      <section>
        <article>
          <h2>Dados do financiamento</h2>
          <Field id="mode" label="O que deseja calcular?">
            <select {...bind('mode')}>
              <option value="direct">Parcela mensal</option>
              <option value="inverse">Valor financiado</option>
              <option value="rate">Taxa de juros</option>
            </select>
          </Field>
          {fields.mode !== 'inverse' && <Field id="principal" label="Valor solicitado antes do IOF">
            R$ <input {...bind('principal')} inputMode="decimal" />
          </Field>}
          {fields.mode !== 'direct' && <Field id="installment" label="Parcela mensal">
            R$ <input {...bind('installment')} inputMode="decimal" placeholder="Ex.: 2.000,00" />
          </Field>}
          {fields.mode !== 'rate' && <Field id="rate" label="Taxa de juros efetiva">
            <input {...bind('rate')} inputMode="decimal" />%
            <select {...bind('period')} aria-label="Periodicidade da taxa">
              <option value="m">ao mês</option>
              <option value="a">ao ano</option>
            </select>
          </Field>}
          <Field id="term" label="Prazo">
            <input {...bind('term')} inputMode="numeric" />meses
          </Field>
          <small>Prestações fixas pela Tabela Price. IOF estimado para pessoa física, calculado sobre o crédito solicitado e incluído nas parcelas. Consideramos vencimentos a cada 30 dias, a partir da liberação do crédito.</small>
        </article>
        <Results result={result} />
      </section>
      {!result.error && <TabelaPrice result={result} />}
    </main>
  </>
}
