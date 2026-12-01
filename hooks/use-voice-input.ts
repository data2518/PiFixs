"use client"

import { useCallback, useEffect, useRef, useState } from "react"

interface RecognitionResultLike {
  isFinal: boolean
  0: { transcript: string }
}

interface RecognitionEventLike {
  results: ArrayLike<RecognitionResultLike>
}

interface RecognitionLike {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: RecognitionEventLike) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
  start: () => void
  stop: () => void
}

type RecognitionConstructor = new () => RecognitionLike

const LOCALES: Record<string, string> = {
  th: "th-TH",
  en: "en-US",
  vi: "vi-VN",
  zh: "zh-CN",
  fil: "fil-PH",
  id: "id-ID",
  ar: "ar-SA",
  hi: "hi-IN",
  ru: "ru-RU",
}

function getRecognition(): RecognitionConstructor | null {
  if (typeof window === "undefined") return null
  const w = window as unknown as {
    SpeechRecognition?: RecognitionConstructor
    webkitSpeechRecognition?: RecognitionConstructor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function useVoiceInput(language: string, onTranscript: (text: string) => void) {
  const [supported, setSupported] = useState(false)
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef<RecognitionLike | null>(null)
  const onTranscriptRef = useRef(onTranscript)

  useEffect(() => {
    onTranscriptRef.current = onTranscript
  }, [onTranscript])

  useEffect(() => {
    setSupported(getRecognition() !== null)
    return () => recognitionRef.current?.stop()
  }, [])

  const toggle = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      return
    }
    const Recognition = getRecognition()
    if (!Recognition) return
    const recognition = new Recognition()
    recognition.lang = LOCALES[language] ?? "en-US"
    recognition.interimResults = true
    recognition.continuous = false
    recognition.onresult = (event) => {
      let text = ""
      for (let i = 0; i < event.results.length; i++) text += event.results[i][0].transcript
      onTranscriptRef.current(text.trim())
    }
    const finish = () => {
      recognitionRef.current = null
      setListening(false)
    }
    recognition.onend = finish
    recognition.onerror = finish
    recognitionRef.current = recognition
    setListening(true)
    try {
      recognition.start()
    } catch {
      finish()
    }
  }, [language])

  return { supported, listening, toggle }
}
