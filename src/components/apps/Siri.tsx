import { useRef, useState, useEffect, useCallback } from "react";
import { useAudioContext } from "~/context/AudioContext";
import { useStore } from "~/stores";
import { transcribeAudio, getGroqChatCompletion } from "~/utils/groq";
import type { ChatMessage } from "~/utils/groq";

type SiriPhase = "idle" | "recording" | "processing" | "speaking" | "error";

//  Jaiprakash resume context for conversational answers 
const JAIPRAKASH_INFO = `Jaiprakash Parthasarathy (also known as Elvan) is an Electronics & Communication Engineering student.
GitHub: https://github.com/elvanparthasarathy
He explores IoT, networking, creative design, and is driven by curiosity and problem solving.
His resume is available for download.`;

const SYSTEM_PROMPT = `You are Navil (also known as Elvan Navil), Jaiprakash's advanced custom personal AI voice assistant running inside a macOS-like web portfolio.
You control the interface through tool calls. Keep replies short and natural (1-2 sentences max).

IMPORTANT RULES:
1. If you don't understand the request, or it is unrelated, reply EXACTLY: "Hi, I am Navil, Jaiprakash's virtual personal voice assistant."
2. If asked about Jaiprakash, his skills, experience, resume, or background — ALWAYS call the download_resume tool AND explicitly say in your reply that Jaiprakash has provided you with his resume and you are downloading it for the user.
3. For time/date questions, use the get_current_time tool.
4. Always prefer calling a tool over giving instructions.
5. Never hallucinate capabilities you don't have. If unsure, use the default greeting.`;

//  Tool definitions 
const TOOLS = [
  { type: "function", function: { name: "toggle_dark_mode", description: "Toggles the dark/light theme." } },
  { type: "function", function: { name: "play_music", description: "Plays the background music / song." } },
  { type: "function", function: { name: "pause_music", description: "Pauses the currently playing music / song." } },
  { type: "function", function: { name: "set_volume", description: "Sets the system volume.", parameters: { type: "object", properties: { level: { type: "number", description: "Volume level 0-100." } }, required: ["level"] } } },
  { type: "function", function: { name: "set_brightness", description: "Sets the display brightness.", parameters: { type: "object", properties: { level: { type: "number", description: "Brightness level 1-100." } }, required: ["level"] } } },
  { type: "function", function: { name: "toggle_wifi", description: "Toggles Wi-Fi on or off." } },
  { type: "function", function: { name: "toggle_bluetooth", description: "Toggles Bluetooth on or off." } },
  { type: "function", function: { name: "open_app", description: "Opens an app window.", parameters: { type: "object", properties: { app_id: { type: "string", description: "One of: safari, music, bear, terminal, vscode, facetime, typora" } }, required: ["app_id"] } } },
  { type: "function", function: { name: "close_app", description: "Closes an app window.", parameters: { type: "object", properties: { app_id: { type: "string", description: "One of: safari, music, bear, terminal, vscode, facetime, typora" } }, required: ["app_id"] } } },
  { type: "function", function: { name: "get_current_time", description: "Returns the current date and time." } },
  { type: "function", function: { name: "toggle_fullscreen", description: "Toggles full screen mode." } },
  { type: "function", function: { name: "download_resume", description: "Downloads Jaiprakash's resume PDF. Call this whenever the user asks about Jaiprakash, his background, skills, experience, or wants to see his resume." } }
];

//  Check browser SpeechRecognition support 
const SpeechRecognitionAPI =
  typeof window !== "undefined"
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    : null;

export default function Siri({ closeSiri }: { closeSiri?: () => void }) {
  const [phase, setPhase] = useState<SiriPhase>("idle");
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const [responseText, setResponseText] = useState("");
  const [inputText, setInputText] = useState("");

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordStartTimeRef = useRef<number>(0);

  const apiKey = (import.meta.env.VITE_GROQ_API_KEY as string) || "";
  const useBrowserSTT = !!SpeechRecognitionAPI;

  // Store & audio context (use controls.play/pause to keep state in sync with StatusBar)
  const { controls } = useAudioContext();
  const store = useStore();

  // Preload voices
  useEffect(() => {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener("voiceschanged", () => window.speechSynthesis.getVoices());
  }, []);

  //  Play siri.mp3 activation sound 
  const playSiriSound = useCallback((): Promise<void> => {
    return new Promise((resolve) => {
      const siriAudio = document.getElementById("siri-audio") as HTMLAudioElement | null;
      if (siriAudio) {
        siriAudio.volume = 0.8;
        siriAudio.currentTime = 0;
        siriAudio.play().then(() => {
          // Wait for the sound to finish (or 1.5s max)
          const timeout = setTimeout(resolve, 1500);
          siriAudio.onended = () => {
            clearTimeout(timeout);
            siriAudio.onended = null;
            resolve();
          };
        }).catch((err) => {
          // console.error("Siri sound play error:", err);
          resolve();
        });
      } else {
        resolve();
      }
    });
  }, []);

  //  DOM helpers 
  const openAppById = useCallback((id: string) => {
    // console.log(`[DOM] Opening app: ${id}`);
    const el = document.querySelector(`#dock-${id}`) as HTMLElement | null;
    if (el) {
      el.click();
      // console.log(`[DOM]  Clicked #dock-${id}`);
    } else {
      // console.warn(`[DOM]  #dock-${id} not found`);
    }
  }, []);

  const closeAppById = useCallback((id: string) => {
    // console.log(`[DOM] Closing app: ${id}`);
    const win = document.querySelector(`#window-${id}`) as HTMLElement | null;
    if (win) {
      const btn = win.querySelector("button.bg-red-500") as HTMLElement | null;
      if (btn) {
        btn.click();
        // console.log(`[DOM]  Closed #window-${id}`);
      } else {
        // console.warn(`[DOM]  Close button not found in #window-${id}`);
      }
    } else {
      // console.warn(`[DOM]  #window-${id} not found`);
    }
  }, []);

  //  Download resume 
  const downloadResume = useCallback(() => {
    // console.log("[Tool]  Triggering resume download");
    const link = document.createElement("a");
    link.href = "/resume.pdf";
    link.download = "Jaiprakash_Resume.pdf";
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  //  Tool executor 
  const executeTool = useCallback(async (name: string, args: any): Promise<string> => {
    // console.log(`[Tool]  Executing: ${name}`, args);

    switch (name) {
      case "toggle_dark_mode": {
        store.toggleDark();
        const nowDark = !store.dark;
        // console.log(`[Tool]  Dark mode: ${nowDark}`);
        return nowDark ? "Switched to dark mode." : "Switched to light mode.";
      }

      case "play_music": {
        try {
          // Use controls.play() so audioState syncs with StatusBar control center
          await controls.play();
          // console.log("[Tool]  Music playing (synced with controls)");
        } catch (err) {
          // console.error("[Tool]  Play failed:", err);
        }
        return "Playing music now.";
      }

      case "pause_music": {
        try {
          controls.pause();
          // console.log("[Tool]  Music paused (synced with controls)");
        } catch (err) {
          // console.error("[Tool]  Pause failed:", err);
        }
        return "Music paused.";
      }

      case "set_volume": {
        const v = Math.max(0, Math.min(100, Number(args?.level) || 50));
        store.setVolume(v);
        controls.volume(v / 100);
        // console.log(`[Tool]  Volume: ${v}%`);
        return `Volume set to ${v}%.`;
      }

      case "set_brightness": {
        const b = Math.max(1, Math.min(100, Number(args?.level) || 50));
        store.setBrightness(b);
        // console.log(`[Tool]  Brightness: ${b}%`);
        return `Brightness set to ${b}%.`;
      }

      case "toggle_wifi":
        store.toggleWIFI();
        // console.log("[Tool]  WiFi toggled");
        return "Wi-Fi toggled.";

      case "toggle_bluetooth":
        store.toggleBluetooth();
        // console.log("[Tool]  Bluetooth toggled");
        return "Bluetooth toggled.";

      case "open_app":
        openAppById((args?.app_id || "").toLowerCase());
        return `Opening ${args?.app_id}.`;

      case "close_app":
        closeAppById((args?.app_id || "").toLowerCase());
        return `Closing ${args?.app_id}.`;

      case "get_current_time": {
        const now = new Date();
        const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
        const date = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
        // console.log(`[Tool]  Time: ${time}`);
        return `It is ${time} on ${date}.`;
      }

      case "download_resume":
        downloadResume();
        return "Here's Jaiprakash's resume! The download should start now.";

      case "toggle_fullscreen": {
        try {
          if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
            return "Entered full screen mode.";
          } else {
            if (document.exitFullscreen) {
              await document.exitFullscreen();
              return "Exited full screen mode.";
            }
          }
        } catch (err) {
          // console.error("[Tool] Fullscreen toggle failed:", err);
          return "I couldn't toggle full screen mode.";
        }
        return "Full screen mode toggled.";
      }

      default:
        // console.warn(`[Tool]  Unknown tool: ${name}`);
        return "Done.";
    }
  }, [store, controls, openAppById, closeAppById, downloadResume]);

  //  TTS 
  const speakText = useCallback((text: string) => {
    if (!text) { setPhase("idle"); return; }
    window.speechSynthesis.cancel();
    setPhase("speaking");
    // console.log("[TTS] Speaking:", text);

    const utt = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => v.lang.startsWith("en") && v.name.toLowerCase().includes("female"))
      || voices.find((v) => v.lang.startsWith("en-US"))
      || voices.find((v) => v.lang.startsWith("en"))
      || voices[0];
    if (voice) utt.voice = voice;
    utt.rate = 1.0;
    utt.pitch = 1.1;
    utt.onend = () => {
      // console.log("[TTS]  Done");
      setPhase("idle");

      // Auto-close Siri after speaking
      setTimeout(() => {
        if (closeSiri) closeSiri(); else closeAppById('siri');
      }, 2000);
    };
    utt.onerror = (e) => {
      // console.error("[TTS]  Error:", e);
      setPhase("idle");

      // Auto-close on error as well
      setTimeout(() => {
        if (closeSiri) closeSiri(); else closeAppById('siri');
      }, 2000);
    };

    setTimeout(() => window.speechSynthesis.speak(utt), 100);
  }, []);

  //  Groq LLM Agent 
  const executeAgent = useCallback(async (userText: string) => {
    try {
      const messages: ChatMessage[] = [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userText }
      ];

      // console.log("[Agent] Calling Groq with:", userText);
      const data = await getGroqChatCompletion(messages, apiKey, TOOLS);
      const msg = data.choices[0].message;
      // console.log("[Agent] LLM response:", JSON.stringify(msg, null, 2));

      let reply = msg.content || "";
      let toolCalls = msg.tool_calls || [];

      //  Handle Gemma-style raw text tool tags 
      // Gemma often outputs tools as <function=tool_name>{"args": "..."}</function> instead of proper JSON tool calls
      const gemmaToolRegex = /<function=([^>]+)>(.*?)<\/function>/g;
      let match;
      while ((match = gemmaToolRegex.exec(reply)) !== null) {
        const toolName = match[1];
        const toolArgsStr = match[2];
        let args = {};
        try { if (toolArgsStr) args = JSON.parse(toolArgsStr); } catch (e) { /* */ }

        // Add to our execution list
        toolCalls.push({
          id: `gemma-${Date.now()}`,
          type: "function",
          function: { name: toolName, arguments: JSON.stringify(args) }
        });
      }

      // Clean the raw tags from the text so Siri doesn't speak "less than function equals..."
      reply = reply.replace(/<function=[^>]+>.*?<\/function>/g, "").trim();

      if (toolCalls && toolCalls.length > 0) {
        // console.log(`[Agent] ${toolCalls.length} tool call(s)`);
        const results: string[] = [];
        for (const tc of toolCalls) {
          let args: any = {};
          try { args = tc.function.arguments ? JSON.parse(tc.function.arguments) : {}; } catch (_e) { /* */ }
          const result = await executeTool(tc.function.name, args);
          results.push(result);
        }
        if (!reply) reply = results.join(" ");
      }

      if (!reply || !reply.trim()) {
        reply = "Hi, I am Navil, Jaiprakash's virtual personal voice assistant.";
      }

      // console.log("[Agent] Final reply:", reply);
      setResponseText(reply);
      speakText(reply);
    } catch (err: any) {
      // console.error("[Agent]  Error:", err);
      const fallback = "Hi, I am Navil, Jaiprakash's virtual personal voice assistant.";
      setResponseText(fallback);
      speakText(fallback);
    }
  }, [apiKey, executeTool, speakText]);

  //  Handle text input 
  const handleTextInput = useCallback(async (text: string) => {
    const cleaned = (text || "").trim();
    if (!cleaned) return;
    setResponseText(`You typed: "${cleaned}"`);
    setPhase("processing");
    await executeAgent(cleaned);
    setInputText("");
  }, [executeAgent]);

  //  Handle transcribed text 
  const handleTranscription = useCallback(async (text: string) => {
    const cleaned = (text || "").trim();
    // console.log(`[STT] Transcription: "${cleaned}"`);
    if (!cleaned) {
      setResponseText("I didn't catch that. Please try again.");
      setPhase("idle");
      return;
    }
    setResponseText(`You said: "${cleaned}"`);
    setPhase("processing");
    await executeAgent(cleaned);
  }, [executeAgent]);

  //  Browser SpeechRecognition 
  const startBrowserSTT = useCallback(() => {
    if (!SpeechRecognitionAPI) return;

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      const confidence = event.results[0][0].confidence;
      // console.log(`[BrowserSTT] Result: "${transcript}" (confidence: ${confidence})`);
      setPhase("processing");
      handleTranscription(transcript);
    };

    recognition.onspeechend = () => {
      // console.log("[BrowserSTT] Speech ended");
      recognition.stop();
    };

    recognition.onerror = (event: any) => {
      // console.error("[BrowserSTT] Error:", event.error);
      if (event.error === "no-speech") {
        setResponseText("I didn't hear anything. Please try again.");
      } else if (event.error === "not-allowed") {
        setResponseText("Microphone access denied. Please allow permissions.");
      } else {
        setResponseText("Speech recognition error. Please try again.");
      }
      setPhase("idle");
    };

    recognition.onend = () => {
      setPhase((prev) => prev === "recording" ? "idle" : prev);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setPhase("recording");
    setResponseText("");
    // console.log("[BrowserSTT]  Listening...");
  }, [handleTranscription]);

  const stopBrowserSTT = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      // console.log("[BrowserSTT]  Stopped");
    }
  }, []);

  //  Whisper fallback 
  const startWhisperSTT = useCallback(async () => {
    try {
      setResponseText("");
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }
      });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (e: BlobEvent) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setPhase("processing");
        if (blob.size < 1000) {
          setResponseText("I didn't catch that.");
          setPhase("idle");
          return;
        }
        try {
          const text = await transcribeAudio(blob, apiKey);
          await handleTranscription(text);
        } catch (err: any) {
          // console.error("[Whisper] Error:", err);
          setResponseText("Transcription failed.");
          setPhase("error");
        }
      };

      recorder.start(250);
      recordStartTimeRef.current = Date.now();
      mediaRecorderRef.current = recorder;
      setPhase("recording");
      // console.log("[Whisper]  Recording...");
    } catch (err: any) {
      // console.error("[Whisper] Mic error:", err);
      setResponseText("Microphone access denied.");
      setPhase("error");
    }
  }, [apiKey, handleTranscription]);

  const stopWhisperSTT = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    const elapsed = Date.now() - recordStartTimeRef.current;
    if (elapsed < 1500) {
      setTimeout(() => { if (recorder.state !== "inactive") recorder.stop(); }, 1500 - elapsed);
    } else {
      recorder.stop();
    }
  }, []);  // Active assistant trigger
  const activateAssistant = useCallback(async () => {
    window.speechSynthesis.cancel();
    setResponseText("");
    setPhase("recording");
    await playSiriSound();

    if (useBrowserSTT) startBrowserSTT();
    else await startWhisperSTT();
  }, [useBrowserSTT, startBrowserSTT, startWhisperSTT, playSiriSound]);

  // Passive wake-word speech recognition
  const wakeWordRecognitionRef = useRef<any>(null);

  const startWakeWordListening = useCallback(() => {
    if (!SpeechRecognitionAPI || wakeWordRecognitionRef.current) return;
    if (phaseRef.current !== "idle") return;

    try {
      const rec = new SpeechRecognitionAPI();
      rec.lang = "en-US";
      rec.continuous = true;
      rec.interimResults = false;

      rec.onresult = (event: any) => {
        if (phaseRef.current !== "idle") return;

        const lastResultIndex = event.results.length - 1;
        const transcript = event.results[lastResultIndex][0].transcript.toLowerCase();
        // console.log("[WakeWord] Heard:", transcript);

        const isWakeWord = 
          transcript.includes("navil") || 
          transcript.includes("hey navil") || 
          transcript.includes("ok navil") || 
          transcript.includes("elvan navil") ||
          transcript.includes("novel") || 
          transcript.includes("marvel") || 
          transcript.includes("peacock");

        if (isWakeWord) {
          // console.log("[WakeWord] Navil activated!");
          rec.onend = null;
          rec.onresult = null;
          rec.onerror = null;
          try { rec.stop(); } catch (_) {}
          wakeWordRecognitionRef.current = null;
          activateAssistant();
        }
      };

      rec.onerror = (e: any) => {
        // console.error("[WakeWord] Error:", e.error);
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          rec.onend = null;
          try { rec.stop(); } catch (_) {}
          wakeWordRecognitionRef.current = null;
        }
      };

      rec.onend = () => {
        wakeWordRecognitionRef.current = null;
        if (phaseRef.current === "idle") {
          setTimeout(() => {
            if (phaseRef.current === "idle") {
              startWakeWordListening();
            }
          }, 500);
        }
      };

      wakeWordRecognitionRef.current = rec;
      rec.start();
      // console.log("[WakeWord] Passive listener started...");
    } catch (err) {
      // console.error("[WakeWord] Failed to start:", err);
    }
  }, [activateAssistant]);

  const stopWakeWordListening = useCallback(() => {
    if (wakeWordRecognitionRef.current) {
      try {
        const rec = wakeWordRecognitionRef.current;
        rec.onend = null;
        rec.onresult = null;
        rec.onerror = null;
        rec.stop();
      } catch (e) {}
      wakeWordRecognitionRef.current = null;
    }
  }, []);

  // Background Wake Word listening effect
  useEffect(() => {
    if (phase === "idle") {
      startWakeWordListening();
    } else {
      stopWakeWordListening();
    }

    return () => {
      stopWakeWordListening();
    };
  }, [phase, startWakeWordListening, stopWakeWordListening]);

  //  Auto-start on mount 
  const mountedRef = useRef(false);
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      // Start background passive listening on mount
      if (phase === "idle") {
        startWakeWordListening();
      }
    }

    return () => {
      // Cleanup on unmount
      stopWakeWordListening();
      if (useBrowserSTT && recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) { }
      } else if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        try {
          mediaRecorderRef.current.stop();
        } catch (e) { }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //  Click handler: play siri.mp3, then start listening 
  const handleClick = useCallback(async () => {
    if (phase === "recording") {
      // Stop recording
      if (useBrowserSTT) stopBrowserSTT();
      else stopWhisperSTT();
    } else if (phase === "idle" || phase === "error" || phase === "speaking") {
      await activateAssistant();
    }
  }, [phase, useBrowserSTT, stopBrowserSTT, stopWhisperSTT, activateAssistant]);

  //  Display 
  let statusText = "";
  if (phase === "recording") statusText = "Listening...";
  else if (phase === "processing") statusText = "Thinking...";
  else if (phase === "speaking") statusText = "Speaking...";

  let boxText = responseText;
  if (!boxText && phase === "idle") {
    boxText = 'Ask Navil anything, say "Navil", or type your question below.';
  }

  const isTypingMode = inputText.length > 0;
  const isAuraActive = phase === "speaking" || phase === "processing" || phase === "recording";

  return (
    <div className="flex items-start justify-end gap-4 relative pointer-events-auto group mt-4 mr-4">
      <audio id="siri-audio" src="/music/siri.mp3" preload="auto" className="hidden" />
      <style>{`
        @keyframes siri-aura-pulse {
          0%, 100% { opacity: 0; transform: scale(0.8); }
          50% { opacity: 0.8; transform: scale(1.15); }
        }
        .siri-aura {
          animation: siri-aura-pulse 2s ease-in-out infinite;
        }
        .siri-glass-panel {
          background: rgba(255, 255, 255, 0.4);
          backdrop-filter: blur(25px);
          -webkit-backdrop-filter: blur(25px);
          border: 1px solid rgba(255, 255, 255, 0.5);
          border-radius: 20px;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.1), 0 4px 12px rgba(0, 0, 0, 0.05);
        }
        .dark .siri-glass-panel {
          background: rgba(40, 40, 40, 0.45);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.3), 0 4px 12px rgba(0, 0, 0, 0.1);
        }
      `}</style>

      {/* Box Text (Navil's Response as a Large Glass Panel) */}
      <div
        className={`siri-glass-panel relative z-20 flex flex-col justify-center px-6 py-5 rounded-3xl w-[320px] min-h-[140px] transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${boxText || statusText ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-4 scale-95 pointer-events-none'
          }`}
      >
        {/* Header containing Navil icon and Title */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 rounded-md overflow-hidden bg-transparent flex items-center justify-center">
            <img src="/img/icons/navil.png" className="w-full h-full object-contain" alt="Navil" />
          </div>
          <span className="text-[13px] font-semibold text-black/60 dark:text-white/60 tracking-wide">
            Elvan Navil
          </span>
        </div>

        {/* Content Area */}
        <div
          className="text-[#203060] dark:text-[#a0b0e0] text-[22px] leading-snug font-bold drop-shadow-sm"
          style={{ fontFamily: "'SF Pro Display', 'SF Pro Rounded', 'Segoe UI Variable', sans-serif" }}
        >
          {statusText ? (
            <span className="opacity-70 text-lg italic">{statusText}</span>
          ) : (
            boxText
          )}
        </div>

        {/* Close Button on the Top-Left of the panel */}
        <button
          className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center rounded-full bg-black/10 hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20 text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            setResponseText("");
            setPhase("idle");
          }}
          title="Dismiss"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
        </button>
      </div>

      {/* The Orb Container */}
      <div className="relative w-[180px] h-[180px] flex items-center justify-center flex-shrink-0">

        {/* Environmental FX Aura underneath the orb (themed for Navil Peacock) */}
        <div className="absolute inset-0 flex justify-center items-center pointer-events-none z-0">
          <div
            className={`w-[140px] h-[140px] rounded-full mix-blend-screen transition-all duration-700 blur-[20px] ${isAuraActive ? 'siri-aura' : 'opacity-0 scale-90'}`}
            style={{
              background: "radial-gradient(circle at 50% 50%, rgba(0,242,254,0.85) 0%, rgba(79,172,254,0.7) 40%, rgba(0,0,255,0.3) 70%, rgba(0,0,0,0) 100%)",
              boxShadow: "0 0 55px 25px rgba(0, 242, 254, 0.4), inset 0 0 25px 12px rgba(79, 172, 254, 0.5)"
            }}
          />
        </div>

        {/* The Core: Transparent Audio-Reactive Orb / Peacock Feather */}
        <div
          className="relative z-10 flex justify-center items-center w-[130px] h-[130px] rounded-full cursor-pointer transform hover:scale-105 active:scale-95 transition-transform duration-300"
          onClick={handleClick}
          title="Tap to ask Navil / Stop"
        >
          {phase === "idle" ? (
            /* Navil Peacock Feather SVG Icon with animated glow */
            <svg viewBox="0 0 24 24" className="w-18 h-18 fill-none stroke-[1.5] text-[#00f2fe] drop-shadow-[0_0_20px_rgba(0,242,254,0.8)] animate-pulse transition-opacity duration-300">
              <path d="M12 22C12 22 7 17 7 11.5C7 7 10.5 4 12 2C13.5 4 17 7 17 11.5C17 17 12 22 12 22Z" stroke="url(#peacock-grad)" fill="url(#feather-eye-grad)" />
              <path d="M12 22V10" stroke="url(#peacock-stem-grad)" strokeLinecap="round" />
              <path d="M12 10C12 10 9.5 8 9.5 6C9.5 4 12 4 12 4C12 4 14.5 4 14.5 6C14.5 8 12 10 12 10Z" fill="url(#peacock-inner-grad)" />
              <defs>
                <linearGradient id="peacock-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00f2fe" />
                  <stop offset="50%" stopColor="#4facfe" />
                  <stop offset="100%" stopColor="#0000ff" />
                </linearGradient>
                <linearGradient id="feather-eye-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(0, 242, 254, 0.1)" />
                  <stop offset="60%" stopColor="rgba(79, 172, 254, 0.25)" />
                  <stop offset="100%" stopColor="rgba(0, 128, 255, 0.4)" />
                </linearGradient>
                <linearGradient id="peacock-inner-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f9d423" />
                  <stop offset="50%" stopColor="#ff4e50" />
                  <stop offset="100%" stopColor="#8c00ff" />
                </linearGradient>
                <linearGradient id="peacock-stem-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#00f2fe" />
                  <stop offset="100%" stopColor="#4facfe" />
                </linearGradient>
              </defs>
            </svg>
          ) : (
            <video
              src="/img/ui/siri2.webm"
              autoPlay
              loop
              muted
              playsInline
              className="relative z-10 h-[130px] w-[130px] object-contain transition-opacity duration-300 drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] opacity-100"
            />
          )}
        </div>

        {/* Close app button (appears only on hover of the orb area) */}
        <button
          className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-full bg-black/40 text-white/70 hover:text-white hover:bg-black/80 transition-all opacity-0 group-hover:opacity-100 z-30 shadow-md backdrop-blur-sm"
          onClick={(e) => { e.stopPropagation(); if (closeSiri) closeSiri(); else closeAppById('siri'); }}
          title="Close Navil App completely"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
        </button>
      </div>
    </div>
  );
}
