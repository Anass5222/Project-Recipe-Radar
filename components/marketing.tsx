
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Heart,
  Leaf,
  LogOut,
  Package,
  ShoppingBasket,
  Sparkles,
} from "lucide-react";
import { FoodImage, Button, Tag } from "@/components/ui";
import { useAuth, dashboardPath } from "@/components/AuthContext";
import { useLanguage } from "@/components/LanguageProvider";
import { apiRequest, ApiError, setAuthToken } from "@/lib/api";

const heroPhoto =
  "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1400&q=90";

type BackendUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type LoginResponse = {
  message: string;
  token: string;
  user: BackendUser;
};

function normalizeUser(user: BackendUser) {
  return {
    ...user,
    role: user.role.toUpperCase() as "USER" | "MANAGER" | "ADMIN",
  };
}

export function LandingPage() {
  return (
    <main className="landing-page">
      <header className="landing-nav">
        <Link className="brand-lockup landing-brand" href="/">
          <span className="brand-mark"><Leaf size={21} /></span>
          <span>
            <strong>RecipeRadar</strong>
            <small>YOUR KITCHEN COMPANION</small>
          </span>
        </Link>

        <nav>
          <a href="#how-it-works">How it works</a>
          <a href="#features">What you can do</a>
        </nav>

        <div className="landing-nav-actions">
          <Link href="/login" className="nav-login">Log in</Link>
          <Link href="/register" className="btn btn-primary btn-sm">
            Get started <ArrowUpRight size={14} />
          </Link>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Tag tone="peach">A FRESH WAY TO PLAN YOUR MEALS</Tag>
            <h1>Make room for<br /><em>more delicious.</em></h1>
            <p>
              Your pantry, your meal ideas and your shopping list — all in one
              happy little place. Cook with what you have, waste a little less,
              and enjoy a lot more.
            </p>
            <div className="landing-hero-actions">
              <Link href="/register" className="btn btn-primary">
                Start your kitchen journey <ArrowRight size={16} />
              </Link>
              <Link href="/login" className="landing-demo-link">
                Log in to explore <ArrowUpRight size={15} />
              </Link>
            </div>
            <div className="landing-proof">
              <div className="proof-avatars">
                <span>Y</span><span>A</span><span>L</span>
              </div>
              <span>
                <b>A calmer kitchen starts here.</b>
                <small>Simple planning for everyday cooks</small>
              </span>
            </div>
          </motion.div>
        </div>

        <div className="landing-hero-visual">
          <div className="hero-photo-wrap">
            <FoodImage
              src={heroPhoto}
              alt="A colorful table of fresh vegetables and a prepared meal"
              priority
            />
          </div>
          <div className="hero-floating-card pantry-float">
            <span className="float-card-icon"><Package size={16} /></span>
            <div>
              <b>Your pantry, sorted</b>
              <small>8 ingredients on hand</small>
            </div>
            <span className="float-check"><Check size={13} /></span>
          </div>
          <div className="hero-floating-card meal-float">
            <span className="float-food-emoji">🥗</span>
            <div>
              <b>Something lovely</b>
              <small>Ready in 20 minutes</small>
            </div>
            <Heart size={16} className="float-heart" />
          </div>
          <div className="landing-decoration deco-tomato">🍅</div>
          <div className="landing-decoration deco-leaf">🌿</div>
          <div className="landing-hero-caption">GOOD FOOD. LESS GUESSWORK.</div>
        </div>
      </section>

      <div className="landing-trust-row">
        <span>MADE FOR REAL-LIFE KITCHENS</span>
        <i />
        <span>THOUGHTFUL MEAL PLANNING</span>
        <i />
        <span>LESS FOOD WASTE</span>
        <i />
        <span>HAPPIER SHOPPING</span>
      </div>

      <section className="landing-features" id="features">
        <div className="landing-section-heading">
          <p className="eyebrow">A LITTLE MORE IN SYNC</p>
          <h2>Everything in your kitchen,<br /><em>working together.</em></h2>
          <p>
            From the last tomato in your fridge to the next meal on your table,
            RecipeRadar connects the dots.
          </p>
        </div>

        <div className="feature-cards">
          <article className="landing-feature feature-sage">
            <div className="feature-icon"><Package size={20} /></div>
            <span>01 / KEEP TRACK</span>
            <h3>Know what's<br />in your pantry.</h3>
            <p>
              A simple view of what you have, how much is left and what needs
              a top-up.
            </p>
            <div className="feature-mini-items">
              <span>🥑 Avocado <b>2 pcs</b></span>
              <span>🍅 Tomatoes <b>450 g</b></span>
              <span>🍚 Rice <b>1.2 kg</b></span>
            </div>
          </article>

          <article className="landing-feature feature-peach">
            <div className="feature-icon"><Sparkles size={20} /></div>
            <span>02 / FIND INSPIRATION</span>
            <h3>Turn leftovers<br />into lovely meals.</h3>
            <p>
              Get recipe ideas built around the ingredients already waiting
              for you.
            </p>
            <div className="feature-recipe">
              <FoodImage src={heroPhoto} alt="Fresh meal bowl" />
              <div>
                <b>Golden chickpea bowl</b>
                <small><Clock3 size={12} /> 20 min · pantry match</small>
              </div>
            </div>
          </article>

          <article className="landing-feature feature-gold">
            <div className="feature-icon"><ShoppingBasket size={20} /></div>
            <span>03 / SHOP SMARTER</span>
            <h3>Lists that make<br />sense in-store.</h3>
            <p>
              Missing ingredients grouped by aisle, ready for a smoother trip.
            </p>
            <div className="feature-list-preview">
              <span><Check size={13} /> Fruit & vegetables <b>3</b></span>
              <span><Check size={13} /> Dairy & chilled <b>2</b></span>
              <span><Check size={13} /> Pantry & canned <b>1</b></span>
            </div>
          </article>
        </div>
      </section>

      <section className="landing-how" id="how-it-works">
        <div className="how-image">
          <FoodImage
            src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85"
            alt="Fresh vegetables on a kitchen counter"
          />
          <span className="how-image-sticker">
            A LITTLE LESS WASTE<br /><b>A LOT MORE TASTE</b>
          </span>
        </div>

        <div className="how-copy">
          <p className="eyebrow">THREE STEPS, ONE HAPPY KITCHEN</p>
          <h2>From pantry to plate,<br /><em>without the fuss.</em></h2>

          <div className="how-step">
            <span>01</span>
            <div>
              <b>Add what's on hand</b>
              <p>Keep a simple, up-to-date list of your ingredients.</p>
            </div>
          </div>

          <div className="how-step">
            <span>02</span>
            <div>
              <b>Find your next favorite</b>
              <p>Explore meal ideas that make the most of your pantry.</p>
            </div>
          </div>

          <div className="how-step">
            <span>03</span>
            <div>
              <b>Shop only what's missing</b>
              <p>Build a tidy grocery list, organized by store aisle.</p>
            </div>
          </div>

          <Link href="/register" className="text-arrow">
            Let's get cooking <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="landing-cta">
        <div className="cta-sprig">🌿</div>
        <p className="eyebrow light-eyebrow">A GOOD THING IS COOKING</p>
        <h2>Your kitchen has<br />a little more <em>potential.</em></h2>
        <p>
          Make the most of what you have and make everyday meals feel easier.
        </p>
        <Link href="/register" className="btn btn-light">
          Create your free space <ArrowRight size={16} />
        </Link>
        <span className="cta-tomato">🍅</span>
      </section>

      <footer className="landing-footer">
        <Link className="brand-lockup landing-brand" href="/">
          <span className="brand-mark"><Leaf size={19} /></span>
          <span>
            <strong>RecipeRadar</strong>
            <small>YOUR KITCHEN COMPANION</small>
          </span>
        </Link>
        <span>© 2026 RecipeRadar · Made with care for your kitchen</span>
        <div>
          <Link href="/login">Log in</Link>
          <Link href="/register">Create account</Link>
        </div>
      </footer>
    </main>
  );
}

function authMessage(
  code: string | undefined,
  fallback: string,
  language: "en" | "fr" | "ar"
) {
  const messages = {
    en: {
      invalid: "Incorrect email or password.",
      exists: "This email address already exists.",
      validation:
        "Please check your information. Password must contain at least 8 characters.",
      offline:
        "Unable to contact the server. Check that the RecipeRadar API is running.",
      generic: fallback,
    },
    fr: {
      invalid: "Adresse e-mail ou mot de passe incorrect.",
      exists: "Cette adresse e-mail existe déjà.",
      validation:
        "Vérifiez vos informations. Le mot de passe doit contenir au moins 8 caractères.",
      offline:
        "Impossible de contacter le serveur. Vérifiez que l’API RecipeRadar est démarrée.",
      generic: fallback,
    },
    ar: {
      invalid: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      exists: "هذا البريد الإلكتروني مسجل بالفعل.",
      validation:
        "يرجى التحقق من البيانات. يجب ألا تقل كلمة المرور عن 8 أحرف.",
      offline: "تعذر الاتصال بالخادم. تحقق من تشغيل واجهة RecipeRadar البرمجية.",
      generic: fallback,
    },
  };

  const copy = messages[language];

  if (code === "INVALID_CREDENTIALS") return copy.invalid;
  if (code === "EMAIL_EXISTS") return copy.exists;
  if (code === "VALIDATION_ERROR") return copy.validation;
  if (code === "NETWORK_ERROR") return copy.offline;

  return copy.generic;
}

function apiErrorDetails(error: unknown) {
  if (error instanceof ApiError) {
    const payload = error.payload as { code?: string } | null;
    return { code: payload?.code, network: false };
  }

  return { code: "NETWORK_ERROR", network: true };
}

function AuthSessionBar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { language } = useLanguage();

  if (!user) return null;

  const copy =
    language === "fr"
      ? {
          signed: "Compte actuellement connecté :",
          out: "Se déconnecter",
          done: "Déconnexion effectuée.",
        }
      : language === "ar"
        ? {
            signed: "الحساب المتصل حالياً:",
            out: "تسجيل الخروج",
          }
        : {
            signed: "Currently signed in:",
            out: "Log out",
          };

  const onLogout = async () => {
    try {
      await logout();
    } catch {
      // Still leave this screen if logout fails.
    } finally {
      router.replace("/");
    }
  };

  return (
    <div className="auth-session-bar">
      <span>
        {copy.signed} <b>{user.email}</b>
      </span>
      <Button variant="secondary" size="sm" onClick={onLogout}>
        <LogOut size={14} />
        {copy.out}
      </Button>
    </div>
  );
}

export function LoginPage() {
  const router = useRouter();
  const { setAuthenticatedUser } = useAuth();
  const { language } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const copy =
    language === "fr"
      ? {
          title: "Bon retour.",
          subtitle: "Votre cuisine vous attend.",
          email: "Adresse e-mail",
          password: "Mot de passe",
          hide: "Masquer",
          show: "Afficher",
          remember: "Se souvenir de moi",
          submit: "Se connecter",
          new: "Nouveau sur RecipeRadar ?",
          create: "Créer un compte",
          failed: "Connexion impossible.",
        }
      : language === "ar"
        ? {
            title: "مرحباً بعودتك.",
            subtitle: "مطبخك يفتقدك.",
            email: "البريد الإلكتروني",
            password: "كلمة المرور",
            hide: "إخفاء",
            show: "إظهار",
            remember: "تذكرني",
            submit: "تسجيل الدخول",
            new: "جديد في RecipeRadar؟",
            create: "إنشاء حساب",
            failed: "تعذر تسجيل الدخول.",
          }
        : {
            title: "Welcome back.",
            subtitle: "Your kitchen missed you.",
            email: "Email address",
            password: "Password",
            hide: "Hide",
            show: "Show",
            remember: "Remember me",
            submit: "Log in to your kitchen",
            new: "New to RecipeRadar?",
            create: "Create an account",
            failed: "Unable to log in.",
          };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const result = await apiRequest<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      setAuthToken(result.token);

      const authenticatedUser = normalizeUser(result.user);

      setAuthenticatedUser(authenticatedUser);

      router.replace(dashboardPath(authenticatedUser.role));
    } catch (caught) {
      const details = apiErrorDetails(caught);
      setError(authMessage(details.code, copy.failed, language));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame
      title={copy.title}
      subtitle={copy.subtitle}
      image={heroPhoto}
      side="Already have a little inspiration waiting? Pick up where you left off."
    >
      <AuthSessionBar />

      <form className="auth-form" onSubmit={submit}>
        <label className="field">
          <span>{copy.email}</span>
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label className="field">
          <span>{copy.password}</span>
          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
            >
              {showPassword ? copy.hide : copy.show}
            </button>
          </div>
        </label>

        <div className="auth-extra">
          <label className="remember-line">
            <input type="checkbox" defaultChecked />
            {" "}{copy.remember}
          </label>
        </div>

        {error && (
          <div className="auth-feedback error" role="alert">
            {error}
          </div>
        )}

        <Button type="submit" className="auth-submit" disabled={busy}>
          {busy ? "…" : copy.submit} <ArrowRight size={16} />
        </Button>

        <p className="auth-switch">
          {copy.new} <Link href="/register">{copy.create}</Link>
        </p>
      </form>
    </AuthFrame>
  );
}

export function RegisterPage() {
  const router = useRouter();
  const { setAuthenticatedUser } = useAuth();
  const { language } = useLanguage();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const copy =
    language === "fr"
      ? {
          title: "Créons votre espace.",
          subtitle: "Une cuisine plus heureuse commence ici.",
          name: "Votre nom",
          email: "Adresse e-mail",
          password: "Créer un mot de passe",
          terms: "J'accepte les conditions et la politique de confidentialité.",
          submit: "Créer mon compte",
          existing: "Vous avez déjà un compte ?",
          login: "Se connecter",
          role:
            "Votre compte sera créé avec le rôle Utilisateur. Seul un administrateur peut créer des comptes Gestionnaire ou Administrateur.",
          success: "Inscription réussie ! Votre compte Utilisateur a été créé.",
        }
      : language === "ar"
        ? {
            title: "أنشئ مساحتك.",
            subtitle: "مطبخ أفضل يبدأ من هنا.",
            name: "الاسم الكامل",
            email: "البريد الإلكتروني",
            password: "إنشاء كلمة مرور",
            terms: "أوافق على الشروط وسياسة الخصوصية.",
            submit: "إنشاء حسابي",
            existing: "لديك حساب بالفعل؟",
            login: "تسجيل الدخول",
            role:
              "سيتم إنشاء حسابك بصفة مستخدم. لا يمكن إنشاء حساب مدير أو مسؤول إلا من طرف المسؤول.",
            success: "تم التسجيل بنجاح! تم إنشاء حساب المستخدم.",
          }
        : {
            title: "Let's make it yours.",
            subtitle: "A happier kitchen starts here.",
            name: "Your name",
            email: "Email address",
            password: "Create a password",
            terms: "I agree to the terms and privacy policy.",
            submit: "Create my account",
            existing: "Already have an account?",
            login: "Log in",
            role:
              "Your account will be created as User. Only an Admin can create Manager or Admin accounts.",
            success: "Registration successful! Your User account has been created.",
          };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);

    try {
      await apiRequest<{ message: string }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });

      const loginResult = await apiRequest<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      setAuthToken(loginResult.token);

      const authenticatedUser = normalizeUser(loginResult.user);

      setAuthenticatedUser(authenticatedUser);
      setSuccess(copy.success);

      window.setTimeout(() => {
        router.replace(dashboardPath(authenticatedUser.role));
      }, 1100);
    } catch (caught) {
      const details = apiErrorDetails(caught);

      setError(
        authMessage(
          details.code,
          language === "fr"
            ? "Inscription impossible."
            : language === "ar"
              ? "تعذر إنشاء الحساب."
              : "Registration failed.",
          language
        )
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame
      title={copy.title}
      subtitle={copy.subtitle}
      image={heroPhoto}
      side="Keep your pantry in check, discover new meals and shop with a little more ease."
    >
      <AuthSessionBar />

      <form className="auth-form" onSubmit={submit}>
        <label className="field">
          <span>{copy.name}</span>
          <input
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Yasmine El Amrani"
            minLength={2}
            required
          />
        </label>

        <label className="field">
          <span>{copy.email}</span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />
        </label>

        <label className="field">
          <span>{copy.password}</span>
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
            minLength={8}
            maxLength={72}
            required
          />
        </label>

        <p className="auth-role-note">{copy.role}</p>

        <label className="remember-line terms-line">
          <input
            type="checkbox"
            checked={agree}
            onChange={(event) => setAgree(event.target.checked)}
            required
          />
          {" "}{copy.terms}
        </label>

        {error && (
          <div className="auth-feedback error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="auth-feedback success" role="status">
            {success}
          </div>
        )}

        <Button
          type="submit"
          className="auth-submit"
          disabled={!agree || busy}
        >
          {busy ? "…" : copy.submit} <ArrowRight size={16} />
        </Button>

        <p className="auth-switch">
          {copy.existing} <Link href="/login">{copy.login}</Link>
        </p>
      </form>
    </AuthFrame>
  );
}

function AuthFrame({
  title,
  subtitle,
  side,
  image,
  children,
}: {
  title: string;
  subtitle: string;
  side: string;
  image: string;
  children: React.ReactNode;
}) {
  return (
    <main className="auth-page">
      <Link href="/" className="brand-lockup auth-brand">
        <span className="brand-mark"><Leaf size={21} /></span>
        <span>
          <strong>RecipeRadar</strong>
          <small>YOUR KITCHEN COMPANION</small>
        </span>
      </Link>

      <div className="auth-layout">
        <section className="auth-panel">
          <div className="auth-heading">
            <p className="eyebrow">WELCOME TO YOUR KITCHEN</p>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          {children}
        </section>

        <aside className="auth-image-panel">
          <FoodImage src={image} alt="A beautifully styled table of fresh food" />
          <div className="auth-image-overlay" />
          <div className="auth-image-copy">
            <span>✦ A LITTLE MORE DELICIOUS</span>
            <h2>{side}</h2>
            <p>Make good use of what you have.</p>
          </div>
          <div className="auth-image-sticker">🍋</div>
        </aside>
      </div>

      <p className="auth-legal">
        © 2026 RecipeRadar · A pantry and meal planning companion
      </p>
    </main>
  );
}
