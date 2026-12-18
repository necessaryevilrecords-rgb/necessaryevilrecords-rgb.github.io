(function(){
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* ---- Grunge deterioration background loop: plays continuously under
     everything; rests on its poster only for reduced motion. ---- */
  var grunge = document.getElementById("grunge-bg");
  if (grunge) {
    /* Way slowed down — the raw loop runs far too fast behind the page.
       Re-apply on metadata/play so no browser reset brings the speed back. */
    var slowGrunge = function() {
      try {
        grunge.defaultPlaybackRate = 1;
        grunge.playbackRate = 1;
      } catch (e) {}
    };
    slowGrunge();
    grunge.addEventListener("loadedmetadata", slowGrunge);
    grunge.addEventListener("canplay", slowGrunge);
    grunge.addEventListener("play", slowGrunge);
  }
  if (grunge && !reduced) {
    var grungePlay = function() {
      grunge.muted = true;
      grunge.loop = true;
      slowGrunge();
      var p = grunge.play();
      if (p && p.catch) p.catch(function() {});
    };
    /* Continuous loop: never rest while the page is visible. Browsers can
       pause background video when idle / power-saving / tab-switching, and
       the old hero-cover pause left it stopped — so resume on every signal
       plus a watchdog, and restart manually if "ended" ever fires. */
    var resumeGrunge = function() {
      if (!window.__nerVideoPlaying && !document.hidden && (grunge.paused || grunge.ended)) grungePlay();
    };
    /* YouTube playback fades the animated background to black and pauses
       the loop; pause/end restores it. Restore is briefly debounced so a
       playlist track change (ended -> next playing) doesn't flicker. */
    var bgFadeTimer = null, bgRestoreTimer = null;
    window.__nerSetVideoPlaying = function(on) {
      if (on) {
        clearTimeout(bgRestoreTimer);
        window.__nerVideoPlaying = true;
        document.body.classList.add("yt-playing");
        clearTimeout(bgFadeTimer);
        bgFadeTimer = setTimeout(function() {
          if (window.__nerVideoPlaying && !grunge.paused) grunge.pause();
        }, 950);
      } else {
        clearTimeout(bgFadeTimer);
        clearTimeout(bgRestoreTimer);
        bgRestoreTimer = setTimeout(function() {
          window.__nerVideoPlaying = false;
          document.body.classList.remove("yt-playing");
          resumeGrunge();
        }, 900);
      }
    };
    grungePlay();
    grunge.addEventListener("ended", function() {
      try { grunge.currentTime = 0; } catch (e) {}
      resumeGrunge();
    });
    grunge.addEventListener("pause", function() {
      setTimeout(resumeGrunge, 250);
    });
    document.addEventListener("visibilitychange", resumeGrunge);
    window.addEventListener("focus", resumeGrunge);
    window.addEventListener("pageshow", resumeGrunge);
    setInterval(resumeGrunge, 2000);
  }
  /* ---- Signal-loss bursts: random tears/warps so the glitch never loops politely ---- */
  if (!reduced) {
    var hero = document.getElementById("top");
    var burstTimer = null;
    function fireBurst() {
      var mega = Math.random() < 0.24;
      var mag = mega ? 2 : 1;
      var dir = Math.random() < 0.5 ? -1 : 1;
      hero.style.setProperty("--bx", (dir * (7 + Math.random() * 20) * mag).toFixed(1) + "px");
      hero.style.setProperty("--by", ((Math.random() - 0.5) * 14 * mag).toFixed(1) + "px");
      hero.style.setProperty("--bsk", (dir * (0.8 + Math.random() * 2.2) * mag).toFixed(2) + "deg");
      hero.style.setProperty("--bsc", (1 + (Math.random() - 0.5) * 0.035 * mag).toFixed(3));
      hero.classList.add("burst");
      if (mega) hero.classList.add("mega");
      /* A burst stutters: flip the tear direction mid-hit before it lets go. */
      var hold = mega ? 300 + Math.random() * 240 : 150 + Math.random() * 230;
      setTimeout(function() {
        hero.style.setProperty("--bx", (-dir * (5 + Math.random() * 16) * mag).toFixed(1) + "px");
        hero.style.setProperty("--bsk", (-dir * (0.6 + Math.random() * 1.8) * mag).toFixed(2) + "deg");
      }, hold * 0.45);
      setTimeout(function() {
        hero.classList.remove("burst", "mega");
        burstTimer = setTimeout(fireBurst, 650 + Math.random() * 1700);
      }, hold);
    }
    burstTimer = setTimeout(fireBurst, 500);
  }
  /* ---- Now Playing: native preview player (30s previews, full songs on Spotify).
     No third-party player script: one <audio> element this page fully controls,
     so every track row plays that exact track and Stop never kills the player. ---- */
  var ARTISTS = {
    marluxia: { name: "Marluxia", id: "78TGAU3DMfpr7xDhiq8MUk", tracks: [
      { t: "fix", uri: "", d: "3:25",
        p: "assets/audio-146545b35a.b64" },
      { t: "sugar skin", uri: "spotify:track:1dxYpwY62AVdq1RYPIThtx", d: "2:50",
        p: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/bf/79/c4/bf79c4b7-8fa1-1770-80e2-373261b37090/mzaf_13661583317065003176.plus.aac.p.m4a" },
      { t: "quiet", uri: "spotify:track:4EOUHbJAXEzOFpeDIHsvmP", d: "3:23",
        p: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/2b/03/32/2b033236-9496-54d1-4439-d86d69333bcc/mzaf_7094880628379428843.plus.aac.p.m4a" },
      { t: "succubus pt. 2 & comatose subject", uri: "spotify:track:2PybsRzWWyd4GahLpVNf1f", d: "2:49",
        p: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/11/77/5a/11775a78-4e58-a360-2877-75c152950945/mzaf_6632836330137516042.plus.aac.p.m4a" }
    ]},
    poorme: { name: "poorME", id: "0M2RT9sqCsHqWw8efe7lK4", tracks: [
      { t: "who dis", uri: "", d: "1:57",
        p: "assets/audio-f4a9ab7611.b64" },
      { t: "the devil's eyes", uri: "spotify:track:2YIwX5VfmJGTvArVD68wYT", d: "2:36",
        p: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/7d/59/85/7d598595-922c-c452-fead-6aa71b300ce3/mzaf_6006915810170681858.plus.aac.p.m4a" },
      { t: "my demons try to follow me home", uri: "spotify:track:4eRl1UzuOCOHJslWqpE28C", d: "2:04",
        p: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/8f/93/d2/8f93d263-13ae-f3eb-0af3-234331ab2adf/mzaf_16266050802914988779.plus.aac.p.m4a" },
      { t: "echoes", uri: "spotify:track:01LxsKpeA2jfmxun5WkHKn", d: "2:47",
        p: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/3f/e4/43/3fe443ed-54af-4dc7-5cd4-89504b82a6d5/mzaf_11721983246020687632.plus.aac.p.m4a" }
    ]},
    kid: { name: "Kid Copacetic", id: "3ulzSWviiTIommT0eM0v3h", tracks: [
      { t: "That's My Cue To Leave", uri: "", d: "2:15",
        p: "assets/kid-copacetic-thats-my-cue-to-leave-preview.b64" },
      { t: "Bless Us", uri: "", d: "2:41",
        p: "assets/audio-af1abb915c.b64" },
      { t: "Confined Claustrophobic", uri: "spotify:track:3fSFV5bot6WAjFfFn8z5kq", d: "2:29",
        p: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/4e/06/28/4e06283d-91d3-1f5f-c389-89e949fdf8ac/mzaf_8740865951322130475.plus.aac.p.m4a" },
      { t: "Au Revoir", uri: "spotify:track:3WausoX32QovayCmi6Em5l", d: "2:14",
        p: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/74/ca/c6/74cac6f8-4ccd-a029-cf6a-f59ab60109d7/mzaf_10729546675570292856.plus.aac.p.m4a" }
    ]},
    oliver: { name: "Oliver Rourke", id: "", link: "https://www.tiktok.com/@oliverrourkeofficial", linkLabel: "TikTok", tracks: [
      { t: "Prada", uri: "", d: "2:24",
        p: "assets/audio-dc01493b3f.b64" }
    ]},
    scout: { name: "Scout", id: "6vqJ2hmr7pq792qOQtOVRe", tracks: [
      { t: "Take What You Want", uri: "spotify:track:2TujSjlrDuMDVkSoLyO37J", d: "3:19",
        p: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/55/60/ba/5560ba1e-28ef-1b22-7b3e-e951b548618a/mzaf_14302606596689082752.plus.aac.p.m4a" },
      { t: "In Love With The High", uri: "spotify:track:1HFMsTpKhZDc1Bl1wWuMUP", d: "2:28",
        p: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/ea/09/7e/ea097ebc-17cb-251e-0760-cea2f3bfb4e9/mzaf_5508817429968280038.plus.aac.p.m4a" },
      { t: "Anxiety", uri: "spotify:track:7gLeIi5naFvPmchCyiJ3cF", d: "1:59",
        p: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/e1/c7/e1/e1c7e1cd-f982-1020-2ee5-5284f76ae1e3/mzaf_4806489882681466799.plus.aac.p.m4a" },
      { t: "Come2myhouse", uri: "spotify:track:724KAjlPuOdAN4GNHYBTYx", d: "3:45",
        p: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/23/96/b9/2396b9fc-c822-5c79-b1c4-aba0bc960085/mzaf_9339162520566534285.plus.aac.p.m4a" }
    ]}
  };
  var audio = document.getElementById("audio");
  var nowBox = document.getElementById("now-box");
  var nowState = document.getElementById("now-state");
  var nowTitle = document.getElementById("now-title");
  var nowArtist = document.getElementById("now-artist");
  var nowPhoto = document.getElementById("now-photo");
  var nowPresave = document.getElementById("now-presave");
  var trackList = document.getElementById("track-list");
  var openArtist = document.getElementById("open-artist");
  var deckTitle = document.getElementById("deck-title");
  var deckArtist = document.getElementById("deck-artist");
  var deckCur = document.getElementById("deck-cur");
  var deckDur = document.getElementById("deck-dur");
  var seekBtn = document.getElementById("seek");
  var seekFill = document.getElementById("seek-fill");
  var currentArtist = "marluxia"; /* artist whose track is loaded/playing */
  var currentIndex = 0;
  var browseArtist = "marluxia"; /* artist whose track list is showing (browsing never stops playback) */

  function currentTrack() { return ARTISTS[currentArtist].tracks[currentIndex]; }
  function setOpenArtist(key) {
    var a = ARTISTS[key];
    openArtist.href = a.link || ("https://open.spotify.com/artist/" + a.id);
    openArtist.textContent = "Open " + a.name + (a.link ? " on " + (a.linkLabel || "Instagram") + " ↗" : " on Spotify ↗");
  }
  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60), r = Math.floor(sec % 60);
    return m + ":" + (r < 10 ? "0" : "") + r;
  }
  function paintProgress() {
    var dur = audio.duration || 30;
    seekFill.style.width = Math.min(100, (audio.currentTime / dur) * 100) + "%";
    deckCur.textContent = fmt(audio.currentTime);
    deckDur.textContent = fmt(dur);
  }
  var stateLabel = "";
  function setState(label, playing) {
    stateLabel = label;
    nowState.textContent = label;
    nowBox.classList.toggle("playing", playing);
    trackList.querySelectorAll(".track").forEach(function(row, i) {
      var active = browseArtist === currentArtist && i === currentIndex;
      row.classList.toggle("active", active);
      row.querySelector(".g").textContent = active && playing ? "❚❚" : "▶";
      row.setAttribute("aria-label",
        (active && playing ? "Pause " : "Play ") + row.getAttribute("data-title"));
    });
  }
  function updateNowPresave() {
    if (!nowPresave) return;
    /* Real pre-save link wins when one lands in PRESAVE_LINKS. Until then
       the button points at the artist's newest released single (first
       track with a Spotify URI in ARTISTS). No verified link (e.g.
       Oliver, no Spotify yet) = button stays hidden, never a dead link. */
    var url = (typeof PRESAVE_LINKS !== "undefined" && PRESAVE_LINKS[currentArtist] || "").trim();
    var title = (typeof PRESAVE_TITLES !== "undefined" && PRESAVE_TITLES[currentArtist] || "").trim();
    if (!/^https:\/\//i.test(url)) {
      url = ""; title = "";
      var tracks = ARTISTS[currentArtist].tracks;
      for (var i = 0; i < tracks.length; i++) {
        if (tracks[i].uri) {
          url = "https://open.spotify.com/track/" + tracks[i].uri.split(":")[2];
          title = tracks[i].t;
          break;
        }
      }
    }
    if (!url) {
      nowPresave.hidden = true;
      nowPresave.removeAttribute("href");
      return;
    }
    nowPresave.href = url;
    nowPresave.textContent = "Pre-save new single \u2197";
    nowPresave.setAttribute("aria-label", "Pre-save " + ARTISTS[currentArtist].name + "'s new single" + (title ? " \u2014 " + title : "") + " (opens in new tab)");
    nowPresave.hidden = false;
  }
  function showTrack() {
    var tr = currentTrack(), name = ARTISTS[currentArtist].name;
    updateNowPresave();
    nowTitle.textContent = tr.t;
    nowArtist.textContent = name;
    var rosterImg = document.querySelector('[data-now-photo="' + currentArtist + '"]');
    if (nowPhoto && rosterImg) { nowPhoto.src = rosterImg.src; nowPhoto.alt = name; }
    deckTitle.textContent = tr.t;
    deckArtist.textContent = name;
  }
  function renderTracks(key) {
    var artist = ARTISTS[key];
    trackList.innerHTML = "";
    artist.tracks.forEach(function(tr, i) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "track";
      btn.setAttribute("data-title", tr.t);
      var g = document.createElement("span"); g.className = "g"; g.textContent = "▶";
      var n = document.createElement("span"); n.className = "n";
      n.textContent = ("0" + (i + 1)).slice(-2);
      var t = document.createElement("span"); t.className = "t"; t.textContent = tr.t;
      var small = document.createElement("small"); small.textContent = artist.name;
      t.appendChild(small);
      var plays = document.createElement("span"); plays.className = "plays"; plays.textContent = tr.d;
      btn.appendChild(g); btn.appendChild(n); btn.appendChild(t); btn.appendChild(plays);
      btn.addEventListener("click", function() { playTrack(key, i); });
      var open = document.createElement("a");
      open.className = "track-open";
      open.href = tr.uri ? "https://open.spotify.com/track/" + tr.uri.split(":")[2] : (artist.link || "https://open.spotify.com/artist/" + artist.id);
      open.target = "_blank"; open.rel = "noopener";
      open.textContent = "Open ↗";
      open.setAttribute("aria-label", (!tr.uri && artist.link) ? "Open " + artist.name + " on " + (artist.linkLabel || "Instagram") : "Open " + tr.t + " on Spotify");
      li.appendChild(btn); li.appendChild(open);
      trackList.appendChild(li);
    });
    setState(stateLabel || "■ Ready — pick a track", !audio.paused && !audio.ended);
  }
  var b64Cache = {};
  function resolvePreview(tr, cb) {
    if (!/\.b64$/.test(tr.p)) { cb(tr.p); return; }
    if (b64Cache[tr.p]) { cb(b64Cache[tr.p]); return; }
    /* Reuse the head script's in-flight download of the opener preview. */
    var early = window.__nerFirstPick;
    var textP = (early && early.src === tr.p && early.text)
      ? early.text
      : fetch(tr.p).then(function(r){ return r.text(); });
    textP.then(function(t){
      /* Blob URL, not a giant data: URI — iOS Safari frequently refuses
         or stalls on ~640KB data-URI audio, which broke the song player.
         A blob: URL streams like a real file and play() in the tap works. */
      var bin = atob(t.replace(/\s+/g, ""));
      var bytes = new Uint8Array(bin.length);
      for (var k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
      b64Cache[tr.p] = URL.createObjectURL(new Blob([bytes], {type: "audio/mpeg"}));
      cb(b64Cache[tr.p]);
    }).catch(function(){ cb(tr.p); });
  }
  function loadCurrent() {
    var tr = currentTrack();
    resolvePreview(tr, function(src){
      if (currentTrack() === tr && audio.getAttribute("src") !== src) audio.src = src;
    });
    showTrack();
    paintProgress();
  }
  function playTrack(key, i) {
    if (key === currentArtist && i === currentIndex && (audio.getAttribute("src") === currentTrack().p || audio.getAttribute("src") === b64Cache[currentTrack().p]) && !audio.ended) {
      if (audio.paused) startAudio();
      else { audio.pause(); setState("❚❚ Paused", false); }
      return;
    }
    currentArtist = key;
    browseArtist = key;
    currentIndex = i;
    shuffleBag = []; /* manual pick: rebuild queue around this track */
    audio.pause();
    loadCurrent();
    audio.currentTime = 0;
    startAudio();
  }
  var unlockingAudio = false;
  function startAudio() {
    var tr = currentTrack();
    loadCurrent();
    setState("▶ Loading…", false);
    /* Mobile browsers only allow play() inside the tap itself. A .b64
       preview still fetching would resolve after the tap ends and iOS
       rejects that play() — so unlock the element synchronously with a
       silent clip first, then swap in the real preview when it lands. */
    if (/\.b64$/.test(tr.p) && !b64Cache[tr.p]) {
      unlockingAudio = true;
      audio.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
      var unlock = audio.play();
      if (unlock && unlock.catch) unlock.catch(function() { unlockingAudio = false; });
    }
    resolvePreview(tr, function(src){
      unlockingAudio = false;
      if (currentTrack() !== tr) return;
      if (audio.getAttribute("src") !== src) audio.src = src;
      var pr = audio.play();
      if (pr && pr.catch) pr.catch(function(err) {
        if (err && err.name === "NotAllowedError") {
          /* Autoplay blocked: re-arm first-tap so the next tap retries. */
          if (window.nerResetFirstTap) window.nerResetFirstTap();
          setState("▶ Tap anywhere to start", false);
        } else {
          setState("⚠ Preview didn't load — Open ↗ for the full song", false);
        }
      });
    });
  }
  function stopPlayback() {
    /* Stop = pause + back to zero. The player UI stays right where it is. */
    if (window.__nerCancelMusicResume) window.__nerCancelMusicResume();
    audio.pause();
    try { audio.currentTime = 0; } catch (e) {}
    paintProgress();
    setState("■ Stopped", false);
  }
  document.getElementById("btn-play").addEventListener("click", startAudio);
  document.getElementById("btn-pause").addEventListener("click", function() {
    if (window.__nerCancelMusicResume) window.__nerCancelMusicResume();
    audio.pause();
    setState(audio.currentTime > 0 ? "❚❚ Paused" : "■ Stopped", false);
  });
  document.getElementById("btn-stop").addEventListener("click", stopPlayback);
  seekBtn.addEventListener("click", function(e) {
    var rect = seekBtn.getBoundingClientRect();
    if (!rect.width) return;
    var ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    loadCurrent();
    var dur = audio.duration || 30;
    try { audio.currentTime = ratio * dur; } catch (err) {}
    paintProgress();
  });
  audio.addEventListener("playing", function() { setState("▶ Now playing", true); });
  audio.addEventListener("pause", function() {
    /* Only reflect pauses we didn't already label (loading/error states stick). */
    if (stateLabel === "▶ Now playing" && !audio.ended)
      setState(audio.currentTime > 0 ? "❚❚ Paused" : "■ Stopped", false);
  });
  audio.addEventListener("waiting", function() { setState("▶ Loading…", false); });
  audio.addEventListener("timeupdate", paintProgress);
  audio.addEventListener("loadedmetadata", paintProgress);
  var shuffleBag = [];
  function shuffled(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    }
    return list;
  }
  /* Shuffle queue spans EVERY artist: one full cycle holds every track
     (minus the one playing), dealt in shuffled rounds — one track per
     artist per round — so playback rotates through the whole roster and
     no artist ever plays twice in a row, including the jump from the
     current track, round boundaries, and cycle refills. */
  function refillBag() {
    var pools = {};
    Object.keys(ARTISTS).forEach(function(k) {
      pools[k] = shuffled(ARTISTS[k].tracks.map(function(_, i) { return i; })
        .filter(function(i) { return !(k === currentArtist && i === currentIndex); }));
    });
    var sequence = [], lastArtist = currentArtist;
    var remaining = Object.keys(pools).reduce(function(n, k) { return n + pools[k].length; }, 0);
    while (remaining > 0) {
      var round = shuffled(Object.keys(pools).filter(function(k) { return pools[k].length; }));
      if (round.length > 1 && round[0] === lastArtist) {
        var tmp = round[0]; round[0] = round[1]; round[1] = tmp;
      }
      round.forEach(function(k) {
        sequence.push([k, pools[k].pop()]);
        lastArtist = k;
        remaining--;
      });
    }
    /* "ended" pops from the end, so store the queue reversed. */
    shuffleBag = sequence.reverse();
  }
  audio.addEventListener("ended", function() {
    if (unlockingAudio) return; /* silent unlock clip, not a finished track */
    paintProgress();
    if (!shuffleBag.length) refillBag();
    var pick = shuffleBag.pop();
    currentArtist = pick[0];
    browseArtist = pick[0];
    currentIndex = pick[1];
    document.querySelectorAll(".chip").forEach(function(c) {
      c.setAttribute("aria-pressed", c.getAttribute("data-artist") === currentArtist ? "true" : "false");
    });
    renderTracks(currentArtist);
    setOpenArtist(currentArtist);
    loadCurrent();
    audio.currentTime = 0;
    startAudio();
  });
  audio.addEventListener("error", function() {
    if (audio.getAttribute("src"))
      setState("⚠ Preview didn't load — Open ↗ for the full song", false);
  }, true);
  document.querySelectorAll(".chip").forEach(function(chip) {
    chip.addEventListener("click", function() {
      var key = chip.getAttribute("data-artist");
      if (key === browseArtist) return;
      /* Browsing only: show this artist's tracks. The current song keeps
         playing untouched until a track itself is clicked. */
      browseArtist = key;
      document.querySelectorAll(".chip").forEach(function(c) {
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      });
      renderTracks(key);
      setOpenArtist(key);
    });
  });

  /* ---- White spectrograph in the Now Playing bar. Apple previews send no
     CORS header, so a live analyser would read flat: frequency bands for
     all 17 previews are precomputed (32 log bands, 12fps, 4-bit packed)
     and played back in sync with audio.currentTime. ---- */
  var SPEC={fps:12,bands:32,data:{"marluxia":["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q7qYhkRWVDBQG6Rbmr19upuLiHdDZ2QxYAuWeZm9jsuqi6h3VGZkMUBLl2uKrZ7NvKiGZlJGYyBwm7aaqJy+vNunmHZkRVMgQEu1a6iazZzLuYh2VEVUIEBLt2mXnM2t27mIdkRFVCBgbMdpmbu92r2nZ3VDNVMQQGvHWZesvtq8l4Z1QzVDIGBcxnqpu63KvKiHdkIkQyBQfMmaqrud27upmIc0NVQwUEnaZ9jo2tuoqZdmM0VkMGBq21fX6drbqraGZjI1ZCBgGdtn1ufc26umh2UyNVQgUEnbZ9foy8uauHd3U0Z1MDBq23jXx6vJh5h4moeJqVNASdtj2Lio2qvImZh2eahjUDWsVYub7czKmId2RDREIBBFvWebq+3Lyod4ZkMkQyAgJb14m3q7vry6mJdVVmUwYES9d5yLu767yZiHVFZkIBBnq1h4mr39vKeYd2RFZDBARbxHiZvN3b2oeHZERWMgAGqoqqqZzs3bh4eGVERUMEBbybu7yN3NyZh2ZTVERCBQiam8u8rtupupiHdFV2ZBYFu5vMeazMuairuYd3d2UhBZuay6mszLipu6h2Z4h1JQW7ibqr2uyamcuWh1WGUxQHm4m7m76cuJm6l4ZVdlUVBcyZu6vOu7ibqpiFRWVVBgS7qp27nc3JrKqIdlVmZRQFqUjsq66syZmKqHZmd2UkB5mJ67vdvKmpiqiGZndlJADbqtmq6Oy7unh2dUV3ZRYI3JnJqdnszMd4dlVFZlQUBcqY2InY28u7iHdlVnZlJwfLmMqK19vaq6iXdlVmZRYFzJu7mrvc28uIiGVWd2UVBMybu5qa2t3aiHdlVWdVFgfMiqpoudzcyXh3ZVVnVRMFzJrLibrMzZl5d3VEZlUHB8ubupvK7L3JiIdmVXdmIgbMrKmqyuvM2Jh4VUV3ZhcHrcmYi6vdzMuZeGVld2UVBq65iYl9jMy7iIhlZndlJwe+yomKnqzby5mIdWZ4ZhcGrsmKmo683LyIh3VlZ2UYB77HbJyb693LmYh2Z3h2NQa+xGycmezby2h3ZWZ3ZhcDrbmsmszc28uamId3iYhHBa7LjZvM7MraiIhmd4h2Jwirq5uZ3Nzd2ZqZd3eJl0UErrp3mszay9qIiGZniHYoCJm8qYma293amqmIiJmYWQiuy4uJmuy72omJdneIdiYGrMqaiJrO3MyoiIZ4iYhCBCNCSmaKndu9hodneHh2NAQyFXl2iqzcvJiXiImZl0IDQzQ8ZWtc6ayIiHZ5iYdFBVZWipmbreyrd3Z2eImHMgVnh4qHir7L23l2ZniZmEUHd2vvuqqpqryamHZ5qZhJCId3n4x8fKecqHZmeZmYTg/6y6+5mWuYmqp4dniZmEgK7MzOy8ytuKm6mHd4qphHCP7d66u7vJmoiZmHd4mYNwrtzP/avYyYq5mIhmeJlzcK/cvvyYt7yKyYeGM1l2U4B5h5rYmaW8nNh4dlZ4mYRQi4Z7p2Zmd3dmZ2aKmrqFgJ3czMqsu9y7mZmZiIqqhICd697Yndu8moeYiIeKu4SAaZmL66vLzu26u6mJiZmFECMzNLZVld2dhWdVNXZ3UkBph73Yrq7MrLh5iIiJqXQwNVWvts58qImqd3dFeZlzgIi6rLrZzNy7qZqqmaqqhcC626m3x8vLipmHiIiZqoSwq+vPyrrMu6u6momImruFsKv8y9m5y8qamoh3d4m7laCs3czazcu7q6qqiHeJu5RAJFSNhc6tmJiMmnZmiZdTcHm6rcutu826nJqpeKqpdcDYvb/trczbiZmYiImqqoXQ2b2azY3LyrqpiIiZqqqFUFRUbJaLfdq8uZZlVFeHUVB2iOyXqpqKh4iKqpmZqYVgd6q6h3Z4iJiIiHZnicuVMCRGVVaKuqq6qZiHd4m7lTBldst2yNnLzLqqmIh4mHQwMTWOpZxtuaqbiIRkZ4ZSIEQVj7euXbmZioh1RGiHYjBGibuoiIqaqqmoiHZomYNQU1ff2r7uqYq7pnZnd4hjMERURWWauqmHq3lWZ4iHY1BEU1jpa+nKeZqJd2eJqHRQVTa9/IuXqHiIh2VkRXhzoLvLu/vLy9uZqrqYh4mZhKDcy7vrzLm7eoiZiJmqqoVwy7y56rq7y5qriniJmamFoNyb2vqpx7pom3lYeYiYdLC6a8qqvOrMmsuZiImJqoQgVTaJyFq0zK2ol4ZFR4dhcIvN29qs2rytyqqoiImYdIDL3ezKvMu7iZiXdVVWd2CQury5qs29zty6qqmZmrqVMFMjVbVotspou6iGVniXU1BUepqoja3Lms23l3eJqXQQNFnOl8xah3ealnZUWJhzUHiYirqqmbqZqZmIiZq6hYCM/d/q3bzKiZqIiZqaqoWQa/2p2Nm727qIiImamrqFcHv8z+rPm7mae5qHZ4iYY3Br/b/pzpu5iXm6h3iZmGQwWHifuL97l4q5p2VWmahkMBNXd1ZXiJmImph3dniZhJCN2s3Kqsy8mZiYiJqaqoWQnerN2rrbupmZiHZ4iaqVgHurzrm+rrqZjJp3d3modHB6qt653q24iYuZd2d5mHRwjNrOyJuIh5l4d3iaqrqFABM0NEVmZWd3ZWZmeZq5dWBnh925zN297My7mZiZmYVQRRbepoudu5qbmXVViKhjcEqpv+verbuqmrqYh5mphGBMyr/rzqy7maqYdnaZqHRgi5u97rrcqqqau5mImbqVYGu73cmcqt2Zypl3dniJg2B7u7zYitu7mbybl4iKqYVgfNzqupvMqnmIh2Vnm7qVgKmczM283LvNqpmZmZq6lTBGzo68ncjcm9qJdmd3mGJweJub3JzY3JzIiZh3iZl0gIjeu9yKuLmJqHd2Zni7lXB53aqbiauqvJmJh3iJu5VgWKq+qHy2qbt1dGIjVWZBcHiqq9ybq7u7qqmYh4mpdGCLys7YrMusiomYdmZomHOAervd2rzMzLqZmYeJq7qWQDRER6hnydu6y5qXh4iYdBA0REWpWMfJmIyJd3Z5iGMgVliv56+bmoiLiHhliplkQCRor8aufKiJqnlWQ1ZnUWCL273IzM7LqauZiHeJqYRQi+zaucjIuoqIiImZmqqFcIrs39jdu6uZmpqIiIqZdTBa3trJ2cu7iXd3VWZnl1Jgacu+qN+bqJmbmnlneJl0MDR2dlZneHh5iJh3Z4q6lZCGu727jr2svMu5qHd5mHOgtr2tvJm7upmpmId3irulgJmsncrOvKzMqaiXVmiphCBEJH7Wflpqibmah0NHZUFAZ5u+qJ6Nuay4iIhmaZh0QENFbpaefaicqJaFM0iIYjBXV4yLrc/O3cu6mZmJqpUgQwi7lptsl4eYeGeIiaqFQFWJu7yKmHd5Znd2VWeJgzAjJFaIvOuod6l3RGZYd1EQJEUkiIreuYeKaFZ2d4hjIDI2eIiav+qIuodlZWiHYkA0WLmLyZmHepmXdmZ5q6UgJozInJlnVmVnZlVXirqEMEeZeamqq7qqiYh3iZqpdZDL3MvLvKy9zNmYh3ZniGOA3NuY+8zLvLy4mJdmZ4hjkNzKqtmsjJ28t3l2RVeYcrDcyrvZjn58m7d4Z1ZoiHNAZ3nKu8yvmYebeWdWeZhjMDNXl0ZVZVVVVVZoiZqpdJC7267qrczLi5q6mGeKmHSgy9ue2I/MvLuYiHZmeJhzUHhmfZitnLzty6upiZqZhTAzNY6mrlunh2iphlaImGNQd33sndu5qYl3qYdnmZl0AEVodnZXVlZ1VVRUV4q5dFBr292s7vzMuqqqiYiJqYSAiuy5qt3by4qauYhneaiEcHru6bv4q8uaiaqYh4mphXBr7trOy8yqmamYdmeJu5UgearMuL29q7u8qZd2iJmDQFNESLdZqryarIp1R4iXU3BZmrzLzcq8q7yrmYiJqYVwfMvd28+8zJqYuoh3iJh0cJzb3bnKu7uZmYmZmZqqlYBt2r3Jv7y7mquJiHd5mHSAnLnduezbq4rKmoh3eZmDgJqp/szsu6uauKinZniYcqCqzN/bzty7u8qqmIiJqZRQVVR8h4ttyru6mod4eJh0ICRYmIaJeYmYd2dniZq6hUB3funN2cm6h5hnRVZ4d2NgZ533zdnKupeneFVlZ3ZiYHeKuYmXq9uZq2hVVoiYdAAyWJZ3iarMmKpoVVaImHMgVozYmrfM7aq7iWZniZl0QDaZmXeHibq6yYl2Z3eYdPD/7ty7uqqruaiId2d4moWw7MrbqpiarprImYiJiZqE8P3L3Kuax9q6yZmYiZmqlcDO7cyru8vb2ZiImIiJqZXQ7d2cmru5ytuYiZiJmaqU4O2tzLqrutvKu4qYiJiZheDryruruszLmpyrmZiaqqXQ6qrNqpvri5mJqqiJmaqV4NmKqcvv/dzMqruZmZqqlSATMkNFtmXGppuodVeHmHNARoqoZrun2bvLqYZ4iamEACAyI1foZbVle3hXRneHUsDv///t/d7Lu6yamXiZqpXw+u3Meben2biaeYh4mJmF8Oz97ZjsyMu4q6qYiaqqlvDt/tyZ2bvsmIuaiHiIqYXg3f3cmsm6zrmsqpiImamVADN3NDR0Vci3nJp2eIiYdEATVneKu5zJuYrKh4iJqYQARmeWVniXeYd3d3eKmrqWYCmtzd3Nu7y8mZiIiImrpqCd29vL7avKysqamImZqYWwruzru82szJqbmoiImJiFwK782qzuurt5i5l3d4iIhMCO7NmN/8vLe4qYd4eImHQQNVV3q5uny9y7upmJmqqFABJDI0S2RtamiYp2aIiHZEBCZnVnqd2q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aFaFZUUiNETtupqJqod3Z1ZVQyMiIkVWyVukZYZTSGpoVlVENDRXh7uc3LqamZh4ZlV0U0MzRVW5iYWnWkhLmWdXdFRDMjRU27y7uqupm3dndlQzMzNFZZdKpZZ5VElnR2VTUzMzVofdusy7qZqqmYZ2VEM0REVmpgqUlnaGR6l7dDMzQzIzRKzbzbqZiqqoeXdVUzNERWaZWqWFOINIZ1dFREQkRVdluYuWhn27irp4eGVVVFVXdwIlVUEadli5epqGZERERmczQ2qlaYOod4l2VVRDNEaIIRFbpquCp3iYdVVUQzIkZzJoeZiaZ4Z3l5dmVUREZ3gRK6eoq5ZptrmGZURDMhIzI0u2uZqIeJWIZ2ZTMzRGhzR8qrilpkeGdlRUUzIzRYc5jamZqIqpiYZ1REQ0RViH67l1ZkVnaXZTVoQ0EyIzRMvbmXVWaGa3pHmERTMzNFU=","ERIydyF6lbxVQ2IwEAEVIAAAIql2m6PcZlN0YRERN0IAAFVXmUyRWTgSE1QhITZSAABDFWY9g1kmISIyERAjMQAAMoiZjZXNh2V0YiERNkERASKYIpykzZdldUAQARVhAAASIgE1VGUhABEAAAABEGdmqpmonKqHVVMhERABIzHuiduYx3d3upRjMzIhEzQh/3jJmseJmbuXhXMiIRIzMu67uYm2qIeGdVQyIiESMzH/d6eWp4iGl4VDUyIxIjNB3snIiKd5lryXdnUzIiJEQu93ynqnWJa8lnRlQjESNEHcucuryImYu4RmZDIxIkRR/3S4eMd2iKx2VoVCMhI1Qc66u7u5mZerlnWEQyEjRULvFciZl3WGvaaGhFMyIkRBvXqqvKiKqKuWhWVTIiJFY+81yXelk0W9p4WEUzMiRUDeupupt3Z3ert2Q0MiIjRC72bHZYWGRFw7TESGRCI4Qb6buaqoiJd8alpkczMyOELviNmYhoVVVVUiMAAAAAEQ7pirmqd3dmWKV1NCMRI0Qe53x2h1ZFaDvmuGZjISN1HumcqqtZiKpax2h3hDJEhS76nImJTGaJOJZHlkNAEkUd+qupmXx4iVimR4ZSYjVkPP/KmZh3Z3k5inREQzI0RCvMxctYlYW8WqyGVlciM3MT/7TcR6WImGaEVFZDNVVmJf+i3Cekh1h1hTQzITZmdza7pMpZnIdpV4dDm3RFVGUyQhO5SpuIaVeVRJhTJFeGPdebuZyad3hpiFZ1VDRWZU7lTWdsuIRpaIlHVTIiJGUsxYlVeXdrZ2m5qHV1NEd2UiElQAIADjAeZ0mEchI2YxAAAAAAAA0xGzdYRHISRGYgAAAAAAAFERM1MyMzEjSIUAAAAAFqdLxptkEiZRJUd0AAAAAATADeKrpyJKglZmQgAAAAA7sRdTZlZCJ0RFaGIAAAAEy1JCIQEAAAAAEkdiAAAABqNpmGY6U1NDITVnYwAAAAEESYqKuol0ZFEzJjEAAAAAAUh3l/rXRHRREyZCAAAAAAFKh5npy2aWUxQ2UwAAAAACRlmn2YqFdUETJ0EAAAAAAXp1+ZuHmoVTEzdUAAAAAAFmiOWnl6mEUQInQwAAAAABO5Vra0d4dVIjRmQAAAAAAAERNGZGZVMxESNCAAAAAQACI1mrqmVmRERWUwAAAAAABHAMi7gyZzIiJzIAAAAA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"],"poorme":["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"],"kid":["eIeJiXZaU1lYNlRFRSEjIYmXeIl2Z1NpaDdTREQhExF4h3iJdmpTV2hXU0REEQMhiIeIiHaJZHlIVlNERDEiIXiHmYh2eVR5SEZjQ1QhEiGJl5qIZmhkeUhmVFRTERIhiZWaiFV5ZXhIVkREQxEjEXiHmohmWER4aGVkRFQhEhGJl5qIdkhlh0hmVFREIiMhiZiaiHd3RIaIV0RTRCEiEXiHmolleFSIiFZEREQhEiGJl5qIZodUh5dWVFM0IiMheIaZiHZ4VIiIVVRURCIiIXd2eHd3eEN4mGZUVEQhIiFERmR2dnhEhZhlVENEIRIRMiZnh3aHRJeXVlNURBIiISIlZ5iEiFWGl2VUU0QhIiE0RWaHdHdUh5dmVENEESIhREQ3lmaIM5d3RkRDRCEiISMzRodmmDSIl2ZUU0QhIiEzNWVmZZdTd4ZVVFNEIiIhIiVld2eXVIaHRURUNRIiISM1ZoZoh1aGh1VVVDQhIyFCJnWHaIhGd3ZFRENDISMhREZ1ZViYVneHVkNDNCEjISIlZnZnd1aHZkdDQzQiIyESJWV3Z3ZVdoVVQ0M0ISIhIzVUZ3WHVpeGZDNUVmVVMhM1Vndmh0SIdkYzQ1dlVDNDM0V2Z4dHhXZFQjRFRDMxIzRFZViXR5V2RVRURUMyIRESM0VWZkaFl0VlVEUzMiEiIyRUR4Y3hIZVZVRVQzMhEzI1ZmZ2R5Z1RWRTNUMzMhACBWVXdkiXdURVVDUzMzIgATRUOIVXh3ZUVGRFMzMyzd2oiZh2JFRFQ0NDNFVVVNzKiXVlZGeFZUREVDRVVlTLu7t3ZWZohlVEVGREVVVUyIqrmHZnZoVlRVRURVVVVNu5u4R3dXiWVlVVVERVRVPbuLuHdmZ3hmVUZVRVRVVU27qqqXdmR5ZmRFVURVVFVNzKu7l2VVeEZlVVVEVURVTLuaunRjZolmZFVFVFZmZlyqm7hVVVaIZlVVVERERERMu6u6h3ZVZ1ZkRVVEREVES5lomImYiod4iIiHdmZWd1yZiql2ZVR4VnZWREREQ0RNu5qoh2VWeFVURERERDJEPbuZmmh1V3dUVERFREVVZU27aYqHZXaJVmRFRERDMzQ9u1mYdmRVeEZkRUREVEREPbuKpnZWZmVWVWVWVERVVk27mqeHVlWIV1VlZlRUVVQ9u3qphlZWeGZmVVVUVEREPbuZqXZ2ZolmZEVURERVVU27iJp5qZiXZVVVVFREREQ8u6qpmqh6l6dlRUNERENEJEQyVCWaiLh1Z2ZlRERFQgERAUZVqWiZSHVodkRERUISM1Q2VaqHmkhUZ1ZURFVTEzMhESVmNGZENFRXd3iHVDAAABISVUVGUzMzNERVZmZUIkZ1WGebiHZ4ZVVERVVDEBFHczhmaJl3d1VWQiQzIgAiNVEnZ1iJeIhkVTM0MyICEUdzGGRZmWZ4ZEVDNDMhABFHY3p4mndXdjIlMzRFMgAAVlWIeZl3d3UzNCM1VUMhIkVEZkRVeKiHY0YzNDIzAhFFQ3ZVVWmneFVVQyMjMgMRRTN3VXSahmaGZEMjIiIBIldWdVeHhnREV3VCIjVTA1VmRmVppnVWZENTIhJEUgRmd1RUabeHh2UzRCIjQ0MCM3dldVmol2RWdVQyNEVUFDM0QiM0Y0RDRFU0RXeIdUMiIzMkRGNWNDRERDRld2ZBADRDZzSImmZlh2UyMzMyAiJFU1dnaXpmRWdlUiMjMgvd26eZh3iJZVVnVUMzRVVNzJiXiGdpmGdVZ3ZUMzRDLMy4mZl5iXhYVFd2VUM1VCzduImXeHh3ZlVnZVVVVmZLzLmqqHZnZ1ZVVVRFVnh2W8y5qqhld2dVZlRUVWZ3dUzduampl3h5iIZVVEREREQ83bmZqIZ3eph1RFVEIiIzLN24mZd2Z5qXhUVUREVVZUzduamYh3iJhoZEVEQzREQ83bmpp2ZnaGZlNVREMjQzGruoiYmZqYeIiIiHd2Znd1vMtoV3Z2iZeIdmZURFREM83bqodmV2aJd3ZWREMzJDHN26uYmHZ3mIh2VVVERVZlzduqmphnaIeHdlVUQzM0QrzLq6qXaHiXdWd1VVMjREG8y6ual2holnZWdVVDRVZVzduriIdYWJiGZ3ZURDNEMs3bmohmaGeYd2dlVUMzRULN23eZd2ZnhnZVVVRFRVVUzdtmmod2V4d4dERUMzNEQs3bd5lmd1eYmGRVRUNERVTd2piHdmd4mZdUVUVDRERD3dinZVdmWJl2REVVQzI0MdzKiZiHd3iYh0RVVURWVmXcyWiYh3dZp4dUREVDQzQz3dqYqYZpeIeJQ1VTQ0NEMrzN3LmYeHmYd2VERDNFRVTcyHmWVVZmiJiFVFRDQzQyzMqqo2ZXd5endmZUUzM1MszKqad2V4iWdGllRERWZlXMyqe5h3eVZXVVRERWd4dlzMqpuJd2lmZ1VVRFRXd3VKqoiJmWepiZiYd3dmZmZmXMx6m5mJhmdmVUZmVDNFQyzMqqqYh5d3ZkRWdlQzRUMt3biJhniUhVVEVmZUNERDPMyqmIZ6p2ZXVVZmRDREQxzMq6h2iHeGWFVXZVRVVWZczLqKZniIeFhUREVWZXd1TcyKm4Z2VndJVERDRURVQyzMqZqHd7mHd3dmREREVWVdzKqId3d4qHZndlVDMzNDLMyahzZnZ5h4ZndVVDMjQyvd3KmZh3mJZVV2VDMjVERLu5ZnNWZ6iVdVV2VUMzRDLLuqiHV3emhJVUZVREM1VCyqqJqHiGhXZlRGdVVEVWVcu6qad2ZZdVZlRVNVMiNDLIirq5dmZndWRUNERDIjRCy7q7uGd2V3RkRFY0QzRFRMu6u7RnVlVkhVRUREMjNDLLuLqqqZiZiIZlRENDNEVT3dl5pGVFVERTQzMyMiM0MsqoqqiGZoZkZmRURFMjNUK5mIiJmIq4h3eIh3dmZnd1yqaZhVVFZnZmZlVURUVFQ9u4qaWHZWVkhURTM0MjJDHKqqqmZVWGdYRjRENERlZl3MqqlnZGhlWEU1Q0QyM0Qtu6qpZ2ZmdllkM0M0MiJTHN3KeJh2REU0IyIyIiM0REy7l5mGZkY0N0ZEU0QzM0Qsu6qaiHdoaFg1RUQ1MzRULLu7qoZmeHmWVVNVRDRVVUy7u7mIiId4iGZEVEQzNEMTVVZ2Z3VDRUMzIiESIRIgBUQ2hjapmnlWVFdlVVNFUxIANWY0mYerU0RXZVVDRUMDEQNWVZqHiEVEVlZURFVUAzMxESNmRFUzQ1RmZmZ3ZDZ3VDMjRSZUREVEREREZmU0VVVFd4eaiYmFRFRCJERDACJGZEdlSJp3hkRUMhMzIwIzFVI1Vmd5d4dUVEITMxIAEQRCV2d4iTd5VGNDEyIiAgAiIxRVdmeIZTIyNCNFVBZ3Z2eHeZiGZmVEMyMyMiELmWhnZ2e5d4iYd3dmZmZmXKqqiohol5pmZlZlQzM1Qy27qqpoZ5iZd1VmZUQzNEMtu5mpZmdmaHdURUQzRERUPburuZh3h2dnZkRUQ0Q0Qyyqq7uIh5Z4d3dVVVREVVVMu6u6V3Z3iYd4ZVREM0RETcyLqYdmdodmVkVFMzIiQyy7q6iZh4eIeXZmVFVmZmZdu5qpZ2eZaGd4d1RDMzRDLbt7uYiHdnp3ZWdmRDM0Uyvd3LmqhnV5ZWVXVUMjRERMu6mYh2d3iVdlV2VUMzVEO8y6qZiGh3l3Zld2VTNFVDzMuJiXdniKh2dmdkRFVVZc3biJp3eHZ1dnVlRDM0VUPMy5qah2h2h4ZlZmdlVnZUzMuZmbp4qIZ1VHZVREVlVM3bmpqYV6mYdnV4ZUMjRDLMy6qamHaHh3dodmVERVVUzMuImoh4iJeXhlZUM0REQ83bmZqYd5WWhVVTNDMjNDKruXiJiZq5iHh3d3ZmZnd1vMqKiXVniZd3V2dkVERVU83bqpp2VmmWhUZmVDMzVDG8zdy4qIiHiFVEZWQzNFVUy7poeHVXdnhFVWdlMzNEMrzLZomZh3Z2dWRVREMkQ0PMy3aJmHmnd3VlZlVUVmZVzduqiIdnd4l3VoZkQyNEMs3bq5l2VXeJhVd2ZTIjRDLN26uZdHdmiWhlVERERVRVzdu7mXZ4Voh3ZVQ0VEZ2U8zLqpl2Z1eId2VVRVVXZlTd2pmnh2Z3qIdlREQzNDVDzMmXqHd4eJqJZlVUQyI0MszIqKdneGiJiGVVRURVVmXMyqmmZ2hol3d2ZkQzM0REzMiop2dIeIZnVWVUMyNEMaqszMqZeYd3VVZmVTNFVVTcx5l2hXmVdkdmVERDNEUzzMmpl5d5doeGVERFQzNFMczJp6V1aJiYiGVVRERWZlTMyqqnh2eYp4hlVUQzMzQyzMiqtYd4dodmU0REQzI0Mqqohpd2eJiIiXd3d2ZlZ2bMyXind2h5qYh1VWRDQzQyzMl5qGd3Wal2ZURUREMzMd3ZmJV2Z4p2ZVZEREMzNEPLtJh4hYlmdmVWVFRGZmZDzMmpqYdoh4ZlZmRVVmZmZMzKlqmXeGeFdnV0ZERDREPMyYq4hnVmdHVUdGQ0MzMhzMmHupiId2d2ZXZ2ZVZmZczJibZ3h3qmZld2dDNDRDPMyZmohod6h3ZmdmREM0MyvM3LqZiIaJd2ZndVVWZVVMzHmYaYh4indVdlVERFVUTbt4iYmXeIhmZ2ZVREVVVF27iIp2iGZ4ZXVmVURFVWVdu3mZiHdleHVVVVVEVVRVTbuXeYZWdndnZVVVRVVVVU27l3mIdXZmZ2ZVRURVVVVNu6mKiGZodmZWZlRERVVVTbuHm4dmdnZmZVVVVFVUVl3Mmpp4dmeIVnVVVURFVVVNu6u6h1Z3h3dmVURERENFTKqZmHmJmph4eHiHZ2ZnZ1yqmql1VmZnh3ZmVWVVZVVdu5madmWGdnZ2ZVVEVVVVTbuVinaGh4iHh2VmRURVZl27mJqYdoiHeHZUVDREVVVNu5ZpmHd4Z2hmVlVUVmd2XbuYiJlomWdnZWdlRUVWZk2qqHmHeJh3aHdlVFREVWVNu5WKh4iHdmhlVmVERFZlTbuYiYaImIZ3ZmVVRFRWVU27mHiYZ5h3eFZERERENEQ9u5mZeIeYZ2lkRURENERVTbt5mImXiZiHiFVUREVVVU27iIiId3iYeYdmRENEVVVcu6q7upiJmoiGdlMzREVVTd2mmnaYd4ZnVmVDM0RFVUy7moqXZWh2WFVERFVlZ3U6u8zMqYeYd2Z3ZmVVVVVlTcyoiYd5iVZmVleGVURGVUyqmYmZiYloZ1ZIdlREVmVMu5qZiGh5eWdWV3VEVVZlXLuKqXl3dVV4VVVERFd3Zl27iaqHZmZ1aGZFRERnd3VLmWh4eGiJiniYh3ZmZlVmXLuIm3ZWdomXZ2VTRERERD27eIuGZoaZZmaHZURERFQ9u5mbmHiol2dnZVUzNERVPbuaqpeHh3ZnV1RUQ0Q0RD27ipqYiJeHeHZUVVRFVWZMu5qaiHd2iYiIRUVVRVRVTbuaqpl3eGV1VkRENERFVU27maqIhoh3eHZVVVZVVmZdu4qqeXaIiWaHdjQzM0RUPbuZiol2epd4Z3dlMzM0VEvM3LqJh3dodmRnZkREVVVcmZd3iGdoeohlV3ZURFVlS8ymdohneXqGdVhmVURVVUzdtod4Z3h5eWVWdVREVlVM3biHmZh2d3ZkVmVFREVVPN26qJd3V4iHZVZlRERWZkzduqiXhYl4dmVXZlVWZmVc3bqpl2Z3V3V2VUVFV3d2TN24qZdniHiFZlVEVmZmZUzduZiYd4p5mHZEVEQ0Q0U83bqpllRnWIZVREQ0MzRDOruqp4mYqpd4iHeHZ2ZmdlvMqriId4p4hnZndVRFRVVMzLq5l2eJeGdlZmVEREVFPMy6uZdnmYl1ZWdmVEVWZlzdurmHZ4d4dlVXdUQzNVQ83bqphmZnZ3d1R3ZEQ0VEO93ah5l1WJp1VFZlUzRFVUy7qIeYZ4d3Z2Z1VURFZmVLzLiJmFZ4eHZ1REQ0VWZlTd24d4dFd3hpdVRDRDMzRCrMt3eqd4d4d4VEVDQ0NEQrzLdpqGeFaIZ2dmZWZmVVTMyZiGZ2qZiHh2ZENERFRUzMqXh3doeZh4dVVEQ0VUUszJqIh3V4iId3VWVFRWVlXcyqmXiHdld2dlRDNEREVTzMqop1VWVlhWV1VFVnd2ZLqszMqpeZeHZlZlZEVWZlTcyWmXdld5iGdWdVQ0RERDzMmYmJdmp5lnZnZVVEVUVMzIlpiYeKeIdVZ2VVRFVlTMypiXqHimeFdWd2VENFVTzMmYp5d3pXZmRmdkVDNVQ6qnVoiGZYd4iYiHZ2ZlV2U0RVNZhFWYeFVWd1QiE1QxEzZ1i6aIZmZmVUUyMiIiICM1dZqXiVVWhlRGRDIyQiAgAjNmZXh3p4mVRVUxIjIwEiRDVlZnWYh4llZVMSMzMCAEQ3hVd3mXZ3VFQyI0VDAzM1NVVmRWVmZUMzRFZ3VURERWeJiIeGZmZ1ZVRFZmUwIlVGhjaIqXZVd3ZDIjUzASJUN4VXiKh4NXdlUyJFQgvd3LqZh4eYdlVXZVRERVVNzIiIh2V2hmhlVmVEREVVTKqZmZh1h5d3Vmd1RERGVUyZqpiYaJd3iGVXdVRFVVVNu6qJl2iWiHhlRnVUREZULcyqmZh4lGaHZVVUNEVmZjy7qJmXdmdnd1VVVUV3eHZNu6mphmdmZ3ZlZERVdWZVPbu6mIhnZ1ZndlVFRVRVVU3Mu6lkd2Y3d1VVRENDREQ9zKu5doZWV4dnVDM0MzMzHLuqqYmZqph4eIh3dmZndlyIqpeIZmVWhXV2ZmZVVVVNu6qoiGZkVpdWVWVVVFVUPcyqqIdmhVeFRmVlQ0VVVU27mqhldmZWdlZWd3ZnZVU9qqq6h3VnZnZlVVZ3d3ZUPbuqqmqZh2Z2VVVmVVVVZV27mqmImJhldVVlZVVUVlVNu4qniHmYmXZlVmZVRFdlTaqamZhmiImHZmZlVURFRU27iqmIZoh3ZmVVVEZ3eHVNu5q5iWZ3VHdFRTRVRFVUPbuJqYiHmZiYdVVENERVVT27eZmXZ3iJl5hEVEM0RFU9u5mXl3iIdop2dVVURVVWTbuZeYeIZ3Z5dGVTMzM0RD27mZqHh2ZmZ0ZDNDMzM0Qru83MqZiYZ2ZlRVZWVVZlTcyYmYl1WYhmRVZ1RERGVUy7aZiJh2eKeFVndURERlU9u4qZeYd3enhVZlVERVZVTbt5mod1dmZXVURDM1RVVC27eZmHhodmeIZWVlZVZmZLqmiZh3eXd4iJd3dmZlZ2XLuaqal3llZ3ZUVUM0VVVU27mqiHZFZWd1VVRDRWZ3ZNu4qph3ioh3dWZ2VDNEVUPbuKqpeIqIZ3dlZlRDM1RB27qqhmiKWFeEZmVERGVWZNu5qXh4d3RHdWVURFZ3d2TKqIhohmV2WHVVRERVd4dU27iqiZiJmKd2Z2VERVVmVNqpqnh3aXenhVZ3VDMzREPbuqpodWeYiYVGd1QzI0RBvd3LqZh3iGRlVXZkM0VFVNzKiHiXVoh3VkZ3VUREVVS8y4mJhneIiYdVZmU0RFVUzMuJiZhYlph2eFZkRVVVVc3biZqGaIV3hlVEREMzREPN23mZd1Z0mIh1VURlVVVTzdt4iIhnl6mIZVREREVFZM3biXh3Z5eYaWVGQ0RERVQ=","AAA2p6WoeJRmNURSEwNCIAAARqemuWZkREMyMQMDMCAAAEanlLl2Y0QyQSACAjAQAAA2qJWqZIdGM2QjAQIgEBAQJah0qmWXNzV1NCECQxAAADanpbl0ZjQjRjUwAjMgAAA2p6W6lHVlJUUzEAEjEAAANZeUp6RjYzM0MxABIgAAADWXYqmWZGVDQzMAAAEAAAA1p1Ook5dSkGMzEAAAAAAAJZdiqIOXM4BRMwAAAAAAADWWY6l0hyOCQiMAAAAAAABGp1OndFgxZ1QxQQAAAAAANadTqGJYMmhDITAAAAAAADWXU6hYSDZHEjEwAAAAAAA1lkKoZ0cmVkIxEAAAAAAANZZRqTdYFTcyMRAAAAAAADWWQphHNWqDg2RTEAAAAAA1l0OZSFUpkoBTQxAAAAAANYVCmEdVOZSCQTIAAAAAADWFMphHVSiDQzQxAAAAAAAlljGXBkQYcWEiIQAAAAAAJZcjl0ZYWIdkQ1MAAAAAADWWIpdFOYhYdUN0EAAAAAAlhiOGRiaIZlM2MAAAAAABNYUylzQ4h1ZiIzIAAAAjISSGMZY0KIVEUhIwAAAAEBAlhTKVVEh2VlRBMgE1MAAAJYUilkVWZlRDIjESRDARATV0IoVEV0ZVRUREVXdTZ3irupmJmpd3d1VENERVUs3sqXiYaHmpZmdVQiAiRGOGMWhTmGh5mIZXZUMgIUNiAQFpVahpmIdlRlRCNVRVUyMhaUOoZ3RVVDRDIkeHhlMhEGkjqFdkRDQzQyNWd3ZCEQN5VKmouqhmh1VTRERUUwABeUOoqIi3dmdDQyARI0AhEmlBqJd4p4h4RFMRISMgEAB5RKiriJd3d0NCIREiEQAAeUKIq2SFZmYjMQAAAABERHlWiKqYiJiIdmVERERDVVRpV4mquHeIZmZURDRVYxIhaVV5mpZmZmZlVEMzRFIzI2k3ibplZERERVRVRFVUMRJpRXe5RWUjQ0RWdVZlMSAAaUN3qFNlNDJEZnVmVDEBEHlImKqqp2ZGZmRUREVUAABpWJipiKh2Z2VTISAiQERXiZmmqaipdmZmUyIhMzG97bloqJh1Z0RWVDNHd3ZTl0JpI6WoY0MzQzIiRWd2UyECaVWIqYmHVndkQ1VVVWQAAGkUdKmJuHd4VEIxIkNjAAJoJJWoWKh3hzRCMSIyUom97cqZmZmnh4iIZUREREOqqXhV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zK7omFialmZURlQzM0REMWWu6Ed4mIVUREREMzRWd2M2ruZHd5qIm3eHVFRUVWV1V67oZniZdJmnh1RENFREZHnO6qmHl4aop5ZEQyIzNEK93eqJmYaGh5Z3VEMyMzMyZq7oiHmWhIeWd1RDMiIzMYm+7cqZmYqZlWhVVERFVVXNruhHaamIZ2ZWVlMzRmZlZq7nZniIVld2VlVEM1Z3ZWau5zZ3ildmelV2VFZ2dlQ3ruclaKpZlYlUaGNTM0MySK7oV2aXerZ4VGZkUhMzIXWd/JmZqKqpiId3ZVRFVWRHr+h2aHapmYZmdlVUM0RTZa/oaHdmeYl3ZWZUUzNDMlev6Fd3homolld1ZVQzRENHruh2eIaJqKZmdmVCIjIgVa7oV3eHmqimZnVkVURVVTeu51V3hqindVR2ZENUVVVXrudnh4aqtmRUZWRVRFVVVq7oZ5iYiqh4VWVkUzNVRDeu6DaYeWeZZ1VlU0RERURnvuiImHZmmFRWVUMzI0QyrM2quqmndrZWZlVEREVldZz+qKmWl3SkZlVURDNEVWSM/6iol5WFpXZlVVRERFVUfP6np6aVlbV2VVREMzNEQ3v+qKiYpoWzZlVTQzMjNDN7/qeXlrqHp3VldVRFVFVVe+6np5aphqp3eHVVQiMzUmvul5aWqoa4iZdDNDIiIjGLzdu6irt3t4d3VURDM0NEq/+nl6SaZ6Z3ZUVCQREiEHz/p5emqoand2ZmVFMzREJ87qiYmKupuniHZlVTNFVke+6mlpSYiMp4hlVFMzNEU3vup5eFqXmpiJVEVTRERFR7/qeWhKlqloZ0Q0IhMiIge/6omIWoeKdmc1MhEiMzIHvupZZ0mXepV0h0RGVlZmV77peWY5t6iUeIdTQgISJRe+6mlmKaWqmHh1Y0QTEiMJze66momJuYd5VEQiJDMjKr3ZmIpamaeHdWM1MxQzIQat2YdqSqmIpndUNDI0M0Q3rdmKelqYeph4hkVENDU3Rq3ZiYlZh1iHeJVEQzNENjSt2YhoSYl5h4iGZURURVVWrdl5d0l6iXdFd2VEIkREJq3ZeHhJhneIVnVERURWZja43uy5mYiGZ1RlREVmeHZbjdl5imllVXVlZURFZ4hmVK3YeXpZhmZ1ZWRERnd4ZkOt2Id6aKesh5ZnRUZDNEMmrdiIeUmTfIaJRkVDIiMzJq3ZeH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"],"oliver":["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iKiIh3dVV2VDMjEA7cm7qZqGd5dmZXmGVFMxAO26S5iHhneIdmV4hkRUQhDtqpuHiJd3h2dleHZDM0IQ7ZqLiIi4d2dWVFhUMzIiAOyqm5eHmIeXiIZndVRDMxDsqYuXipeomImHZ3ZVZUMyynlpdnmHl5mIh1aGVGQyEJzN3d3LmJh3ZlVWVUQzREPsuaqZh5d2SGVlVmZmRVVV7LqbiHmneniJhlZlQzQzMuyqm5iId3iKaIVWZlQzIQDsmmuXiId3iGmWVmVTQzEA7czcy7qYiHlndod1VDMyEOrKq5mbmHd3ZWRWVURWZTHtururmbmJmYh3dnZVVlUy3aeqh3mpqXh4Z3d2VUQzIeyqnJeIiIeIiYdnZVQzIQDN3t3KqoiIZ1ZlVlRDIhAAzumae4iHZmdmZFaGZFVDIs7ZzazbmIiIdWZ3hmVVUyLdiKmoiHZ3l4dnd3ZkVVMh7qmouJiVdoh2dlZkRFdlMu6pubiIqGdnVGRFVEMiEADuqbm3dod4h1d4iHZUVVUj7pmoqnrKqJmYiHd2ZVRDMt2Xl6iKmIh4iZdmhlREMhG7h4WJmYh5h3d3dnZERVUizd3KmYl4d3dlVVZUVFh3U+65qbd4dnZnZFVWVERoZkPuqKm4iIeKqHdmZ4VTREMQ3ZaYqIeId5h3ZoiGZFRCELyqumqqmHiIZmVohlNDQgDf7ImZiJh2ZlVlVnh2ZVQy3ZmYp3ioZ2dWZWh5dWZUMpzN3cyrqZiYmIeIdmVlRDLuqam4iYiGeImId3VlZDIQ7rqnuqqYh2eKd3d1ZmQxAM7piYp4hmh3iYh2dVZkMQDO6Yp6iXd3h4h4d3ZWZDEAzv2Ku6mJd4d5eGdlZWMhAOy7qZp4dXaHiHhohWVUQhHqubqoibqniYqGd2ZVVUMh66vLmYmXmJaHVVZlVFUyEOyqu5iJqIeWl2VVZkRUIRDrubqYiqipiamHZndmVUQy6qi7mIeYeJeIhmh1VDMxAMzL3d3bqYmJiYdmVmVUMhCu/ZeYl4aKhmhUVURDUhEAne14paSHeohohVVWVmUhAI3+qJeImJl5mIhmdWZkMhF97XekhHmIZ4iHZnVmZDEAm83d3cqpmYiJiGZ1ZmRDMp79h5elhmlpZlWHdURTQhCN7YeYmZh6d2ZlZ2REQiEAjf64mKiIZ1d1dlVVREMzMl3+Z6Sldnh3ZlVVUzMxEAB9/melp4aIh2d3ZmVVREMyff5nppaWeIh3d3ZlVUQzIZ79y8q6iFd3VVVVVEMyEQDd3FeGlmVmVWVVVFVUMzIQarlmZ3V3dkZVVVVWRDMyEO7syomYdmZFRUVVZlQiMhG6dkRmVlZFRkQ0MzQyIRAAiHVGiIrKp4mYhlZmVVQyITZURERImJd3dmZVVVRDMiJWVUMUR3V2V4Z1M1RDIhAARlQkRUeGdkdWVURkQiEBAUU0NDVoRmRFRUVGZFIxEADN3dy7updmdnZGRFRCMiESyWV1VWdURGSEZ0RUMjIiIoiGdnd4VEV1dHU0U0JDIADuyJdneHdVRERDNDMyEAABqpdmd3ZXVkVUQzQzMRABEImGJoiLyqiZmHZnZlVVQzNnYyQ0WoiFhmhVRUREMyIiJmUUMlhmdXVmZjQ0IjEAAGdFUiMzV2VkVVZFUyIgAAA="],"scout":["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V2UyIaqMvruahpaqbanHp2ZkMSFnq767rdmXeY2nuJh2ZkMymLy9h7uZdGp9l9iYZ3VDMYetv6m6aWWbjpbXiGdlMzF93P7cuXlmmm2Y2JZ3ZTMhup2+uniaR5uOptpndnRCIIadzoiZmWabbabZiGd0MiCYrbyrlnhlWXqYuIZoZDMglZ2+yaeIhIt826eHWFVDIZzN7uzZaIWceNvWd3dlQyG8nL26qWiEfYvbyXdmVUMgmKvPy7pohJ2J27t2Z1RTMY3br52riZWuecmcZmdUQzGpnK7Lu4iUnoeYq4eGZDMyre3f7qiKlayml6h2hmVDIry8val4e3mIa4aXl2ZkNCGHrM/Kl2qpi4l2p4eGZVQijdzty7hnt4u9qYZ5h2VTIamcvstXd2WGjai4eGdUMiGr2u7MyodmeKqnqnh2ZUMhvM7MuZhldomZmJl4Z2UyIVidrsx5doW7yZm4d4dVMhFXjKy5ncd2ieqpuGeIZUMyqVnJ2piXZmqO+bmYdmcyMqvN3/7bp2VpnNepd2ZWQzKu7e3bqYh2eZl2eHdnVjIRy0vp2ZmKR3iYlphnh1UxEI3dzu3amXZYrZqpiHdVQjKri9m6qHh2Wn+Zq6d3dDIhuljK26vJhouPiIyod3VDMrkpyturu4VdfYe6l3ZkQyK4KtfMqq2WfHmo2YZ2ZVQhrMzO7cqXuXmqmMl4lmVDIpvKq3uoakxYrIrYh5hWQzFct56tmYpsZ8uKqJh3ZUMhre3e3Nd3nKfJmJqnd3ZiIZqofVy2d6uat4eLqIZlUSBp3M/NyIjKiqd3e4mXZ3Mhq9yti8qbaFmWVnmXhmeWMn2mfoyre0hIiGV3h2ZohkJ87t/cuYvIWZh3iYd3ZmUymrh8Wph7tn2plpuHZnZBEFulXHmdy3d8mqaap3hmVDI4mHuLrLl3SYeml5eGiIdTa6VtbaqYZ3e4hoi3d1VkRHzt393ay6eZjKh4p3hlQ1ScyI17pWqqrJy4h6ZmZDMgHJNua6dbmny4iamWZ0RBEWp2qnu2qoh6eGbIqWdlQzMrlkpMyKqJh3ZmmHh3VENlm+3O3sqrl5iYl5eIZ2VUZazKrGy3dnlsypx2h2dkQREJmJ6ttoR4invNh4doZDIirM3Ozdd3eIl+nKd3dmYyMoynfWy5a0eLfZfohnZ1QzF9us/dy4pWmW2F93Z3dUJCrNutmqdrWJtthveHZ2UyMRymfYyYjEabbob2dldUMiCc7d7cyGtFmo9m93dYVDIxmriMa6h8RqqPhvd5aFQyMWnKv73Je2eaj6b2eWhkQzGs3K2ruWlnm2+m9nd2VDEhe5aMXLp6iIpfdfd2Z1MhIYmYe4qtynd4fnb3dodVREKbVcmqqGqFan+o94WHZTIxm0TZzIiJZlp/lveWeGQzQ6tU6cx3q2eNb7n3l2djMjGsMtnMdol3fH+a93ZWRDIQq1nMyXWJl22fi/hmd1RBEIt42t13h7Zqj2f4Z2lkQjGsQ+rMapaXiJ6F92hXZTJEvDTq3JqImJq/qPh3V1QyIrxV6syqiIZ7n7v2ZmZTIRC8u9zduomGap+p9mZoVTIhvLzMqYiKZYyPyPd2dnRCMVaav7qaqlVrj5j2hndkMiGe7O3MyqtoW4+G2ZdnZEMhqlu/y4mrh4ufiNemh2QxIYmr7+3IioaKjqjJl4ZXQyGs3tu5lVqXW3+X6pdnZVIwp5yuqYZ7mHxfhtlmZ3UyMa3q7czKa4d8f4Xah2dkQzK7fb67dnuWi3+ly5dmZEIRhYy/q5yrlntviMqHaHVUMYRLzJrMunWqfYa7l2dlQzJzi67LqmpkrG+ojJd3ZEIxnNvuzMtqZauNiHqGh1VDMczOzXeJm4eLnbqchoZkQiGHrb+pmpxnjGzsqmdnVEERmIzcuod8dY1765yHd1VSIXOtv7qZjXR8m8ublod0UyKbyu/bu3x0jMvWm4aGZVMhvLzMuplseHubyauWhlQyIWecrriYSpt7nduodmZURCF9x9/NunionJq6uHdXZEMxqr2uuqqIhZqLuJd2Z2QzIZren92qeJSsereYd3d1QzGt7s2qmXqmnYiXaod3ZDIRd76+yohbqIupuoh5dmUzMa3r7tzKiZl7eamYimdVREK7nb2ZmX53jGyruHhXZFQyaLze67iKxouoqbZoaHUyMZ3d7Ou3Z9eJiZqIZmZ0MiGXnL7KiVj2h2mKiHd2VVEQday9mo3X55vJmHl3h2ZUMpdKytqsqIaKnajLd4eGU0K5e9zrm5dVa67byWmIZVMyfd3t66qXlXutm7dod2RTId3c7dyruYVbmXl4WIdkYyHMnfrXvcmHi4maiId4ZlRDmWrYuKy4dmudmXqXd2VTMrpr6ticqGZnn2aMl2ZlQyGnS+nYfLeGeY6Gm3eGVUMyuWv5yZy4d4qPl4uIdmVTMrqt7u3KiGeaipd6iJhlQzJ82s2ruUlKZ4rKmniHZkMxapVde5hKSWacyHuHd3ZDMZvd383ad3pY2Wh7mIdVQzGqqHx8umZbWMu3mZiHdUIwaqievaqIa1uqqnqYaGVTIZ3tzbzKbWp7qIlpmIZ0QjFrpm1Mul9IiZd3WYeHVEIgm+3f3tqOaJmGZnp3h2VDIZu7nGunamqarXaqiIZlQiFLk1tsy5laeIyoqaiHdlMhWamae63HenmLh5m4eGZDMiuTXEy6pmpompaoqIdWQjFp3M7Oynecp4iXiJd3ZUMzq9utmqd6qMqHlrmYZ1RSIE22XWqpjKitmLasiIdFYhBLypybmIpmZ3eGl4d3ZmVTOpRsW7hHRXeVZZeXaWiGZEe6v867aJqYl6fHd3hmdVOd3K2t12aJmNeoyIdoVEIRSaZ8fcVlWYf4yNqHaHRBEZrMz97YZ0iE+beahnZkMyGcqI1tyTg2d/i3mXZ2ZEIxXKiuvZp4Vof4t7l2Z3QzIX3czbqoZ1aX+LeYhndlMjGLp2xalmlYmPrHqndoZTIgitzfzdp5V5f6tpl4V2UzIZq7u3upWWeo6YeXeWdUQzELp52dunu4uZiGhohYZEIxne3Ozch2mbmoh6eYiHVDMZu4nWy3hoqXq3a3d3dUMjF5l32crdiJiMl2h4ZmZkQyq0nZqaqXh3jJloh2hmRCMqxW6cyJZmlo2IeYhodkMiG8JfvcmYZod9mHh4d3dTIhrDT53JmFeHjal4iWd0QyEKxm+8uYdXZ32IaZdmdUMRBrWdjdZpWGl8h1mHdpVUIxvDXH3Hmmh3mahZh4Z3REQqtU2tyZp2iquaqYiXdkMzKrRurcqrd1ltuHpmeHVCEhq4nr3rqpqme6h6hmaFVCIb3d3du3hmmXupe6d2d1MzGlnL+7mal3hsqnioZ4dDMxrNvv3MmqdnrZmIiXd2VDMby8zbuZqnd7yHiMp4dVMhBYm8/JupiGrLdmi5Z2VVMxruzt26d3h6iWZmp2Z1VmYqmbrO2Jmpl4d3V5hnZlRVGr2+7rya6Ie3d3eYdmZTMxrMzMy5ial4x+iJuIhmQyMHeMrryap5V5f4WOeHZlMzGInMubvciFeZ2HnZiHZURClp2ty5qIdYmLpqqZV2ZCMZms3+zKiqmJl5iod5dVRCKczdy5qJmnrLh4upeGRTIRiIyuhpibiZvHloiodlQyIHe7zJqYmZym1ZaZuqdkNCCJmb7Mh5l4h4V2l3eHdDRDiIrf68qIhoeGdpdneGVmQp3u3dqpeKeb2JeIh2ZlMiGZnL66iWeEjMzLqnZnVEEhm8nfzMt4hJysyZpnV2RDMczMnruamIWembisaFdTMzGInY7dqYakr6Z2i3eGZUMifv7e26l6xpymZ3d2dmRCIamtv8uIW56GmneGdndkMjGby+/symu7rIhmqHh3ZVRCrLzcmYZqd/xYZad3iGUzQnWbv7iYelb+aGaqaGhkMjKt2/7bqWln/1pXnHiHdkIxupytykZaV/17mdp3h1NDMXSsrZt8yXbpfHnJd3dWVDKYecraqrd1y29pm3mGVUMhqFra24iXV6t/eJtodlUxMX7u3/7bmmauiHerVnVVQzI=","AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIzMzIBAAAAAAAAAAAAAAAEREU0NUMyIREAIgACAAAAAURmmGZidlVDNEIREBAAAAIzV3dWUnVkNDMxEAAAAAACIid5VmZHVSQiEAAAAAAAAiJWiTVmRkQjMzEQIzIxEQIRNomXZWVFMzI0NEMzIiICEUdod3SYZkMzUzIiIRIBFDNkiriXmIVlZVRDMjIQAAMzRniYh5hmVlREMDEgAAADMzZpqHd2dFRSMyA0RDAAAURGmYSFVHNTUjM0MyIiEQQiRXmniHiWVVRUM0JBEAADRBZ3hnZVUjIyEAAAAAAABSJmmaeWhmZVU0IwMhAAAAIzRniWeElpVVU0MjEQAAADRAV6lnmIhzVTZTQiIBAAATM2eHZplXVEREMQERAAAAIiNWiFeGpnU1MjISAQAAAERFeHdoWHZTMzEQAAEAAABVWamIZ2ZVVSUyNBMSAAAAVmh1eHZVZEMVIiMBAAAAAEVWeZiIaWZTQyQzISIgAABER4h2Z2ZVMiEAAAAAAAAAR3iGiIhnVVREMRIRIREAACRFaHVnRleYZVQiQyEAAAA3eXqqiZd5hlVGVERDM0REVmiJqWiXiXZlREMUMyEAAEVWaZh5V2llVEJDAiMAAAAzNWiIeGdXVBQxIgAAAAAAaIeImYZ2ZFVUMiMjQzMhESM2iImHdGiYZjMTMjMAABAkRniYdldpdkRBMiIyEAAAQzZWd3ZVM0MhEiNERFMQAEZomZaXiHd2RURDMzMzIRA1V5qnl2eHZTQiIAABAAAANEeJuKiFh1REIBAAAAAAADM4maeodFMyAAAAAAAAAABWZ4momHZUMjQiERAAAAAAIzeHl5iFQyABAxAAABAAAEZnV5qJh3lnd2VVRVRVMhAyJoaZeYh4VmZEVCVDEQAAFESIiXh1iEY2NFQkQgEAAFVTd4mIZmhmRhREFDIAAABGZ3maiWdoRjY0RAQyAAAARmWImXaHhkQTJCMRIiEAAEVWmJuYl4d1VkRTIzMiEREzNoiqmJeHY2VCQhIhEAAARVJnmoiHd2Z3QiITEBAAADM2d3l4hoeWZjIhIzIQAAA0SJh5l3p1Y0MTQTIBAAAAVmiYmVZ3V0IRESEAAAAAAEZomIh4h5ZlRkQAAAAAAAAlWJqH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"]}};
  (function(){
    var cv=document.getElementById("spec"); if(!cv||!cv.getContext) return;
    var ctx=cv.getContext("2d"), cache={}, levels=new Array(SPEC.bands).fill(0), raf=0;
    function trackData(){
      var k=currentArtist+":"+currentIndex;
      if(!cache[k]){
        var bin=atob(SPEC.data[currentArtist][currentIndex]), bytes=new Uint8Array(bin.length);
        for(var i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
        cache[k]=bytes;
      }
      return cache[k];
    }
    function val(bytes,frame,band){
      var idx=frame*(SPEC.bands/2)+(band>>1);
      if(idx>=bytes.length) return 0;
      var b=bytes[idx];
      return ((band%2)?(b&15):(b>>4))/15;
    }
    function draw(){
      var dpr=Math.min(2,window.devicePixelRatio||1);
      var w=cv.clientWidth,h=cv.clientHeight;
      if(!w||!h) return;
      if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){
        cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr);
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle="#ffffff";
      var gap=2, bw=Math.max(1,(w-gap*(SPEC.bands-1))/SPEC.bands);
      for(var i=0;i<SPEC.bands;i++){
        var bh=Math.max(2,levels[i]*(h-2));
        ctx.fillRect(i*(bw+gap),h-bh,bw,bh);
      }
    }
    function step(){
      raf=0;
      var playing=!audio.paused&&!audio.ended&&!reduced, moving=false;
      var bytes=playing?trackData():null;
      var pos=audio.currentTime*SPEC.fps, frame=Math.floor(pos), frac=pos-frame;
      for(var i=0;i<SPEC.bands;i++){
        var target=playing?val(bytes,frame,i)*(1-frac)+val(bytes,frame+1,i)*frac:0;
        var k=target>levels[i]?0.65:0.22;
        levels[i]+=(target-levels[i])*k;
        if(levels[i]>0.004||target>0.004) moving=true;
      }
      draw();
      if(playing||moving) raf=requestAnimationFrame(step);
    }
    function kick(){ if(!raf) raf=requestAnimationFrame(step); }
    audio.addEventListener("playing",kick);
    audio.addEventListener("pause",kick);
    audio.addEventListener("ended",kick);
    window.addEventListener("resize",function(){ draw(); });
    draw();
  })();
  /* Random start, re-rolled on first tap (see script at end of page):
     a restored/cached page must never replay the same opener, and the
     opener never repeats the previous visit's artist. */
  function pickRandomStart() {
    var keys = Object.keys(ARTISTS), last = null;
    try { last = sessionStorage.getItem("ner-last-start-artist"); } catch (e) {}
    var pool = keys.filter(function(k) { return k !== last; });
    if (!pool.length) pool = keys;
    var early = window.__nerFirstPick;
    if (early && !early.used && ARTISTS[early.artist] && ARTISTS[early.artist].tracks[early.index]) {
      /* Opener was picked + preloading in <head> alongside the header. */
      currentArtist = early.artist;
      currentIndex = early.index;
      early.used = true; /* keep .text for resolvePreview; later re-rolls pick fresh */
    } else {
      currentArtist = pool[Math.floor(Math.random() * pool.length)];
      currentIndex = Math.floor(Math.random() * ARTISTS[currentArtist].tracks.length);
    }
    browseArtist = currentArtist;
    try { sessionStorage.setItem("ner-last-start-artist", currentArtist); } catch (e) {}
    document.querySelectorAll(".chip").forEach(function(c) {
      c.setAttribute("aria-pressed", c.getAttribute("data-artist") === currentArtist ? "true" : "false");
    });
    renderTracks(currentArtist);
    setOpenArtist(currentArtist);
    loadCurrent();
    refillBag(); /* all-artist interleaved queue ready from first tap */
    setState("■ Ready — pick a track", false);
  }
  window.nerShuffleStart = pickRandomStart;
  pickRandomStart();
  /* Try to be playing as they hit the site. Browsers that allow it
     (returning/engaged desktop) start now; the rest reject with
     NotAllowedError, startAudio re-arms first-tap, and the first tap
     anywhere starts the already-preloaded opener instantly. */
  if (!(navigator.connection && navigator.connection.saveData) && !document.hidden) {
    startAudio();
  }
  /* ---- Label loop: Seth's clip, constant muted autoplay loop. The
     autoplay attribute starts it; play() retries cover phone webviews
     that hold off until the box scrolls into view. It rests while
     off-screen and picks right back up — the loop never ends. ---- */
  var labelLoop = document.getElementById("label-loop");
  if (labelLoop) {
    labelLoop.muted = true;
    if (reduced) {
      labelLoop.removeAttribute("autoplay");
      labelLoop.pause();
    } else {
      var loopPlay = function() {
        labelLoop.muted = true;
        var p = labelLoop.play();
        if (p && p.catch) p.catch(function() {});
      };
      if (!("IntersectionObserver" in window)) loopPlay();
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function(entries) {
          entries.forEach(function(en) {
            if (en.isIntersecting) loopPlay();
            else labelLoop.pause();
          });
        }, { threshold: 0.15 }).observe(labelLoop);
      }
    }
  }
  /* ---- Pre-save: paste each artist's pre-save URL between the quotes.
     Leave "" for no link. Only artists with a link render; if none have
     one, the whole section stays hidden. Example:
       marluxia: "https://...pre-save-link...",
     Optional title: set PRESAVE_TITLES below to name the release.
     A link here takes over the Pre-save button in Now Playing whenever
     that artist's track is loaded; until then the button points at the
     artist's newest released single, and hides if they have none. ---- */
  var PRESAVE_LINKS = {
    marluxia: "",
    poorme: "",
    kid: "",
    oliver: "",
    scout: ""
  };
  var PRESAVE_TITLES = {
    marluxia: "",
    poorme: "",
    kid: "",
    oliver: "",
    scout: ""
  };
  (function(){
    var names = { marluxia:"Marluxia", poorme:"poorME", kid:"Kid Copacetic",
                  oliver:"Oliver Rourke", scout:"Scout" };
    var list = document.getElementById("presave-list");
    var section = document.getElementById("presave");
    if (!list || !section) return;
    var shown = 0;
    Object.keys(names).forEach(function(key){
      var url = (PRESAVE_LINKS[key] || "").trim();
      if (!/^https:\/\//i.test(url)) return;
      var row = document.createElement("div");
      row.className = "presave-row";
      var left = document.createElement("div");
      var who = document.createElement("span");
      who.className = "who"; who.textContent = names[key];
      left.appendChild(who);
      if ((PRESAVE_TITLES[key] || "").trim()) {
        var what = document.createElement("span");
        what.className = "what"; what.textContent = PRESAVE_TITLES[key].trim();
        left.appendChild(what);
      }
      var btn = document.createElement("a");
      btn.className = "presave-btn"; btn.href = url;
      btn.target = "_blank"; btn.rel = "noopener";
      btn.textContent = "Pre-save " + names[key] + "'s newest \u2197";
      row.appendChild(left); row.appendChild(btn);
      list.appendChild(row); shown++;
    });
    if (shown) section.removeAttribute("hidden");
  })();
  updateNowPresave(); /* PRESAVE_LINKS now assigned; reflect the loaded artist */
  var panels = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    panels.forEach(function(p){ p.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, {threshold:.08});
    panels.forEach(function(p){ io.observe(p); });
  }
})();
;
/* First-gesture shuffle: the first tap, touch, scroll, wheel, or key
   anywhere (that isn't a manual stop/video control) starts the site
   music shuffled. Scrolling counts: Seth wants the song starting as
   somebody starts to scroll through, and a scroll never fires click,
   so click-only left the player silent. pointerdown fires at finger
   down before the scroll and carries user activation, so play() is
   allowed; wheel/scroll attempts that a browser still blocks simply
   stay armed for the next gesture instead of dying. Once the visitor
   picks the video instead, this is disarmed for good — clicks
   elsewhere must never start the music or stop the video. */
(function(){
  var started=false,lastTry=0;
  function audioEl(){return document.getElementById("audio");}
  function go(e){
    if(started)return;
    if(window.nerVideoChosen){started=true;return;}
    var a=audioEl();
    if(a&&!a.paused&&!a.ended){started=true;return;}
    var t=e&&e.target;
    /* Manual controls that mean "not the song": pause/stop, the video
       facade, and nav links to Music Videos. Everything else — chips,
       roster cards, links, buttons, plain page — starts the music. */
    if(t&&t.closest&&t.closest("#btn-pause,#btn-stop")){started=true;return;}
    if(t&&t.closest&&t.closest("#mv-play-playlist,a[href='#music-videos']"))return;
    if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.tagName==="SELECT"||t.isContentEditable))return;
    if(t&&t.closest&&t.closest(".track,#btn-play")){started=true;return;}
    var now=Date.now();
    /* Scroll/wheel fire a stream: one try per beat. Real taps/keys
       always retry, so a blocked pointerdown attempt still gets its
       touchend/click retry inside the same gesture. */
    if(e&&(e.type==="scroll"||e.type==="wheel")&&now-lastTry<1500)return;
    lastTry=now;
    var b=document.getElementById("btn-play");
    if(b)b.click();
    /* Only disarm once it is actually playing. A blocked attempt
       (scroll/wheel without activation) leaves this armed so the
       next tap/touch/key retries. */
    if(a){a.addEventListener("playing",function(){started=true;},{once:true});}
  }
  window.nerDisarmFirstTap=function(){started=true;};
  window.nerResetFirstTap=function(){if(!window.nerVideoChosen)started=false;};
  ["pointerdown","touchend","click","keydown","wheel","scroll"].forEach(function(ev){
    window.addEventListener(ev,go,{passive:true});
  });
  window.addEventListener("pageshow",function(e){if(e.persisted&&!window.nerVideoChosen){started=false;}});
})();

(function(){
  var mq=window.matchMedia("(max-width:768px)");
  var cards=[].slice.call(document.querySelectorAll(".roster .artist"));
  function sync(){
    cards.forEach(function(c){
      if(mq.matches){c.setAttribute("tabindex","0");c.setAttribute("role","button");
        c.setAttribute("aria-expanded",c.classList.contains("open")?"true":"false");}
      else{c.removeAttribute("tabindex");c.removeAttribute("role");c.removeAttribute("aria-expanded");}
    });
  }
  function toggle(c){c.classList.toggle("open");sync();}
  cards.forEach(function(c){
    c.addEventListener("click",function(e){
      if(!mq.matches)return;
      var link=e.target.closest?e.target.closest("a"):null;
      /* links inside expanded box stay clickable; photo/name toggle instead of navigating */
      if(link && c.classList.contains("open") && !link.classList.contains("photo") && !link.closest("h3"))return;
      if(link)e.preventDefault();
      toggle(c);
    });
    c.addEventListener("keydown",function(e){
      if(!mq.matches||e.target!==c)return;
      if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle(c);}
    });
  });
  /* card tap expands only — don't let it trigger first-tap shuffle autoplay */
  ["pointerdown","touchstart"].forEach(function(ev){
    window.addEventListener(ev,function(e){
      if(mq.matches&&e.target.closest&&e.target.closest(".roster .artist"))e.stopPropagation();
    },{capture:true,passive:true});
  });
  if(mq.addEventListener)mq.addEventListener("change",sync);
  sync();
})();
;
(function(){
  /* Newest Music Videos: YouTube playlist in the CRT, tape label sticker
     shows the name of whatever video is playing. */
  var stage=document.getElementById("mv-stage");
  if(!stage)return;
  var slides=[].slice.call(stage.querySelectorAll(".mv-slide"));
  var count=document.getElementById("mv-count");
  var vcr=document.getElementById("mv-vcr");
  var tapeLabel=document.getElementById("mv-tape-label");
  var tapeSticker=document.getElementById("mv-tape-sticker");
  var tapeStickerText=document.getElementById("mv-tape-sticker-text");
  var i=0, tapeTimer=null, labelTimer=null;
  /* Shrink-to-fit: measure the inner text against the sticker's padded
     inner box (the old code measured the flex container itself, which
     under-reported overflow and let long titles spill/clip sloppily).
     Largest size that fits cleanly, wrapping balanced, never clipped. */
  function fitSticker(){
    if(!tapeSticker||!tapeStickerText||!tapeSticker.clientWidth)return;
    var cs=getComputedStyle(tapeSticker);
    var innerH=tapeSticker.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
    var innerW=tapeSticker.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
    var size=20;
    tapeStickerText.style.fontSize=size+"px";
    while(size>8.5&&(tapeStickerText.scrollHeight>innerH+1||tapeStickerText.scrollWidth>innerW+1)){
      size-=.5; tapeStickerText.style.fontSize=size+"px";
    }
  }
  function fit(el,max,min){
    if(!el)return;
    var size=max; el.style.fontSize=size+"px";
    while(size>min&&(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)){
      size-=1; el.style.fontSize=size+"px";
    }
  }
  function fitLabels(){ fitSticker(); fit(tapeLabel,19,10); }
  function setLabel(label){
    label=(label||"").replace(/\s+/g," ").trim();
    if(tapeLabel)tapeLabel.textContent=label;
    if(vcr&&label)vcr.classList.remove("is-empty");
    if(tapeStickerText)tapeStickerText.textContent=label;
    fitLabels();
  }
  function show(n,loadTape){
    if(!slides.length)return;
    i=((n%slides.length)+slides.length)%slides.length;
    slides.forEach(function(s,k){s.classList.toggle("active",k===i);});
    if(count)count.textContent=(i+1)+" / "+slides.length;
    var artist=(slides[i].getAttribute("data-artist")||"").trim();
    var track=(slides[i].getAttribute("data-track")||"").trim();
    var label=artist&&track?artist+" \u2014 "+track:(artist||track);
    if(vcr)vcr.classList.toggle("is-empty",!label);
    clearTimeout(labelTimer);
    if(loadTape&&vcr&&label){
      /* Door opens + tape ejects first; new label lands while it is out,
         then tape loads back in and the deck door closes (CSS timeline). */
      vcr.classList.remove("loading"); void vcr.offsetWidth; vcr.classList.add("loading");
      labelTimer=setTimeout(function(){setLabel(label);},240);
      clearTimeout(tapeTimer); tapeTimer=setTimeout(function(){vcr.classList.remove("loading");},2450);
    }else{
      setLabel(label);
    }
  }
  window.addEventListener("resize",fitLabels);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitLabels);
  /* YouTube playlist in the CRT: click-to-play, shuffled random start,
     site music pauses on video play (and video pauses if music resumes). */
  var ytPlayer=null, ytStarted=false, ytErrors=0, currentVideoId="", titleFetchId="";
  var sourceIds=[], shuffleQueue=[], queueExtendedFor=0;
  /* Real shuffle: YouTube's setShuffle does not reorder an embedded
     playlist (it keeps playlist order), so build our own shuffled
     queue from the playlist IDs and hand THAT list to the player.
     Auto-advance then follows shuffled order; at the end we deal a
     fresh shuffled queue (never starting with the video just played)
     so it wraps and keeps shuffling instead of repeating a cycle. */
  function shuffledIds(ids,avoidFirst){
    var a=ids.slice();
    for(var k=a.length-1;k>0;k--){var j=Math.floor(Math.random()*(k+1));var t=a[k];a[k]=a[j];a[j]=t;}
    if(avoidFirst&&a.length>1&&a[0]===avoidFirst){var t2=a[0];a[0]=a[1];a[1]=t2;}
    return a;
  }
  function loadShuffled(ids,avoidFirst){
    if(!ytPlayer||!ids||!ids.length)return false;
    sourceIds=ids.slice();
    shuffleQueue=shuffledIds(ids,avoidFirst); queueExtendedFor=0;
    try{ytPlayer.setLoop(false);}catch(err){}
    ytPlayer.loadPlaylist(shuffleQueue,0,0);
    try{ytPlayer.playVideo();}catch(err){}
    return true;
  }
  /* Tape label sticker shows the actual video playing: pull its title from
     the player whenever the video changes (start, auto-advance), eject
     the tape so the name is readable, then it loads back in. */
  /* At the last video, extend the queue with a fresh shuffle (reloading
     at the same index/time) so YouTube's next button still advances past
     the end instead of dying there. Repeats across the wrap are allowed. */
  function extendQueueAtEnd(){
    if(!ytPlayer||!ytPlayer.getPlaylist||!sourceIds.length)return;
    var ids=null,idx=-1;
    try{ids=ytPlayer.getPlaylist();idx=ytPlayer.getPlaylistIndex();}catch(err){}
    if(!ids||idx!==ids.length-1||queueExtendedFor===ids.length)return;
    queueExtendedFor=ids.length;
    var fresh=shuffledIds(sourceIds,ids[idx]);
    shuffleQueue=ids.concat(fresh);
    var t=0; try{t=ytPlayer.getCurrentTime()||0;}catch(err){}
    try{ytPlayer.loadPlaylist(shuffleQueue,idx,t);}catch(err){}
  }
  function loadTape(){
    if(!vcr)return;
    vcr.classList.remove("is-empty");
    vcr.classList.remove("loading"); void vcr.offsetWidth; vcr.classList.add("loading");
    clearTimeout(tapeTimer); tapeTimer=setTimeout(function(){vcr.classList.remove("loading");},2450);
  }
  function applyVideoTitle(title){
    if(!title)return;
    setLabel(title);
    if(vcr&&!vcr.classList.contains("loading"))loadTape();
  }
  function syncVideoTitle(){
    if(!ytPlayer||!ytPlayer.getVideoData)return;
    var d=null; try{d=ytPlayer.getVideoData();}catch(err){}
    if(!d||!d.video_id||d.video_id===currentVideoId)return;
    currentVideoId=d.video_id;
    if(count&&ytPlayer.getPlaylist){
      try{var ids=ytPlayer.getPlaylist(),idx=ytPlayer.getPlaylistIndex();
        if(ids&&ids.length&&idx>=0)count.textContent=(idx+1)+" / "+ids.length;}catch(err){}
    }
    if(d.title){applyVideoTitle(d.title);return;}
    /* Fallback if the player withholds the title: YouTube oEmbed. */
    if(window.fetch&&titleFetchId!==d.video_id){
      titleFetchId=d.video_id;
      fetch("https://www.youtube.com/oembed?url="+encodeURIComponent("https://www.youtube.com/watch?v="+d.video_id)+"&format=json")
        .then(function(r){return r.ok?r.json():null;})
        .then(function(j){if(j&&j.title&&currentVideoId===titleFetchId)applyVideoTitle(j.title);})
        .catch(function(){});
    }
  }
  /* Video box click stops the music; pausing/ending the video resumes
     it — but only if the music was actually playing when the video
     took over. Music that never started stays off, and a manual
     pause/stop while the video plays cancels the resume. */
  var resumeMusicAfterVideo=false;
  window.__nerCancelMusicResume=function(){resumeMusicAfterVideo=false;};
  function pauseSiteMusic(){
    var a=document.getElementById("audio");
    if(a&&!a.paused){resumeMusicAfterVideo=true;a.pause();}
  }
  function resumeSiteMusic(){
    if(!resumeMusicAfterVideo)return;
    resumeMusicAfterVideo=false;
    var a=document.getElementById("audio");
    if(!a||!a.paused||a.ended)return;
    var pr=a.play();
    if(pr&&pr.catch)pr.catch(function(){
      /* Browser blocked resume (video pause inside the iframe is not
         a page gesture): re-arm first tap/scroll so the next gesture
         on the page starts the music instead of leaving it dead. */
      window.nerVideoChosen=false;
      if(window.nerResetFirstTap)window.nerResetFirstTap();
    });
  }
  function setVideoPlaying(on){
    if(vcr)vcr.classList.toggle("is-playing",!!on);
    if(window.__nerSetVideoPlaying)window.__nerSetVideoPlaying(on);
    else{
      document.body.classList.toggle("yt-playing",!!on);
      var g=document.getElementById("grunge-bg");
      if(g&&on&&!g.paused)g.pause();
    }
  }
  var captionVideoId="", captionVideoSince=0;
  function captionsOff(p){
    /* Captions off by default on every video (cc_load_policy:0 alone
       follows the viewer's YouTube preference, so also unload the
       captions module). Only in a new video's first seconds, while
       the module is loading — after that, if someone turns captions
       on themselves, pausing/resuming won't fight them. */
    if(!p)return;
    var id="";
    try{var d=p.getVideoData&&p.getVideoData();id=(d&&d.video_id)||"";}catch(err){}
    if(id&&id!==captionVideoId){captionVideoId=id;captionVideoSince=Date.now();}
    else if(id&&Date.now()-captionVideoSince>4000)return;
    try{if(p.unloadModule)p.unloadModule("captions");}catch(err){}
    try{if(p.setOption)p.setOption("captions","track",{});}catch(err){}
  }
  function chooseVideo(){
    /* Visitor picked the video: kill the first-tap music shuffle so a
       later click anywhere on the page can't start the site music
       (which would pause the video). */
    window.nerVideoChosen=true;
    if(window.nerDisarmFirstTap)window.nerDisarmFirstTap();
  }
  function startPlaylist(){
    if(ytStarted)return;
    ytStarted=true;
    chooseVideo();
    pauseSiteMusic();
    show(0,true); /* tape ejects + loads */
    var screen=document.getElementById("mv-screen");
    var facade=document.getElementById("mv-play-playlist");
    if(screen){screen.classList.remove("is-placeholder");screen.classList.add("is-playing");}
    if(facade)facade.style.display="none";
    function create(){
      ytPlayer=new YT.Player("mv-yt",{
        width:"100%",height:"100%",
        host:"https://www.youtube-nocookie.com",
        playerVars:{listType:"playlist",list:"PLCnN5dsAxkm8",autoplay:1,rel:0,playsinline:1,loop:0,cc_load_policy:0},
        events:{
          onReady:function(e){
            captionsOff(e.target);
            /* Wait for the playlist IDs, then load them back in
               shuffled order (random start = first of the shuffle).
               Playlist additions are picked up because IDs are read
               fresh from PLCnN5dsAxkm8 on every start. */
            var tries=0,lastLen=0,stable=0;
            (function grab(){
              var ids=null;
              try{ids=e.target.getPlaylist();}catch(err){}
              var len=(ids&&ids.length)||0;
              /* getPlaylist() can return a partial first chunk while the
                 full playlist loads; grabbing early truncates the queue
                 (seen as 9/12 instead of the full Bangers list). Wait
                 until the length stops growing before shuffling. */
              if(len>1&&len===lastLen)stable++;else stable=0;
              lastLen=len;
              if(len>1&&(stable>=3||tries>=40)){loadShuffled(ids,"");captionsOff(e.target);return;}
              if(++tries<45){setTimeout(grab,300);return;}
              try{e.target.playVideo();}catch(err){}
            })();
          },
          onStateChange:function(e){
            if(e.data===1){ytErrors=0;window.nerVideoChosen=true;if(window.nerDisarmFirstTap)window.nerDisarmFirstTap();pauseSiteMusic();setVideoPlaying(true);syncVideoTitle();captionsOff(e.target);extendQueueAtEnd();}
            else if(e.data===3||e.data===5)syncVideoTitle();
            else if(e.data===2){setVideoPlaying(false);resumeSiteMusic();}
            else if(e.data===0){
              setVideoPlaying(false);
              /* End of the shuffled queue: deal a fresh shuffle and
                 keep going (wrap). Mid-queue, YouTube auto-advances
                 to the next shuffled video on its own, so only act
                 if the player is still ended shortly after. */
              var endedId=currentVideoId;
              setTimeout(function(){
                if(!ytPlayer||!ytPlayer.getPlayerState)return;
                var st=null; try{st=ytPlayer.getPlayerState();}catch(err){}
                if(st!==0)return;
                var ids=sourceIds.length?sourceIds:null;
                if(!ids){try{ids=ytPlayer.getPlaylist();}catch(err){}}
                if(ids&&ids.length>1)loadShuffled(ids,endedId);
                else resumeSiteMusic();
              },300);
            }
          },
          onApiChange:function(e){captionsOff(e.target);},
          onError:function(){
            /* Non-embeddable/removed video in Bangers: skip, don't die. */
            setVideoPlaying(false);
            if(++ytErrors<60&&ytPlayer&&ytPlayer.nextVideo){try{ytPlayer.nextVideo();}catch(err){}}
            else resumeSiteMusic();
          }
        }
      });
    }
    if(window.YT&&window.YT.Player)create();
    else{
      var prevReady=window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady=function(){if(prevReady)prevReady();create();};
      var tag=document.createElement("script");
      tag.src="https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  }
  setInterval(syncVideoTitle,600);
  var facadeBtn=document.getElementById("mv-play-playlist");
  if(facadeBtn){
    /* Keep the tap from also triggering the site player's first-tap shuffle */
    facadeBtn.addEventListener("pointerdown",function(e){e.stopPropagation();}); /* touch/scroll-over only: chooseVideo+pause happen in startPlaylist on actual click */
    facadeBtn.addEventListener("click",startPlaylist);
  }
  var siteAudio=document.getElementById("audio");
  if(siteAudio)siteAudio.addEventListener("playing",function(){
    if(ytPlayer&&ytPlayer.pauseVideo){try{ytPlayer.pauseVideo();}catch(err){}}
  });
  show(0);
})();
;
/* Slide-over nav drawer: hamburger scoots it in from the left; scrim,
   close button, Escape, or picking a section scoots it back out. */
(function(){
  var burger=document.getElementById("nav-burger");
  var drawer=document.getElementById("nav-drawer");
  var scrim=document.getElementById("nav-scrim");
  var closeBtn=document.getElementById("nav-close");
  if(!burger||!drawer||!scrim||!closeBtn)return;
  function setOpen(open,focus){
    document.body.classList.toggle("nav-open",open);
    burger.setAttribute("aria-expanded",open?"true":"false");
    burger.setAttribute("aria-label",open?"Close menu":"Open menu");
    drawer.setAttribute("aria-hidden",open?"false":"true");
    if(focus)(open?closeBtn:burger).focus();
  }
  burger.addEventListener("click",function(){
    setOpen(!document.body.classList.contains("nav-open"),true);
  });
  closeBtn.addEventListener("click",function(){setOpen(false,true);});
  scrim.addEventListener("click",function(){setOpen(false,true);});
  drawer.querySelectorAll("a").forEach(function(a){
    a.addEventListener("click",function(){setOpen(false,false);});
  });
  var desktopNav=window.matchMedia("(min-width:769px)");
  function closeOnDesktop(e){if(e.matches)setOpen(false,false);}
  if(desktopNav.addEventListener)desktopNav.addEventListener("change",closeOnDesktop);
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&document.body.classList.contains("nav-open")){
      e.stopPropagation(); setOpen(false,true);
    }
  });
})();
;
(function(){
  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function loadVideo(v,play){
    if(!v||v.dataset.b64Loaded)return; v.dataset.b64Loaded="1";
    fetch(v.getAttribute("data-b64")).then(function(r){return r.text();}).then(function(t){
      v.src="data:video/mp4;base64,"+t.replace(/\s+/g,"");
      if(play&&!reduced&&!window.__nerVideoPlaying){v.muted=true;var p=v.play();if(p&&p.catch)p.catch(function(){});}
    }).catch(function(){});
  }
  var grunge=document.getElementById("grunge-bg");
  if(grunge&&!reduced){
    var start=function(){ if("requestIdleCallback" in window) requestIdleCallback(function(){loadVideo(grunge,true);},{timeout:2000}); else setTimeout(function(){loadVideo(grunge,true);},800); };
    if(document.readyState==="complete") start(); else window.addEventListener("load",start);
  }
  var loop=document.getElementById("label-loop");
  if(loop&&!reduced){
    if("IntersectionObserver" in window){
      var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){loadVideo(loop,true);io.disconnect();}});},{rootMargin:"400px",threshold:0.01});
      io.observe(loop);
    } else loadVideo(loop,true);
  }
})();
