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
      osc.frequency.setValueAtTime(150, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.6)
      gain.gain.setValueAtTime(0.06, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6)
    } else if (type === 'win') {
      osc.type = 'square'
      ;[523, 659, 784, 1046].forEach((f, i) => {
        osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.1)
      })
      gain.gain.setValueAtTime(0.1, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6)
    } else {
      osc.frequency.setValueAtTime(880, ctx.currentTime)
      gain.gain.setValueAtTime(0.04, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08)
    }
    osc.start()
    osc.stop(ctx.currentTime + 0.7)
  } catch (e) {}
}

const SYMBOLS = ['🍒','🍋','🍊','💎','7️⃣','⭐','🔔','🎰']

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
    if (view === 'slots' || view === 'lobby') {
      fetch(`${API}/games/slots`).then(r => r.json()).then(d => setMachines(d.machines || []))
    }
  }, [view])

  const doDep = async () => {
    playSound('click')
    const r = await fetch(`${API}/wallet/deposit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, amount: parseFloat(dep) || 0 })
    })
    const d = await r.json()
    setMsg(d.message || d.error || 'Deposited')
    loadBal()
  }

  const doWd = async () => {
    playSound('click')
    const r = await fetch(`${API}/wallet/withdraw`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, bet: parseFloat(bet) || 1, machineId: selected.id })
    })
    const d = await r.json()
    setTimeout(() => {
      if (d.error) {
        setResult(d.error)
      } else {
        setGrid(d.grid || [])
        const win = d.win > 0
        setResult(win ? `WIN ${d.win.toFixed(2)}` : 'Try again')
        if (win) {
          playSound('win')
          setWinFlash(true)
          setTimeout(() => setWinFlash(false), 1200)
        }
      }
      setSpinning(false)
      loadBal()
    }, 900)
  }

  const playCard = async (game, extra) => {
    playSound('click')
    const r = await fetch(`${API}/games/${game}/play`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, bet: 10, ...extra })
    })
    const d = await r.json()
    setResult(d.error || `${d.result || 'Done'} · Payout ${d.payout || 0}`)
    if (d.payout > 0) playSound('win')
    loadBal()
  }

  return (
    <div className="min-h-screen text-white" style={{ background: 'radial-gradient(ellipse at top, #312e81 0%, #1e1b4b 40%, #0f172a 100%)' }}>
      <header className="border-b border-amber-500/20 bg-black/40 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-3xl">🎰</div>
            <div>
              <div className="font-display text-xl tracking-widest text-amber-400">CRYPTO CASINO</div>
              <div className="text-[10px] text-slate-400 tracking-wider">LICENSED · STRUCTURED</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-slate-900/80 border border-emerald-500/30 rounded-xl px-4 py-2 text-right">
              <div className="text-[10px] text-slate-400">BALANCE</div>
              <div className="text-2xl font-mono text-emerald-400">{balance.toFixed(2)}</div>
            </div>
            <input value={playerId} onChange={e => setPlayerId(e.target.value)} className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 w-28 text-sm" />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-slate-900/70 border border-slate-700 rounded-2xl p-4">
            <div className="text-amber-400 font-semibold mb-3">Wallet</div>
            <input type="number" value={dep} onChange={e => setDep(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 mb-2 text-sm" />
            <button onClick={doDep} className="w-full bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-lg font-semibold mb-3">Deposit</button>
            <input type="number" placeholder="Withdraw" value={wd} onChange={e => setWd(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 mb-2 text-sm" />
            <button onClick={doWd} className="w-full bg-amber-600 hover:bg-amber-500 py-2.5 rounded-lg font-semibold">Request Withdraw</button>
            {msg && <div className="mt-3 text-xs text-slate-300 bg-slate-800/50 rounded p-2">{msg}</div>}
          </div>
          <div className="bg-slate-900/70 border border-slate-700 rounded-2xl p-4">
            <div className="text-amber-400 font-semibold mb-3">Games</div>
            {[['lobby','Lobby'],['slots','Slots'],['baccarat','Baccarat'],['blackjack','Blackjack']].map(([v, label]) => (
              <button key={v} onClick={() => { playSound('click'); setView(v); setResult('') }} className={`w-full text-left px-3 py-2.5 rounded-lg mb-1 ${view === v ? 'bg-amber-500/20 text-amber-300' : 'hover:bg-slate-800'}`}>{label}</button>
            ))}
          </div>
        </aside>

        <main className="lg:col-span-9">
          {view === 'lobby' && (
            <div>
              <div className="text-center mb-8">
                <h1 className="font-display text-4xl text-amber-400 mb-2">Choose Your Game</h1>
                <p className="text-slate-400">10 unique slots · Baccarat · Blackjack</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {machines.map(m => (
                  <button key={m.id} onClick={() => { playSound('click'); setSelected(m); setView('slots'); setGrid([]); setResult('') }} className="bg-gradient-to-b from-slate-800 to-slate-900 border border-slate-600 hover:border-amber-500 rounded-2xl p-4 text-left transition hover:scale-105">
                    <div className="text-3xl mb-2">🎰</div>
                    <div className="font-semibold text-sm">{m.name}</div>
                    <div className="text-xs text-slate-400 mt-1">{m.theme}</div>
                    <div className="text-[10px] mt-2 text-amber-400/80 uppercase">{m.volatility}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {view === 'slots' && (
            <div className={`bg-slate-900/60 border rounded-3xl p-6 ${winFlash ? 'border-amber-400 shadow-lg shadow-amber-500/30' : 'border-slate-700'}`}>
              {!selected ? (
                <div className="text-center text-slate-400 py-12">Select a machine from the lobby</div>
              ) : (
                <>
                  <div className="text-center mb-6">
                    <h2 className="font-display text-3xl text-amber-400">{selected.name}</h2>
                    <p className="text-slate-400 text-sm">{selected.theme} · {selected.volatility}</p>
                  </div>
                  <div className="flex justify-center gap-2 mb-6">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="w-20 h-40 bg-black border-2 border-amber-500/60 rounded-xl flex items-center justify-center text-4xl font-bold relative overflow-hidden">
                        <span className={spinning ? 'animate-pulse' : ''}>{grid[i]?.[1] || SYMBOLS[i % SYMBOLS.length]}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-center items-center gap-3">
                    <span className="text-sm text-slate-400">BET</span>
                    <input type="number" value={bet} onChange={e => setBet(e.target.value)} className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 w-20 text-center" />
                    <button onClick={spin} disabled={spinning} className="bg-gradient-to-r from-amber-500 to-orange-500 text-black font-black px-10 py-3 rounded-2xl text-lg disabled:opacity-50">
                      {spinning ? 'SPINNING' : 'SPIN'}
                    </button>
                  </div>
                  {result && <div className={`text-center mt-6 text-2xl font-bold ${result.startsWith('WIN') ? 'text-emerald-400' : 'text-slate-400'}`}>{result}</div>}
                </>
              )}
            </div>
          )}

          {view === 'baccarat' && (
            <div className="bg-emerald-950/40 border-4 border-amber-600/40 rounded-3xl p-8 text-center">
              <h2 className="font-display text-3xl text-amber-400 mb-6">Baccarat</h2>
              <div className="flex justify-center gap-4 flex-wrap">
                <button onClick={() => playCard('baccarat', { side: 'player' })} className="bg-blue-600 px-8 py-4 rounded-2xl font-bold">PLAYER</button>
                <button onClick={() => playCard('baccarat', { side: 'banker' })} className="bg-red-600 px-8 py-4 rounded-2xl font-bold">BANKER</button>
                <button onClick={() => playCard('baccarat', { side: 'tie' })} className="bg-yellow-600 px-8 py-4 rounded-2xl font-bold">TIE</button>
              </div>
              {result && <div className="mt-8 text-xl">{result}</div>}
            </div>
          )}

          {view === 'blackjack' && (
            <div className="bg-emerald-950/40 border-4 border-amber-600/40 rounded-3xl p-8 text-center">
              <h2 className="font-display text-3xl text-amber-400 mb-6">Blackjack</h2>
              <button onClick={() => playCard('blackjack', {})} className="bg-emerald-600 px-10 py-4 rounded-2xl font-bold">DEAL</button>
              {result && <div className="mt-8 text-xl">{result}</div>}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
