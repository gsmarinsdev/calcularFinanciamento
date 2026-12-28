import test from 'node:test'
import assert from 'node:assert/strict'
import { simulate } from './src/finance.js'

const fields = { mode:'direct', principal:'60.000,00', term:'48', rate:'0,99', period:'m' }
const {payment} = simulate(fields).amounts
const installment = String(payment)
test('Parcela com IOF', () => assert.equal(payment.toFixed(2),'1625.21'))
test('Crédito inverso', () => assert.equal(simulate({...fields,mode:'inverse',installment}).amounts.net.toFixed(2),'60000.00'))
test('Taxa implícita', () => assert.equal(simulate({...fields,mode:'rate',installment}).monthlyRate.toFixed(4),'0.0099'))
test('Prazo inválido', () => assert.ok(simulate({...fields,term:'0'}).error))

import {schedule} from './src/price.js'
for (const change of [{},{rate:'0'},{mode:'inverse',installment:'2000'},{mode:'rate',installment:'2000'},{period:'a',term:'12'}]) {
  test('Composição e saldo '+JSON.stringify(change),()=>{
    const result = simulate({...fields,...change})
    const {rows,total} = schedule(result)
    assert.equal(rows.length,result.months)
    assert.equal(rows.at(-1)[4],0)
    for (const [,payment,principal,interest] of rows) {
      assert.equal(payment.toFixed(2),(principal+interest).toFixed(2))
      assert.ok(interest>=0 && principal>=0)
    }
    for (const j of [1,2,3]) assert.equal(rows.reduce((s,r)=>s+r[j],0).toFixed(2),total[j].toFixed(2))
  })
}
