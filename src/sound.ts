// Uma camada de motor em baixa rotação e uma passagem gravada da GT3 RS.
export function startSound(){
  const audio=new AudioContext()
  const master=audio.createGain()
  master.gain.value=1.8
  master.connect(audio.destination)
  const idle=audio.createGain()
  idle.gain.setValueAtTime(0,audio.currentTime)
  idle.gain.linearRampToValueAtTime(.034,audio.currentTime+.35)
  idle.gain.linearRampToValueAtTime(.016,audio.currentTime+1.6)
  idle.connect(master)
  const pulse=audio.createOscillator()
  pulse.frequency.value=2.2
  const variation=audio.createGain()
  variation.gain.value=.85
  pulse.connect(variation)
  pulse.start()
  for(const harmonic of [1,2,3]){
    const osc=audio.createOscillator()
    osc.type='triangle'
    osc.frequency.setValueAtTime(25*harmonic,audio.currentTime)
    osc.frequency.linearRampToValueAtTime(105*harmonic,audio.currentTime+.32)
    osc.frequency.exponentialRampToValueAtTime(44*harmonic,audio.currentTime+1.5)
    variation.connect(osc.frequency)
    osc.connect(idle)
    osc.start()
  }
  const pass = new Audio('/aceleracao.mp3')
  const mix = audio.createGain()
  mix.gain.value=.15
  audio.createMediaElementSource(pass).connect(mix).connect(master)
  let lastPass=-Infinity
  function accelerate(offset=0){
    if(audio.currentTime-lastPass < 10 || document.hidden) return
    lastPass=audio.currentTime
    pass.currentTime=offset
    void pass.play().catch(()=>{ /* A marcha lenta continua disponível. */ })
  }
  const visibility=()=>{
    if(document.hidden) void audio.suspend()
    else void audio.resume()
  }
  document.addEventListener('visibilitychange',visibility)
  return {
    accelerate,
    setReading(reading:boolean){
      idle.gain.setTargetAtTime(reading?.003:.016,audio.currentTime,.35)
      mix.gain.setTargetAtTime(reading?.06:.15,audio.currentTime,.4)
    },
    stop(){
      document.removeEventListener('visibilitychange',visibility)
      pass.pause()
      void audio.close()
    }
  }
}
