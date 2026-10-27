import { useEffect, useState } from "react";
import api from "../api/api";

export default function WalletPage() {
  const [data, setData] = useState({ balance: 0, rewardPoints: 0, txs: [] });
  const [credit, setCredit] = useState(0);

  useEffect(() => {
    async function load() {
      const r = await api.get("/wallet/me");
      setData(r.data);
    }
    load();
  }, []);

  async function creditDemo() {
    const cents = Math.round(parseFloat(credit || 0) * 100);
    await api.post("/wallet/credit", { amount: cents });
    setCredit(0);
    const r = await api.get("/wallet/me");
    setData(r.data);
  }

  async function convert(points) {
    await api.post("/rewards/convert", { pointsToConvert: points });
    const r = await api.get("/wallet/me");
    setData(r.data);
  }

  return (
    <div className="flex justify-center p-6">
      <div className="w-full md:w-4/5 card p-8 bg-gradient-to-br from-green-50 to-green-100 shadow-2xl rounded-2xl">
        <h2 className="text-3xl font-bold text-brand-700 mb-6">Wallet</h2>
        <div className="mb-6">
          <div className="text-lg">Balance: <b>{(data.balance / 100).toFixed(2)} birr</b></div>
          <div className="text-lg">Reward Points: <b>{data.rewardPoints}</b></div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            className="input w-full sm:w-48 border border-gray-300 rounded-xl p-3"
            placeholder="Credit birr (demo)"
            value={credit}
            onChange={(e) => setCredit(e.target.value)}
          />
          <button className="btn bg-brand-700 text-white hover:bg-brand-600" onClick={creditDemo}>
            Add Balance (demo)
          </button>
          <button className="btn bg-yellow-500 text-white hover:bg-yellow-400" onClick={() => convert(1000)}>
            Convert 1000 pts → birr
          </button>
        </div>

        <h3 className="text-2xl font-semibold mb-4">Recent Transactions</h3>
        <div className="space-y-3 max-h-[500px] overflow-y-auto">
          {data.txs.map((tx) => (
            <div key={tx._id} className="border rounded-xl p-4 flex justify-between bg-white shadow-sm">
              <div>{tx.type} · {tx.status}</div>
              <div>{tx.amount >= 0 ? "+" : ""}{(tx.amount / 100).toFixed(2)} birr</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
