import { useState, useEffect } from 'react'

const API = '/api'

const playSound = (type) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    if (type === 'spin') {
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(100, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 1)
      gain.gain.setValueAtTime(0.04, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1)
    } else if (type === 'win') {
      osc.type = 'triangle'
      ;[440, 554, 659, 880].forEach((f, i) => osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.1))
      gain.gain.setValueAtTime(0.1, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6)
    } else {
      osc.frequency.setValueAtTime(1200, ctx.currentTime)
      gain.gain.setValueAtTime(0.025, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05)
    }
    osc.start()
    osc.stop(ctx.currentTime + 1.1)
  } catch (e) {}
}

function Symbol({ name }) {
  if (!name) return <div className="text-slate-600 text-2xl">—</div>
  const styles = {
    WILD: 'text-yellow-300 font-black text-3xl tracking-tighter',
    SCATTER: 'text-pink-400 font-black text-2xl',
    SEVEN: 'text-red-600 font-black text-5xl',
    BAR: 'text-white font-black text-xl bg-red-700 px-1 rounded',
    DIAMOND: 'text-cyan-300 font-black text-3xl',
    CHERRY: 'text-red-500 font-black text-xl',
    GOLD: 'text-yellow-400 font-black text-lg',
  }
  const cls = styles[name] || 'text-amber-200 font-bold text-base'
  const label = name === 'SEVEN' ? '7' : name === 'BAR' ? 'BAR' : name === 'WILD' ? 'WILD' : name === 'SCATTER' ? '★' : name.slice(0, 4)
  return <div className={cls}>{label}</div>
}

export default function App() {
  const [playerId, setPlayerId] = useState('player1')
  const [balance, setBalance] = useState(0)
  const [view, setView] = useState('lobby')
  const [machines, setMachines] = useState([])
  const [selected, setSelected] = useState(null)
  const [bet, setBet] = useState(1)
  const [result, setResult] = useState('')
  const [grid, setGrid] = useState([])
  const [spinning, setSpinning] = useState(false)
  const [msg, setMsg] = useState('')
  const [dep, setDep] = useState('100')
  const [wd, setWd] = useState('')
  const [winFlash, setWinFlash] = useState(false)

  const loadBal = async () => {
    try {
      const r = await fetch(`${API}/wallet/balance/${playerId}`)
      const d = await r.json()
      setBalance(d.balance || 0)
    } catch (e) {}
  }

  useEffect(() => { loadBal() }, [playerId])
  useEffect(() => {
    fetch(`${API}/games/slots`).then(r => r.json()).then(d => setMachines(d.machines || [])).catch(() => {})
  }, [])

  const doDep = async () => {
    playSound('click')
    const r = await fetch(`${API}/wallet/deposit`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, amount: parseFloat(dep) || 0 })
    })
    const d = await r.json()
    setMsg(d.message || d.error || '')
    loadBal()
  }

  const doWd = async () => {
    playSound('click')
    const r = await fetch(`${API}/wallet/withdraw`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, amount: parseFloat(wd) || 0, toAddress: '0x0000000000000000000000000000000000000000' })
    })
    const d = await r.json()
    setMsg(d.message || d.error || '')
    loadBal()
  }

  const spin = async () => {
    if (!selected || spinning) return
    setSpinning(true)
    setWinFlash(false)
    playSound('spin')
    setResult('')
    const r = await fetch(`${API}/games/slots/spin`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, bet: parseFloat(bet) || 1, machineId: selected.id })
    })
    const d = await r.json()
    setTimeout(() => {
      if (d.error) setResult(d.error)
      else {
        setGrid(d.grid || [])
        if (d.win > 0) {
          setResult(`WIN  ${d.win.toFixed(2)}`)
          playSound('win')
          setWinFlash(true)
          setTimeout(() => setWinFlash(false), 1600)
        }
      }
      setSpinning(false)
      loadBal()
    }, 1200)
  }

  const playCard = async (game, extra) => {
    playSound('click')
    const r = await fetch(`${API}/games/${game}/play`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, bet: 10, ...extra })
    })
    const d = await r.json()
    setResult(d.error || `${d.result || ''} ${d.payout ? '· ' + d.payout : ''}`)
    if (d.payout > 0) playSound('win')
    loadBal()
  }

  return (
    <div className="min-h-screen text-white" style={{ background: '#0a0612' }}>
      <header className="bg-gradient-to-b from-slate-900 to-black border-b border-amber-900/50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="font-display tracking-[0.25em] text-amber-400 text-lg font-bold">CRYPTO CASINO</div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[10px] text-slate-500">CREDIT</div>
              <div className="text-2xl font-mono text-emerald-400 font-bold">{balance.toFixed(2)}</div>
            </div>
            <input value={playerId} onChange={e => setPlayerId(e.target.value)} className="bg-black border border-slate-700 rounded px-2 py-1 w-24 text-sm" />
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4 grid lg:grid-cols-12 gap-4">
        <aside className="lg:col-span-3 space-y-3">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-4">
            <div className="text-xs text-amber-500 mb-2 tracking-wider">CASHIER</div>
            <input type="number" value={dep} onChange={e => setDep(e.target.value)} className="w-full bg-black border border-slate-600 rounded px-2 py-1.5 mb-2 text-sm" />
            <button onClick={doDep} className="w-full bg-emerald-700 py-2 rounded font-semibold text-sm mb-3">DEPOSIT</button>
            <input type="number" placeholder="Withdraw" value={wd} onChange={e => setWd(e.target.value)} className="w-full bg-black border border-slate-600 rounded px-2 py-1.5 mb-2 text-sm" />
            <button onClick={doWd} className="w-full bg-amber-700 py-2 rounded font-semibold text-sm">WITHDRAW</button>
            {msg && <div className="text-xs text-slate-400 mt-2 text-center">{msg}</div>}
          </div>
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-3">
            {[['lobby','LOBBY'],['slots','SLOTS'],['baccarat','BACCARAT'],['blackjack','BLACKJACK']].map(([v, l]) => (
              <button key={v} onClick={() => { playSound('click'); setView(v); setResult('') }} className={`w-full text-left px-3 py-2 rounded text-sm mb-1 ${view===v ? 'bg-amber-900/40 text-amber-300' : 'text-slate-400 hover:bg-slate-800'}`}>{l}</button>
            ))}
          </div>
        </aside>

        <main className="lg:col-span-9">
          {view === 'lobby' && (
            <div>
              <h1 className="font-display text-3xl text-amber-400 mb-6 text-center tracking-widest">SELECT MACHINE</h1>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
                {machines.map(m => (
                  <button key={m.id} onClick={() => { playSound('click'); setSelected(m); setView('slots'); setGrid([]); setResult('') }} className="bg-gradient-to-b from-slate-800 to-slate-950 border border-slate-600 hover:border-amber-500 rounded-xl p-4 text-left">
                    <div className="text-amber-400 font-display text-xs tracking-wider mb-1">SLOT</div>
                    <div className="font-bold">{m.name}</div>
                    <div className="text-xs text-slate-500 mt-1">{m.volatility.toUpperCase()}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {view === 'slots' && selected && (
            <div className="flex justify-center">
              <div className={`relative w-full max-w-3xl rounded-3xl p-1 ${winFlash ? 'bg-gradient-to-b from-yellow-400 to-amber-600' : 'bg-gradient-to-b from-slate-600 to-slate-900'}`}>
                <div className="bg-gradient-to-b from-slate-900 via-slate-950 to-black rounded-[22px] p-6 border border-slate-800">
                  <div className="text-center mb-4">
                    <div className="inline-block bg-gradient-to-r from-amber-600 to-yellow-500 text-black font-display font-black text-2xl md:text-3xl px-8 py-2 rounded-lg tracking-wider">
                      {selected.name.toUpperCase()}
                    </div>
                  </div>
                  <div className="bg-black border-8 border-slate-700 rounded-2xl p-3 relative">
                    <div className="flex justify-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="relative w-[18%] aspect-[3/5] bg-gradient-to-b from-slate-900 to-black border-2 border-slate-600 rounded-lg overflow-hidden flex items-center justify-center">
                          <div className={spinning ? 'opacity-40' : ''}>
                            <Symbol name={grid[i]?.[1]} />
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
                        </div>
                      ))}
                    </div>
                    <div className="absolute left-6 right-6 top-1/2 h-0.5 bg-red-500/30 -translate-y-1/2" />
                  </div>
                  <div className="mt-6 flex items-center justify-center gap-6">
                    <div className="text-center">
                      <div className="text-[10px] text-slate-500">BET</div>
                      <input type="number" value={bet} onChange={e => setBet(e.target.value)} className="mt-1 w-20 bg-black border-2 border-slate-600 rounded-lg text-center text-xl font-mono py-2" />
                    </div>
                    <button onClick={spin} disabled={spinning} className="w-28 h-28 rounded-full bg-gradient-to-b from-red-500 to-red-800 border-4 border-red-900 text-white font-black text-xl shadow-lg active:translate-y-0.5 disabled:opacity-60">
                      {spinning ? '...' : 'SPIN'}
                    </button>
                    <div className="text-center w-20">
                      <div className="text-[10px] text-slate-500">WIN</div>
                      <div className="text-lg font-mono text-emerald-400 mt-1">{result.startsWith('WIN') ? result.split('  ')[1] : '0.00'}</div>
                    </div>
                  </div>
                  {result.startsWith('WIN') && <div className="text-center mt-4 text-3xl font-black text-yellow-300 animate-pulse">WINNER</div>}
                </div>
              </div>
            </div>
          )}

          {view === 'slots' && !selected && <div className="text-center text-slate-500 py-20">Select a machine from LOBBY</div>}

          {view === 'baccarat' && (
            <div className="bg-emerald-950 border-4 border-amber-800 rounded-2xl p-10 text-center max-w-2xl mx-auto">
              <div className="font-display text-3xl text-amber-400 mb-8 tracking-widest">BACCARAT</div>
              <div className="flex justify-center gap-4">
                <button onClick={() => playCard('baccarat', { side: 'player' })} className="bg-blue-700 px-8 py-4 rounded-lg font-bold">PLAYER</button>
                <button onClick={() => playCard('baccarat', { side: 'banker' })} className="bg-red-700 px-8 py-4 rounded-lg font-bold">BANKER</button>
                <button onClick={() => playCard('baccarat', { side: 'tie' })} className="bg-yellow-600 text-black px-8 py-4 rounded-lg font-bold">TIE</button>
              </div>
              {result && <div className="mt-8 text-xl">{result}</div>}
            </div>
          )}

          {view === 'blackjack' && (
            <div className="bg-emerald-950 border-4 border-amber-800 rounded-2xl p-10 text-center max-w-2xl mx-auto">
              <div className="font-display text-3xl text-amber-400 mb-8 tracking-widest">BLACKJACK</div>
              <button onClick={() => playCard('blackjack', {})} className="bg-emerald-600 text-black px-10 py-4 rounded-lg font-black text-lg">DEAL</button>
              {result && <div className="mt-8 text-xl">{result}</div>}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
