import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { RefreshCw, Search, ShieldCheck } from "lucide-react";
import { getFilters, getRandomRecommendation, getRecommendations, getRecommendation } from "./api";
import "./style.css";

function Badge({ children }) {
  return <span className="badge">{children}</span>;
}

function DetailCard({ item }) {
  if (!item) return null;
  return (
    <section className="card detail-card">
      <div className="card-topline">
        <Badge>Opponent: {item.opponent_formation}</Badge>
        <Badge>Recommended: {item.recommended_formation}</Badge>
        <Badge>Historical: {item.true_formation}</Badge>
      </div>
      <h2>Recommended Formation: {item.recommended_formation}</h2>
      <p className="explanation">{item.final_explanation}</p>
      <div className="structure-box">
        <h3>Decoded Team Structure</h3>
        <p>{item.decoded_team_structure_text}</p>
      </div>
      <div className="meta-grid">
        <div><b>team_match_id</b><span>{item.team_match_id}</span></div>
        <div><b>match_id</b><span>{item.match_id}</span></div>
        <div><b>team_id</b><span>{item.team_id}</span></div>
        <div><b>opponent_id</b><span>{item.opponent_id}</span></div>
      </div>
    </section>
  );
}

function App() {
  const [filters, setFilters] = useState({});
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [query, setQuery] = useState({ opponent_formation: "", recommended_formation: "", true_result: "", limit: 25 });

  async function loadInitial() {
    setErr("");
    setLoading(true);
    try {
      const [f, list, random] = await Promise.all([
        getFilters(),
        getRecommendations({ limit: 25 }),
        getRandomRecommendation(),
      ]);
      setFilters(f);
      setRows(list.items || []);
      setSelected(random);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function applyFilters() {
    setErr("");
    setLoading(true);
    try {
      const list = await getRecommendations(query);
      setRows(list.items || []);
      if ((list.items || []).length > 0) {
        const full = await getRecommendation(list.items[0].team_match_id);
        setSelected(full);
      }
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function randomize() {
    setErr("");
    setLoading(true);
    try {
      setSelected(await getRandomRecommendation());
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function openRow(teamMatchId) {
    setErr("");
    setLoading(true);
    try {
      setSelected(await getRecommendation(teamMatchId));
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadInitial(); }, []);

  return (
    <main className="page">
      <header className="hero">
        <div>
          <div className="eyebrow"><ShieldCheck size={16}/> Private API · Public Demo UI</div>
          <h1>Football Tactical Recommendation Demo</h1>
          <p>Formation recommendation and grounded tactical narration served from a private backend.</p>
        </div>
        <button onClick={randomize} disabled={loading} className="primary-btn"><RefreshCw size={18}/> Random Example</button>
      </header>

      {err && <div className="error">{err}</div>}

      <section className="card filter-card">
        <select value={query.opponent_formation} onChange={e => setQuery({...query, opponent_formation: e.target.value})}>
          <option value="">Opponent formation</option>
          {(filters.opponent_formation || []).map(x => <option key={x} value={x}>{x}</option>)}
        </select>
        <select value={query.recommended_formation} onChange={e => setQuery({...query, recommended_formation: e.target.value})}>
          <option value="">Recommended formation</option>
          {(filters.recommended_formation || []).map(x => <option key={x} value={x}>{x}</option>)}
        </select>
        <select value={query.true_result} onChange={e => setQuery({...query, true_result: e.target.value})}>
          <option value="">Historical result</option>
          {(filters.true_result || []).map(x => <option key={x} value={x}>{x}</option>)}
        </select>
        <button onClick={applyFilters} disabled={loading}><Search size={18}/> Search</button>
      </section>

      <div className="layout">
        <section className="card list-card">
          <h2>Recommendations</h2>
          <div className="row-list">
            {rows.map(row => (
              <button key={row.team_match_id} onClick={() => openRow(row.team_match_id)} className="row-button">
                <b>{row.opponent_formation} → {row.recommended_formation}</b>
                <span>{row.final_explanation?.slice(0, 150)}...</span>
              </button>
            ))}
          </div>
        </section>
        <DetailCard item={selected} />
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
