"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, LogOut, Eye, EyeOff, ArrowLeft, KeyRound, ListChecks,
  Settings2, Plus, Trash2, Megaphone, Store, BellRing, BellOff,
} from "lucide-react";
import Toast from "@/components/Toast";
import TaskTicket from "@/components/TaskTicket";
import AnnouncementsAdminPanel from "@/components/AnnouncementsAdminPanel";
import ShopThemePanel from "@/components/ShopThemePanel";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

const inputStyle = {   
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid #C9C2AC",
  borderRadius: 7,
  padding: "9px 10px",
  fontSize: 13.5,
  background: "#fff",
  color: "#22262B",
};

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const data = await res.json();
        setNeedsSetup(!!data.needsSetup);
        setLoggedIn(!!data.loggedIn);
      } catch {}
      setChecking(false);
    })();
  }, []);

  if (checking) {
    return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#565F66" }}>Opening the counter…</div>;
  }

  if (!loggedIn) {
    return <AdminAuth needsSetup={needsSetup} onAuthed={() => setLoggedIn(true)} />;
  }

  return <AdminDashboard onLogout={() => setLoggedIn(false)} />;
}

function AdminAuth({ needsSetup, onAuthed }) {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSetup(e) {
    e.preventDefault();
    if (pw.length < 6) return setErr("Choose a password with at least 6 characters.");
    if (pw !== pw2) return setErr("Passwords don't match.");
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onAuthed();
    } catch (err) {
      setErr(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onAuthed();
    } catch (err) {
      setErr(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3 }}
        style={{ width: "100%", maxWidth: 360, background: "#FBF9F3", border: "1px solid #C9C2AC", borderRadius: 14, padding: 26 }}
      >
        <a href="/" className="nnc-focus" style={{ background: "none", border: "none", color: "#565F66", fontSize: 12.5, display: "flex", alignItems: "center", gap: 5, marginBottom: 14, textDecoration: "none" }}>
          <ArrowLeft size={13} /> Back to customer page
        </a>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 4 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: "#22262B", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <KeyRound size={16} color="#B9832A" />
          </div>
          <h2 className="font-display" style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>
            {needsSetup ? "Set your owner password" : "Owner login"}
          </h2>
        </div>
        <p style={{ fontSize: 12.5, color: "#565F66", marginTop: 8, marginBottom: 16, lineHeight: 1.5 }}>
          {needsSetup
            ? "One-time setup. Your password is hashed and stored securely in the database — you can log in with it from any device from now on."
            : "Log in from any device with your owner password."}
        </p>
        <form onSubmit={needsSetup ? handleSetup : handleLogin}>
          <div style={{ position: "relative", marginBottom: needsSetup ? 10 : 14 }}>
            <input
              className="nnc-focus"
              type={show ? "text" : "password"}
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="Password"
              style={{ ...inputStyle, paddingRight: 36 }}
              autoFocus
            />
            <button type="button" onClick={() => setShow((s) => !s)} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#565F66" }}>
              {show ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {needsSetup && (
            <input
              className="nnc-focus"
              type={show ? "text" : "password"}
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
              placeholder="Confirm password"
              style={{ ...inputStyle, marginBottom: 14 }}
            />
          )}
          {err && <div style={{ color: "#AE3B2E", fontSize: 12.5, marginBottom: 10 }}>{err}</div>}
          <button
            type="submit"
            disabled={busy}
            className="nnc-focus"
            style={{ width: "100%", background: "#22262B", color: "#FBF9F3", border: "none", borderRadius: 8, padding: "10px 0", fontSize: 14, fontWeight: 700, cursor: busy ? "default" : "pointer", opacity: busy ? 0.7 : 1 }}
          >
            {busy ? "Please wait…" : needsSetup ? "Save password & continue" : "Log in"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function AdminDashboard({ onLogout }) {
  const [tab, setTab] = useState("tasks");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [filter, setFilter] = useState("pending");
  const [tasks, setTasks] = useState([]);
  const [services, setServices] = useState([]);
  const [toast, setToast] = useState(null);
  const [notifPerm, setNotifPerm] = useState(typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported");
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [syncFailing, setSyncFailing] = useState(false);
  const prevPendingRef = useRef(0);
  const firstLoadRef = useRef(true);
  const updatingRef = useRef(false);
  const failStreakRef = useRef(0);

  function markSyncOk() {
    failStreakRef.current = 0;
    setSyncFailing(false);
  }
  function markSyncFailed() {
    failStreakRef.current += 1;
    // 3 consecutive failed polls (~12s) before showing a banner — avoids
    // flashing it for a single dropped request.
    if (failStreakRef.current >= 3) setSyncFailing(true);
  }

  const showToast = useCallback((msg) => {
    setToast({ msg, id: Date.now() });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(null), 4200);
  }, []);

  const loadTasks = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/tasks", { cache: "no-store" });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok) throw new Error("bad status");
      const data = await res.json();
      const fresh = data.tasks || [];
      const pendingNow = fresh.filter((t) => t.status === "pending").length;
      if (!firstLoadRef.current && pendingNow > prevPendingRef.current) {
        const newest = [...fresh].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
        showToast(`New job received — ${newest ? newest.token : ""}`);
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          try {
            new Notification("New job at Naveen Net Center", { body: newest ? `${newest.service} — ${newest.customer_name}` : "" });
          } catch {}
        }
      }
      prevPendingRef.current = pendingNow;
      firstLoadRef.current = false;
      setTasks(fresh);
      markSyncOk();
    } catch {
      markSyncFailed();
    }
  }, [onLogout, showToast]);

  const loadServices = useCallback(async () => {
    if (updatingRef.current) return; // Prevent overwriting while an update is in flight
    try {
      const res = await fetch("/api/services", { cache: "no-store" });
      const data = await res.json();
      if (Array.isArray(data.services)) {
        setServices(data.services);
        markSyncOk();
      }
    } catch {
      markSyncFailed();
    }
  }, []);

  useEffect(() => {
    loadTasks();
    loadServices();
    const id = setInterval(() => {
      loadTasks();
      loadServices();
    }, 4000);
    return () => clearInterval(id);
  }, [loadTasks, loadServices]);

  // Reflect the true current push-subscription state (e.g. this device
  // already subscribed on a previous visit) instead of always showing
  // "Enable alerts" on every page load.
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window)) return;
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => setPushSubscribed(!!sub))
      .catch(() => {});
  }, []);

  async function updateStatus(id, status) {
    let denialReason;
    if (status === "denied") {
      denialReason = window.prompt("Why is this request being denied? The customer will see this reason.");
      if (denialReason === null) return;
      denialReason = denialReason.trim();
      if (!denialReason) {
        showToast("Please enter a reason before denying the request.");
        return;
      }
      if (denialReason.length > 500) {
        showToast("Denial reason must be 500 characters or fewer.");
        return;
      }
    }
    const payload = status === "denied" ? { status, denialReason } : { status };
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status, ...(denialReason ? { denial_reason: denialReason } : {}) } : t)));
    try {
      const res = await fetch(`/api/admin/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) showToast(data.error || "Could not update request status.");
    } catch {
      showToast("Network error — status change was not saved.");
    }
    loadTasks();
  }

  async function updatePayment(id, paymentStatus) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, payment_status: paymentStatus, ...(paymentStatus === "unpaid" ? { payment_claimed_at: null } : {}) } : t)));
    await fetch(`/api/admin/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentStatus }),
    });
    loadTasks();
  }

  async function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/admin/tasks/${id}`, { method: "DELETE" });
  }

  async function addService(payload) {
    updatingRef.current = true;
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(`Failed to add service: ${data.error || "Unknown error"}`);
      } else {
        showToast(`"${payload.name}" added`);
      }
    } catch (err) {
      showToast("Network error — could not reach the server. Service was NOT added.");
    } finally {
      updatingRef.current = false;
      loadServices();
    }
  }

  async function patchService(id, patch) {
    updatingRef.current = true;

    // 1. Instantly update local state with normalized DB fields
    const updatedShape = toDbShape(patch);
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updatedShape } : s))
    );

    try {
      const res = await fetch(`/api/admin/services/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });

      const resData = await res.json().catch(() => ({}));

      if (!res.ok) {
        showToast(`Failed to save: ${resData.error || "Could not update service"}`);
        // Bug fix: updatingRef must be released BEFORE calling loadServices(),
        // otherwise loadServices() sees the guard still up and silently no-ops
        // — leaving the failed optimistic change on screen until the next
        // 4-second poll finally corrects it (looks like a delayed "revert").
        updatingRef.current = false;
        await loadServices();
        return;
      }

      if (resData.service) {
        // Sync exact response from DB
        setServices((prev) =>
          prev.map((s) => (s.id === id ? { ...s, ...resData.service } : s))
        );
      }
    } catch (err) {
      showToast("Network error — could not reach the server. Change was NOT saved.");
      updatingRef.current = false;
      await loadServices();
      return;
    } finally {
      updatingRef.current = false;
    }
  }

  async function deleteService(id) {
    updatingRef.current = true;
    const removedSnapshot = services;
    setServices((prev) => prev.filter((s) => s.id !== id));
    try {
      const res = await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast(`Failed to delete: ${data.error || "Unknown error"}`);
        setServices(removedSnapshot); // put it back — the delete never happened
      }
    } catch {
      showToast("Network error — could not reach the server. Service was NOT deleted.");
      setServices(removedSnapshot);
    } finally {
      updatingRef.current = false;
      loadServices();
    }
  }

  async function enablePush() {
    if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      showToast("Push notifications aren't supported on this browser/device.");
      return;
    }
    const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidKey) {
      showToast("Push notifications aren't configured yet (missing VAPID key).");
      return;
    }
    setPushBusy(true);
    try {
      const perm = await Notification.requestPermission();
      setNotifPerm(perm);
      if (perm !== "granted") {
        showToast("Notifications permission was not granted.");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey),
        });
      }
      const res = await fetch("/api/admin/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub, label: navigator.userAgent.slice(0, 60) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save subscription.");
      setPushSubscribed(true);
      showToast("Push notifications enabled on this device");
    } catch (err) {
      showToast(`Couldn't enable notifications: ${err.message}`);
    } finally {
      setPushBusy(false);
    }
  }

  async function disablePush() {
    setPushBusy(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/admin/push/unsubscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setPushSubscribed(false);
      showToast("Push notifications turned off on this device");
    } catch (err) {
      showToast(`Couldn't disable notifications: ${err.message}`);
    } finally {
      setPushBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    onLogout();
  }

  const counts = {
    pending: tasks.filter((t) => t.status === "pending").length,
    accepted: tasks.filter((t) => t.status === "accepted").length,
    completed: tasks.filter((t) => t.status === "completed").length,
    denied: tasks.filter((t) => t.status === "denied").length,
  };
  const totalRequests = tasks.length;
  const todaysRevenue = tasks
    .filter((t) => t.payment_status === "paid" && isToday(t.created_at))
    .reduce((sum, t) => sum + (Number(t.payment_amount) || 0), 0);

  const etaByService = Object.fromEntries(services.map((s) => [s.name, s.eta_text]));
  const filtered = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <div>
      <Toast toast={toast} />
      {syncFailing && (
        <div style={{ background: "#AE3B2E", color: "#fff", padding: "8px 16px", fontSize: 12.5, textAlign: "center" }}>
          Can&apos;t reach the server right now — new changes may not be saving. Check your internet connection
          and Supabase setup, then reload this page.
        </div>
      )}
      <div style={{ background: "#22262B", color: "#FBF9F3", padding: "18px 22px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <div>
          <div className="font-display" style={{ fontSize: 18, fontWeight: 800 }}>NAVEEN NET CENTER</div>
          <div style={{ fontSize: 11.5, color: "#B9BEC3" }}>Owner dashboard</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ position: "relative" }}>
            <button
              type="button"
              aria-label={`Notifications, ${counts.pending} pending requests`}
              aria-expanded={notificationsOpen}
              onClick={() => setNotificationsOpen((open) => !open)}
              className="nnc-focus"
              style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", width: 30, height: 30, border: "1px solid transparent", borderRadius: 7, background: notificationsOpen ? "#343A40" : "transparent", cursor: "pointer" }}
            >
              <Bell size={18} color="#B9832A" />
              <AnimatePresence>
                {counts.pending > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    style={{ position: "absolute", top: -3, right: -4, background: "#AE3B2E", color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: 10, padding: "1px 5px", pointerEvents: "none" }}
                  >
                    {counts.pending}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <AnimatePresence>
              {notificationsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  style={{ position: "absolute", top: 38, right: 0, width: "min(340px, calc(100vw - 32px))", maxHeight: 360, overflowY: "auto", background: "#FBF9F3", color: "#22262B", border: "1px solid #C9C2AC", borderRadius: 10, boxShadow: "0 12px 32px rgba(0,0,0,0.24)", zIndex: 100, padding: 10 }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 5px 9px", borderBottom: "1px solid #E2DDCF", marginBottom: 6 }}>
                    <strong style={{ fontSize: 13 }}>Notifications</strong>
                    <span style={{ fontSize: 11, color: "#565F66" }}>{counts.pending} pending</span>
                  </div>
                  {tasks.filter((task) => task.status === "pending").length === 0 ? (
                    <div style={{ padding: "18px 8px", textAlign: "center", fontSize: 12.5, color: "#565F66" }}>You’re all caught up. No pending requests.</div>
                  ) : (
                    tasks
                      .filter((task) => task.status === "pending")
                      .slice()
                      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                      .map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => { setTab("tasks"); setFilter("pending"); setNotificationsOpen(false); }}
                          className="nnc-focus"
                          style={{ display: "block", width: "100%", textAlign: "left", border: "none", borderRadius: 7, background: "transparent", padding: "10px 9px", cursor: "pointer", color: "#22262B" }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = "#F2E6C9"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                        >
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                            <strong style={{ fontSize: 12.5 }}>{task.token || "New request"}</strong>
                            <span style={{ fontSize: 10.5, color: "#AE3B2E", fontWeight: 700 }}>PENDING</span>
                          </div>
                          <div style={{ fontSize: 12, marginTop: 3 }}>{task.customer_name || "Customer"} · {task.service || "Service"}</div>
                          <div style={{ fontSize: 10.5, color: "#8A8F94", marginTop: 3 }}>{new Date(task.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</div>
                        </button>
                      ))
                  )}
                  <button type="button" onClick={() => { setTab("tasks"); setFilter("pending"); setNotificationsOpen(false); }} className="nnc-focus" style={{ width: "100%", marginTop: 5, border: "1px solid #C9C2AC", borderRadius: 7, background: "#22262B", color: "#FBF9F3", padding: "8px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                    View pending requests
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {pushSubscribed ? (
            <button
              onClick={disablePush}
              disabled={pushBusy}
              className="nnc-focus"
              style={{ background: "transparent", border: "1px solid #2F6B4F", color: "#8FD9B4", borderRadius: 7, padding: "5px 10px", fontSize: 11.5, cursor: pushBusy ? "default" : "pointer", display: "flex", alignItems: "center", gap: 5, opacity: pushBusy ? 0.6 : 1 }}
            >
              <BellRing size={12} /> Alerts on
            </button>
          ) : (
            <button
              onClick={enablePush}
              disabled={pushBusy}
              className="nnc-focus"
              style={{ background: "transparent", border: "1px solid #4B535A", color: "#D6D9DB", borderRadius: 7, padding: "5px 10px", fontSize: 11.5, cursor: pushBusy ? "default" : "pointer", display: "flex", alignItems: "center", gap: 5, opacity: pushBusy ? 0.6 : 1 }}
            >
              <BellOff size={12} /> {pushBusy ? "Enabling…" : "Enable alerts"}
            </button>
          )}
          <a href="/" className="nnc-focus" style={{ background: "transparent", border: "1px solid #4B535A", color: "#D6D9DB", borderRadius: 7, padding: "5px 10px", fontSize: 11.5, textDecoration: "none" }}>
            View customer page
          </a>
          <button onClick={logout} className="nnc-focus" style={{ background: "#AE3B2E", border: "none", color: "#fff", borderRadius: 7, padding: "6px 12px", fontSize: 11.5, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
            <LogOut size={13} /> Log out
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "22px 20px 60px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px,1fr))", gap: 10, marginBottom: 22 }}>
          <StatCard label="Pending Jobs" value={counts.pending} color="#B9832A" soft="#F2E6C9" onClick={() => setFilter("pending")} active={filter === "pending"} />
          <StatCard label="Completed Jobs" value={counts.completed} color="#2F6B4F" soft="#DCEBE1" onClick={() => setFilter("completed")} active={filter === "completed"} />
          <StatCard label="Today's Revenue" value={`₹${todaysRevenue}`} color="#2F6B4F" soft="#DCEBE1" />
          <StatCard label="Total Requests" value={totalRequests} color="#22262B" soft="#EAE6DC" onClick={() => setFilter("all")} active={filter === "all"} />
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 18, borderBottom: "1px solid #C9C2AC", flexWrap: "wrap" }}>
          <TabBtn active={tab === "tasks"} onClick={() => setTab("tasks")} icon={<ListChecks size={14} />} label="Tasks" />
          <TabBtn active={tab === "services"} onClick={() => setTab("services")} icon={<Settings2 size={14} />} label="Services & prices" />
          <TabBtn active={tab === "announcements"} onClick={() => setTab("announcements")} icon={<Megaphone size={14} />} label="Pamphlets & notices" />
          <TabBtn active={tab === "shop"} onClick={() => setTab("shop")} icon={<Store size={14} />} label="Shop & Theme" />
        </div>

        {tab === "tasks" && (
          <div>
            <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
              {["all", "pending", "accepted", "completed", "denied"].map((f) => (
                <FilterChip key={f} active={filter === f} onClick={() => setFilter(f)} label={f[0].toUpperCase() + f.slice(1)} />
              ))}
            </div>
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 10px", color: "#565F66", fontSize: 13.5, border: "1px dashed #C9C2AC", borderRadius: 12 }}>
                No {filter === "all" ? "" : filter} jobs right now.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <AnimatePresence>
                  {filtered
                    .slice()
                    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                    .map((t) => (
                      <TaskTicket
                        key={t.id}
                        task={t}
                        adminControls
                        onUpdateStatus={updateStatus}
                        onUpdatePayment={updatePayment}
                        onDelete={deleteTask}
                        etaText={etaByService[t.service]}
                      />
                    ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {tab === "services" && (
          <ServicesPanel services={services} onAdd={addService} onPatch={patchService} onDelete={deleteService} />
        )}

        {tab === "announcements" && <AnnouncementsAdminPanel showToast={showToast} />}

        {tab === "shop" && <ShopThemePanel showToast={showToast} />}
      </div>
    </div>
  );
}

function isToday(ts) {
  try {
    const d = new Date(ts);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  } catch {
    return false;
  }
}

function toDbShape(patch) {
  const out = { ...patch };
  if ("onlineEnabled" in out) {
    out.online_enabled = out.onlineEnabled;
  }
  if ("etaText" in out) {
    out.eta_text = out.etaText;
  }
  return out;
}

function StatCard({ label, value, color, soft, onClick, active }) {
  const Tag = onClick ? motion.button : motion.div;
  return (
    <Tag
      whileTap={onClick ? { scale: 0.96 } : undefined}
      onClick={onClick}
      className={onClick ? "nnc-focus" : undefined}
      style={{ textAlign: "left", cursor: onClick ? "pointer" : "default", border: active ? `2px solid ${color}` : "1px solid #C9C2AC", background: soft, borderRadius: 10, padding: "12px 14px" }}
    >
      <motion.div key={value} initial={{ scale: 1.15 }} animate={{ scale: 1 }} className="font-mono" style={{ fontSize: 22, fontWeight: 700, color }}>
        {value}
      </motion.div>
      <div style={{ fontSize: 12, color: "#565F66", fontWeight: 600 }}>{label}</div>
    </Tag>
  );
}

function TabBtn({ active, onClick, icon, label }) {
  return (
    <button onClick={onClick} className="nnc-focus" style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", padding: "9px 4px", marginRight: 18, fontSize: 13.5, fontWeight: 600, color: active ? "#22262B" : "#565F66", borderBottom: active ? "2.5px solid #B9832A" : "2.5px solid transparent", transition: "border-color 0.2s ease" }}>
      {icon} {label}
    </button>
  );
}

function FilterChip({ active, onClick, label }) {
  return (
    <button onClick={onClick} className="nnc-focus" style={{ border: `1px solid ${active ? "#22262B" : "#C9C2AC"}`, background: active ? "#22262B" : "transparent", color: active ? "#FBF9F3" : "#565F66", borderRadius: 20, padding: "5px 13px", fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all 0.15s ease" }}>
      {label}
    </button>
  );
}

function ServicesPanel({ services, onAdd, onPatch, onDelete }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [etaText, setEtaText] = useState("");
  const [drafts, setDrafts] = useState({});

  function handleAdd(e) {
    e.preventDefault();
    if (!name.trim() || price === "" || isNaN(Number(price))) return;
    onAdd({ name: name.trim(), price: Number(price), onlineEnabled: true, description: description.trim(), etaText: etaText.trim() || "30 mins" });
    setName("");
    setPrice("");
    setDescription("");
    setEtaText("");
  }

  function draftValue(id, field, fallback) {
    return drafts[id]?.[field] !== undefined ? drafts[id][field] : fallback;
  }

  function setDraft(id, field, value) {
    setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  }

  async function commitDraft(id, field, patchField, transform) {
    const v = drafts[id]?.[field];
    if (v === undefined) return;
    const finalValue = transform ? transform(v) : v;
    await onPatch(id, { [patchField]: finalValue });
    // Clean draft state after commit
    setDrafts((prev) => {
      const copy = { ...prev };
      if (copy[id]) {
        delete copy[id][field];
      }
      return copy;
    });
  }

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
        <AnimatePresence>
          {services.map((s) => (
            <motion.div
              key={s.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              style={{ background: "#FBF9F3", border: "1px solid #C9C2AC", borderRadius: 10, padding: "12px 14px" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
                <div style={{ flex: 1, minWidth: 160, fontSize: 13.5, fontWeight: 600 }}>{s.name}</div>

                <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, color: "#565F66", cursor: "pointer", userSelect: "none" }}>
                  <ToggleSwitch checked={!!s.online_enabled} onChange={(v) => onPatch(s.id, { onlineEnabled: v })} />
                  {s.online_enabled ? "Online requests: On" : "Online requests: Off"}
                </label>

                <span className="font-mono" style={{ fontSize: 13 }}>₹</span>
                <input
                  className="nnc-focus"
                  type="number"
                  value={draftValue(s.id, "price", s.price)}
                  onChange={(e) => setDraft(s.id, "price", e.target.value)}
                  onBlur={() => commitDraft(s.id, "price", "price", (v) => (v !== "" && !isNaN(Number(v)) ? Number(v) : s.price))}
                  style={{ width: 72, border: "1px solid #C9C2AC", borderRadius: 6, padding: "5px 8px", fontSize: 13 }}
                />
                <button onClick={() => onDelete(s.id)} className="nnc-focus" style={{ background: "none", border: "none", color: "#AE3B2E", cursor: "pointer" }}>
                  <Trash2 size={15} />
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: 10 }}>
                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#8A8F94", marginBottom: 3 }}>Description (shown on hover)</label>
                  <textarea
                    className="nnc-focus"
                    value={draftValue(s.id, "description", s.description || "")}
                    onChange={(e) => setDraft(s.id, "description", e.target.value)}
                    onBlur={() => commitDraft(s.id, "description", "description")}
                    style={{ width: "100%", boxSizing: "border-box", border: "1px solid #C9C2AC", borderRadius: 6, padding: "6px 8px", fontSize: 12.5, minHeight: 40, resize: "vertical" }}
                    placeholder="Short description customers will see"
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#8A8F94", marginBottom: 3 }}>Estimated time</label>
                  <input
                    className="nnc-focus"
                    value={draftValue(s.id, "etaText", s.eta_text || "")}
                    onChange={(e) => setDraft(s.id, "etaText", e.target.value)}
                    onBlur={() => commitDraft(s.id, "etaText", "etaText")}
                    style={{ width: "100%", boxSizing: "border-box", border: "1px solid #C9C2AC", borderRadius: 6, padding: "6px 8px", fontSize: 12.5 }}
                    placeholder="e.g. 10 mins"
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {services.length === 0 && (
          <div style={{ textAlign: "center", padding: "30px 10px", color: "#565F66", fontSize: 13.5, border: "1px dashed #C9C2AC", borderRadius: 12 }}>
            No services yet — add your first one below.
          </div>
        )}
      </div>

      <form onSubmit={handleAdd} style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end", background: "#FBF9F3", border: "1px dashed #C9C2AC", borderRadius: 10, padding: 14 }}>
        <div style={{ flex: 2, minWidth: 180 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#565F66", marginBottom: 4 }}>New service name</label>
          <input className="nnc-focus" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} placeholder="e.g. Identity card update" />
        </div>
        <div style={{ width: 100 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#565F66", marginBottom: 4 }}>Price (₹)</label>
          <input className="nnc-focus" type="number" value={price} onChange={(e) => setPrice(e.target.value)} style={inputStyle} placeholder="0" />
        </div>
        <div style={{ width: 130 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#565F66", marginBottom: 4 }}>Est. time</label>
          <input className="nnc-focus" value={etaText} onChange={(e) => setEtaText(e.target.value)} style={inputStyle} placeholder="e.g. 10 mins" />
        </div>
        <div style={{ flex: 3, minWidth: 200 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#565F66", marginBottom: 4 }}>Description</label>
          <input className="nnc-focus" value={description} onChange={(e) => setDescription(e.target.value)} style={inputStyle} placeholder="Short description for customers" />
        </div>
        <button type="submit" className="nnc-focus" style={{ background: "#22262B", color: "#FBF9F3", border: "none", borderRadius: 8, padding: "9px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={14} /> Add
        </button>
      </form>
      <p style={{ fontSize: 11.5, color: "#8A8F94", marginTop: 8 }}>
        New services default to available online. Toggle it off for anything that's in-person only (e.g. passport photos, binding).
      </p>
    </div>
  );
}

function ToggleSwitch({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="nnc-focus"
      style={{
        width: 34,
        height: 19,
        borderRadius: 999,
        border: "none",
        cursor: "pointer",
        padding: 2,
        background: checked ? "#2F6B4F" : "#C9C2AC",
        display: "inline-flex",
        justifyContent: checked ? "flex-end" : "flex-start",
        transition: "background 0.2s ease",
      }}
    >
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} style={{ width: 15, height: 15, borderRadius: "50%", background: "#fff", display: "block" }} />
    </button>
  );
}