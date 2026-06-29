import React, { useState } from "react";
import { Languages, Copy, Check, Loader2, ArrowRight, AlertCircle } from "lucide-react";
const RAPIDAPI_KEY = "8445739e38msh550e1b9146cfc9ap18f664jsnd60af145f847";
const RAPIDAPI_HOST = "google-translate1.p.rapidapi.com";
const LANGUAGES = [
  { code: "hi", label: "Hindi" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "pt", label: "Portuguese" },
  { code: "ru", label: "Russian" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "zh", label: "Chinese (Simplified)" },
  { code: "ar", label: "Arabic" },
  { code: "bn", label: "Bengali" },
  { code: "ta", label: "Tamil" },
  { code: "te", label: "Telugu" },
  { code: "tr", label: "Turkish" },
  { code: "nl", label: "Dutch" },
];

const CHAR_LIMIT = 500;

async function translateText(text, targetLang) {
  const response = await fetch(
    `https://${RAPIDAPI_HOST}/language/translate/v2`,
    {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        "Accept-Encoding": "application/gzip",
        "X-RapidAPI-Key": RAPIDAPI_KEY,
        "X-RapidAPI-Host": RAPIDAPI_HOST,
      },
      body: new URLSearchParams({
        q: text,
        target: targetLang,
        source: "en",
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();

  // Response shape from the Google Translate API on RapidAPI:
  // { data: { translations: [ { translatedText: "..." } ] } }
  const translated = data?.data?.translations?.[0]?.translatedText;

  if (!translated) {
    throw new Error("Unexpected response format from translation API");
  }

  return translated;
}

export default function TextTranslator() {
  const [inputText, setInputText] = useState("");
  const [targetLang, setTargetLang] = useState("hi");
  const [translatedText, setTranslatedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleTranslate = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      setError("Type something in English first.");
      return;
    }

    if (RAPIDAPI_KEY === "YOUR_RAPIDAPI_KEY_HERE") {
      setError(
        "Add your RapidAPI key to RAPIDAPI_KEY in the code to enable translation."
      );
      return;
    }

    setError("");
    setLoading(true);
    setTranslatedText("");

    try {
      const result = await translateText(trimmed, targetLang);
      setTranslatedText(result);
    } catch (err) {
      setError(
        "Couldn't translate that. Check your API key, RapidAPI subscription, and connection, then try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access can fail silently in some environments; ignore.
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      handleTranslate();
    }
  };

  const selectedLabel =
    LANGUAGES.find((l) => l.code === targetLang)?.label ?? "your language";

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Languages size={24} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            English Text Translator
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Type in English, pick a language, and translate instantly.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          {/* Input */}
          <label
            htmlFor="source-text"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            English text
          </label>
          <textarea
            id="source-text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value.slice(0, CHAR_LIMIT))}
            onKeyDown={handleKeyDown}
            placeholder="e.g. Where is the nearest train station?"
            rows={5}
            className="w-full resize-none rounded-xl border border-slate-300 p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <div className="mt-1 flex justify-end text-xs text-slate-400">
            {inputText.length}/{CHAR_LIMIT}
          </div>

          {/* Controls */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <label
                htmlFor="target-lang"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Translate to
              </label>
              <select
                id="target-lang"
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleTranslate}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:mt-6"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Translating...
                </>
              ) : (
                <>
                  Translate
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Output */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                {selectedLabel} translation
              </span>
              {translatedText && (
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  {copied ? (
                    <>
                      <Check size={14} /> Copied
                    </>
                  ) : (
                    <>
                      <Copy size={14} /> Copy
                    </>
                  )}
                </button>
              )}
            </div>
            <div className="min-h-[100px] rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">
              {translatedText ? (
                translatedText
              ) : (
                <span className="text-slate-400">
                  Your translation will appear here.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Setup note */}
        <p className="mt-6 text-center text-xs text-slate-400">
          Powered by a translation API on RapidAPI. Add your RapidAPI key to
          the <code className="rounded bg-slate-100 px-1 py-0.5">RAPIDAPI_KEY</code>{" "}
          constant to enable live translations.
        </p>
      </div>
    </div>
  );
}
