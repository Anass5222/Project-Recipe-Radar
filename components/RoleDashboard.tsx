"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { Activity, ArrowRight, Bell, ClipboardList, Package, ShieldCheck, ShoppingBasket, Users, Utensils } from "lucide-react";
import { useDemoStore } from "@/components/DemoStore";
import { PageHeader, Panel, StatCard } from "@/components/ui";

export function RoleDashboard() {
  const { profile, pantry, meals, grocery, notifications } = useDemoStore();
  const role = profile.role || "User";
  const pending = grocery.filter(x => !x.checked).length;
  const unread = notifications.filter(x => !x.read).length;
  const isAdmin = role === "Admin";
  const isManager = role === "Household Manager";
  const title = isAdmin ? "Administration overview" : isManager ? "Household overview" : "Your kitchen overview";
  const subtitle = isAdmin ? "Monitor your RecipeRadar workspace and its configuration." : isManager ? `A shared view of ${profile.household}.` : "A little snapshot of your kitchen today.";
  return <div className="page-stack">
    <PageHeader eyebrow={`${role.toUpperCase()} SPACE`} title={title} description={subtitle}/>
    <motion.div className="welcome-banner" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>
      <div className="welcome-copy"><p className="eyebrow light-eyebrow">RECIPERADAR · {role.toUpperCase()}</p><h1>{isAdmin ? <>A clearer view<br/><em>of every workspace.</em></> : isManager ? <>A well-run home,<br/><em>one meal at a time.</em></> : <>A fresh week,<br/><em>a happy kitchen.</em></>}</h1><p>{isAdmin ? "Review people, catalogs and workspace activity from one place." : isManager ? "Coordinate pantry stock, household meals and shared shopping." : `Welcome back, ${profile.name.split(" ")[0]}. Let's make something lovely.`}</p><div className="welcome-actions">{isAdmin ? <Link href="/users" className="btn btn-light"><Users size={16}/> Manage users</Link> : <Link href={isManager ? "/workspace" : "/ai-suggestions"} className="btn btn-light">{isManager ? "Open household" : "Find a meal"}<ArrowRight size={16}/></Link>}</div></div>
      <div className="welcome-art"><div className="welcome-orbit orbit-one"/><div className="welcome-orbit orbit-two"/><div className="food-sticker sticker-tomato">{isAdmin ? "🛡️" : isManager ? "🏡" : "🍅"}</div><div className="food-sticker sticker-leaf">🌿</div><div className="food-sticker sticker-lemon">🍋</div></div>
    </motion.div>
    <div className="stats-grid">
      <StatCard label={isAdmin ? "Registered users" : isManager ? "Household pantry" : "Pantry items"} value={pantry.length} note={isAdmin ? "Demo workspace records" : "Items currently tracked"} icon={<Package size={19}/>} tone="sage"/>
      <StatCard label={isAdmin ? "Workspace meals" : "Saved meals"} value={meals.filter(x=>x.favorite).length} note="Favorite recipes" icon={<Utensils size={19}/>} tone="peach"/>
      <StatCard label="Open shopping items" value={pending} note="Still to pick up" icon={<ShoppingBasket size={19}/>} tone="gold"/>
      <StatCard label={isAdmin ? "Recent alerts" : "Unread updates"} value={unread} note="Needs attention" icon={<Bell size={19}/>} tone="blue"/>
    </div>
    <div className="dashboard-grid">
      <Panel title={isAdmin ? "Administration" : isManager ? "Household tools" : "Your kitchen tools"} subtitle="Open the area you want to manage.">
        <div className="activity-list">
          {(isAdmin ? [{href:"/users",title:"User management",desc:"Review accounts and roles",icon:<Users size={17}/>},{href:"/catalog",title:"Catalog & categories",desc:"Maintain ingredient categories and aisles",icon:<ClipboardList size={17}/>},{href:"/workspace",title:"Workspaces",desc:"Review household workspaces",icon:<ShieldCheck size={17}/>}] : isManager ? [{href:"/workspace",title:"Household workspace",desc:"Coordinate your shared home",icon:<Users size={17}/>},{href:"/pantry",title:"Shared pantry",desc:"Update household stock",icon:<Package size={17}/>},{href:"/grocery",title:"Shared grocery list",desc:"Track shopping progress",icon:<ShoppingBasket size={17}/>}] : [{href:"/pantry",title:"My pantry",desc:"Keep ingredients up to date",icon:<Package size={17}/>},{href:"/ai-suggestions",title:"Meal finder",desc:"Get ideas from ingredients you have",icon:<Utensils size={17}/>},{href:"/grocery",title:"Grocery list",desc:"Organize your next shopping trip",icon:<ShoppingBasket size={17}/> }]).map(item=><Link className="activity-row" href={item.href} key={item.href}><span className="activity-icon system">{item.icon}</span><div><b>{item.title}</b><p>{item.desc}</p></div><ArrowRight size={16}/></Link>)}
        </div>
      </Panel>
      <Panel title={isAdmin ? "Recent workspace activity" : "Recent updates"} subtitle="Latest notifications and changes.">
        {notifications.slice(0,4).map(n=><div className="activity-row" key={n.id}><span className="activity-icon system"><Activity size={16}/></span><div><b>{n.title}</b><p>{n.description}</p><small>{n.time}</small></div></div>)}
      </Panel>
    </div>
    <p className="soft-alert"><ShieldCheck size={16}/> Your access is determined by the role stored on your account.</p>
  </div>;
}
