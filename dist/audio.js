/* Original pentatonic event music and draw effects, synthesized locally. */
const drawAudio = (() => {
  let enabled = localStorage.getItem("lucky-draw-sound") !== "off";
  let context, master, timer, beat = 0;
  const melody = [72, 76, 79, 81, 79, 76, 74, 72, 67, 72, 74, 76, 79, 76, 74, 72];
  const frequency = note => 440 * 2 ** ((note - 69) / 12);

  function tone(note, time, duration, volume = .1, type = "sine") {
    if (!context || !enabled) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency(note);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    oscillator.connect(gain); gain.connect(master);
    oscillator.start(time); oscillator.stop(time + duration + .03);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }

  function scheduleMusic() {
    if (!context || !enabled || document.hidden || context.state !== "running") return;
    const time = context.currentTime + .04;
    tone(melody[beat % melody.length], time, .65, .055, "triangle");
    tone(melody[beat % melody.length] + 12, time, .3, .018);
    if (beat % 4 === 0) tone(beat % 8 === 0 ? 48 : 55, time, 1.25, .07);
    beat += 1;
  }

  async function start() {
    if (!enabled) return;
    try {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        context = new Audio(); master = context.createGain();
        master.gain.value = .65; master.connect(context.destination);
      }
      await context.resume();
      if (!timer) { scheduleMusic(); timer = setInterval(scheduleMusic, 420); }
    } catch (error) { console.warn("Không thể phát âm thanh", error); }
  }

  function tick() {
    if (context?.state === "running" && enabled) tone(84, context.currentTime, .055, .18, "triangle");
  }

  function win() {
    if (!context || !enabled) return;
    const time = context.currentTime;
    [72, 76, 79, 84, 79, 84].forEach((note, index) => tone(note, time + index * .13, .5, .2, "triangle"));
    [72, 76, 79, 84].forEach(note => tone(note, time + .85, 1.3, .1));
  }

  function updateButton() {
    const button = document.querySelector("#soundBtn");
    const chinese = localStorage.getItem("lucky-draw-language") === "zh";
    button.setAttribute("aria-pressed", String(enabled));
    button.title = chinese
      ? (enabled ? "关闭声音" : "开启声音")
      : (enabled ? "Tắt âm thanh" : "Bật âm thanh");
    document.querySelector("#soundLabel").textContent = chinese
      ? (enabled ? "声音已开启" : "声音已关闭")
      : (enabled ? "Âm thanh bật" : "Âm thanh tắt");
  }

  document.querySelector("#soundBtn").addEventListener("click", () => {
    enabled = !enabled;
    localStorage.setItem("lucky-draw-sound", enabled ? "on" : "off");
    if (enabled) start();
    else { clearInterval(timer); timer = null; context?.suspend(); }
    updateButton();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) context?.suspend();
    else if (enabled && context) start();
  });
  updateButton();
  return { start, tick, win, updateLanguage: updateButton };
})();
