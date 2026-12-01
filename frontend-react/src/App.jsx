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
      osc.frequency.setValueAtTime(120, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.8)
      gain.gain.setValueAtTime(0.05, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8)
    } else if (type === 'win') {
      osc.type = 'triangle'
      ;[523, 659, 784, 1046, 1318].forEach((f, i) => osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.08))
      gain.gain.setValueAtTime(0.12, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7)
    } else {
      osc.frequency.setValueAtTime(1000, ctx.currentTime)
      gain.gain.setValueAtTime(0.03, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06)
    }
    osc.start()
    osc.stop(ctx.currentTime + 0.9)
  } catch (e) {}
}

const icon = (s) => {
  if (!s) return '❓'
  const map = {
    DRAGON: '🐉', COIN: '🪙', INGOT: '🟨', LANTERN: '🏮', FAN: '🪭', WILD: '✨', SCATTER: '⭐',
    NEON: '💠', CHIP: '🔴', CAR: '🏎️', HOLO: '🔮', BYTE: '💾',
    PEARL: '⚪', TRIDENT: '🔱', SHELL: '🐚', FISH: '🐟', ANCHOR: '⚓',
    PHARAOH: '👑', ANKH: '☥', SCARAB: '🪲', EYE: '👁️', CAT: '🐱',
    SHERIFF: '🤠', GOLD: '💰', HORSE: '🐴', CACTUS: '🌵', BOOT: '👢',
    PLANET: '🪐', ROCKET: '🚀', ALIEN: '👽', STAR: '⭐', COMET: '☄️',
    CHERRY: '🍒', LEMON: '🍋', ORANGE: '🍊', PLUM: '🟣', BELL: '🔔',
    UNICORN: '🦄', TREE: '🌳', MUSHROOM: '🍄', OWL: '🦉', FAIRY: '🧚',
    SEVEN: '7️⃣', BAR: '▬', DIAMOND: '💎',
    KOI: '🐟', LOTUS: '🪷', WAVE: '🌊', BRIDGE: '🌉',
  }
  return map[s] || s.slice(0, 2)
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
    setMsg(d.message || d.error || 'Done')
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
        const win = d.win > 0
        setResult(win ? `+${d.win.toFixed(2)}` : '')
        if (win) { playSound('win'); setWinFlash(true); setTimeout(() => setWinFlash(false), 1500) }
      }
      setSpinning(false)
      loadBal()
    }, 1100)
  }

  const playCard = async (game, extra) => {
    playSound('click')
    const r = await fetch(`${API}/games/${game}/play`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, bet: 10, ...extra })
    })
    const d = await r.json()
    setResult(d.error || `${d.result || ''}  ${d.payout ? '+' + d.payout : ''}`)
    if (d.payout > 0) playSound('win')
    loadBal()
  }

  return (
    <div className="min-h-screen text-white" style={{ background: 'radial-gradient(ellipse at 50% 0%, #4c1d95 0%, #1e1b4b 35%, #0c0a1d 100%)', backgroundAttachment: 'fixed' }}>
      <header className="bg-black/50 backdrop-blur border-b border-amber-500/30 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-xl shadow-lg">🎰</div>
            <div>
              <div className="font-display text-lg tracking-[0.2em] text-amber-400 font-bold">CRYPTO CASINO</div>
              <div className="text-[9px] text-slate-500 tracking-widest">LIVE FLOOR</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-black/60 border border-emerald-500/40 rounded-2xl px-5 py-2 text-right">
              <div className="text-[9px] text-slate-400 tracking-wider">BALANCE</div>
              <div className="text-2xl font-mono font-bold text-emerald-400">{balance.toFixed(2)}</div>
            </div>
            <input value={playerId} onChange={e => setPlayerId(e.target.value)} className="bg-slate-900/80 border border-slate-600 rounded-xl px-3 py-2 w-28 text-sm" />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-black/40 border border-slate-700/80 rounded-3xl p-5 backdrop-blur">
            <div className="text-amber-400 text-sm font-semibold tracking-wider mb-4">CASHIER</div>
            <input type="number" value={dep} onChange={e => setDep(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2.5 mb-2 text-sm" />
            <button onClick={doDep} className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 py-3 rounded-xl font-bold mb-4">DEPOSIT</button>
            <input type="number" placeholder="Amount" value={wd} onChange={e => setWd(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2.5 mb-2 text-sm" />
            <button onClick={doWd} className="w-full bg-gradient-to-r from-amber-500 to-orange-600 py-3 rounded-xl font-bold">WITHDRAW</button>
            {msg && <div className="mt-3 text-xs text-center text-slate-300">{msg}</div>}
          </div>
          <div className="bg-black/40 border border-slate-700/80 rounded-3xl p-5">
            <div className="text-amber-400 text-sm font-semibold tracking-wider mb-3">FLOOR</div>
            {[['lobby','Lobby'],['slots','Slots'],['baccarat','Baccarat'],['blackjack','Blackjack']].map(([v, label]) => (
              <button key={v} onClick={() => { playSound('click'); setView(v); setResult('') }} className={`w-full text-left px-4 py-3 rounded-xl mb-1.5 ${view === v ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'hover:bg-white/5 text-slate-300'}`}>{label}</button>
            ))}
          </div>
        </aside>

        <main className="lg:col-span-9">
          {view === 'lobby' && (
            <div>
              <div className="text-center mb-8">
                <h1 className="font-display text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-yellow-200">THE FLOOR</h1>
                <p className="text-slate-400 mt-2">Pick your machine</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
                {machines.map(m => (
                  <button key={m.id} onClick={() => { playSound('click'); setSelected(m); setView('slots'); setGrid([]); setResult('') }} className="bg-gradient-to-b from-slate-800 to-black border border-slate-600 hover:border-amber-400 rounded-3xl p-5 text-left hover:scale-105 transition">
                    <div className="text-4xl mb-3">🎰</div>
                    <div className="font-bold text-sm">{m.name}</div>
                    <div className="text-xs text-slate-400 mt-1">{m.theme}</div>
                    <div className="mt-3 text-[10px] uppercase text-amber-400">{m.volatility}</div>
                  </button>
                ))}
                {!machines.length && <div className="col-span-full text-center text-slate-500 py-12">Start the backend to load machines</div>}
              </div>
            </div>
          )}

          {view === 'slots' && (
            <div className={`rounded-[2rem] p-1 ${winFlash ? 'bg-gradient-to-r from-amber-400 to-yellow-300' : 'bg-slate-800'}`}>
              <div className="bg-gradient-to-b from-slate-900 to-black rounded-[1.8rem] p-6">
                {!selected ? (
                  <div className="text-center py-16 text-slate-400">Choose a machine from the Lobby</div>
                ) : (
                  <>
                    <div className="text-center mb-6">
                      <h2 className="font-display text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-yellow-200">{selected.name}</h2>
                      <p className="text-slate-400 text-sm mt-1">{selected.theme}</p>
                    </div>
                    <div className="mx-auto max-w-2xl bg-slate-950 border-4 border-amber-600/50 rounded-3xl p-4">
                      <div className="flex justify-center gap-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div key={i} className="w-16 md:w-20 h-44 bg-black rounded-2xl border-2 border-amber-500/40 flex items-center justify-center relative overflow-hidden">
                            <div className={`text-5xl ${spinning ? 'animate-pulse blur-sm' : ''}`}>{icon(grid[i]?.[1])}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-center items-center gap-4 mt-8">
                      <span className="text-xs text-slate-400">BET</span>
                      <input type="number" value={bet} onChange={e => setBet(e.target.value)} className="bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 w-20 text-center" />
                      <button onClick={spin} disabled={spinning} className="bg-gradient-to-b from-amber-400 to-orange-600 text-black font-black text-xl px-12 py-4 rounded-2xl disabled:opacity-50">{spinning ? '•••' : 'SPIN'}</button>
                    </div>
                    {result && <div className="text-center mt-6 text-4xl font-black text-emerald-400">{result}</div>}
                  </>
                )}
              </div>
            </div>
          )}

          {view === 'baccarat' && (
            <div className="bg-gradient-to-b from-emerald-950 to-black border-4 border-amber-700/40 rounded-[2rem] p-10 text-center">
              <h2 className="font-display text-4xl text-amber-300 mb-8">BACCARAT</h2>
              <div className="flex justify-center gap-4 flex-wrap">
                <button onClick={() => playCard('baccarat', { side: 'player' })} className="bg-blue-600 px-10 py-5 rounded-2xl font-black">PLAYER</button>
                <button onClick={() => playCard('baccarat', { side: 'banker' })} className="bg-red-600 px-10 py-5 rounded-2xl font-black">BANKER</button>
                <button onClick={() => playCard('baccarat', { side: 'tie' })} className="bg-yellow-500 text-black px-10 py-5 rounded-2xl font-black">TIE</button>
              </div>
              {result && <div className="mt-8 text-2xl">{result}</div>}
            </div>
          )}

          {view === 'blackjack' && (
            <div className="bg-gradient-to-b from-emerald-950 to-black border-4 border-amber-700/40 rounded-[2rem] p-10 text-center">
              <h2 className="font-display text-4xl text-amber-300 mb-8">BLACKJACK</h2>
              <button onClick={() => playCard('blackjack', {})} className="bg-emerald-500 text-black px-12 py-5 rounded-2xl font-black text-xl">DEAL</button>
              {result && <div className="mt-8 text-2xl">{result}</div>}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
