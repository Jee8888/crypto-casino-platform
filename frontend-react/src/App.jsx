import { useState, useEffect } from 'react'

const API = '/api'
const playSound = (type) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    if (type === 'spin') { osc.frequency.setValueAtTime(180, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime+0.35); gain.gain.setValueAtTime(0.08, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime+0.35) }
    else if (type === 'win') { osc.frequency.setValueAtTime(520, ctx.currentTime); osc.frequency.setValueAtTime(660, ctx.currentTime+0.12); osc.frequency.setValueAtTime(780, ctx.currentTime+0.24); gain.gain.setValueAtTime(0.12, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime+0.45) }
    else { osc.frequency.setValueAtTime(900, ctx.currentTime); gain.gain.setValueAtTime(0.04, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime+0.08) }
    osc.start(); osc.stop(ctx.currentTime + 0.5)
  } catch(e) {}
}

export default function App() {
  const [playerId, setPlayerId] = useState('player1')
  const [balance, setBalance] = useState(0)
  const [view, setView] = useState('home')
  const [machines, setMachines] = useState([])
  const [selected, setSelected] = useState(null)
  const [bet, setBet] = useState(1)
  const [result, setResult] = useState('')
  const [grid, setGrid] = useState([])
  const [spinning, setSpinning] = useState(false)
  const [msg, setMsg] = useState('')
  const [dep, setDep] = useState('')
  const [wd, setWd] = useState('')

  const loadBal = async () => {
    try { const r = await fetch(API + '/wallet/balance/' + playerId); const d = await r.json(); setBalance(d.balance||0) } catch(e){}
  }
  useEffect(() => { loadBal() }, [playerId])

  const doDep = async () => { playSound('click'); const r = await fetch(API+'/wallet/deposit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({playerId,amount:+dep})}); const d=await r.json(); setMsg(d.message||d.error||''); loadBal() }
  const doWd = async () => { playSound('click'); const r = await fetch(API+'/wallet/withdraw',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({playerId,amount:+wd,toAddress:'0x0000000000000000000000000000000000000000'})}); const d=await r.json(); setMsg(d.message||d.error||''); loadBal() }

  useEffect(() => { if(view==='slots') fetch(API+'/games/slots').then(r=>r.json()).then(d=>setMachines(d.machines||[])) }, [view])

  const spin = async () => {
    if(!selected||spinning) return
    setSpinning(true); playSound('spin'); setResult('')
    const r = await fetch(API+'/games/slots/spin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({playerId,bet:+bet,machineId:selected.id})})
    const d = await r.json()
    setTimeout(() => {
      if(d.error) setResult(d.error)
      else { setGrid(d.grid||[]); setResult(d.win>0 ? `WIN ${d.win.toFixed(2)}` : 'No win'); if(d.win>0) playSound('win') }
      setSpinning(false); loadBal()
    }, 700)
  }

  const play = async (game, body) => {
    playSound('click')
    const r = await fetch(API+'/games/'+game+'/play',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({playerId,...body})})
    const d = await r.json()
    setResult(d.error || `${d.result||''} · ${d.payout||0}`)
    if(d.payout>0) playSound('win')
    loadBal()
  }

  return (
    <div className="min-h-screen text-slate-100 p-4">
      <header className="max-w-6xl mx-auto flex justify-between items-center bg-slate-900/80 rounded-2xl p-4 mb-6 border border-amber-500/30">
        <div className="font-display text-2xl gold">CRYPTO CASINO</div>
        <div className="flex items-center gap-3">
          <div className="bg-slate-800 px-4 py-2 rounded-xl text-emerald-400 font-mono text-xl">{balance.toFixed(2)}</div>
          <input value={playerId} onChange={e=>setPlayerId(e.target.value)} className="bg-slate-800 border border-slate-600 rounded px-2 py-1 w-24" />
        </div>
      </header>
      <div className="max-w-6xl mx-auto grid lg:grid-cols-5 gap-4">
        <aside className="space-y-4">
          <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-700">
            <div className="gold mb-2 font-semibold">Wallet</div>
            <input type="number" placeholder="Deposit" value={dep} onChange={e=>setDep(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 mb-2" />
            <button onClick={doDep} className="w-full bg-emerald-600 py-2 rounded mb-3">Deposit</button>
            <input type="number" placeholder="Withdraw" value={wd} onChange={e=>setWd(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 mb-2" />
            <button onClick={doWd} className="w-full bg-amber-600 py-2 rounded">Withdraw</button>
            {msg && <p className="text-xs text-slate-400 mt-2">{msg}</p>}
          </div>
          <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-700">
            <button onClick={()=>{playSound('click');setView('slots')}} className="block w-full text-left py-1 hover:text-amber-400">Slots</button>
            <button onClick={()=>{playSound('click');setView('baccarat')}} className="block w-full text-left py-1 hover:text-amber-400">Baccarat</button>
            <button onClick={()=>{playSound('click');setView('blackjack')}} className="block w-full text-left py-1 hover:text-amber-400">Blackjack</button>
          </div>
        </aside>
        <main className="lg:col-span-4">
          {view==='home' && <div className="bg-slate-900/80 rounded-2xl p-12 text-center border border-slate-700"><div className="font-display text-3xl gold mb-2">WELCOME</div><p className="text-slate-400">Deposits instant. Withdrawals need approval.</p></div>}
          {view==='slots' && (
            <div className="bg-slate-900/80 rounded-2xl p-6 border border-amber-500/20">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4">
                {machines.map(m=>(
                  <button key={m.id} onClick={()=>{playSound('click');setSelected(m);setGrid([]);setResult('')}} className={`p-2 rounded border text-left text-sm ${selected?.id===m.id?'border-amber-500 bg-slate-800':'border-slate-600'}`}>
                    <div className="font-semibold">{m.name}</div><div className="text-xs text-slate-400">{m.volatility}</div>
                  </button>
                ))}
              </div>
              {selected && (
                <div className="text-center">
                  <div className="font-display text-xl gold mb-2">{selected.name}</div>
                  <div className="flex justify-center gap-1 mb-3">
                    {(grid.length?grid:Array(5).fill(['?'])).map((reel,i)=>(
                      <div key={i} className="w-14 h-28 bg-black border border-amber-500 rounded flex items-center justify-center text-xl font-bold">{reel[1]||'?'}</div>
                    ))}
                  </div>
                  <input type="number" value={bet} onChange={e=>setBet(e.target.value)} className="bg-slate-800 border border-slate-600 rounded px-2 py-1 w-16 mr-2" />
                  <button onClick={spin} disabled={spinning} className="bg-amber-500 text-black font-bold px-6 py-2 rounded disabled:opacity-50">{spinning?'...':'SPIN'}</button>
                  {result && <div className={`mt-3 text-lg ${result.startsWith('WIN')?'text-emerald-400':'text-slate-400'}`}>{result}</div>}
                </div>
              )}
            </div>
          )}
          {view==='baccarat' && (
            <div className="bg-emerald-950/50 rounded-2xl p-8 text-center border border-amber-600/30">
              <div className="font-display text-xl gold mb-4">Baccarat</div>
              <button onClick={()=>play('baccarat',{bet:10,side:'player'})} className="bg-blue-600 px-4 py-2 rounded mr-2">Player</button>
              <button onClick={()=>play('baccarat',{bet:10,side:'banker'})} className="bg-red-600 px-4 py-2 rounded mr-2">Banker</button>
              <button onClick={()=>play('baccarat',{bet:10,side:'tie'})} className="bg-yellow-600 px-4 py-2 rounded">Tie</button>
              {result && <div className="mt-4">{result}</div>}
            </div>
          )}
          {view==='blackjack' && (
            <div className="bg-emerald-950/50 rounded-2xl p-8 text-center border border-amber-600/30">
              <div className="font-display text-xl gold mb-4">Blackjack</div>
              <button onClick={()=>play('blackjack',{bet:10})} className="bg-emerald-600 px-6 py-2 rounded">Deal</button>
              {result && <div className="mt-4">{result}</div>}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
