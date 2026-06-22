import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { FaGithub } from "react-icons/fa";

export default function HistoryPage() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    fetchRepos();
  }, []);

  const fetchRepos = async () => {
    try {
      const res = await api.get("/repos");
      setRepos(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-black text-white overflow-hidden">

      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.25),transparent_50%)]" />

      <div className="relative z-10 h-full flex flex-col">

        {/* Header */}
        <div className="h-20 border-b border-white/10 flex items-center justify-between px-8">

          <div>
            <h1 className="text-3xl font-bold">
              Repository History
            </h1>

            <p className="text-slate-400 text-sm mt-1">
              Open any indexed repository
            </p>
          </div>

          <button
            onClick={() => navigate("/")}
            className="px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 transition"
          >
            New Repository
          </button>

        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">

          {loading ? (
            <div className="flex justify-center items-center h-full">

              <div className="text-center">

                <div className="h-14 w-14 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />

                <p className="mt-5 text-slate-400">
                  Loading repositories...
                </p>

              </div>

            </div>
          ) : repos.length === 0 ? (

            <div className="flex justify-center items-center h-full">

              <div className="text-center">

                <h2 className="text-2xl font-bold">
                  No Repositories Found
                </h2>

                <p className="text-slate-400 mt-3">
                  Analyze your first repository.
                </p>

              </div>

            </div>

          ) : (

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

              {repos.map((repo) => (

                <div
                  key={repo.id}
                  onClick={() =>
                    navigate(`/chat/${repo.id}`)
                  }
                  className="group cursor-pointer rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 hover:border-violet-500 hover:bg-white/10 transition-all"
                >

                  <div className="flex items-center justify-between">

                    <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
                      <FaGithub className="text-2xl text-white" />
                    </div>

                    <span className="text-xs text-slate-500">
                      #{repo.id}
                    </span>

                  </div>

                  <h2 className="mt-5 text-xl font-bold break-words">
                    {repo.repo_name}
                  </h2>

                  <p className="mt-2 text-sm text-slate-400 break-all">
                    {repo.repo_url}
                  </p>

                  <div className="mt-6 flex items-center justify-between">

                    <span className="text-sm text-slate-500">
                      Click to Chat
                    </span>

                    <div className="group-hover:translate-x-1 transition">
                      →
                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

      </div>

    </div>
  );
}