import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Gift,
  Heart,
  LayoutGrid,
  Link,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Mail,
  Menu,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  WandSparkles,
  X,
} from "lucide-react";
import { rpc, supabase } from "./lib/supabase";
import "./App.css";

const dateLabel = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const initials = (name) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function ChristmasTreeArt() {
  const artId = useId();
  return (
    <svg
      className="gift-art tree-art"
      viewBox="0 0 540 580"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`${artId}-tree-green`}
          x1="152"
          y1="114"
          x2="397"
          y2="455"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#17462a" />
          <stop offset=".55" stopColor="#0d3821" />
          <stop offset="1" stopColor="#092b1b" />
        </linearGradient>
        <radialGradient id={`${artId}-ornament-red`}>
          <stop stopColor="#ff7151" />
          <stop offset="1" stopColor="#a81e1a" />
        </radialGradient>
        <radialGradient id={`${artId}-ornament-gold`}>
          <stop stopColor="#fff0a8" />
          <stop offset="1" stopColor="#d39425" />
        </radialGradient>
      </defs>
      <ellipse
        cx="270"
        cy="525"
        rx="177"
        ry="15"
        fill="#4d0908"
        opacity=".55"
      />
      <path d="M250 442h40v92h-40z" fill="#593319" />
      <path
        d="M270 65 220 158l24-7-66 101 31-10-78 102 42-11-93 111h190V65Zm0 0 50 93-24-7 66 101-31-10 78 102-42-11 93 111H270V65Z"
        fill={`url(#${artId}-tree-green)`}
      />
      <g
        fill="none"
        stroke="#347447"
        strokeLinecap="round"
        strokeWidth="3"
        opacity=".75"
      >
        <path d="m250 133-48 24 33 2-61 31 43-2-65 44 51-9-84 64 64-19-89 84 80-31-96 87" />
        <path d="m290 133 48 24-33 2 61 31-43-2 65 44-51-9 84 64-64-19 89 84-80-31 96 87" />
        <path d="m270 177-83 57 53-8-83 61 74-23-98 82 90-36-102 91" />
        <path d="m270 177 83 57-53-8 83 61-74-23 98 82-90-36 102 91" />
        <path d="m270 272-123 79 82-22-108 80 121-42-89 79" />
        <path d="m270 272 123 79-82-22 108 80-121-42 89 79" />
      </g>
      <path
        d="M202 232c42 17 94 17 136 0M166 323c61 25 147 25 208 0M127 411c84 30 202 30 286 0"
        fill="none"
        stroke="#d3a64c"
        strokeWidth="2.5"
        opacity=".9"
      />
      <path
        d="M270 17 277 36l20 2-15 13 5 20-17-11-17 11 5-20-15-13 20-2 7-19Z"
        fill="#f7d779"
        stroke="#fff0ab"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M270 0v-12m-27 21-9-9m63 9 9-9m-45 63-4 12m26-12 4 12"
        stroke="#e9bd57"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g stroke="#f4cf77" strokeWidth="2">
        <path d="M216 181v15m-7-8h14M344 259v12m-6-6h12M181 369v14m-7-7h14M369 394v14m-7-7h14M272 306v12m-6-6h12M232 424v12m-6-6h12" />
      </g>
      <g stroke="#ffe2a0" strokeWidth="2">
        <circle cx="231" cy="221" r="16" fill={`url(#${artId}-ornament-red)`} />
        <path d="M219 216c6-7 17-9 24-3" fill="none" opacity=".8" />
        <circle
          cx="314"
          cy="298"
          r="18"
          fill={`url(#${artId}-ornament-gold)`}
        />
        <path d="M300 291c7-8 19-9 28-3" fill="none" opacity=".8" />
        <circle
          cx="182"
          cy="386"
          r="17"
          fill={`url(#${artId}-ornament-gold)`}
        />
        <path d="M169 380c7-8 18-9 27-3" fill="none" opacity=".8" />
        <circle cx="355" cy="420" r="19" fill={`url(#${artId}-ornament-red)`} />
        <path d="M341 413c7-8 19-9 29-3" fill="none" opacity=".8" />
        <circle cx="269" cy="335" r="14" fill={`url(#${artId}-ornament-red)`} />
        <path d="M259 330c5-6 14-7 21-2" fill="none" opacity=".8" />
        <circle
          cx="261"
          cy="451"
          r="14"
          fill={`url(#${artId}-ornament-gold)`}
        />
        <path d="M251 446c5-6 14-7 21-2" fill="none" opacity=".8" />
      </g>
      <g fill="#eac15e">
        <path d="m173 283 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2 5-10Z" />
        <path d="m383 330 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1 4-8Z" />
        <path d="m301 383 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1 4-8Z" />
      </g>
      <g fill="#e7b64f">
        <circle cx="145" cy="234" r="3" />
        <circle cx="395" cy="241" r="3" />
        <circle cx="125" cy="319" r="2.5" />
        <circle cx="418" cy="369" r="2.5" />
        <circle cx="216" cy="467" r="3" />
        <circle cx="329" cy="474" r="3" />
      </g>
    </svg>
  );
}
function Modal({ title, children, onClose, wide = false, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={`modal ${wide ? "wide" : ""} ${className}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-inner">
        <div className="modal-stars" aria-hidden="true">
          <span>✦</span>
          <span>✧</span>
          <span>✦</span>
        </div>
        <button
          className="icon-button modal-close"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>
        <h2 className="sr-only">{title}</h2>
        {children}
      </div>
    </dialog>
  );
}

function RevealCelebration() {
  return (
    <div className="reveal-celebration" aria-hidden="true">
      {Array.from({ length: 14 }, (_, index) => (
        <span key={index}>{index % 3 === 0 ? "✦" : "✧"}</span>
      ))}
    </div>
  );
}

function FirstReveal({ recipient, onClose }) {
  const [ready, setReady] = useState(false);
  const nameRef = useRef(null);
  useEffect(() => {
    if (!recipient) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = setTimeout(() => setReady(true), reducedMotion ? 0 : 3600);
    return () => clearTimeout(timer);
  }, [recipient]);
  useEffect(() => {
    if (ready) nameRef.current?.focus();
  }, [ready]);

  return (
    <Modal
      title="Your Secret Santa reveal"
      className={`first-reveal-modal ${ready ? "is-revealed" : recipient ? "is-unwrapping" : "is-preparing"}`}
      onClose={onClose}
    >
      <div className="first-reveal-content">
        <div className="reveal-orbit reveal-orbit-one" aria-hidden="true" />
        <div className="reveal-orbit reveal-orbit-two" aria-hidden="true" />
        <span className="section-kicker">
          ONE NAME. A LITTLE HOLIDAY DESTINY.
        </span>
        <div className="dramatic-gift-stage" aria-hidden="true">
          <div className="dramatic-gift-glow" />
          <div className="dramatic-gift-rays" />
          <div className="dramatic-gift">
            <div className="dramatic-gift-box" />
            <div className="dramatic-gift-lid">
              <span className="gift-bow gift-bow-left" />
              <span className="gift-bow gift-bow-right" />
            </div>
            <span className="dramatic-gift-seal">
              <Heart size={23} fill="currentColor" />
            </span>
          </div>
          <Sparkles className="gift-sparkle gift-sparkle-one" size={27} />
          <Sparkles className="gift-sparkle gift-sparkle-two" size={20} />
          <Sparkles className="gift-sparkle gift-sparkle-three" size={16} />
        </div>
        <div className="first-reveal-copy" role="status" aria-live="polite">
          {ready ? (
            <>
              <p className="reveal-handwritten">And your little secret is...</p>
              <h2 ref={nameRef} tabIndex={-1}>
                {recipient.name}
              </h2>
              <p>You&apos;re their Secret Santa. Make it a little magical.</p>
            </>
          ) : (
            <>
              <h2>
                {recipient
                  ? "Some secrets are worth the wait."
                  : "Your little secret is on its way."}
              </h2>
              <p>
                {recipient
                  ? "Untying the ribbon. Letting a little magic out."
                  : "Opening your permanent draw securely..."}
              </p>
              <div className="reveal-suspense-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            </>
          )}
        </div>
        {ready && (
          <>
            <RevealCelebration />
            <div className="reveal-confetti" aria-hidden="true">
              {Array.from({ length: 60 }, (_, index) => (
                <span
                  key={index}
                  style={{
                    "--confetti-x": `${(index * 37) % 101}%`,
                    "--confetti-drift": `${((index * 47) % 260) - 130}px`,
                    "--confetti-delay": `${(index % 11) * 0.06}s`,
                    "--confetti-turn": `${180 + index * 43}deg`,
                  }}
                />
              ))}
            </div>
          </>
        )}
        <div className="first-reveal-footer">
          {recipient ? (
            <button
              className={`button ${ready ? "primary" : "reveal-skip"}`}
              onClick={onClose}
            >
              {ready ? (
                <>
                  Keep my secret <ArrowRight size={17} />
                </>
              ) : (
                "Skip the suspense"
              )}
            </button>
          ) : (
            <p className="muted small-text">
              One person. One pick. Yours to keep.
            </p>
          )}
          <span className="little-secret">
            <LockKeyhole size={12} /> Just between you and Santa.
          </span>
        </div>
      </div>
    </Modal>
  );
}

function WishlistReminder({ onClose, onAddWishlist }) {
  return (
    <Modal
      title="A little reminder to fill in your wishlist"
      className="wishlist-reminder-modal"
      onClose={onClose}
    >
      <div className="wishlist-reminder-content">
        <div className="wishlist-reminder-stage" aria-hidden="true">
          <div className="wishlist-reminder-rays" />
          <div className="wishlist-reminder-orbit wishlist-reminder-orbit-one" />
          <div className="wishlist-reminder-orbit wishlist-reminder-orbit-two" />
          <div className="wishlist-reminder-gift">
            <Gift size={49} strokeWidth={1.2} />
            <span>
              <Heart size={17} fill="currentColor" />
            </span>
          </div>
          <Sparkles
            className="wishlist-reminder-sparkle sparkle-one"
            size={22}
          />
          <Sparkles
            className="wishlist-reminder-sparkle sparkle-two"
            size={16}
          />
          <Sparkles
            className="wishlist-reminder-sparkle sparkle-three"
            size={19}
          />
        </div>
        <span className="section-kicker">
          THE REVEAL WAS ONLY THE BEGINNING
        </span>
        <p className="wishlist-reminder-script">
          One last little bit of magic…
        </p>
        <h2>Your Santa needs a few clues.</h2>
        <p className="wishlist-reminder-description">
          You&apos;ve drawn your person. Now give the Santa who drew{" "}
          <em>you</em> a little inspiration for something you&apos;ll love.
        </p>
        <div className="wishlist-reminder-example">
          <Heart size={15} />
          <span>Books, cozy socks, snacks… anything that feels like you.</span>
        </div>
        <button
          type="button"
          className="wishlist-reminder-cta"
          onClick={onAddWishlist}
        >
          Help Santa get it right <ArrowDown size={16} />
        </button>
        <button
          type="button"
          className="wishlist-reminder-later"
          onClick={onClose}
        >
          Maybe later
        </button>
        <span className="wishlist-reminder-private">
          <LockKeyhole size={12} /> Only your Secret Santa can see your wishes.
        </span>
      </div>
    </Modal>
  );
}

function WishlistAddedNotification({ onClose, onSeeWishlist }) {
  return (
    <Modal
      title="Your assigned person added a wishlist"
      className="wishlist-added-modal"
      onClose={onClose}
    >
      <div className="wishlist-added-content">
        <div className="wishlist-added-emblem" aria-hidden="true">
          <div className="wishlist-added-orbit" />
          <span>
            <Heart size={30} fill="currentColor" />
          </span>
          <Sparkles className="wishlist-added-sparkle" size={20} />
        </div>
        <span className="section-kicker">GOOD NEWS, SANTA</span>
        <p className="wishlist-added-script">A little wish just landed…</p>
        <h2>Your person left you a wishlist.</h2>
        <p className="wishlist-added-description">
          They added a few hints to help you find something they&apos;ll love.
          Your next little bit of gift magic just got easier.
        </p>
        <button
          type="button"
          className="wishlist-added-cta"
          onClick={onSeeWishlist}
        >
          See their wishes <Eye size={16} />
        </button>
        <button
          type="button"
          className="wishlist-added-later"
          onClick={onClose}
        >
          I&apos;ll peek later
        </button>
        <span className="wishlist-added-private">
          <LockKeyhole size={12} /> Just for your eyes.
        </span>
      </div>
    </Modal>
  );
}

function ErrorMessage({ children }) {
  return children ? (
    <div className="form-error" role="alert">
      {children}
    </div>
  ) : null;
}

function AccountForm({ onDone, initialSignup = false, player = false }) {
  const [signup, setSignup] = useState(initialSignup);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!supabase) {
      setError(
        "Connect your free Supabase project first. See the setup guide in README.",
      );
      return;
    }
    const form = new FormData(event.currentTarget);
    if (signup && form.get("password") !== form.get("confirmPassword")) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const credentials = {
        email: form.get("email").trim(),
        password: form.get("password"),
      };
      const { data, error: authError } = signup
        ? await supabase.auth.signUp({
            ...credentials,
            options: {
              data: player ? {} : { name: form.get("name").trim() },
              emailRedirectTo: window.location.href.split("#")[0],
            },
          })
        : await supabase.auth.signInWithPassword(credentials);
      if (authError) throw authError;
      if (!data.session)
        throw new Error(
          "Signup did not create a login session. If you already have an account, log in instead. Otherwise, ask the organizer to disable Confirm email in Supabase Auth settings.",
        );
      await onDone(data.session);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="form-heading">
        <span className="section-kicker">
          {player
            ? "YOUR OWN LITTLE HOLIDAY SECRET"
            : "YOUR ORGANIZER WORKSHOP"}
        </span>
        <h2>
          {player
            ? signup
              ? "Create your player account."
              : "Log in to your draw."
            : signup
              ? "Start a little tradition."
              : "Welcome back, Santa."}
        </h2>
        <p>
          {player
            ? "Use the same email your organizer invited. No email verification is required."
            : signup
              ? "Create an account to organize your own exchanges."
              : "Log in to create and manage your exchanges."}
        </p>
      </div>
      <form onSubmit={submit}>
        {signup && !player && (
          <label>
            Your name
            <input
              name="name"
              autoComplete="name"
              placeholder="How should we call you?"
              required
              maxLength={60}
            />
          </label>
        )}
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
            maxLength={254}
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            placeholder={signup ? "At least 10 characters" : "Your password"}
            required
            minLength={signup ? 10 : 1}
            maxLength={128}
          />
        </label>
        {signup && (
          <label>
            Confirm password
            <input
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Enter your password again"
              required
              minLength={10}
              maxLength={128}
            />
          </label>
        )}
        <ErrorMessage>{error}</ErrorMessage>
        <button className="button primary full" disabled={busy}>
          {busy ? (
            <LoaderCircle className="spin" size={18} />
          ) : (
            <>
              {signup ? "Create my account" : "Log in"} <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>
      <p className="auth-switch">
        {signup ? "Already have an account?" : "First time here?"}{" "}
        <button
          disabled={busy}
          onClick={() => {
            setSignup(!signup);
            setError("");
          }}
        >
          {signup ? "Log in" : "Sign up"}
        </button>
      </p>
      <p className="center-note">
        {player
          ? "Your login protects your draw. Please use only your own email."
          : "One account to organize exchanges and open your own invitations."}
      </p>
    </>
  );
}

function AuthForm({ onClose, ...props }) {
  return (
    <Modal title="Log in or sign up" onClose={onClose}>
      <AccountForm {...props} />
    </Modal>
  );
}

function CreateForm({ onClose, onCreated, user }) {
  const [players, setPlayers] = useState([
    { name: "", email: "" },
    { name: "", email: "" },
  ]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  function updatePlayer(index, field, value) {
    setPlayers((previous) =>
      previous.map((player, i) =>
        i === index ? { ...player, [field]: value } : player,
      ),
    );
  }
  async function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const game = await rpc("create_exchange", {
        p_title: data.get("title").trim(),
        p_budget: data.get("budget").trim(),
        p_date: data.get("date"),
        p_note: data.get("note").trim(),
        p_players: players,
      });
      onCreated(game);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title="Create an exchange" onClose={onClose} wide>
      <div className="form-heading">
        <span className="section-kicker">A NEW LITTLE TRADITION</span>
        <h2>Gather your good people.</h2>
        <p>
          Add everyone once. Each person can draw as soon as they open the link.
        </p>
      </div>
      <form className="create-form" onSubmit={submit}>
        <label>
          Give your exchange a name
          <input
            name="title"
            placeholder="The office merry-makers"
            maxLength={80}
            required
          />
        </label>
        <div className="form-row">
          <label>
            Gift budget
            <input
              name="budget"
              placeholder="e.g. ₹1,000 or $25"
              required
              maxLength={40}
            />
          </label>
          <label>
            Gift exchange date
            <input
              name="date"
              type="date"
              min={new Date().toLocaleDateString("en-CA")}
              required
            />
          </label>
        </div>
        <label>
          A note for your team <span className="optional">(optional)</span>
          <textarea
            name="note"
            placeholder="Handmade, heartfelt, or hilariously on-brand. Make it thoughtful!"
            maxLength={1000}
            rows={2}
          />
        </label>
        <div className="guest-heading">
          <h3>The nice list</h3>
          <span>{players.length + 1} people, including you</span>
        </div>
        <div className="self-player">
          <span className="avatar">
            {initials(user.user_metadata?.name || user.email)}
          </span>
          <div>
            <strong>
              {user.user_metadata?.name || user.email.split("@")[0]}{" "}
              <span className="optional">(you, the organizer)</span>
            </strong>
            <small>{user.email}</small>
          </div>
          <Check size={18} />
        </div>
        <div className="player-inputs">
          {players.map((player, index) => (
            <div className="player-input-row" key={index}>
              <input
                aria-label={`Teammate ${index + 1} name`}
                placeholder="Teammate's name"
                value={player.name}
                required
                maxLength={60}
                onChange={(e) => updatePlayer(index, "name", e.target.value)}
              />
              <input
                aria-label={`Teammate ${index + 1} email`}
                type="email"
                placeholder="their@company.com"
                value={player.email}
                required
                maxLength={254}
                onChange={(e) => updatePlayer(index, "email", e.target.value)}
              />
              <button
                type="button"
                className="icon-button"
                disabled={players.length <= 2}
                aria-label={`Remove teammate ${index + 1}`}
                onClick={() =>
                  setPlayers(players.filter((_, i) => i !== index))
                }
              >
                <X size={17} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="text-button"
          disabled={players.length >= 99}
          onClick={() => setPlayers([...players, { name: "", email: "" }])}
        >
          <Plus size={16} /> Add another teammate
        </button>
        <ErrorMessage>{error}</ErrorMessage>
        <p className="center-note">
          The guest list is final when you create the game. Keep the link in
          your team chat. Players sign in using their invited email and
          password.
        </p>
        <div className="form-footer">
          <span>
            <Link size={15} /> Share one link in your group chat.
          </span>
          <button className="button primary" disabled={busy}>
            {busy ? (
              <LoaderCircle className="spin" size={18} />
            ) : (
              <>
                Create exchange <ArrowRight size={17} />
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function GamePanel({ initialGame, onClose, onUpdate, onDelete }) {
  const [game, setGame] = useState(initialGame);
  const [wishlist, setWishlist] = useState(initialGame.wishlist);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [revealing, setRevealing] = useState(false);
  const [recipientVisible, setRecipientVisible] = useState(false);
  const [wishlistReminderDismissed, setWishlistReminderDismissed] =
    useState(false);
  const [wishlistNotificationPending, setWishlistNotificationPending] =
    useState(
      Boolean(initialGame.revealed && initialGame.recipient?.wishlist?.trim()),
    );
  const [wishlistRefreshError, setWishlistRefreshError] = useState("");
  const headingRef = useRef(null);
  const recipientHeadingRef = useRef(null);
  const wishlistRef = useRef(null);
  const recipient = game.recipient;
  const wishlistNeedsLove = game.revealed && !game.wishlist?.trim();
  const wishlistReminderOpen =
    wishlistNeedsLove && !revealing && !wishlistReminderDismissed;
  useEffect(() => {
    headingRef.current?.focus();
  }, []);
  useEffect(() => {
    if (!game.revealed || !recipient || recipient.wishlist?.trim()) return;

    let active = true;
    let refreshing = false;
    const checkWishlist = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const updated = await rpc("exchange_details", { p_id: game.id });
        if (!active) return;
        setWishlistRefreshError("");
        if (updated.recipient?.wishlist?.trim()) {
          setGame(updated);
          onUpdate(updated);
          setWishlistNotificationPending(true);
        }
      } catch (err) {
        if (active) setWishlistRefreshError(err.message);
      } finally {
        refreshing = false;
      }
    };
    const interval = window.setInterval(checkWishlist, 10_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [game.id, game.revealed, onUpdate, recipient]);
  const joined = game.players.filter((p) => p.joined).length;
  async function action(name, args = {}) {
    setBusy(name);
    setError("");
    setMessage("");
    if (name === "reveal_recipient") setRevealing(true);
    try {
      const updated = await rpc(name, {
        p_id: game.id,
        ...args,
      });
      if (
        name === "reveal_recipient" &&
        (!updated.revealed || !updated.recipient)
      ) {
        throw new Error(
          "Your draw could not be opened. Please refresh and try again.",
        );
      }
      setGame(updated);
      onUpdate(updated);
      setBusy("");
      setWishlistRefreshError("");
      if (name === "save_wishlist") {
        setWishlistReminderDismissed(Boolean(updated.wishlist?.trim()));
        setMessage("Your wishlist is saved. Only your Santa can see it.");
      }
    } catch (err) {
      setError(err.message);
      setBusy("");
      setRevealing(false);
    }
  }
  function closeReveal() {
    setRevealing(false);
    setRecipientVisible(false);
    requestAnimationFrame(() => {
      (recipientHeadingRef.current || headingRef.current)?.focus();
    });
  }
  function openWishlistEditor() {
    setWishlistReminderDismissed(true);
    requestAnimationFrame(() => {
      wishlistRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      wishlistRef.current?.focus({ preventScroll: true });
    });
  }
  async function copyInvite() {
    setError("");
    setMessage("");
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}${window.location.pathname}?invite=${game.invite}`,
      );
      setMessage("Invitation copied! Drop it in your team chat.");
    } catch {
      setError(
        "Clipboard access was blocked. Select and copy the invitation link below instead.",
      );
    }
  }
  return (
    <section className="exchange-page" aria-labelledby="exchange-title">
      <div className="exchange-page-actions">
        <button className="exchange-back" onClick={onClose}>
          <ArrowLeft size={16} /> Back to my exchanges
        </button>
        {game.organizer && (
          <button className="exchange-delete" onClick={() => onDelete(game)}>
            <Trash2 size={15} /> Delete exchange
          </button>
        )}
      </div>
      <div className="exchange-hero">
        <div
          className="exchange-hero-tree exchange-hero-tree-left"
          aria-hidden="true"
        >
          <ChristmasTreeArt />
        </div>
        <div className="exchange-hero-copy">
          <span className="section-kicker">
            GOOD PEOPLE. LITTLE SECRETS. GREAT GIFTS.
          </span>
          <h1>
            Who&apos;s your <span>Secret Santa?</span>
          </h1>
          <p>A little thought. A lovely surprise. A secret worth keeping.</p>
          <span className="exchange-hero-tag">
            <Sparkles size={14} /> Let the merry little mysteries begin
          </span>
        </div>
        <div
          className="exchange-hero-tree exchange-hero-tree-right"
          aria-hidden="true"
        >
          <ChristmasTreeArt />
        </div>
      </div>
      <div className="exchange-page-header">
        <div className="exchange-page-heading">
          <span className="section-kicker">
            {game.organizer
              ? "YOUR EXCHANGE · ORGANIZER"
              : "YOUR SECRET SANTA EXCHANGE"}
          </span>
          <h2 id="exchange-title" ref={headingRef} tabIndex={-1}>
            {game.title}
          </h2>
          <p>Hi {game.me.name}, your little moment of magic awaits.</p>
        </div>
        <div className="game-meta">
          <span>
            <CalendarDays size={15} /> {dateLabel(game.date)}
          </span>
          <span>
            <Gift size={15} /> {game.budget}
          </span>
        </div>
      </div>
      {game.note && <p className="organizer-note">“{game.note}”</p>}
      <div className="game-columns">
        <div className="exchange-main">
          <div
            className={`reveal-card ${revealing ? "opening" : ""} ${game.revealed ? "opened" : ""}`}
          >
            <span className="section-kicker">
              01 /{" "}
              {game.revealed ? "YOUR SECRET MISSION" : "THE BIG LITTLE REVEAL"}
            </span>
            {game.revealed ? (
              <div className="recipient-reveal">
                <div
                  id="recipient-details"
                  className={
                    recipientVisible ? "recipient-details" : "recipient-cover"
                  }
                  role="status"
                  aria-live={revealing ? "off" : "polite"}
                >
                  {recipientVisible ? (
                    <>
                      <div className="recipient-avatar">
                        {initials(game.recipient.name)}
                      </div>
                      <p>You&apos;re making Christmas special for</p>
                      <h2 ref={recipientHeadingRef} tabIndex={-1}>
                        {game.recipient.name}
                      </h2>
                      <span className="recipient-email">
                        {game.recipient.email}
                      </span>
                      <div className="recipient-wishes">
                        <div className="recipient-wishes-heading">
                          <Heart size={16} />
                          <h3>Wishlist</h3>
                        </div>
                        <p>
                          {game.recipient.wishlist ||
                            "No wishlist yet. A thoughtful surprise is always a good idea."}
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="sealed-recipient" aria-hidden="true">
                        <Gift size={36} strokeWidth={1.3} />
                        <div className="secret-name-lines">
                          <span />
                          <span />
                        </div>
                        <span className="secret-lock">
                          <LockKeyhole size={13} />
                        </span>
                      </div>
                      <h2>
                        A name worth
                        <br />
                        keeping secret.
                      </h2>
                      <p>
                        Your person is picked. Peek when the coast is clear.
                      </p>
                    </>
                  )}
                </div>
                <div className="recipient-actions">
                  <button
                    type="button"
                    className="button primary recipient-visibility"
                    aria-expanded={recipientVisible}
                    aria-controls="recipient-details"
                    onClick={() => setRecipientVisible((visible) => !visible)}
                  >
                    {recipientVisible ? (
                      <>
                        <EyeOff size={16} /> Hide my person
                      </>
                    ) : (
                      <>
                        <Eye size={16} /> Show my person
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="text-button reveal-replay"
                    aria-haspopup="dialog"
                    disabled={Boolean(busy)}
                    onClick={() => {
                      setRecipientVisible(false);
                      setRevealing(true);
                    }}
                  >
                    <RefreshCw size={15} /> Replay reveal
                  </button>
                </div>
                <span className="little-secret">
                  <LockKeyhole size={12} />{" "}
                  {recipientVisible
                    ? "Just for your eyes. Hide it before you step away."
                    : "Hidden on every visit. Your secret stays yours."}
                </span>
              </div>
            ) : (
              <>
                <div className="envelope">
                  <div className="envelope-flap" />
                  <Heart
                    className="envelope-seal"
                    size={24}
                    fill="currentColor"
                  />
                </div>
                <h3>
                  {revealing
                    ? "A little magic is happening…"
                    : "Someone has your name on it."}
                </h3>
                <p>Your person is ready. No waiting for anyone else.</p>
                <button
                  className="button primary"
                  disabled={Boolean(busy)}
                  onClick={() => action("reveal_recipient")}
                >
                  {revealing ? (
                    <LoaderCircle size={17} className="spin" />
                  ) : (
                    <>
                      <Sparkles size={16} /> Reveal my person
                    </>
                  )}
                </button>
                <span className="little-secret">
                  <ShieldCheck size={13} /> One person. One pick. Yours to keep.
                </span>
              </>
            )}
          </div>
        </div>
        <aside className="exchange-sidebar">
          <div className="exchange-side-card">
            <span className="section-kicker">02 / DEAR SANTA</span>
            <span className="exchange-side-icon">
              <Heart size={19} />
            </span>
            <h2>A little wish list.</h2>
            <p>
              A few thoughtful hints for the Santa who picked you. Dream a
              little.
            </p>
            <form
              className="wishlist-form"
              onSubmit={(event) => {
                event.preventDefault();
                action("save_wishlist", { p_wishlist: wishlist });
              }}
            >
              <label>
                <Heart size={16} /> A few things you love
                <textarea
                  ref={wishlistRef}
                  value={wishlist}
                  onChange={(e) => setWishlist(e.target.value)}
                  maxLength={1000}
                  rows={3}
                  placeholder="Coffee, cozy socks, books… give your Santa a little nudge."
                />
              </label>
              <button className="text-button" disabled={Boolean(busy)}>
                Save my wishlist <ArrowRight size={14} />
              </button>
            </form>
            <p className="wishlist-privacy">
              <LockKeyhole size={13} /> Your wishes are shared only with your
              Secret Santa.
            </p>
          </div>
        </aside>
      </div>
      <div className="exchange-privacy-note">
        <ShieldCheck size={18} />
        <span>
          Your draw stays the same. Your screen only shares it when you choose.
        </span>
      </div>
      {game.organizer && (
        <section
          className="guest-list exchange-side-card"
          aria-labelledby="guest-list-title"
        >
          <div className="guest-heading">
            <h3 id="guest-list-title">The nice list</h3>
            <button
              className="icon-button"
              title="Refresh guest list"
              aria-label="Refresh guest list"
              disabled={Boolean(busy)}
              onClick={() => action("exchange_details")}
            >
              <RefreshCw size={15} />
            </button>
          </div>
          <p className="muted small-text">
            {joined} of {game.players.length} have joined the fun
          </p>
          <div className="progress-track">
            <span
              style={{
                width: `${game.players.length ? (joined / game.players.length) * 100 : 0}%`,
              }}
            />
          </div>
          <div
            className="guest-scroll"
            role="list"
            aria-label="Guests"
            tabIndex={0}
          >
            {game.players.map((p, index) => (
              <div className="guest" key={p.id} role="listitem">
                <span className={`avatar color-${index % 4}`}>
                  {initials(p.name)}
                </span>
                <div>
                  <strong>
                    {p.name}
                    {p.me ? " (you)" : ""}
                  </strong>
                  <small>{p.email}</small>
                  <small>
                    {p.revealed
                      ? "Name drawn"
                      : p.joined
                        ? "Joined"
                        : "Invitation waiting"}
                  </small>
                </div>
                {p.joined ? (
                  <CheckCheck size={16} className="green-icon" />
                ) : (
                  <Mail size={15} className="muted" />
                )}
              </div>
            ))}
          </div>
          <div className="organizer-controls">
            <button className="button secondary full" onClick={copyInvite}>
              <Copy size={15} /> Copy invitation link
            </button>
            <input
              className="invite-copy"
              readOnly
              aria-label="Invitation link"
              value={`${window.location.origin}${window.location.pathname}?invite=${game.invite}`}
              onFocus={(event) => event.target.select()}
            />
            <div className="locked-note">
              <ShieldCheck size={16} /> Everyone can draw independently. No
              repeats, no reshuffles.
            </div>
          </div>
        </section>
      )}
      <ErrorMessage>{error || wishlistRefreshError}</ErrorMessage>
      {message && (
        <div className="form-success" role="status">
          {message}
        </div>
      )}
      {revealing && (
        <FirstReveal
          recipient={game.revealed ? game.recipient : null}
          onClose={closeReveal}
        />
      )}
      {wishlistReminderOpen && (
        <WishlistReminder
          onClose={() => setWishlistReminderDismissed(true)}
          onAddWishlist={openWishlistEditor}
        />
      )}
      {wishlistNotificationPending && !wishlistReminderOpen && !revealing && (
        <WishlistAddedNotification
          onClose={() => setWishlistNotificationPending(false)}
          onSeeWishlist={() => {
            setWishlistNotificationPending(false);
            setRecipientVisible(true);
            requestAnimationFrame(() => {
              recipientHeadingRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "center",
              });
              recipientHeadingRef.current?.focus({ preventScroll: true });
            });
          }}
        />
      )}
    </section>
  );
}

function Invitation({ token, user, onAuthenticated, onClose, onJoined }) {
  const [invitation, setInvitation] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    rpc("invitation_details", { p_token: token })
      .then((data) => {
        if (active) setInvitation(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [token]);
  async function join() {
    setBusy(true);
    setError("");
    try {
      onJoined(await rpc("join_exchange", { p_token: token }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  async function switchAccount() {
    setBusy(true);
    setError("");
    try {
      const { error: authError } = await supabase.auth.signOut({
        scope: "local",
      });
      if (authError) throw authError;
      onAuthenticated(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title="You're invited" onClose={onClose}>
      <div className="invitation-panel">
        <div className="invitation-art" aria-hidden="true">
          <span className="invitation-sparkle">✦</span>
          <img src="/santa-and-reindeer.png" alt="" />
          <span className="invitation-sparkle">✧</span>
        </div>
        <span className="section-kicker">SOMETHING MERRY IS WAITING</span>
        <h2>You're on the nice list.</h2>
        {invitation ? (
          <>
            <p>
              You've been invited to <strong>{invitation.title}</strong>.
            </p>
            <div className="invitation-meta">
              <span>
                <CalendarDays size={16} /> {dateLabel(invitation.date)}
              </span>
              <span>
                <Gift size={16} /> {invitation.budget}
              </span>
            </div>
            {user ? (
              <>
                <div className="self-player">
                  <Mail size={18} />
                  <div>
                    <strong>Signed in as</strong>
                    <small>{user.email}</small>
                  </div>
                </div>
                <button
                  className="button primary full"
                  disabled={busy}
                  onClick={join}
                >
                  {busy ? (
                    <LoaderCircle className="spin" size={18} />
                  ) : (
                    <>
                      Open my draw <ArrowRight size={17} />
                    </>
                  )}
                </button>
                <button
                  className="text-button"
                  disabled={busy}
                  onClick={switchAccount}
                >
                  Use another account
                </button>
                <p className="center-note">
                  Only the player matching your account email can be opened.
                </p>
              </>
            ) : (
              <AccountForm
                player
                onDone={async (nextSession) => {
                  onAuthenticated(nextSession);
                  await join();
                }}
              />
            )}
          </>
        ) : (
          !error && <LoaderCircle className="spin" />
        )}
        <ErrorMessage>{error}</ErrorMessage>
      </div>
    </Modal>
  );
}

function Preview({ onClose, onCreate }) {
  const [opened, setOpened] = useState(false);
  return (
    <Modal title="Try the magic" onClose={onClose}>
      <div className={`preview-panel ${opened ? "confetti" : ""}`}>
        {opened && <RevealCelebration />}
        <span className="pill">JUST A LITTLE PREVIEW</span>
        <div className="preview-gift">
          <Gift size={65} strokeWidth={1} />
        </div>
        <h2>
          {opened ? "Meet your merry mission." : "The best part? The reveal."}
        </h2>
        <p>
          {opened
            ? "In a real exchange, your teammate’s name and wishlist appear right here. Your assigned person stays the same on every visit."
            : "No awkward paper slips. No picking your own name. Just a little moment of holiday magic."}
        </p>
        {opened ? (
          <>
            <div className="example-recipient">
              <span className="avatar">JL</span>
              <div>
                <strong>Jamie, your future gift recipient</strong>
                <small>“Books, matcha & all things cozy.”</small>
              </div>
            </div>
            <button className="button primary full" onClick={onCreate}>
              Make it real <ArrowRight size={17} />
            </button>
          </>
        ) : (
          <button
            className="button primary full"
            onClick={() => setOpened(true)}
          >
            <Sparkles size={17} /> Unwrap a little preview
          </button>
        )}
        <span className="center-note">
          Illustration only. No account or real assignment created.
        </span>
      </div>
    </Modal>
  );
}

function App() {
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(Boolean(supabase));
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [authIntent, setAuthIntent] = useState("home");
  const [selectedGame, setSelectedGame] = useState(null);
  const [selectedId, setSelectedId] = useState(
    () => new URLSearchParams(window.location.search).get("exchange") || "",
  );
  const [gameError, setGameError] = useState("");
  const [tab, setTab] = useState("overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [inviteToken, setInviteToken] = useState(
    () => new URLSearchParams(window.location.search).get("invite") || "",
  );
  const [joinLink, setJoinLink] = useState("");
  const [joinError, setJoinError] = useState("");
  const [deleteGame, setDeleteGame] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const deletedIds = useRef(new Set());
  const user = session?.user?.is_anonymous ? null : session?.user;
  const userId = user?.id;
  const name =
    user?.user_metadata?.name || user?.email?.split("@")[0] || "Santa";
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data, error: authError }) => {
      if (!active) return;
      if (authError) setError(authError.message);
      setSession(data.session);
      setBooting(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession || nextSession.user.is_anonymous) {
        setGames([]);
        setSelectedGame(null);
        setModal(null);
        setDeleteGame(null);
      }
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);
  const loadGames = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const result = await rpc("exchange_list");
      setGames(result.filter((game) => !deletedIds.current.has(game.id)));
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);
  useEffect(() => {
    if (!userId) return;
    const timeout = setTimeout(loadGames, 0);
    const interval = setInterval(loadGames, 20_000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [loadGames, userId]);
  useEffect(() => {
    function syncLocation() {
      const params = new URLSearchParams(window.location.search);
      setSelectedId(params.get("exchange") || "");
      setInviteToken(params.get("invite") || "");
      setSelectedGame(null);
      setGameError("");
      setModal(null);
      setTab("exchanges");
    }
    window.addEventListener("popstate", syncLocation);
    return () => window.removeEventListener("popstate", syncLocation);
  }, []);
  useEffect(() => {
    if (!selectedId || !userId || selectedGame?.id === selectedId) return;
    let active = true;
    rpc("exchange_details", { p_id: selectedId })
      .then((game) => {
        if (active) {
          setSelectedGame(game);
          setGameError("");
        }
      })
      .catch((err) => {
        if (active) setGameError(err.message);
      });
    return () => {
      active = false;
    };
  }, [selectedId, userId, selectedGame?.id]);
  function login(intent = "home") {
    setAuthIntent(intent);
    setModal("auth");
  }
  function create() {
    if (user) setModal("create");
    else login("create");
  }
  function updateGame(game) {
    setGames((previous) =>
      deletedIds.current.has(game.id)
        ? previous
        : [game, ...previous.filter((g) => g.id !== game.id)],
    );
  }
  function requestDelete(game) {
    setDeleteError("");
    setDeleteGame(game);
  }
  async function confirmDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      await rpc("delete_exchange", { p_id: deleteGame.id });
      deletedIds.current.add(deleteGame.id);
      setGames((previous) => previous.filter((g) => g.id !== deleteGame.id));
      if (selectedId === deleteGame.id) showTab("exchanges");
      setDeleteGame(null);
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  }
  function openGame(game) {
    window.history.pushState(
      {},
      "",
      `?exchange=${encodeURIComponent(game.id)}`,
    );
    setSelectedId(game.id);
    setSelectedGame(game);
    setGameError("");
    setInviteToken("");
    setModal(null);
    setMobileMenu(false);
    window.scrollTo(0, 0);
  }
  function showTab(nextTab) {
    if (selectedId) window.history.pushState({}, "", window.location.pathname);
    setSelectedId("");
    setSelectedGame(null);
    setGameError("");
    setTab(nextTab);
    setMobileMenu(false);
    window.scrollTo(0, 0);
  }
  function joined(game) {
    updateGame(game);
    openGame(game);
  }
  function closeInvite() {
    setInviteToken("");
    window.history.replaceState({}, "", window.location.pathname);
  }
  function parseInvite(event) {
    event.preventDefault();
    setJoinError("");
    try {
      const url = new URL(joinLink.trim());
      const value = url.searchParams.get("invite");
      if (!value || !/^[a-f0-9]{64}$/.test(value))
        throw new Error(
          "Paste a complete Dear Santa invitation link from your organizer.",
        );
      setSelectedId("");
      setSelectedGame(null);
      setGameError("");
      setInviteToken(value);
      setModal(null);
      window.history.pushState({}, "", `?invite=${value}`);
    } catch (err) {
      setJoinError(
        err instanceof TypeError
          ? "That does not look like a valid invitation URL."
          : err.message,
      );
    }
  }
  async function logout() {
    const { error: logoutError } = await supabase.auth.signOut({
      scope: "local",
    });
    if (logoutError) setError(logoutError.message);
    else {
      setGames([]);
      setTab("overview");
      setModal(null);
    }
  }
  const activeGames = games.filter((g) => !g.revealed).length;
  return (
    <div className={`app-shell${selectedId ? " exchange-shell" : ""}`}>
      <aside className={`sidebar ${mobileMenu ? "mobile-open" : ""}`}>
        <a href="./" className="brand" aria-label="Dear Santa home">
          <span className="brand-mark">
            <Gift size={25} strokeWidth={1.5} />
          </span>
          <span>
            dear santa<span className="brand-period">.</span>
            <small>A LITTLE JOY, SECRETLY DELIVERED</small>
          </span>
        </a>
        <div className="workspace-label">
          YOUR HOLIDAY CORNER <span>✦</span>
        </div>
        <nav aria-label="Main navigation">
          <button
            className={
              !selectedId && tab === "overview" ? "nav-item active" : "nav-item"
            }
            onClick={() => {
              showTab("overview");
            }}
          >
            <LayoutGrid size={18} /> Home <span className="nav-dot" />
          </button>
          <button
            className={
              selectedId || tab === "exchanges" ? "nav-item active" : "nav-item"
            }
            onClick={() => {
              showTab("exchanges");
            }}
          >
            <Gift size={18} /> My exchanges{" "}
            {games.length > 0 && (
              <span className="nav-count">{games.length}</span>
            )}
          </button>
          <button
            className="nav-item"
            onClick={() => {
              setModal("how");
              setMobileMenu(false);
            }}
          >
            <WandSparkles size={18} /> How it works{" "}
            <span className="nav-new">THE MAGIC</span>
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <Sparkles size={21} />
            <p>
              A little thought.
              <br />
              <em>A lot of joy.</em>
            </p>
            <span>
              It's not about what's in the box.
              <br />
              It's about who's behind it.
            </span>
            <div className="note-doodle">
              with love, santa <Heart size={12} />
            </div>
          </div>
          <div className="sidebar-account">
            {user ? (
              <>
                <span className="avatar">{initials(name)}</span>
                <div>
                  <strong>{name}</strong>
                  <small>Certified joy-spreader</small>
                </div>
                <button
                  className="icon-button"
                  onClick={logout}
                  aria-label="Log out"
                >
                  <LogOut size={17} />
                </button>
              </>
            ) : (
              <>
                <span className="guest-avatar">
                  <Heart size={19} />
                </span>
                <div>
                  <strong>Your seat is waiting</strong>
                  <button className="login-link" onClick={() => login()}>
                    Log in or sign up <ArrowRight size={12} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </aside>
      {mobileMenu && (
        <button
          className="menu-backdrop"
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-toggle"
              aria-label="Open menu"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={21} />
            </button>
            <span>Your workspace</span>
            <ChevronRight size={13} />
            <strong>
              {selectedId
                ? "Exchange"
                : tab === "overview"
                  ? "Overview"
                  : "My exchanges"}
            </strong>
          </div>
          <div className="topbar-right">
            <span className="holiday-tag">
              <span /> A season for giving
            </span>
            <button className="top-join" onClick={() => setModal("join")}>
              <Link size={15} /> Join an exchange <ArrowRight size={14} />
            </button>
            {!user && (
              <button
                className="top-login"
                disabled={booting}
                onClick={() => login()}
              >
                {booting ? "Loading…" : "Log in / Sign up"}
              </button>
            )}
            {user && (
              <span className="avatar top-avatar">{initials(name)}</span>
            )}
          </div>
        </header>
        <main>
          {error && (
            <div className="global-error" role="alert">
              {error}
              <button className="text-button" onClick={loadGames}>
                Try again
              </button>
            </div>
          )}
          {selectedId ? (
            user && selectedGame?.id === selectedId ? (
              <GamePanel
                key={selectedGame.id}
                initialGame={selectedGame}
                onClose={() => showTab("exchanges")}
                onUpdate={updateGame}
                onDelete={requestDelete}
              />
            ) : (
              <section
                className="empty-state exchange-loading"
                aria-live="polite"
              >
                {booting || (user && !gameError) ? (
                  <>
                    <LoaderCircle className="spin" /> Loading your exchange…
                  </>
                ) : gameError ? (
                  <>
                    <h2>Couldn't open this exchange.</h2>
                    <p>{gameError}</p>
                    <button
                      className="button secondary"
                      onClick={() => showTab("exchanges")}
                    >
                      Back to my exchanges
                    </button>
                  </>
                ) : (
                  <>
                    <h2>Log in to open your exchange.</h2>
                    <p>Use the account associated with your invitation.</p>
                    <button className="button primary" onClick={() => login()}>
                      Log in
                    </button>
                  </>
                )}
              </section>
            )
          ) : tab === "overview" ? (
            <>
              <section className="hero-section">
                <div className="hero-copy">
                  <span className="hero-eyebrow">
                    <span className="tiny-spark">✦</span> A LITTLE MAGIC. A LOT
                    OF MERRY.
                  </span>
                  <h1>
                    Ready for
                    <br />
                    <em>Secret Santa</em>
                  </h1>
                  <p>
                    Your team's favorite holiday tradition, minus the planning.
                    Gather your people, draw a name, and make someone's day.
                  </p>
                  <div className="hero-actions">
                    <button className="button primary" onClick={create}>
                      <Plus size={18} /> Create an exchange{" "}
                      <ArrowRight size={17} />
                    </button>
                    <button
                      className="text-button hero-how"
                      onClick={() => setModal("how")}
                    >
                      How the magic works <ArrowDown size={15} />
                    </button>
                  </div>
                  <div className="hero-proof">
                    <div className="avatar-stack">
                      <span>J</span>
                      <span>A</span>
                      <span>M</span>
                      <span>S</span>
                    </div>
                    <p>
                      Made for teams.
                      <br />
                      <strong>And the people who make them special.</strong>
                    </p>
                    <svg
                      className="proof-arrow"
                      width="48"
                      height="33"
                      viewBox="0 0 48 33"
                      aria-hidden="true"
                    >
                      <path
                        d="M43 3C43 26 19 30 3 19m0 0 3 9M3 19l10-1"
                        stroke="currentColor"
                        fill="none"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>
                </div>
                <div className="hero-illustration">
                  <ChristmasTreeArt />
                </div>
                <aside className="hero-note">
                  <p>
                    Exploring the joy, traditions, and wonderful spirit of the
                    Christmas season.
                  </p>
                  <span className="hero-note-star" aria-hidden="true">
                    ✦
                  </span>
                  <div className="hero-note-signoff">
                    <Heart size={14} /> A little mystery. A lot of merry.
                  </div>
                </aside>
              </section>
              <div className="promise-strip">
                <span>
                  <ShieldCheck size={17} /> All the surprise. None of the
                  slip-ups.
                </span>
                <span>
                  <Check size={15} /> No picking yourself
                </span>
                <span>
                  <Check size={15} /> No duplicate names
                </span>
                <span>
                  <Check size={15} /> Your pick stays the same
                </span>
                <Sparkles size={18} />
              </div>
              <section className="exchanges-section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">
                      {user
                        ? `THE MERRY STARTS HERE, ${name.toUpperCase()}`
                        : "A LITTLE LESS ADMIN. A LITTLE MORE JOY."}
                    </span>
                    <h2>
                      {user && games.length
                        ? "Your merry little gatherings"
                        : "Make room for a little magic"}
                    </h2>
                  </div>
                  {user && games.length > 0 ? (
                    <button
                      className="text-button"
                      onClick={() => setTab("exchanges")}
                    >
                      All exchanges <ArrowRight size={16} />
                    </button>
                  ) : (
                    <span className="handwritten">
                      good vibes, gift-wrapped <Sparkles size={16} />
                    </span>
                  )}
                </div>
                {user && games.length > 0 ? (
                  <div className="exchange-grid">
                    {games.slice(0, 3).map((g, i) => (
                      <ExchangeCard
                        key={g.id}
                        game={g}
                        index={i}
                        onClick={() => openGame(g)}
                        onDelete={() => requestDelete(g)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="starter-grid">
                    <button
                      className="starter-card create-card"
                      onClick={create}
                    >
                      <div className="card-icon">
                        <Gift size={27} strokeWidth={1.4} />
                      </div>
                      <span className="card-tag">BE THE JOY-SPREADER</span>
                      <h3>Start something merry.</h3>
                      <p>
                        Bring your team together for a gift exchange
                        <br className="desktop-break" /> with a little mystery
                        and a lot of heart.
                      </p>
                      <span className="card-link">
                        Create an exchange <ArrowUpRightIcon />
                      </span>
                      <span className="card-corner-art">✳</span>
                    </button>
                    <button
                      className="starter-card join-card"
                      onClick={() => setModal("join")}
                    >
                      <div className="card-icon">
                        <Mail size={27} strokeWidth={1.4} />
                      </div>
                      <span className="card-tag">GOT A LITTLE INVITATION?</span>
                      <h3>You're on the list.</h3>
                      <p>
                        Your people are waiting. Grab your invite
                        <br className="desktop-break" /> link and step into the
                        holiday spirit.
                      </p>
                      <span className="card-link">
                        Join an exchange <ArrowUpRightIcon />
                      </span>
                      <span className="card-envelope" aria-hidden="true">
                        <Heart size={17} fill="currentColor" />
                      </span>
                    </button>
                    <button
                      className="starter-card preview-card"
                      onClick={() => setModal("preview")}
                    >
                      <div className="card-icon">
                        <Sparkles size={27} strokeWidth={1.4} />
                      </div>
                      <span className="card-tag">
                        A SNEAK PEEK, NOT A SPOILER
                      </span>
                      <h3>Meet the magic.</h3>
                      <p>
                        A name, a secret, a smile. Get a feel for
                        <br className="desktop-break" /> the moment that makes
                        it all worth it.
                      </p>
                      <span className="card-link">
                        Try a little preview <ArrowUpRightIcon />
                      </span>
                      <span className="card-corner-star" aria-hidden="true">
                        ✧
                      </span>
                    </button>
                  </div>
                )}
              </section>
              <section className="bottom-note">
                <div className="bottom-note-icon">
                  <Heart size={21} strokeWidth={1.4} />
                </div>
                <div>
                  <strong>The best gifts aren't always the biggest.</strong>
                  <p>
                    A thoughtful little something can make someone's whole
                    season.
                  </p>
                </div>
                <span className="handwritten">
                  make it personal. make it merry.
                </span>
              </section>
            </>
          ) : (
            <section className="all-exchanges">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">
                    YOUR HOLIDAY SOCIAL CALENDAR
                  </span>
                  <h1>
                    My exchanges<span className="red-period">.</span>
                  </h1>
                  <p className="muted">
                    {games.length
                      ? `${games.length} gatherings · ${activeGames} with a little mystery left`
                      : "Good company. Thoughtful gifts. A little secret to keep."}
                  </p>
                </div>
                <button className="button primary" onClick={create}>
                  <Plus size={17} /> New exchange
                </button>
              </div>
              {loading && !games.length ? (
                <div className="empty-state">
                  <LoaderCircle className="spin" />
                </div>
              ) : games.length ? (
                <div className="exchange-grid">
                  {games.map((g, i) => (
                    <ExchangeCard
                      key={g.id}
                      game={g}
                      index={i}
                      onClick={() => openGame(g)}
                      onDelete={() => requestDelete(g)}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <Gift size={46} strokeWidth={1} />
                  <h2>Your next tradition starts here.</h2>
                  <p>
                    Create your first exchange or join your team's invitation.
                  </p>
                  <div className="hero-actions">
                    <button className="button primary" onClick={create}>
                      Create an exchange <Plus size={16} />
                    </button>
                    <button
                      className="button secondary"
                      onClick={() => setModal("join")}
                    >
                      I have an invite <Link size={16} />
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}
          <footer>
            <span className="footer-brand">dear santa.</span>
            <span>Less planning. More thoughtful giving.</span>
            <span>
              Made with a little holiday spirit <Heart size={12} />
            </span>
          </footer>
        </main>
      </div>
      {deleteGame && (
        <Modal
          title="Delete exchange"
          onClose={() => {
            if (!deleting) setDeleteGame(null);
          }}
        >
          <div className="form-heading">
            <span className="section-kicker">THIS CANNOT BE UNDONE</span>
            <h2>Delete {deleteGame.title}?</h2>
            <p>
              This permanently removes the exchange, invitations, assignments,
              and wishlists for everyone.
            </p>
          </div>
          <ErrorMessage>{deleteError}</ErrorMessage>
          <div className="delete-confirm-actions">
            <button
              className="button secondary"
              disabled={deleting}
              onClick={() => setDeleteGame(null)}
            >
              Cancel
            </button>
            <button
              className="button primary"
              disabled={deleting}
              onClick={confirmDelete}
            >
              {deleting ? (
                <LoaderCircle size={16} className="spin" />
              ) : (
                <Trash2 size={16} />
              )}
              {deleting ? "Deleting…" : "Delete exchange"}
            </button>
          </div>
        </Modal>
      )}
      {modal === "auth" && (
        <AuthForm
          initialSignup={authIntent === "create"}
          onClose={() => setModal(null)}
          onDone={(nextSession) => {
            setSession(nextSession);
            setModal(authIntent === "create" ? "create" : null);
          }}
        />
      )}
      {modal === "create" && user && (
        <CreateForm
          user={user}
          onClose={() => setModal(null)}
          onCreated={(game) => {
            updateGame(game);
            openGame(game);
          }}
        />
      )}
      {inviteToken && !selectedId && (
        <Invitation
          key={inviteToken}
          token={inviteToken}
          user={user}
          onAuthenticated={setSession}
          onClose={closeInvite}
          onJoined={joined}
        />
      )}
      {modal === "preview" && (
        <Preview onClose={() => setModal(null)} onCreate={create} />
      )}
      {modal === "join" && (
        <Modal title="Join an exchange" onClose={() => setModal(null)}>
          <div className="form-heading">
            <span className="large-icon">
              <Link size={27} />
            </span>
            <span className="section-kicker">
              YOUR INVITATION TO SOMETHING GOOD
            </span>
            <h2>Your people are waiting.</h2>
            <p>Paste the invitation link your organizer shared.</p>
          </div>
          <form className="join-form" onSubmit={parseInvite}>
            <label>
              Invitation link
              <input
                type="url"
                required
                autoFocus
                placeholder="https://your-team.app/?invite=…"
                value={joinLink}
                onChange={(e) => setJoinLink(e.target.value)}
              />
            </label>
            <ErrorMessage>{joinError}</ErrorMessage>
            <button className="button primary full">
              Find my exchange <ArrowRight size={17} />
            </button>
            <p className="center-note">
              <LockKeyhole size={12} /> Log in or sign up with your invited
              email.
            </p>
          </form>
        </Modal>
      )}
      {modal === "how" && (
        <Modal title="How the magic works" onClose={() => setModal(null)}>
          <div className="form-heading">
            <span className="section-kicker">NO PAPER SLIPS REQUIRED</span>
            <h2>Three steps. All the feels.</h2>
            <p>We handle the logistics. You handle the thoughtful part.</p>
          </div>
          <div className="how-steps">
            {[
              {
                icon: Users,
                title: "Gather the good people.",
                text: "Sign up or log in to the portal. Create an exchange, set a budget and date, and add your teammates’ names and emails. Share the invite link in your chat.",
              },
              {
                icon: WandSparkles,
                title: "A little name-drawing magic.",
                text: "Open your invite and log in, or create an account with your invited email and a password. We welcome you by the name your organizer entered. No email verification or waiting for the rest of the team.",
              },
              {
                icon: Heart,
                title: "Make someone’s day.",
                text: "Draw whenever you're ready. Your envelope opens with an animation, and your person stays the same on every visit. No repeats or self-picks. Keep the invite inside your team.",
              },
            ].map(({ icon: Icon, title, text }, i) => (
              <div className="how-step" key={title}>
                <span className={`step-icon color-${i}`}>
                  <Icon size={22} />
                </span>
                <div>
                  <span className="step-number">0{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="button primary full" onClick={create}>
            Let's make it merry <ArrowRight size={17} />
          </button>
        </Modal>
      )}
    </div>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path d="M6 18 18 6M6 6h12v12" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function ExchangeCard({ game, index, onClick, onDelete }) {
  const joined = game.players.filter((p) => p.joined).length;
  return (
    <div className="exchange-card-wrap">
      <button
        className={`exchange-card exchange-color-${index % 3} ${game.organizer ? "has-delete" : ""}`}
        onClick={onClick}
      >
        <div className="exchange-card-top">
          <span className="card-icon">
            <Gift size={24} strokeWidth={1.5} />
          </span>
          <span className={`status-badge ${game.started ? "live" : ""}`}>
            {game.revealed ? "Secret safely kept" : "Ready to unwrap"}
          </span>
        </div>
        <h3>{game.title}</h3>
        <div className="exchange-card-meta">
          <span>
            <CalendarDays size={14} /> {dateLabel(game.date)}
          </span>
          <span>
            <Gift size={14} /> {game.budget}
          </span>
        </div>
        <div className="exchange-card-bottom">
          <span>
            <Users size={15} />{" "}
            {game.organizer
              ? `${joined}/${game.players.length} joined · You’re organizing`
              : "Your private exchange"}
          </span>
          {!game.organizer && <ArrowRight size={18} />}
        </div>
      </button>
      {game.organizer && (
        <button
          className="exchange-card-delete"
          onClick={onDelete}
          aria-label={`Delete ${game.title}`}
        >
          <Trash2 size={15} /> Delete
        </button>
      )}
    </div>
  );
}

export default App;
