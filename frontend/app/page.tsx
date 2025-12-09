'use client';

import { useState, useEffect, useRef } from 'react';

export default function Home() {
  const [messages, setMessages] = useState<{ role: 'user' | 'agent', text: string }[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        handleUserMessage(transcript);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      // Try to find a good voice
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Samantha'));
      if (preferredVoice) utterance.voice = preferredVoice;

      utterance.pitch = 1.1; // Slightly higher pitch for excitement
      utterance.rate = 1.1; // Slightly faster

      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleUserMessage = async (text: string) => {
    setMessages(prev => [...prev, { role: 'user', text }]);
    setIsProcessing(true);

    try {
      const res = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'agent', text: data.response }]);
      speak(data.response);
    } catch (error) {
      console.error(error);
      const errorMsg = "Oops! I couldn't connect to my brain.";
      setMessages(prev => [...prev, { role: 'agent', text: errorMsg }]);
      speak(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.start();
        setIsListening(true);
      } else {
        alert("Speech recognition not supported in this browser.");
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('file', file);

      setIsProcessing(true);
      try {
        const res = await fetch('http://localhost:8000/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        setMessages(prev => [...prev, { role: 'agent', text: data.message }]);
        speak(data.message);
      } catch (error) {
        console.error(error);
        alert("Upload failed.");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-4 md:p-24 overflow-hidden relative">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

      <div className="z-10 w-full max-w-4xl flex flex-col items-center gap-8">
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-violet-500 drop-shadow-lg">
          MyVoicePal 🎙️
        </h1>

        {/* Chat Area */}
        <div className="glass-panel w-full h-[60vh] overflow-y-auto p-6 flex flex-col gap-4 scroll-smooth">
          {messages.length === 0 && (
            <div className="text-center text-gray-200 mt-20">
              <p className="text-2xl mb-2">👋 Hi there!</p>
              <p className="text-lg">Upload a PDF and let's have a fun chat! 🚀</p>
            </div>
          )}
          {messages.map((msg, idx) => (
            <div key={idx} className={`w-full flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-4 text-white shadow-lg ${msg.role === 'user' ? 'message-user' : 'message-agent'}`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isProcessing && <div className="text-white text-center animate-pulse">Thinking... 🧠</div>}
        </div>

        {/* Controls */}
        <div className="flex gap-6 items-center">

          {/* Upload Button */}
          <label className="cursor-pointer bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-6 rounded-full transition-all border border-white/30 flex items-center gap-2 backdrop-blur-md hover:scale-105">
            📄 Upload PDF
            <input type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} />
          </label>

          {/* Mic Button */}
          <button
            onClick={toggleListening}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl ${isListening ? 'bg-red-500 animate-pulse-ring' : 'bg-gradient-to-r from-pink-500 to-violet-500 hover:scale-110 hover:rotate-3'}`}
          >
            {isListening ? (
              <span className="text-4xl">⏹️</span>
            ) : (
              <span className="text-4xl">🎤</span>
            )}
          </button>
        </div>

        {/* Status Text */}
        <div className="h-8 text-white/70 font-mono text-sm tracking-widest uppercase">
          {isListening ? "Listening..." : isSpeaking ? "Speaking..." : "Ready to chat"}
        </div>
      </div>
    </main>
  );
}
