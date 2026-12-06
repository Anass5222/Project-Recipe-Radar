"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bell, ChevronDown, Grid2X2, Leaf, LayoutDashboard, Menu, Package, Search,
  Settings2, ShoppingBasket, SlidersHorizontal, Sparkles, Users, X, BookHeart, LogOut,
} from "lucide-react";
import { useDemoStore } from "@/components/DemoStore";
import { useAuth, roleLabel, dashboardPath } from "@/components/AuthContext";

type NavigationItem = { href: string; label: string; icon: typeof LayoutDashboard; special?: boolean };

const userNav: NavigationItem[] = [
  { href: "/user/dashboard", label: "My dashboard", icon: LayoutDashboard },
  { href: "/pantry", label: "My pantry", icon: Package },
  { href: "/meals", label: "Favorite meals", icon: BookHeart },
  { href: "/ai-suggestions", label: "Meal finder", icon: Sparkles, special: true },
  { href: "/grocery", label: "My grocery list", icon: ShoppingBasket },
  { href: "/notifications", label: "Notifications", icon: Bell },
];
const managerNav: NavigationItem[] = [
  { href: "/manager/dashboard", label: "Household overview", icon: LayoutDashboard },
  { href: "/workspace", label: "Household workspace", icon: Grid2X2 },
  { href: "/pantry", label: "Shared pantry", icon: Package },
  { href: "/meals", label: "Shared meals", icon: BookHeart },
  { href: "/grocery", label: "Shared grocery list", icon: ShoppingBasket },
  { href: "/notifications", label: "Notifications", icon: Bell },
];
const adminNav: NavigationItem[] = [
  { href: "/admin/dashboard", label: "Admin dashboard", icon: LayoutDashboard },
  { href: "/users", label: "User management", icon: Users },
  { href: "/catalog", label: "Catalog & categories", icon: SlidersHorizontal },
  { href: "/workspace", label: "Workspaces", icon: Grid2X2 },
  { href: "/notifications", label: "System activity", icon: Bell },
];
const titles: Record<string, string> = {
  "/dashboard": "Your kitchen overview", "/user/dashboard": "Your kitchen overview", "/manager/dashboard": "Household overview", "/admin/dashboard": "Admin dashboard", "/pantry": "My pantry", "/meals": "Favorite meals",
  "/ai-suggestions": "Meal finder", "/grocery": "Grocery list", "/notifications": "Notifications",
  "/profile": "Your profile", "/workspace": "Household workspace", "/catalog": "Catalog & aisles", "/users": "People & roles",
};

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile, notifications, grocery, updateProfile } = useDemoStore();
  const { user, loading, logout } = useAuth();
  const unread = notifications.filter((item) => !item.read).length;
  const handleLogout = async () => {
    setMobileOpen(false);
    try { await logout(); } catch { /* Always leave the private area, even if the server is unreachable. */ } finally { router.replace("/login"); }
  };
  const activeTitle = titles[pathname] ?? "RecipeRadar";
  const role = user ? roleLabel(user.role) : "User / Member";
  const displayName = user?.name || profile.name;
  const navItems = role === "Admin" ? adminNav : role === "Household Manager" ? managerNav : userNav;
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    const nextRole = roleLabel(user.role);
    if (profile.name !== user.name || profile.email !== user.email || profile.role !== nextRole) {
      updateProfile({ ...profile, name: user.name, email: user.email, role: nextRole });
    }
  }, [user, profile, updateProfile]);

  useEffect(() => {
    if (loading || !user) return;
    const ownDashboard = dashboardPath(user.role);
    if (pathname === "/dashboard") { router.replace(ownDashboard); return; }
    const allowed = role === "Admin"
      ? ["/admin/dashboard", "/users", "/catalog", "/workspace", "/notifications", "/profile"]
      : role === "Household Manager"
        ? ["/manager/dashboard", "/workspace", "/pantry", "/meals", "/grocery", "/notifications", "/profile"]
        : ["/user/dashboard", "/pantry", "/meals", "/ai-suggestions", "/grocery", "/notifications", "/profile"];
    if (!allowed.includes(pathname)) router.replace(ownDashboard);
  }, [role, pathname, router, loading, user]);

  if (loading || !user) return <div className="auth-loading">Checking your account…</div>;

  const sidebar = (
    <aside className="sidebar-inner">
      <Link className="brand-lockup" href={user ? dashboardPath(user.role) : "/login"} onClick={() => setMobileOpen(false)}>
        <span className="brand-mark"><Leaf size={21}/></span>
        <span><strong>RecipeRadar</strong><small>YOUR KITCHEN COMPANION</small></span>
      </Link>
      <div className="workspace-switcher"><span className="workspace-avatar">{role === "Admin" ? "A" : role === "Household Manager" ? "H" : "U"}</span><span><b>{role === "Admin" ? "Administration" : profile.household}</b><small>{role} space</small></span><ChevronDown size={15}/></div>
      <nav className="side-nav" aria-label="Main navigation">
        <p className="nav-label">YOUR KITCHEN</p>
        {navItems.map(({ href, label, icon: Icon, special }) => <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={`nav-link ${pathname === href ? "active" : ""} ${special ? "nav-special" : ""}`}><Icon size={18}/><span>{label}</span>{href === "/grocery" && grocery.some((item) => !item.checked) && <i className="nav-count">{grocery.filter((item) => !item.checked).length}</i>}{href === "/notifications" && unread > 0 && <i className="nav-count">{unread}</i>}</Link>)}

      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-tip"><span className="tip-spark">✦</span><b>A little kitchen wisdom</b><p>Use what you have. Waste a little less. Enjoy a lot more.</p></div>
        <Link href="/profile" className={`profile-mini ${pathname === "/profile" ? "active" : ""}`} onClick={() => setMobileOpen(false)}><span className="profile-avatar">{displayName.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span><b>{displayName}</b><small>{role}</small></span><Settings2 size={17}/></Link>
        <button type="button" className="logout-button" onClick={handleLogout}><LogOut size={17}/><span>Log out</span></button>
      </div>
    </aside>
  );

  return (
    <div className="app-shell">
      <div className="desktop-sidebar">{sidebar}</div>
      <AnimatePresence>{mobileOpen && <><motion.div className="mobile-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)}/><motion.aside className="mobile-sidebar" initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: "spring", damping: 28 }}>{sidebar}<button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19}/></button></motion.aside></>}</AnimatePresence>
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left"><button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button><div><p className="topbar-kicker">GOOD FOOD STARTS HERE</p><h2>{activeTitle}</h2></div></div>
          <div className="topbar-right"><Link href="/pantry" className="search-pill" aria-label="Open pantry search"><Search size={16}/><span>Search your kitchen</span><kbd>⌘ K</kbd></Link><Link href="/notifications" className="top-icon" aria-label="Notifications"><Bell size={19}/>{unread > 0 && <i/>}</Link><Link href="/profile" className="top-avatar" aria-label="Profile">{displayName.split(" ").map((part) => part[0]).slice(0, 2).join("")}</Link></div>
        </header>
        <div className="content-area">{children}</div>
        <footer className="app-footer"><span>© 2026 RecipeRadar</span><span>Made with care for your kitchen <span className="footer-heart">♥</span></span></footer>
      </main>
    </div>
  );
}
