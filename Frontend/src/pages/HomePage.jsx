import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { FaGithub } from "react-icons/fa";
import { Bot } from "lucide-react";

export default function HomePage() {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!repoUrl.trim()) return;

    try {
      setLoading(true);
      setStep("Cloning Repository...");

      const cloneRes = await api.post("/url", {
        repo_url: repoUrl,
      });

      const repoId = cloneRes.data.repoId;

      if (cloneRes.data.alreadyExists) {
        setStep("Repository Already Indexed");

        setTimeout(() => {
          navigate(`/chat/${repoId}`);
        }, 1000);

        return;
      }

      setStep("Reading Files...");

      await new Promise((r) =>
        setTimeout(r, 800)
      );

      setStep("Creating Embeddings...");

      await api.post(`/index/${repoId}`);

      setStep("Repository Ready");

      setTimeout(() => {
        navigate(`/chat/${repoId}`);
      }, 1000);
    } catch (err) {
      console.log(err);

      alert(
        err?.response?.data?.message ||
          "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-black text-white relative">
      <div className="absolute top-0 left-0 w-full h-20 border-b border-white/10 flex items-center justify-between px-10 z-20">

  <div className="flex items-center gap-3">
    <FaGithub className="text-3xl" />
    <h1 className="text-xl font-bold">
      GitHub AI
    </h1>
  </div>

  <button
    onClick={() => navigate("/history")}
    className="px-5 py-2 rounded-xl border border-white/10 hover:bg-white/5"
  >
    History
  </button>

</div>

      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.35),transparent_50%)]" />

      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />

      <div className="relative z-10 h-full flex items-center justify-center px-6">

        <div className="w-full max-w-5xl">

          {/* Logo */}
          <div className="text-center">

            <div className="relative mx-auto h-20 w-20 rounded-3xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
  <FaGithub className="text-4xl text-white" />
  <Bot
    size={16}
    className="absolute -bottom-1 -right-1 bg-black rounded-full p-0.5"
  />
</div>

            <h1 className="mt-8 text-7xl font-extrabold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              GitHub AI
            </h1>

            <p className="mt-5 text-slate-400 text-xl">
              Chat with any GitHub repository using
              Gemini AI + RAG
            </p>
          </div>

          {/* Main Card */}
          <div className="mt-12 bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8">

            <div className="flex flex-col md:flex-row gap-4">

              <input
                value={repoUrl}
                onChange={(e) =>
                  setRepoUrl(e.target.value)
                }
                placeholder="https://github.com/user/repository"
                className="flex-1 h-16 rounded-2xl bg-black/40 border border-white/10 px-6 outline-none text-lg"
              />

              <button
                onClick={handleSubmit}
                className="h-16 px-10 rounded-2xl bg-violet-600 hover:bg-violet-700 font-semibold transition"
              >
                Analyze Repo
              </button>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">

              <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm">
                Gemini AI
              </span>

              <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm">
                PostgreSQL
              </span>

              <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm">
                RAG
              </span>

              <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm">
                Vector Search
              </span>
            </div>
          </div>

          {/* Bottom Stats */}
          <div className="grid grid-cols-3 gap-4 mt-8">

            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
              <h3 className="text-3xl font-bold">
                AI
              </h3>
              <p className="text-slate-400 text-sm">
                Powered
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
              <h3 className="text-3xl font-bold">
                Fast
              </h3>
              <p className="text-slate-400 text-sm">
                Search
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
              <h3 className="text-3xl font-bold">
                Smart
              </h3>
              <p className="text-slate-400 text-sm">
                Answers
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* Loader */}
      {loading && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50">

          <div className="text-center">

            <div className="h-20 w-20 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />

            <h2 className="mt-8 text-2xl font-bold">
              {step}
            </h2>

            <p className="text-slate-400 mt-3">
              Please wait...
            </p>

          </div>

        </div>
      )}
    </div>
  );
}