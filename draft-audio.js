// ============================================================
// DRAFT AUDIO — Stadium sound effects via Web Audio API
// No external files needed — all sounds generated procedurally
// ============================================================

var DraftAudio = (function() {
  var ctx = null;
  var muted = false;
  var tickInterval = null;
  var crowdNode = null;
  var crowdGain = null;

  function getCtx() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  // ── Whistle Sound (referee whistle — two-tone) ──────────
  function playWhistle() {
    if (muted) return;
    var c = getCtx();
    var now = c.currentTime;

    // Main whistle tone
    var osc1 = c.createOscillator();
    var gain1 = c.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(2800, now);
    osc1.frequency.linearRampToValueAtTime(3200, now + 0.1);
    osc1.frequency.setValueAtTime(3200, now + 0.1);
    osc1.frequency.linearRampToValueAtTime(2800, now + 0.3);
    gain1.gain.setValueAtTime(0.3, now);
    gain1.gain.linearRampToValueAtTime(0.35, now + 0.05);
    gain1.gain.setValueAtTime(0.35, now + 0.25);
    gain1.gain.linearRampToValueAtTime(0, now + 0.5);
    osc1.connect(gain1);
    gain1.connect(c.destination);
    osc1.start(now);
    osc1.stop(now + 0.5);

    // Harmonic overtone for realism
    var osc2 = c.createOscillator();
    var gain2 = c.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(5600, now);
    osc2.frequency.linearRampToValueAtTime(6400, now + 0.1);
    osc2.frequency.linearRampToValueAtTime(5600, now + 0.3);
    gain2.gain.setValueAtTime(0.08, now);
    gain2.gain.linearRampToValueAtTime(0, now + 0.5);
    osc2.connect(gain2);
    gain2.connect(c.destination);
    osc2.start(now);
    osc2.stop(now + 0.5);

    // Second short blast
    var osc3 = c.createOscillator();
    var gain3 = c.createGain();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(3000, now + 0.55);
    osc3.frequency.linearRampToValueAtTime(3400, now + 0.65);
    gain3.gain.setValueAtTime(0, now + 0.54);
    gain3.gain.linearRampToValueAtTime(0.3, now + 0.56);
    gain3.gain.setValueAtTime(0.3, now + 0.7);
    gain3.gain.linearRampToValueAtTime(0, now + 0.85);
    osc3.connect(gain3);
    gain3.connect(c.destination);
    osc3.start(now + 0.55);
    osc3.stop(now + 0.85);
  }

  // ── Tick-Tock (urgent countdown) ────────────────────────
  function playTick() {
    if (muted) return;
    var c = getCtx();
    var now = c.currentTime;

    // Sharp click
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.06);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.1);

    // Subtle metallic tap
    var osc2 = c.createOscillator();
    var gain2 = c.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1200, now);
    gain2.gain.setValueAtTime(0.08, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc2.connect(gain2);
    gain2.connect(c.destination);
    osc2.start(now);
    osc2.stop(now + 0.05);
  }

  // Faster, more urgent tick for last 5 seconds
  function playUrgentTick() {
    if (muted) return;
    var c = getCtx();
    var now = c.currentTime;

    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1000, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.04);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // ── Crowd Cheer (when player is picked) ─────────────────
  function playCrowdCheer() {
    if (muted) return;
    var c = getCtx();
    var now = c.currentTime;
    var duration = 1.5;

    // White noise burst shaped like a crowd roar
    var bufferSize = c.sampleRate * duration;
    var buffer = c.createBuffer(2, bufferSize, c.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var data = buffer.getChannelData(ch);
      for (var i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1);
      }
    }

    var noise = c.createBufferSource();
    noise.buffer = buffer;

    // Bandpass filter to sound more like voices
    var filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1500, now);
    filter.Q.setValueAtTime(0.5, now);

    // Second filter for warmth
    var filter2 = c.createBiquadFilter();
    filter2.type = 'lowpass';
    filter2.frequency.setValueAtTime(3000, now);

    // Envelope — quick swell then fade
    var gain = c.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.15);
    gain.gain.setValueAtTime(0.2, now + 0.4);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.8);
    gain.gain.linearRampToValueAtTime(0, now + duration);

    noise.connect(filter);
    filter.connect(filter2);
    filter2.connect(gain);
    gain.connect(c.destination);
    noise.start(now);
    noise.stop(now + duration);

    // Rising pitch accent on top (goool feeling)
    var osc = c.createOscillator();
    var oscGain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.linearRampToValueAtTime(500, now + 0.3);
    osc.frequency.linearRampToValueAtTime(300, now + 0.8);
    oscGain.gain.setValueAtTime(0, now);
    oscGain.gain.linearRampToValueAtTime(0.04, now + 0.1);
    oscGain.gain.linearRampToValueAtTime(0, now + 0.8);

    var oscFilter = c.createBiquadFilter();
    oscFilter.type = 'lowpass';
    oscFilter.frequency.setValueAtTime(800, now);

    osc.connect(oscFilter);
    oscFilter.connect(oscGain);
    oscGain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 1.0);
  }

  // ── Pick Confirmation (short positive ding) ─────────────
  function playPickConfirm() {
    if (muted) return;
    var c = getCtx();
    var now = c.currentTime;

    // Major chord arpeggio — C E G
    [523.25, 659.25, 783.99].forEach(function(freq, i) {
      var osc = c.createOscillator();
      var gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      var t = now + i * 0.08;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
      gain.gain.setValueAtTime(0.15, t + 0.1);
      gain.gain.linearRampToValueAtTime(0, t + 0.4);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  // ── Timeout Buzzer (time ran out) ───────────────────────
  function playTimeoutBuzzer() {
    if (muted) return;
    var c = getCtx();
    var now = c.currentTime;

    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.linearRampToValueAtTime(150, now + 0.5);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.setValueAtTime(0.15, now + 0.3);
    gain.gain.linearRampToValueAtTime(0, now + 0.6);

    var filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.65);
  }

  // ── Ambient Stadium Crowd (low background noise) ────────
  function startAmbientCrowd() {
    if (muted || crowdNode) return;
    var c = getCtx();
    var now = c.currentTime;

    // Long noise buffer for ambient crowd
    var duration = 4;
    var bufferSize = c.sampleRate * duration;
    var buffer = c.createBuffer(2, bufferSize, c.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var data = buffer.getChannelData(ch);
      for (var i = 0; i < bufferSize; i++) {
        // Smooth noise (averaging random samples for murmur effect)
        data[i] = (Math.random() * 2 - 1) * 0.5;
        if (i > 0) data[i] = data[i] * 0.3 + data[i - 1] * 0.7;
      }
    }

    crowdNode = c.createBufferSource();
    crowdNode.buffer = buffer;
    crowdNode.loop = true;

    var filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);
    filter.Q.setValueAtTime(0.3, now);

    crowdGain = c.createGain();
    crowdGain.gain.setValueAtTime(0, now);
    crowdGain.gain.linearRampToValueAtTime(0.06, now + 2);

    crowdNode.connect(filter);
    filter.connect(crowdGain);
    crowdGain.connect(c.destination);
    crowdNode.start(now);
  }

  function stopAmbientCrowd() {
    if (crowdNode) {
      try {
        var c = getCtx();
        if (crowdGain) {
          crowdGain.gain.linearRampToValueAtTime(0, c.currentTime + 1);
        }
        setTimeout(function() {
          try { crowdNode.stop(); } catch(e) {}
          crowdNode = null;
          crowdGain = null;
        }, 1200);
      } catch(e) {
        crowdNode = null;
        crowdGain = null;
      }
    }
  }

  // ── Tick-tock controller (auto-manages countdown ticks) ─
  var lastTickTime = 0;

  function startTickCountdown(timeLeft) {
    stopTickCountdown();
    if (timeLeft <= 0) return;

    // Only tick in last 10 seconds
    if (timeLeft > 10) return;

    var tickFn = function() {
      var now = Date.now();
      if (now - lastTickTime < 800) return; // debounce
      lastTickTime = now;
      if (timeLeft <= 5) {
        playUrgentTick();
      } else {
        playTick();
      }
    };

    tickFn();
    tickInterval = setInterval(tickFn, 1000);
  }

  function stopTickCountdown() {
    if (tickInterval) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
  }

  // ── Public API ──────────────────────────────────────────
  return {
    whistle: playWhistle,
    tick: playTick,
    urgentTick: playUrgentTick,
    crowdCheer: playCrowdCheer,
    pickConfirm: playPickConfirm,
    timeoutBuzzer: playTimeoutBuzzer,
    startCrowd: startAmbientCrowd,
    stopCrowd: stopAmbientCrowd,
    startTickCountdown: startTickCountdown,
    stopTickCountdown: stopTickCountdown,

    isMuted: function() { return muted; },
    toggleMute: function() {
      muted = !muted;
      if (muted) {
        stopTickCountdown();
        stopAmbientCrowd();
      } else {
        startAmbientCrowd();
      }
      return muted;
    },
    setMuted: function(m) {
      muted = m;
      if (muted) {
        stopTickCountdown();
        stopAmbientCrowd();
      }
    },

    // Initialize audio context on first user interaction
    init: function() {
      getCtx();
    }
  };
})();
