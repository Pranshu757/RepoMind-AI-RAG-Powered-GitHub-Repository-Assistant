import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Code2 } from "lucide-react";

export default function ChatPage() {
  const { id } = useParams();

  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "👋 Repository ready. Ask me anything about the codebase.",
    },
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const handleAsk = async () => {
    if (!question.trim()) return;

    const currentQuestion = question;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: currentQuestion,
      },
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const res = await api.post(`/ask/${id}`, {
        question: currentQuestion,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.data.answer,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err?.response?.data?.message ||
            "Something went wrong.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-black text-white overflow-hidden flex">

      {/* Sidebar */}
      <div className="hidden md:flex w-72 border-r border-white/10 bg-white/[0.03] backdrop-blur-xl flex-col">

        <div className="p-6 border-b border-white/10">

          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
              <Code2 className="h-6 w-6 text-white" />
            </div>

            <div>
              <h2 className="font-bold text-lg">
                GitHub AI
              </h2>

              <p className="text-xs text-slate-400">
                Repository Assistant
              </p>
            </div>
          </div>

        </div>

        <div className="p-5">

          <div className="rounded-2xl bg-white/5 border border-white/10 p-4">

            <p className="text-xs text-slate-400">
              Repository ID
            </p>

            <h3 className="text-xl font-bold mt-1">
              #{id}
            </h3>

          </div>

        </div>

        <div className="mt-auto p-5">

          <div className="rounded-2xl bg-white/5 border border-white/10 p-4">

            <p className="text-sm text-slate-400">
              Gemini AI
            </p>

            <p className="text-sm text-slate-400">
              PostgreSQL
            </p>

            <p className="text-sm text-slate-400">
              Vector Search
            </p>

          </div>

        </div>

      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col">

        {/* Header */}
        <div className="h-16 border-b border-white/10 flex items-center px-6 backdrop-blur-xl">

          <h1 className="font-semibold text-lg">
            Repository Chat
          </h1>

        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-8">

          <div className="max-w-5xl mx-auto space-y-6">

            {messages.map((msg, index) => (

              <div
                key={index}
                className={`flex ${msg.role === "user"
                  ? "justify-end"
                  : "justify-start"
                  }`}
              >

                <div
                  className={`max-w-3xl rounded-3xl px-6 py-4 whitespace-pre-wrap leading-relaxed ${msg.role === "user"
                    ? "bg-violet-600"
                    : "bg-white/5 border border-white/10"
                    }`}
                >
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>

              </div>
            ))}

            {loading && (

              <div className="flex justify-start">

                <div className="bg-white/5 border border-white/10 rounded-3xl px-6 py-5">

                  <div className="flex gap-2">

                    <div className="h-2 w-2 rounded-full bg-white animate-bounce" />

                    <div className="h-2 w-2 rounded-full bg-white animate-bounce delay-100" />

                    <div className="h-2 w-2 rounded-full bg-white animate-bounce delay-200" />

                  </div>

                </div>

              </div>
            )}

            <div ref={bottomRef} />

          </div>

        </div>

        {/* Input */}
        <div className="border-t border-white/10 p-5">

          <div className="max-w-5xl mx-auto flex gap-3">

            <input
              value={question}
              onChange={(e) =>
                setQuestion(e.target.value)
              }
              placeholder="Ask anything about the repository..."
              className="flex-1 h-14 rounded-2xl bg-white/5 border border-white/10 px-5 outline-none"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleAsk();
                }
              }}
            />

            <button
              onClick={handleAsk}
              disabled={loading}
              className="h-14 px-8 rounded-2xl bg-violet-600 hover:bg-violet-700 transition font-medium"
            >
              Send
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}


