import { useEffect, useState } from "react";
import api from "../api/api";

function Comments({ postId }) {
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");

  useEffect(() => {
    async function load() {
      const r = await api.get(`/comments/${postId}`);
      setComments(r.data);
    }
    load();
  }, [postId]);

  async function submit(e) {
    e.preventDefault();
    if (!content.trim()) return;
    await api.post(`/comments/${postId}`, { content });
    setContent("");
    const r = await api.get(`/comments/${postId}`);
    setComments(r.data);
  }

  const map = {};
  const roots = [];
  comments.forEach((c) => (map[c._id] = { ...c, children: [] }));
  comments.forEach((c) => (c.parentId ? map[c.parentId]?.children.push(map[c._id]) : roots.push(map[c._id])));

  const Node = ({ n, depth = 0 }) => (
    <div style={{ marginLeft: depth * 16 }} className="mt-2 p-3 border rounded-xl bg-white shadow-sm">
      <div className="text-sm opacity-70">{new Date(n.createdAt).toLocaleString()}</div>
      <div>{n.content}</div>
      {n.children?.map((ch) => <Node key={ch._id} n={ch} depth={depth + 1} />)}
    </div>
  );

  return (
    <div className="card mt-4 p-6 bg-gradient-to-br from-purple-50 to-purple-100 shadow-2xl rounded-2xl">
      <h3 className="text-2xl font-semibold text-brand-700 mb-4">Comments</h3>
      <form onSubmit={submit} className="mt-3 flex gap-3 flex-wrap">
        <input
          className="input flex-1 min-w-[220px] border border-gray-300 rounded-xl p-3"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment..."
        />
        <button className="btn bg-brand-700 text-white hover:bg-brand-600">Post</button>
      </form>
      <div className="mt-4 space-y-3">{roots.map((r) => <Node key={r._id} n={r} />)}</div>
    </div>
  );
}

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    async function load() {
      const r = await api.get("/blog");
      setPosts(r.data);
    }
    load();
  }, []);

  return (
    <div className="flex justify-center p-6">
      <div className="w-full md:w-4/5 grid md:grid-cols-2 gap-8">
        <div className="card p-8 bg-gradient-to-br from-pink-50 to-pink-100 shadow-2xl rounded-2xl">
          <h2 className="text-3xl font-bold text-brand-700 mb-6">Blog</h2>
          <div className="space-y-4">
            {posts.map((p) => (
              <div key={p._id} className="p-4 border rounded-xl flex justify-between items-center hover:shadow-lg transition-shadow duration-200">
                <div>
                  <div className="font-medium text-lg">{p.title}</div>
                  <div className="text-sm opacity-75">{p.excerpt}</div>
                </div>
                <button className="btn bg-brand-700 text-white hover:bg-brand-600" onClick={async () => {
                  const r = await api.get(`/blog/${p.slug}`);
                  setCurrent(r.data);
                }}>Read</button>
              </div>
            ))}
          </div>
        </div>
        <div>
          {current && (
            <div className="card p-8 bg-gradient-to-br from-purple-50 to-purple-100 shadow-2xl rounded-2xl">
              <h2 className="text-3xl font-bold">{current.title}</h2>
              <p className="mt-3">{current.content}</p>
              <Comments postId={current._id} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
