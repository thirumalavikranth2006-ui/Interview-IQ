"use client";
import { useState } from "react";
import { QUESTIONS } from "./questions";

const QUESTION_GROUPS = QUESTIONS.reduce((groups, question) => {
  let group = groups.find((item) => item.category === question.category);
  if (!group) {
    group = { category: question.category, questions: [] };
    groups.push(group);
  }
  group.questions.push(question);
  return groups;
}, []);

export default function Home() {
  const [question, setQuestion] = useState(QUESTIONS[0]);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;

  function handleRandomQuestion() {
    const alternatives = QUESTIONS.filter((item) => item !== question);
    setQuestion(alternatives[Math.floor(Math.random() * alternatives.length)]);
    setAnswer("");
    setResult(null);
    setError("");
  }

  async function handleSubmit() {
    setError("");
    setResult(null);
    if (!answer.trim()) {
      setError("Please type your answer first.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.text, answer }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Something went wrong.");
      else setResult(data);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="practice-shell" id="top">
      <header className="simple-topbar">
        <a className="simple-brand" href="#top" aria-label="InterviewIQ home">
          <span className="simple-brand-mark">IQ</span>
          <span className="simple-brand-name">Interview<span>IQ</span></span>
        </a>
        <span className="simple-count">{QUESTIONS.length} QUESTIONS</span>
      </header>

      <section className="simple-intro">
        <p className="simple-eyebrow">COMMUNICATION PRACTICE</p>
        <h1>Build confidence, one answer at a time.</h1>
        <p>Choose a prompt, write your response, and get focused feedback.</p>
      </section>

      <section className="simple-question-panel" aria-labelledby="question-heading">
        <div className="simple-section-heading">
          <div>
            <p className="simple-section-label">YOUR QUESTION</p>
            <h2 id="question-heading">Pick a prompt to practice</h2>
          </div>
          <span className="simple-question-number">
            {String(QUESTIONS.indexOf(question) + 1).padStart(2, "0")} / {QUESTIONS.length}
          </span>
        </div>
        <p className="simple-category">{question.category}</p>
        <div className="simple-controls">
          <select
            className="simple-select"
            aria-label="Choose a communication question"
            value={question.text}
            onChange={(event) => {
              const selected = QUESTIONS.find((item) => item.text === event.target.value);
              setQuestion(selected);
              setAnswer("");
              setResult(null);
              setError("");
            }}
          >
            {QUESTION_GROUPS.map((group) => (
              <optgroup key={group.category} label={group.category}>
                {group.questions.map((item) => (
                  <option key={item.text} value={item.text}>{item.text}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <button
            type="button"
            onClick={handleRandomQuestion}
            disabled={loading}
            className="simple-random"
          >
            <span aria-hidden="true">↻</span> Random
          </button>
        </div>
      </section>

      <section className="simple-answer-panel" aria-labelledby="answer-heading">
        <div className="simple-section-heading simple-answer-heading">
          <div>
            <p className="simple-section-label">YOUR RESPONSE</p>
            <h2 id="answer-heading">Write your answer</h2>
          </div>
          <span className="simple-word-count">{wordCount} words</span>
        </div>
        <textarea
          aria-label="Your answer"
          className="simple-answer-input"
          placeholder="Type your answer here..."
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
        />
        <div className="simple-actions">
          <span className="simple-hint">Your response stays on this device.</span>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="simple-submit"
          >
            {loading ? "Analyzing..." : "Get feedback"}
            {!loading && <span aria-hidden="true">↗</span>}
          </button>
        </div>
      </section>

      {error && (
        <p className="simple-error" role="alert">
          {error}
        </p>
      )}

      {result && (
        <section className="simple-result" aria-live="polite">
          <div className="simple-result-heading">
            <div>
              <p className="panel-label">YOUR FEEDBACK</p>
              <h2>One step stronger.</h2>
            </div>
            <div className="simple-score">
              <span>SCORE</span>
              <strong>{result.score}</strong>
              <span>/ 10</span>
            </div>
          </div>
          <div className="simple-result-grid">
            <div className="simple-result-section simple-feedback-section">
              <h3>What is working</h3>
              <ul>
                {result.feedback.map((item, index) => (
                  <li key={`${index}-${item}`}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="simple-result-section simple-filler-section">
              <h3>Filler and vague words</h3>
              <p>
                {result.filler_words.length
                  ? result.filler_words.join(", ")
                  : "None detected"}
              </p>
            </div>
            <div className="simple-result-section simple-improved-section">
              <h3>A stronger version</h3>
              <p>{result.improved_answer}</p>
            </div>
          </div>
        </section>
      )}

      <footer className="page-footer">
        <span>INTERVIEWIQ</span>
        <span>ONE QUESTION AT A TIME</span>
      </footer>
    </main>
  );
}