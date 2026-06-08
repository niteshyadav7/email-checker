"use client";

import { useState, useRef, useCallback, useEffect } from "react";

// ─── CSV Parser ─────────────────────────────────────────────────────────────
function parseCSV(text) {
  const rows = [];
  let row = [""];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i + 1];

    if (c === '"') {
      if (inQuotes && next === '"') {
        row[row.length - 1] += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === "," && !inQuotes) {
      row.push("");
    } else if ((c === "\r" || c === "\n") && !inQuotes) {
      if (c === "\r" && next === "\n") i++;
      rows.push(row);
      row = [""];
    } else {
      row[row.length - 1] += c;
    }
  }
  if (row.length > 1 || row[0] !== "") rows.push(row);
  return rows;
}

// ─── SVG Icons ──────────────────────────────────────────────────────────────
const UploadIcon = () => (
  <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const FileIcon = () => (
  <svg className="file-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const SearchIcon = () => (
  <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

const PauseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <rect x="6" y="4" width="4" height="16" />
    <rect x="14" y="4" width="4" height="16" />
  </svg>
);

const StopIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <rect x="4" y="4" width="16" height="16" />
  </svg>
);

const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
  </svg>
);

const CloseIcon = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width={size} height={size}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const BrandLogo = () => (
  <svg className="brand-logo" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM16.2 10.3L11.2 15.3C11 15.5 10.7 15.6 10.5 15.6C10.3 15.6 10 15.5 9.8 15.3L7.8 13.3C7.4 12.9 7.4 12.3 7.8 11.9C8.2 11.5 8.8 11.5 9.2 11.9L10.5 13.2L14.8 8.9C15.2 8.5 15.8 8.5 16.2 8.9C16.6 9.3 16.6 9.9 16.2 10.3Z"
      fill="url(#brand-grad)"
    />
    <defs>
      <linearGradient id="brand-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6366F1" />
        <stop offset="1" stopColor="#A855F7" />
      </linearGradient>
    </defs>
  </svg>
);

// ─── Circular Progress Component ────────────────────────────────────────────
function CircularProgress({ percent, processed, total }) {
  const r = 50;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="circular-progress">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="progressGradient" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6366F1" />
            <stop offset="1" stopColor="#A855F7" />
          </linearGradient>
        </defs>
        <circle className="track" cx="60" cy="60" r={r} />
        <circle
          className="fill"
          cx="60"
          cy="60"
          r={r}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="circular-progress-label">
        <div className="percent">{percent}%</div>
        <div className="sub">{processed}/{total}</div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export default function HomePage() {
  // ─── State ──────────────────────────────────────────────────────────────
  const [fileData, setFileData] = useState(null);
  const [headers, setHeaders] = useState([]);
  const [emailColumnIndex, setEmailColumnIndex] = useState(-1);
  const [emailsList, setEmailsList] = useState([]);
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | running | paused | stopped | completed
  const [concurrency, setConcurrency] = useState(5);
  const [stats, setStats] = useState({ total: 0, processed: 0, safe: 0, risky: 0, invalid: 0, unknown: 0 });
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState("");
  const [speed, setSpeed] = useState("0.0");
  const [dragover, setDragover] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [apiConnected, setApiConnected] = useState("checking");

  // Refs for mutable state in async loops
  const statusRef = useRef("idle");
  const currentIndexRef = useRef(0);
  const activeRequestsRef = useRef(0);
  const concurrencyRef = useRef(5);
  const statsRef = useRef({ total: 0, processed: 0, safe: 0, risky: 0, invalid: 0, unknown: 0 });
  const resultsRef = useRef([]);
  const emailsRef = useRef([]);
  const startTimeRef = useRef(null);
  const speedIntervalRef = useRef(null);
  const fileInputRef = useRef(null);

  // ─── API Health Check ─────────────────────────────────────────────────
  useEffect(() => {
    async function checkAPI() {
      try {
        const res = await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ to_email: "test@test.com" }),
        });
        if (res.ok) {
          setApiConnected("connected");
        } else {
          setApiConnected("connected"); // API responded, even with error payload
        }
      } catch {
        setApiConnected("error");
      }
    }
    checkAPI();
  }, []);

  // ─── File Handling ────────────────────────────────────────────────────
  const handleFile = useCallback((file) => {
    if (!file.name.endsWith(".csv") && file.type !== "text/csv") {
      alert("Please select a valid CSV file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const rows = parseCSV(e.target.result);
      if (rows.length === 0) { alert("The CSV file is empty."); return; }

      const hdrs = rows[0];
      const data = rows.slice(1).filter((r) => r.length > 0 && r.some((c) => c.trim() !== ""));

      setHeaders(hdrs);
      setFileData(data);

      const displaySize = file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
        : `${(file.size / 1024).toFixed(1)} KB`;
      setFileName(file.name);
      setFileSize(`${displaySize} • ${data.length} records`);

      // Auto-detect email column
      let autoIdx = -1;
      hdrs.forEach((h, idx) => {
        const clean = h.toLowerCase().replace(/[^a-z0-9]/g, "");
        if (clean.includes("email") || clean.includes("mail") || clean.includes("addr")) autoIdx = idx;
      });
      if (autoIdx === -1 && data.length > 0) {
        for (let idx = 0; idx < data[0].length; idx++) {
          if (data[0][idx] && data[0][idx].includes("@")) { autoIdx = idx; break; }
        }
      }
      const colIdx = autoIdx !== -1 ? autoIdx : 0;
      setEmailColumnIndex(colIdx);

      // Extract emails
      const emails = data.map((row) => (row[colIdx] ? row[colIdx].trim() : ""));
      setEmailsList(emails);
      emailsRef.current = emails;
      setStats({ total: emails.length, processed: 0, safe: 0, risky: 0, invalid: 0, unknown: 0 });
      statsRef.current = { total: emails.length, processed: 0, safe: 0, risky: 0, invalid: 0, unknown: 0 };
      setResults([]);
      resultsRef.current = [];
    };
    reader.readAsText(file);
  }, []);

  const handleColumnChange = useCallback(
    (e) => {
      const idx = parseInt(e.target.value);
      setEmailColumnIndex(idx);
      if (fileData) {
        const emails = fileData.map((row) => (row[idx] ? row[idx].trim() : ""));
        setEmailsList(emails);
        emailsRef.current = emails;
        setStats({ total: emails.length, processed: 0, safe: 0, risky: 0, invalid: 0, unknown: 0 });
        statsRef.current = { total: emails.length, processed: 0, safe: 0, risky: 0, invalid: 0, unknown: 0 };
        setResults([]);
        resultsRef.current = [];
      }
    },
    [fileData]
  );

  const resetFile = useCallback(() => {
    setFileData(null);
    setHeaders([]);
    setEmailColumnIndex(-1);
    setEmailsList([]);
    setResults([]);
    setFileName("");
    setFileSize("");
    setStats({ total: 0, processed: 0, safe: 0, risky: 0, invalid: 0, unknown: 0 });
    emailsRef.current = [];
    resultsRef.current = [];
    statsRef.current = { total: 0, processed: 0, safe: 0, risky: 0, invalid: 0, unknown: 0 };
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  // ─── Verification Engine ──────────────────────────────────────────────
  const verifySingleEmail = useCallback(async (email, index) => {
    try {
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to_email: email }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const checkResult = Array.isArray(data) ? data[0] : data;

      let st = "unknown";
      if (checkResult.is_reachable === "safe") st = "safe";
      else if (checkResult.is_reachable === "risky") st = "risky";
      else if (checkResult.is_reachable === "invalid") st = "invalid";

      return { index, email, status: st, details: checkResult };
    } catch (err) {
      return {
        index,
        email,
        status: "unknown",
        details: {
          input: email,
          is_reachable: "unknown",
          error_message: err.message,
          syntax: { is_valid_syntax: true, domain: email.split("@")[1] || "", username: email.split("@")[0] || "" },
        },
      };
    }
  }, []);

  const processNext = useCallback(() => {
    if (statusRef.current !== "running") return;

    while (
      activeRequestsRef.current < concurrencyRef.current &&
      currentIndexRef.current < emailsRef.current.length
    ) {
      const idx = currentIndexRef.current;
      const email = emailsRef.current[idx];
      currentIndexRef.current++;

      if (!email) {
        const res = {
          index: idx,
          email: "",
          status: "invalid",
          details: { input: "", is_reachable: "invalid", syntax: { is_valid_syntax: false, domain: "", username: "" } },
        };
        resultsRef.current[idx] = res;
        statsRef.current.processed++;
        statsRef.current.invalid++;
        setResults([...resultsRef.current]);
        setStats({ ...statsRef.current });
        continue;
      }

      activeRequestsRef.current++;

      verifySingleEmail(email, idx).then((result) => {
        activeRequestsRef.current--;
        resultsRef.current[idx] = result;
        statsRef.current.processed++;
        statsRef.current[result.status]++;

        setResults([...resultsRef.current]);
        setStats({ ...statsRef.current });

        if (statsRef.current.processed === statsRef.current.total) {
          statusRef.current = "completed";
          setStatus("completed");
          clearInterval(speedIntervalRef.current);
          setSpeed("0.0");
        } else {
          processNext();
        }
      });
    }
  }, [verifySingleEmail]);

  const startVerification = useCallback(() => {
    if (emailsRef.current.length === 0) return;

    statusRef.current = "running";
    setStatus("running");
    currentIndexRef.current = 0;
    activeRequestsRef.current = 0;
    concurrencyRef.current = concurrency;

    const initResults = emailsRef.current.map((email, idx) => ({
      index: idx,
      email,
      status: "pending",
      details: null,
    }));
    resultsRef.current = initResults;
    setResults([...initResults]);

    statsRef.current = { total: emailsRef.current.length, processed: 0, safe: 0, risky: 0, invalid: 0, unknown: 0 };
    setStats({ ...statsRef.current });

    startTimeRef.current = Date.now();
    speedIntervalRef.current = setInterval(() => {
      if (statusRef.current !== "running" || !startTimeRef.current) return;
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      if (elapsed > 0) {
        setSpeed((statsRef.current.processed / elapsed).toFixed(1));
      }
    }, 1000);

    processNext();
  }, [concurrency, processNext]);

  const togglePause = useCallback(() => {
    if (statusRef.current === "running") {
      statusRef.current = "paused";
      setStatus("paused");
      clearInterval(speedIntervalRef.current);
    } else if (statusRef.current === "paused") {
      statusRef.current = "running";
      setStatus("running");
      startTimeRef.current = Date.now() - (statsRef.current.processed / Math.max(statsRef.current.processed, 1)) * 1000;
      speedIntervalRef.current = setInterval(() => {
        if (statusRef.current !== "running" || !startTimeRef.current) return;
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        if (elapsed > 0) setSpeed((statsRef.current.processed / elapsed).toFixed(1));
      }, 1000);
      processNext();
    }
  }, [processNext]);

  const stopVerification = useCallback(() => {
    if (confirm("Stop verification? Only processed results will be saved.")) {
      statusRef.current = "stopped";
      setStatus("stopped");
      clearInterval(speedIntervalRef.current);
      setSpeed("0.0");
    }
  }, []);

  const resetAll = useCallback(() => {
    statusRef.current = "idle";
    setStatus("idle");
    clearInterval(speedIntervalRef.current);
    setSpeed("0.0");
    setResults([]);
    resultsRef.current = [];
    statsRef.current = { ...statsRef.current, processed: 0, safe: 0, risky: 0, invalid: 0, unknown: 0 };
    setStats({ ...statsRef.current });
  }, []);

  // ─── Export ───────────────────────────────────────────────────────────
  const exportCSV = useCallback(
    (safeOnly) => {
      const rows = results.filter((r) => r && (safeOnly ? r.status === "safe" : true));
      const csvHeader = "Email,Status,Syntax,MX,SMTP Deliverable,Is Disposable,Is Role,Reachability\n";
      const csvRows = rows
        .map((r) => {
          const d = r.details || {};
          return [
            r.email,
            r.status,
            d.syntax?.is_valid_syntax ? "valid" : "invalid",
            d.mx?.accepts_mail ? "active" : "none",
            d.smtp?.is_deliverable ? "yes" : "no",
            d.misc?.is_disposable ? "yes" : "no",
            d.misc?.is_role_account ? "yes" : "no",
            d.is_reachable || r.status,
          ].join(",");
        })
        .join("\n");

      const blob = new Blob([csvHeader + csvRows], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = safeOnly ? "safe_emails.csv" : "verification_report.csv";
      a.click();
      URL.revokeObjectURL(url);
    },
    [results]
  );

  // ─── Derived Values ───────────────────────────────────────────────────
  const percent = stats.total > 0 ? Math.round((stats.processed / stats.total) * 100) : 0;
  const isRunning = status === "running" || status === "paused";
  const isDone = status === "completed" || status === "stopped";
  const canStart = fileData && emailsList.length > 0 && status === "idle";

  // Filter results for table
  const filteredResults = results.filter((r) => {
    if (!r) return false;
    const matchesQuery = r.email.toLowerCase().includes(searchQuery);
    if (!matchesQuery) return false;
    if (filter === "all") return true;
    return r.status === filter;
  });

  // ─── Row Renderer ────────────────────────────────────────────────────
  const renderRow = (res) => {
    const syntaxOk = res.details?.syntax?.is_valid_syntax;
    const mxOk = res.details?.mx?.accepts_mail;

    let syntaxBadge = <span className="text-muted">-</span>;
    if (res.status !== "pending") {
      syntaxBadge = syntaxOk
        ? <span className="badge-syntax-ok">✓ Valid</span>
        : <span className="badge-syntax-err">✗ Invalid</span>;
    }

    let mxBadge = <span className="text-muted">-</span>;
    if (res.status !== "pending") {
      mxBadge = mxOk
        ? <span className="badge-syntax-ok">✓ Active</span>
        : <span className="badge-syntax-err">✗ No MX</span>;
    }

    let smtpBadge = <span className="text-muted">-</span>;
    if (res.status !== "pending") {
      if (res.details?.smtp?.is_deliverable) smtpBadge = <span className="badge-syntax-ok">✓ Deliverable</span>;
      else if (res.details?.smtp?.is_disabled) smtpBadge = <span className="badge-syntax-err">✗ Disabled</span>;
      else if (res.details?.smtp?.has_full_inbox) smtpBadge = <span className="badge-syntax-err">✗ Inbox Full</span>;
      else if (res.details?.smtp?.is_catch_all) smtpBadge = <span className="badge-syntax-ok">✓ Catch-All</span>;
      else smtpBadge = <span className="badge-syntax-err">✗ Offline</span>;
    }

    const badgeMap = {
      safe: "badge-valid",
      risky: "badge-risky",
      invalid: "badge-invalid",
      unknown: "badge-unknown",
      pending: "badge-pending",
    };
    const labelMap = {
      safe: "Safe",
      risky: "Risky",
      invalid: "Invalid",
      unknown: "Unknown",
      pending: "Pending",
    };

    return (
      <tr key={res.index} id={`row-${res.index}`}>
        <td>{res.index + 1}</td>
        <td style={{ fontWeight: 600 }}>{res.email || <em className="text-muted">empty</em>}</td>
        <td>{syntaxBadge}</td>
        <td>{mxBadge}</td>
        <td>{smtpBadge}</td>
        <td>
          <span className={`badge ${badgeMap[res.status]}`}>{labelMap[res.status]}</span>
        </td>
        <td>
          <button
            className="btn btn-secondary btn-close"
            disabled={res.status === "pending"}
            onClick={() => res.status !== "pending" && setModalData(res)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </td>
      </tr>
    );
  };

  // ─── Drag & Drop Handlers ────────────────────────────────────────────
  const onDragEnter = (e) => { e.preventDefault(); e.stopPropagation(); setDragover(true); };
  const onDragOver = (e) => { e.preventDefault(); e.stopPropagation(); setDragover(true); };
  const onDragLeave = (e) => { e.preventDefault(); e.stopPropagation(); setDragover(false); };
  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragover(false);
    if (e.dataTransfer.files.length > 0) handleFile(e.dataTransfer.files[0]);
  };

  // ═════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═════════════════════════════════════════════════════════════════════════
  return (
    <>
      <div className="stars-container" />
      <div className="glow-bg" />
      <div className="glow-bg-2" />

      <div className="app-container">
        {/* ─── Header ──────────────────────────────────────────────────── */}
        <header className="header">
          <div className="brand">
            <BrandLogo />
            <div className="brand-text">
              <h1>Reacher</h1>
              <p>Bulk Email Verification</p>
            </div>
          </div>
          <div className="status-badge" id="api-status">
            <span
              className={`status-indicator ${
                apiConnected === "connected" ? "connected" : apiConnected === "error" ? "error" : "pinging"
              }`}
            />
            <span className="status-text">
              {apiConnected === "connected"
                ? "API Connected"
                : apiConnected === "error"
                ? "API Offline"
                : "Checking API..."}
            </span>
          </div>
        </header>

        {/* ─── Dashboard Grid ──────────────────────────────────────────── */}
        <main className="dashboard-grid">
          {/* ─── Left Panel: Controls ──────────────────────────────────── */}
          <section className="panel control-panel">
            <h2 className="panel-title">Upload &amp; Setup</h2>

            {/* Dropzone */}
            {!fileData && (
              <div
                className={`dropzone ${dragover ? "dragover" : ""}`}
                id="dropzone"
                onDragEnter={onDragEnter}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
              >
                <input
                  type="file"
                  id="file-input"
                  ref={fileInputRef}
                  accept=".csv,text/csv"
                  onChange={(e) => e.target.files.length > 0 && handleFile(e.target.files[0])}
                />
                <UploadIcon />
                <p className="dropzone-text">
                  Drag &amp; drop your CSV file here or <span className="highlight">browse</span>
                </p>
                <p className="dropzone-sub">Supports .csv files with email addresses</p>
              </div>
            )}

            {/* File Info */}
            {fileData && (
              <div className="file-info-card" id="file-info">
                <div className="file-details">
                  <FileIcon />
                  <div className="file-meta">
                    <span className="file-name" id="file-name-text">{fileName}</span>
                    <span className="file-size" id="file-size-text">{fileSize}</span>
                  </div>
                </div>
                {!isRunning && (
                  <button className="btn btn-close" id="btn-remove-file" onClick={resetFile}>
                    <CloseIcon />
                  </button>
                )}
              </div>
            )}

            {/* Config */}
            <div className="config-section">
              <div className="config-group">
                <label htmlFor="column-select" className="config-label">
                  <span>Email Column</span>
                  <span className="tooltip-trigger" data-tooltip="We auto-detect this, but you can select manually.">?</span>
                </label>
                <div className="select-wrapper">
                  <select
                    id="column-select"
                    disabled={!fileData || isRunning}
                    value={emailColumnIndex}
                    onChange={handleColumnChange}
                  >
                    {!fileData && <option value="">Select a file first...</option>}
                    {headers.map((h, idx) => (
                      <option key={idx} value={idx}>
                        {h || `Column ${idx + 1}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="config-group">
                <label htmlFor="concurrency-range" className="config-label">
                  <span>Concurrency Limit</span>
                  <span id="concurrency-value">{concurrency}</span>
                </label>
                <div className="range-container">
                  <input
                    type="range"
                    id="concurrency-range"
                    min="1"
                    max="15"
                    value={concurrency}
                    disabled={isRunning}
                    onChange={(e) => setConcurrency(parseInt(e.target.value))}
                  />
                  <div className="range-marks">
                    <span>1</span>
                    <span>5</span>
                    <span>10</span>
                    <span>15</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex-row gap-2" style={{ marginTop: "1.5rem" }}>
              {status === "idle" && (
                <button className="btn btn-primary w-full" id="btn-start" disabled={!canStart} onClick={startVerification}>
                  <PlayIcon />
                  <span>Verify Emails</span>
                </button>
              )}

              {isRunning && (
                <div className="flex-row gap-2 w-full">
                  <button className="btn btn-secondary" style={{ flex: 1 }} id="btn-pause-resume" onClick={togglePause}>
                    {status === "running" ? <PauseIcon /> : <PlayIcon />}
                    <span>{status === "running" ? "Pause" : "Resume"}</span>
                  </button>
                  <button className="btn btn-danger" style={{ flex: 1 }} id="btn-stop" onClick={stopVerification}>
                    <StopIcon />
                    <span>Stop</span>
                  </button>
                </div>
              )}

              {isDone && (
                <button className="btn btn-primary w-full" onClick={resetAll}>
                  <span>New Verification</span>
                </button>
              )}
            </div>
          </section>

          {/* ─── Right Panel: Stats & Results ──────────────────────────── */}
          <section className="panel stats-panel">
            <h2 className="panel-title">Verification Metrics</h2>

            {/* Stats Grid */}
            <div className="stats-grid">
              <div className="stat-card" data-status="total">
                <span className="stat-label">Total Emails</span>
                <span className="stat-number" id="stat-total">{stats.total}</span>
                <div className="stat-trend" id="stat-progress-percent">{percent}% processed</div>
              </div>
              <div className="stat-card" data-status="safe">
                <span className="stat-label">Safe (Deliverable)</span>
                <span className="stat-number" id="stat-safe">{stats.safe}</span>
                <div className="stat-trend success">
                  {stats.processed > 0 ? Math.round((stats.safe / stats.processed) * 100) : 0}%
                </div>
              </div>
              <div className="stat-card" data-status="risky">
                <span className="stat-label">Risky</span>
                <span className="stat-number" id="stat-risky">{stats.risky}</span>
                <div className="stat-trend warning">
                  {stats.processed > 0 ? Math.round((stats.risky / stats.processed) * 100) : 0}%
                </div>
              </div>
              <div className="stat-card" data-status="invalid">
                <span className="stat-label">Invalid / Unknown</span>
                <span className="stat-number" id="stat-invalid">{stats.invalid + stats.unknown}</span>
                <div className="stat-trend danger">
                  {stats.processed > 0 ? Math.round(((stats.invalid + stats.unknown) / stats.processed) * 100) : 0}%
                </div>
              </div>
            </div>

            {/* Progress Section */}
            <div className="progress-section-container">
              <div className="circular-progress-container">
                <CircularProgress percent={percent} processed={stats.processed} total={stats.total} />
                <div className="progress-meta">
                  <div className="progress-meta-item">
                    <span>Status:</span>
                    <span className="value">
                      {status === "idle"
                        ? "Idle"
                        : status === "running"
                        ? "Processing..."
                        : status === "paused"
                        ? "Paused"
                        : status === "stopped"
                        ? "Stopped"
                        : "Verification Complete!"}
                    </span>
                  </div>
                  <div className="progress-meta-item">
                    <span>Speed:</span>
                    <span className="value">{speed} emails/sec</span>
                  </div>
                  <div className="progress-meta-item">
                    <span>Processed:</span>
                    <span className="value">{stats.processed} / {stats.total}</span>
                  </div>
                </div>
              </div>
              <div className="progress-track">
                <div className="progress-bar" id="progress-bar-fill" style={{ width: `${percent}%` }} />
              </div>
            </div>

            {/* Filters */}
            <div className="filter-bar">
              <div className="search-box">
                <SearchIcon />
                <input
                  type="text"
                  id="search-input"
                  placeholder="Search emails..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value.toLowerCase().trim())}
                />
              </div>
              <div className="filter-buttons">
                {["all", "safe", "risky", "invalid", "unknown"].map((f) => (
                  <button
                    key={f}
                    className={`btn-filter ${filter === f ? "active" : ""}`}
                    data-filter={f}
                    onClick={() => setFilter(f)}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Results Table */}
            <div className="table-container">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Email Address</th>
                    <th>Syntax</th>
                    <th>MX Status</th>
                    <th>SMTP</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody id="results-body">
                  {filteredResults.length === 0 ? (
                    <tr className="empty-state">
                      <td colSpan="7">
                        <div className="empty-message">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="48" height="48">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                          </svg>
                          <p>No verification data available</p>
                          <span>Upload a CSV file and click &quot;Verify Emails&quot; to start</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredResults.map(renderRow)
                  )}
                </tbody>
              </table>
            </div>

            {/* Export Bar */}
            {isDone && (
              <div className="export-bar" id="export-actions">
                <div className="export-summary">
                  <span id="export-summary-text">
                    Processed {stats.processed} out of {stats.total} emails.
                  </span>
                </div>
                <div className="flex-row gap-2">
                  <button className="btn btn-secondary" id="btn-reset" onClick={resetAll}>
                    Reset
                  </button>
                  <button className="btn btn-success" id="btn-export-valid" onClick={() => exportCSV(true)}>
                    <DownloadIcon />
                    <span>Download Safe Emails</span>
                  </button>
                  <button className="btn btn-primary" id="btn-export-all" onClick={() => exportCSV(false)}>
                    <DownloadIcon />
                    <span>Download Full Report</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* ─── Details Modal ──────────────────────────────────────────────── */}
      {modalData && (
        <div className="modal-backdrop" id="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setModalData(null)}>
          <div className="modal-card">
            <div className="modal-header">
              <h3>Verification Details</h3>
              <button className="btn btn-close" id="btn-close-modal" onClick={() => setModalData(null)}>
                <CloseIcon size={20} />
              </button>
            </div>
            <div className="modal-body" id="modal-content">
              <div className="details-grid">
                {/* Identity & Syntax */}
                <div className="details-section">
                  <div className="details-section-title">Identity &amp; Syntax</div>
                  <div className="detail-row">
                    <span className="detail-key">Email Address</span>
                    <span className="detail-val" style={{ color: "var(--color-primary-light)" }}>
                      {modalData.details?.input || modalData.email}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-key">Syntax Valid</span>
                    <span className={`detail-val ${modalData.details?.syntax?.is_valid_syntax ? "ok" : "fail"}`}>
                      {modalData.details?.syntax?.is_valid_syntax ? "YES" : "NO"}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-key">Username</span>
                    <span className="detail-val">{modalData.details?.syntax?.username || "N/A"}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-key">Domain</span>
                    <span className="detail-val">{modalData.details?.syntax?.domain || "N/A"}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-key">Role Account</span>
                    <span className={`detail-val ${modalData.details?.misc?.is_role_account ? "warn" : ""}`}>
                      {modalData.details?.misc?.is_role_account ? "YES" : "NO"}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-key">Disposable</span>
                    <span className={`detail-val ${modalData.details?.misc?.is_disposable ? "warn" : ""}`}>
                      {modalData.details?.misc?.is_disposable ? "YES" : "NO"}
                    </span>
                  </div>
                </div>

                {/* Deliverability & SMTP */}
                <div className="details-section">
                  <div className="details-section-title">Deliverability &amp; SMTP</div>
                  <div className="detail-row">
                    <span className="detail-key">Reachable</span>
                    <span
                      className={`detail-val ${
                        modalData.details?.is_reachable === "safe"
                          ? "ok"
                          : modalData.details?.is_reachable === "risky"
                          ? "warn"
                          : "fail"
                      }`}
                    >
                      {modalData.details?.is_reachable?.toUpperCase()}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-key">SMTP Connect</span>
                    <span className={`detail-val ${modalData.details?.smtp?.can_connect_smtp ? "ok" : "fail"}`}>
                      {modalData.details?.smtp?.can_connect_smtp ? "Successful" : "Failed"}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-key">Deliverable</span>
                    <span className={`detail-val ${modalData.details?.smtp?.is_deliverable ? "ok" : "fail"}`}>
                      {modalData.details?.smtp?.is_deliverable ? "YES" : "NO"}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-key">Inbox Full</span>
                    <span className={`detail-val ${modalData.details?.smtp?.has_full_inbox ? "fail" : "ok"}`}>
                      {modalData.details?.smtp?.has_full_inbox ? "YES" : "NO"}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-key">Catch-All</span>
                    <span className={`detail-val ${modalData.details?.smtp?.is_catch_all ? "warn" : ""}`}>
                      {modalData.details?.smtp?.is_catch_all ? "YES" : "NO"}
                    </span>
                  </div>
                  {modalData.details?.smtp?.smtp_reply && (
                    <div className="detail-row">
                      <span className="detail-key">SMTP Reply</span>
                      <span className="detail-val" style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                        {modalData.details.smtp.smtp_reply}
                      </span>
                    </div>
                  )}
                </div>

                {/* MX Records */}
                {modalData.details?.mx?.records?.length > 0 && (
                  <div className="details-section">
                    <div className="details-section-title">MX Records</div>
                    {modalData.details.mx.records.map((rec, i) => (
                      <div className="detail-row" key={i}>
                        <span className="detail-key">Priority {rec.priority}</span>
                        <span className="detail-val">{rec.exchange}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Error if present */}
                {modalData.details?.error_message && (
                  <div className="details-section">
                    <div className="details-section-title">Error</div>
                    <div className="detail-row">
                      <span className="detail-key">Message</span>
                      <span className="detail-val fail">{modalData.details.error_message}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
