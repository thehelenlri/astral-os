import { useEffect, useState } from "react";

const memory = new Map<string, string>();
const pending = new Map<string, Promise<string>>();

async function translatePart(text: string): Promise<string> {
  const url =
    "https://api.mymemory.translated.net/get?langpair=en|fa&q=" +
    encodeURIComponent(text);

  const response = await fetch(url, {
    signal: AbortSignal.timeout(15000)
  });

  if (!response.ok) throw new Error("Translation unavailable");

  const data = await response.json();

  if (Number(data.responseStatus) !== 200) {
    throw new Error("Translation limit");
  }

  const result = data.responseData?.translatedText;

  if (!result) throw new Error("Empty translation");

  return result;
}

async function translate(text: string): Promise<string> {
  if (!text.trim()) return text;

  const key = "astral-fa-v43:" + text;

  if (memory.has(key)) return memory.get(key)!;

  try {
    const saved = localStorage.getItem(key);
    if (saved) return saved;
  } catch {}

  const existing = pending.get(key);
  if (existing) return existing;

  const task = (async () => {
    const parts = text.match(/[\s\S]{1,350}(?:\s|$)|[\s\S]{1,350}/g) || [text];
    const output: string[] = [];

    for (const part of parts) {
      output.push(await translatePart(part));
    }

    const result = output.join(" ");

    memory.set(key, result);

    try {
      localStorage.setItem(key, result);
    } catch {}

    return result;
  })();

  pending.set(key, task);

  try {
    return await task;
  } finally {
    pending.delete(key);
  }
}

export function usePersianText(text: string, fa: boolean) {
  const [result, setResult] = useState({
    source: "",
    value: "",
    status: "loading"
  });

  useEffect(() => {
    if (!fa || !text) return;

    let active = true;

    translate(text)
      .then(value => {
        if (active) {
          setResult({source: text, value, status: "ready"});
        }
      })
      .catch(() => {
        if (active) {
          setResult({
            source: text,
            value: text,
            status: "failed"
          });
        }
      });

    return () => { active = false; };
  }, [text, fa]);

  if (!fa || !text) return text;

  if (result.source !== text) {
    return "در حال ترجمه متن علمی...";
  }

  if (result.status === "failed") {
    return "ترجمه فعلاً در دسترس نیست.\n" + text;
  }

  return result.value;
}