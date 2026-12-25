"use client";

import { useEffect, useState } from "react";
import {
  ComfortLevel,
  InterviewReport,
  ResumeProfile,
  SavedSession,
  TranscriptTurn,
} from "@/types/interview";
import ComfortSlider from "@/components/ComfortSlider";
import CameraPreview from "@/components/CameraPreview";
import VoiceRecorder from "@/components/VoiceRecorder";
import ProgressChart from "@/components/ProgressChart";

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<ResumeProfile | null>(null);
  const [comfortLevel, setComfortLevel] = useState<ComfortLevel>(1);
  const [currentQuestion, setCurrentQuestion] = useState(
    "Tell me about one of the projects on your resume and why you chose its tech stack."
  );
  const [userAnswer, setUserAnswer] = useState("");
  const [followUpCount, setFollowUpCount] = useState(0);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [betterAnswer, setBetterAnswer] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptTurn[]>([]);
  const [report, setReport] = useState<InterviewReport | null>(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [sessions, setSessions] = useState<SavedSession[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speakQuestion = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.94;
    utterance.lang = "en-US";
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const fetchSessions = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/interview/sessions`
      );
      const json = await res.json();
      if (res.ok) setSessions(json.data || []);
    } catch (err) {
      console.error("Could not load session history", err);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/resume/parse`,
        {
          method: "POST",
          body: formData,
        }
      );

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to parse resume");

      setProfile(json.data);
      setReport(null);
      setTranscript([]);
      setAiNote(null);
      setBetterAnswer(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!profile || !userAnswer.trim()) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/interview/turn`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resumeProfile: profile,
            currentQuestion,
            userAnswer,
            followUpCount,
          }),
        }
      );

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to get AI response");

      setAiNote(json.data.aiObservation);
      setBetterAnswer(json.data.betterAnswer);
      setTranscript((prev) => [
        ...prev,
        {
          question: currentQuestion,
          userAnswer,
          aiObservation: json.data.aiObservation,
          betterAnswer: json.data.betterAnswer,
        },
      ]);
      setCurrentQuestion(json.data.reply);
      setFollowUpCount(
        json.data.action === "FOLLOW_UP" ? followUpCount + 1 : 0
      );
      setUserAnswer("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndInterview = async () => {
    if (!profile || transcript.length === 0) return;
    setGeneratingReport(true);
    setError(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/interview/report`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resumeProfile: profile,
            transcript,
            comfortLevel,
          }),
        }
      );

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate report");

      setReport(json.data);
      fetchSessions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleResetSession = () => {
    setTranscript([]);
    setAiNote(null);
    setBetterAnswer(null);
    setReport(null);
    setUserAnswer("");
    setFollowUpCount(0);
    setCurrentQuestion(
      "Tell me about one of the projects on your resume and why you chose its tech stack."
    );
  };

  const wordCount = userAnswer.trim()
    ? userAnswer.trim().split(/\s+/).length
    : 0;

  return (
    <main className="min-h-screen bg-[#F7F5F0] px-5 py-10 text-[#2B2E2C] sm:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Hero Header */}
        <header className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D4DFD9] bg-[#EDF2EF] px-3 py-1 text-xs font-medium text-[#4A6B5D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4A6B5D]" />
              Calm Space · Low-Pressure Practice
            </span>

            {/* Subtle 3-Step Journey Indicator */}
            <div className="flex items-center gap-2 text-xs text-[#6E726E]">
              <span
                className={`rounded-full px-2.5 py-0.5 font-medium ${
                  profile
                    ? "bg-[#4A6B5D] text-white"
                    : "bg-[#E5E0D5]/70 text-[#2B2E2C]"
                }`}
              >
                1. Resume
              </span>
              <span>→</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-medium ${
                  transcript.length > 0
                    ? "bg-[#4A6B5D] text-white"
                    : profile
                      ? "bg-[#EDF2EF] text-[#4A6B5D]"
                      : "bg-[#E5E0D5]/50"
                }`}
              >
                2. Practice
              </span>
              <span>→</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-medium ${
                  report ? "bg-[#4A6B5D] text-white" : "bg-[#E5E0D5]/50"
                }`}
              >
                3. Report
              </span>
            </div>
          </div>

          <div>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-[#2B2E2C] sm:text-4xl">
              Interview Coach
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6E726E] sm:text-base">
              Upload your resume, choose how much camera you feel ready for, and
              practice organizing your thoughts with gentle, structured feedback.
            </p>
          </div>

          {/* Soft Portfolio-Style Divider */}
          <div className="flex items-center gap-4 pt-1">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D5CEC0] to-[#D5CEC0]" />
            <span className="font-serif text-xs italic text-[#8C908C]">
              take it slow · one thought at a time
            </span>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D5CEC0] to-[#D5CEC0]" />
          </div>
        </header>

        {/* Resume Upload Bar */}
        <form
          onSubmit={handleUpload}
          className="flex flex-col gap-4 rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#6E726E]">
              Resume PDF
            </label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-sm text-[#6E726E] file:mr-4 file:rounded-lg file:border-0 file:bg-[#EDF2EF] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#4A6B5D] hover:file:bg-[#DDE7E1]"
            />
          </div>
          <button
            type="submit"
            disabled={!file || loading}
            className="rounded-xl bg-[#4A6B5D] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3C584C] disabled:opacity-50"
          >
            {loading ? "Analyzing Resume..." : "Parse Resume"}
          </button>
        </form>

        {error && (
          <div className="rounded-xl border border-[#E8C5BA] bg-[#FAF1EE] px-4 py-3 text-sm text-[#9A4E36]">
            {error}
          </div>
        )}

        {/* Camera Comfort & Preview */}
        <div className="grid gap-5 md:grid-cols-2">
          <ComfortSlider level={comfortLevel} onChange={setComfortLevel} />
          <CameraPreview level={comfortLevel} />
        </div>

        {/* Active Practice Card */}
        {profile && (
          <section className="space-y-6 rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E0D5]/80 pb-4">
              <div>
                <h2 className="font-serif text-xl font-medium text-[#2B2E2C]">
                  {profile.candidateName}
                </h2>
                <p className="text-sm font-medium text-[#4A6B5D]">
                  {profile.targetRole}
                </p>
              </div>
              {transcript.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetSession}
                  className="rounded-lg border border-[#E5E0D5] px-3 py-1.5 text-xs font-medium text-[#6E726E] transition hover:bg-[#F7F5F0]"
                >
                  Start Fresh Session
                </button>
              )}
            </div>

            {/* Suggested Topics as Calm Pills */}
            <div>
              <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#6E726E]">
                Focus Areas from Your Resume
              </h3>
              <div className="flex flex-wrap gap-2">
                {profile.suggestedInterviewTopics.map((topic, idx) => (
                  <span
                    key={idx}
                    className="rounded-full border border-[#E5E0D5] bg-[#F7F5F0] px-3 py-1 text-xs text-[#4A4E4B]"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            {/* Live Question & Answer Area */}
            <div className="space-y-4 rounded-xl border border-[#E5E0D5] bg-[#FCFBFA] p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4A6B5D]">
                  Interviewer Question
                </p>
                <button
                  type="button"
                  onClick={() => speakQuestion(currentQuestion)}
                  className="rounded-lg border border-[#D4DFD9] bg-[#EDF2EF] px-3 py-1 text-xs font-medium text-[#4A6B5D] transition hover:bg-[#DDE7E1]"
                >
                  {isSpeaking ? "Speaking..." : "🔊 Listen"}
                </button>
              </div>

              <p className="text-base font-medium leading-relaxed text-[#2B2E2C]">
                {currentQuestion}
              </p>

              {aiNote && (
                <div className="rounded-xl border border-[#D4DFD9] bg-[#EDF2EF] p-3.5 text-sm text-[#2F4A3E]">
                  <span className="font-semibold">Thinking Pattern Note:</span>{" "}
                  {aiNote}
                </div>
              )}

              {betterAnswer && (
                <div className="rounded-xl border border-[#E2D6C5] bg-[#F9F4EC] p-3.5 text-sm text-[#534636]">
                  <span className="font-semibold">A Clearer Way to Say It:</span>
                  <p className="mt-1 leading-relaxed">{betterAnswer}</p>
                </div>
              )}

              <div className="space-y-1.5 pt-2">
                <textarea
                  rows={4}
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Take a breath. Start with your main point in one sentence, then add the 'why'..."
                  className="w-full rounded-xl border border-[#DCD6C8] bg-white p-3.5 text-sm leading-relaxed text-[#2B2E2C] placeholder:text-[#9A9E9A] focus:border-[#4A6B5D] focus:outline-none focus:ring-2 focus:ring-[#4A6B5D]/15"
                />
                <div className="flex items-center justify-between text-[11px] text-[#8C908C]">
                  <span>Type freely or use the mic below — no timer pressure.</span>
                  <span>{wordCount} {wordCount === 1 ? "word" : "words"}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <VoiceRecorder onTranscript={setUserAnswer} />
                <button
                  type="button"
                  onClick={handleSubmitAnswer}
                  disabled={submitting || !userAnswer.trim()}
                  className="rounded-xl bg-[#4A6B5D] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#3C584C] disabled:opacity-50"
                >
                  {submitting ? "Thinking..." : "Submit Answer"}
                </button>
                <button
                  type="button"
                  onClick={handleEndInterview}
                  disabled={generatingReport || transcript.length === 0}
                  className="rounded-xl border border-[#DCD6C8] bg-white px-4 py-2 text-sm font-semibold text-[#4A4E4B] transition hover:bg-[#F7F5F0] disabled:opacity-50"
                >
                  {generatingReport
                    ? "Generating Report..."
                    : `End & Get Report (${transcript.length})`}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Analysis Report */}
        {report && (
          <section className="space-y-6 rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D5] pb-5">
              <div className="max-w-lg">
                <h2 className="font-serif text-2xl font-medium text-[#2B2E2C]">
                  Interview Analysis Report
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6E726E]">
                  {report.summary}
                </p>
              </div>
              <div className="flex gap-2.5 text-center">
                <div className="rounded-xl border border-[#D4DFD9] bg-[#EDF2EF] px-4 py-2.5">
                  <p className="text-[11px] font-medium text-[#4A6B5D]">
                    Overall
                  </p>
                  <p className="text-xl font-bold text-[#2F4A3E]">
                    {report.overallScore}/10
                  </p>
                </div>
                <div className="rounded-xl border border-[#E8D5CD] bg-[#FAF3F0] px-4 py-2.5">
                  <p className="text-[11px] font-medium text-[#A46049]">
                    Clarity
                  </p>
                  <p className="text-xl font-bold text-[#7A4432]">
                    {report.clarityScore}/10
                  </p>
                </div>
                <div className="rounded-xl border border-[#D2DCE2] bg-[#F1F5F7] px-4 py-2.5">
                  <p className="text-[11px] font-medium text-[#526978]">
                    Structure
                  </p>
                  <p className="text-xl font-bold text-[#384B57]">
                    {report.structureScore}/10
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#D4DFD9] bg-[#EDF2EF]/70 p-4">
                <h3 className="text-sm font-semibold text-[#2F4A3E]">
                  Strengths
                </h3>
                <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-[#3F5249]">
                  {report.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#E8D5CD] bg-[#FAF3F0] p-4">
                <h3 className="text-sm font-semibold text-[#7A4432]">
                  Areas to Watch
                </h3>
                <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-[#6E493C]">
                  {report.weaknesses.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h3 className="mb-2.5 text-sm font-semibold text-[#2B2E2C]">
                Where Improvement Is Needed
              </h3>
              <div className="space-y-2">
                {report.improvementsNeeded.map((item, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-[#E5DCCB] bg-[#FBF7F0] p-3.5 text-sm"
                  >
                    <span className="font-semibold text-[#614E32]">
                      {item.area}:
                    </span>{" "}
                    <span className="text-[#6E5C42]">{item.actionStep}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2.5 text-sm font-semibold text-[#2B2E2C]">
                Side-by-Side Answer Rewrites
              </h3>
              <div className="space-y-3">
                {report.betterVersions.map((bv, i) => (
                  <div
                    key={i}
                    className="space-y-2.5 rounded-xl border border-[#E5E0D5] bg-[#FCFBFA] p-4 text-sm"
                  >
                    <p className="font-semibold text-[#2B2E2C]">{bv.question}</p>
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="rounded-lg border border-[#E5E0D5] bg-white p-3">
                        <p className="text-xs font-semibold text-[#6E726E]">
                          Your Answer
                        </p>
                        <p className="mt-1 text-[#4A4E4B]">{bv.original}</p>
                      </div>
                      <div className="rounded-lg border border-[#D4DFD9] bg-[#EDF2EF]/60 p-3">
                        <p className="text-xs font-semibold text-[#4A6B5D]">
                          Improved Version
                        </p>
                        <p className="mt-1 text-[#2F4A3E]">{bv.improved}</p>
                      </div>
                    </div>
                    <p className="text-xs text-[#6E726E]">
                      Why this is stronger: {bv.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Progress Chart & History */}
        {sessions.length > 0 && (
          <div className="space-y-6">
            <ProgressChart sessions={sessions} />

            <section className="rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-sm">
              <h2 className="font-serif mb-4 text-lg font-medium text-[#2B2E2C]">
                Recent Practice History
              </h2>
              <div className="space-y-2">
                {sessions.map((s) => (
                  <div
                    key={s._id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E0D5]/80 bg-[#F7F5F0]/70 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#2B2E2C]">
                        {s.targetRole}
                      </p>
                      <p className="text-xs text-[#6E726E]">
                        {new Date(s.createdAt).toLocaleDateString()} · Cam Level{" "}
                        {s.comfortLevel}
                      </p>
                    </div>
                    <div className="flex gap-3 text-xs font-semibold sm:text-sm">
                      <span className="text-[#4A6B5D]">
                        Overall: {s.report?.overallScore}/10
                      </span>
                      <span className="text-[#C27D63]">
                        Clarity: {s.report?.clarityScore}/10
                      </span>
                      <span className="text-[#6C8494]">
                        Structure: {s.report?.structureScore}/10
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
        <footer className="pt-4 text-center">
          <p className="font-serif text-xs italic text-[#8C908C]">
            built for calm practice · nothing is recorded or shared
          </p>
        </footer>
      </div>
    </main>
  );
}