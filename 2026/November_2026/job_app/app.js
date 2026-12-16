(() => {
  "use strict";

  const STORE_KEY = "gather-jobs-v1";
  const colors = ["#537760", "#bb805d", "#6e7898", "#718e8b", "#9d845a", "#7d6a8e"];
  const initialJobs = [
    { id: "job-1", title: "Product Designer", company: "Linear", location: "Remote", type: "Full-time", salary: "$120k – $160k", category: "Design", description: "Help shape thoughtful tools that make the way teams work feel effortless.", posted: "2 days ago", color: "#594b79", initials: "L", owner: "gather", applicants: 0 },
    { id: "job-2", title: "Frontend Engineer", company: "Figma", location: "New York, NY", type: "Full-time", salary: "$140k – $185k", category: "Engineering", description: "Build delightful, accessible product experiences with a team that cares about craft.", posted: "1 day ago", color: "#c77c52", initials: "F", owner: "gather", applicants: 0 },
    { id: "job-3", title: "Content Strategist", company: "Notion", location: "Remote", type: "Contract", salary: "$75 – $95 / hr", category: "Marketing", description: "Turn complex ideas into clear, useful stories for a growing community.", posted: "3 days ago", color: "#303634", initials: "N", owner: "gather", applicants: 0 },
    { id: "job-4", title: "People Operations Lead", company: "Webflow", location: "Austin, TX", type: "Full-time", salary: "$105k – $135k", category: "People", description: "Create a welcoming employee experience from first conversation to career growth.", posted: "4 days ago", color: "#435997", initials: "W", owner: "gather", applicants: 0 },
    { id: "job-5", title: "Data Analyst", company: "Vercel", location: "Remote", type: "Full-time", salary: "$110k – $145k", category: "Data", description: "Find the stories in our data and help teams make more confident decisions.", posted: "5 days ago", color: "#222", initials: "▲", owner: "gather", applicants: 0 },
    { id: "job-6", title: "Customer Success Manager", company: "Airtable", location: "Chicago, IL", type: "Full-time", salary: "$85k – $115k", category: "Customer Success", description: "Partner with ambitious teams to make their most important work run smoothly.", posted: "1 week ago", color: "#b55b55", initials: "A", owner: "gather", applicants: 0 }
  ];

  let state = loadState();
  let activePage = "home";
  let searchTerm = "";
  let locationFilter = "Any location";
  let typeFilter = "Any type";
  let toastTimer;
  const app = document.getElementById("app");

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      return {
        users: Array.isArray(saved.users) ? saved.users : [],
        currentUserId: saved.currentUserId || null,
        jobs: Array.isArray(saved.jobs) ? saved.jobs : initialJobs,
        applications: Array.isArray(saved.applications) ? saved.applications : [],
        savedJobs: Array.isArray(saved.savedJobs) ? saved.savedJobs : []
      };
    } catch (error) {
      console.error("Could not load saved Gather data.", error);
      return { users: [], currentUserId: null, jobs: initialJobs, applications: [], savedJobs: [] };
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Could not save Gather data in this browser.", error);
      showToast("Couldn't save changes. Check your browser storage settings.");
    }
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function currentUser() {
    return state.users.find((user) => user.id === state.currentUserId) || null;
  }

  function initials(name) {
    return String(name || "G").trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
  }

  function showToast(message) {
    let node = document.querySelector(".toast");
    if (!node) {
      node = document.createElement("div");
      node.className = "toast";
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("show"), 2600);
  }

  function navItem(id, icon, label) {
    const active = activePage === id || (id === "home" && activePage === "jobs");
    return `<button class="nav-link ${active ? "active" : ""}" data-page="${id}"><span class="nav-icon">${icon}</span><span>${label}</span></button>`;
  }

  function renderWelcome() {
    app.innerHTML = `
      <main class="welcome-screen">
        <section class="welcome-card">
          <div class="welcome-main">
            <div class="brand"><span class="brand-mark">g</span><span>gather</span></div>
            <div class="eyebrow" style="margin-top:30px">A more human way to work</div>
            <h1>Good work starts with finding your people.</h1>
            <p>Discover thoughtful opportunities, keep your applications in one place, or share your next opening with a community ready to grow.</p>
            <div class="welcome-actions">
              <button class="button button-primary" data-action="auth-signup">Create a free account <span>→</span></button>
              <button class="button button-secondary" data-action="auth-login">Sign in</button>
            </div>
            <p class="legal-note">Preview app: your profile and activity stay in this browser. Public job publishing and secure sign-in require a connected backend.</p>
          </div>
          <aside class="welcome-aside">
            <h2>A little less job board. A lot more possibility.</h2>
            <div class="welcome-feature"><span class="feature-icon">⌕</span><span><strong>Find work that fits</strong><small>Explore hand-picked roles from teams doing meaningful work.</small></span></div>
            <div class="welcome-feature"><span class="feature-icon">↗</span><span><strong>Keep the details together</strong><small>Save interesting roles and follow every application.</small></span></div>
            <div class="welcome-feature"><span class="feature-icon">✳</span><span><strong>Bring good people together</strong><small>Publish an opening and manage your listings in one place.</small></span></div>
          </aside>
        </section>
        <div id="modal-root"></div>
      </main>`;
  }

  function render() {
    const user = currentUser();
    if (!user) {
      renderWelcome();
      return;
    }
    const pageNames = { home: "Discover", jobs: "Find a job", saved: "Saved jobs", applications: "My applications", listings: "My listings", profile: "My profile" };
    const isEmployer = user.role === "employer";
    const nav = `${navItem("home", "⌕", "Discover")}${navItem("saved", "♡", "Saved jobs")}${navItem("applications", "▤", "My applications")}${isEmployer ? navItem("listings", "↗", "My listings") : ""}${navItem("profile", "◉", "My profile")}`;
    app.innerHTML = `
      <div class="app-shell">
        <aside class="sidebar">
          <div class="brand"><span class="brand-mark">g</span><span>gather</span></div>
          <div class="nav-label">Workspace</div>
          <nav class="nav-list">${nav}</nav>
          <div class="sidebar-bottom">
            <div class="side-note"><strong>Good things grow together.</strong><p>Share an opportunity with people who care about their next step.</p><button class="text-button" data-action="${isEmployer ? "new-job" : "become-employer"}">${isEmployer ? "Post a new role →" : "Start hiring →"}</button></div>
            <div style="padding:17px 10px 0;color:#a0a9a4;font-size:9px">GATHER · MADE FOR WHAT'S NEXT</div>
          </div>
        </aside>
        <main class="main-area">
          <header class="topbar">
            <span class="crumb">Workspace <span style="padding:0 6px;color:#c5ccc6">/</span> <b>${escapeHTML(pageNames[activePage] || "Discover")}</b></span>
            <div class="brand"><span class="brand-mark">g</span><span>gather</span></div>
            <div class="top-actions">
              <button class="icon-button" aria-label="Notifications">♧<span class="dot"></span></button>
              <button class="profile-button" data-page="profile"><span class="avatar">${escapeHTML(initials(user.name))}</span><span class="profile-text"><strong>${escapeHTML(user.name)}</strong><small>${isEmployer ? "Employer account" : "Job seeker"}</small></span><span style="font-size:10px;color:#829087">⌄</span></button>
            </div>
          </header>
          <div class="demo-banner">You're using a local preview. Only this browser can see your account, applications, and job posts.</div>
          <section class="content">${renderPage(user)}</section>
        </main>
        <nav class="mobile-nav ${isEmployer ? "" : "four-items"}">${navItem("home", "⌕", "Discover")}${navItem("saved", "♡", "Saved")}${navItem("applications", "▤", "Applied")}${isEmployer ? navItem("listings", "↗", "Listings") : ""}${navItem("profile", "◉", "Profile")}</nav>
      </div>
      <div id="modal-root"></div>`;
  }

  function renderPage(user) {
    if (activePage === "jobs") return renderJobsPage(user, false);
    if (activePage === "saved") return renderJobsPage(user, true);
    if (activePage === "applications") return renderApplicationsPage(user);
    if (activePage === "listings") return user.role === "employer" ? renderListingsPage(user) : renderHomePage(user);
    if (activePage === "profile") return renderProfilePage(user);
    return renderHomePage(user);
  }

  function renderHomePage(user) {
    const mine = state.applications.filter((application) => application.userId === user.id);
    const posted = state.jobs.filter((job) => job.owner === user.id);
    return `
      <div class="welcome-line"><div><div class="eyebrow">Good to see you, ${escapeHTML(user.name.split(" ")[0])}</div><h1>Your next chapter starts here.</h1><p class="subheading">A little inspiration for wherever you're headed.</p></div>
        ${user.role === "employer" ? '<button class="button button-primary" data-action="new-job">＋ Post a job</button>' : '<button class="button button-secondary" data-page="saved">♡ Your saved jobs</button>'}
      </div>
      <div class="stats-grid">
        <article class="stat-card"><div class="stat-top"><span>Open opportunities</span><span class="stat-icon">⌕</span></div><div class="stat-value">${state.jobs.filter((job) => job.status !== "closed").length}</div><div class="stat-hint"><em>Fresh roles</em> picked for you</div></article>
        <article class="stat-card"><div class="stat-top"><span>Saved for later</span><span class="stat-icon">♡</span></div><div class="stat-value">${state.savedJobs.filter((saved) => saved.userId === user.id).length}</div><div class="stat-hint">Keep your favorites close</div></article>
        <article class="stat-card"><div class="stat-top"><span>Applications sent</span><span class="stat-icon">↗</span></div><div class="stat-value">${mine.length}</div><div class="stat-hint">You're making moves</div></article>
        <article class="stat-card"><div class="stat-top"><span>Your active listings</span><span class="stat-icon">✳</span></div><div class="stat-value">${posted.filter((job) => job.status !== "closed").length}</div><div class="stat-hint">${user.role === "employer" ? "Growing your team" : "For your future team"}</div></article>
      </div>
      <section class="hero-card"><div class="hero-copy"><div class="eyebrow">A better kind of next step</div><h2>Find work that feels like it fits.</h2><p>Explore thoughtful opportunities from teams building something worth being part of.</p><button class="button" style="background:#d7ecaa;color:#214836" data-action="focus-search">Explore open roles <span>→</span></button></div><div class="hero-art"><div class="art-card"><i></i><i></i><i></i></div></div></section>
      <div class="section-heading"><div><h2>Opportunities to explore</h2><p>Good people, doing good work.</p></div><button class="text-button" data-page="jobs">View all roles →</button></div>
      ${renderJobBrowser(user, false, 4)}
      <div class="dashboard-lower"><section class="panel"><div class="panel-title"><h3>Your recent applications</h3><button class="text-button" data-page="applications">View all →</button></div>${mine.length ? mine.slice(0, 3).map((application) => applicationRow(application)).join("") : '<p class="subheading" style="padding:15px 0;font-size:11px">Your job search starts with a role that feels right. Find one above and keep track of it here.</p>'}</section>
      <section class="panel"><div class="panel-title"><h3>Your job search</h3><span>This week</span></div><div style="padding:9px 0 5px"><div style="display:flex;justify-content:space-between;font-size:10px;margin-bottom:8px"><span style="color:var(--muted)">Applications sent</span><strong>${mine.length}</strong></div><div style="height:5px;border-radius:5px;background:#edf0ec"><div style="width:${Math.min(100, mine.length * 22)}%;height:100%;border-radius:5px;background:#6c9878"></div></div><p style="font-size:10px;color:var(--muted);margin:14px 0 0;line-height:1.6">${mine.length ? "Every conversation starts with one brave click. Keep going." : "One small step today can open a whole new door."}</p></div></section></div>`;
  }

  function renderJobBrowser(user, onlySaved, limit) {
    const savedIds = state.savedJobs.filter((saved) => saved.userId === user.id).map((saved) => saved.jobId);
    let jobs = state.jobs.filter((job) => job.status !== "closed");
    if (onlySaved) jobs = jobs.filter((job) => savedIds.includes(job.id));
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      jobs = jobs.filter((job) => [job.title, job.company, job.location, job.category, job.description].join(" ").toLowerCase().includes(term));
    }
    if (locationFilter !== "Any location") jobs = jobs.filter((job) => job.location.toLowerCase().includes(locationFilter.toLowerCase()));
    if (typeFilter !== "Any type") jobs = jobs.filter((job) => job.type === typeFilter);
    if (limit) jobs = jobs.slice(0, limit);
    return `<div class="filters"><label class="search-box"><span>⌕</span><input class="field" id="job-search" placeholder="Job title, company, or keyword" value="${escapeHTML(searchTerm)}"></label><select class="select-field" id="location-filter">${["Any location", "Remote", "New York", "Austin", "Chicago"].map((item) => `<option ${locationFilter === item ? "selected" : ""}>${item}</option>`).join("")}</select><select class="select-field" id="type-filter">${["Any type", "Full-time", "Part-time", "Contract", "Internship"].map((item) => `<option ${typeFilter === item ? "selected" : ""}>${item}</option>`).join("")}</select></div>
      <div class="job-grid">${jobs.length ? jobs.map((job) => jobCard(job, user, savedIds.includes(job.id))).join("") : `<div class="empty-state"><div class="empty-icon">${onlySaved ? "♡" : "⌕"}</div><h3>${onlySaved ? "Nothing saved just yet" : "No roles match those filters"}</h3><p>${onlySaved ? "When a role catches your eye, tap the heart to keep it close." : "Try a different title, location, or type of work."}</p>${onlySaved ? '<button class="button button-primary button-small" data-page="home">Explore open roles</button>' : '<button class="button button-secondary button-small" data-action="clear-filters">Clear filters</button>'}</div>`}</div>`;
  }

  function renderJobsPage(user, onlySaved) {
    const count = onlySaved ? state.savedJobs.filter((item) => item.userId === user.id).length : state.jobs.length;
    return `<div class="welcome-line"><div><div class="eyebrow">${onlySaved ? "Your shortlist" : "Back to what matters"}</div><h1>${onlySaved ? "Saved jobs" : "Find your next thing."}</h1><p class="subheading">${onlySaved ? `${count} role${count === 1 ? "" : "s"} you want to remember.` : "A good fit is closer than you think."}</p></div>${user.role === "employer" ? '<button class="button button-primary" data-action="new-job">＋ Post a job</button>' : ""}</div>${renderJobBrowser(user, onlySaved)}`;
  }

  function jobCard(job, user, saved) {
    const applied = state.applications.some((application) => application.userId === user.id && application.jobId === job.id);
    const canApply = user.role === "seeker" && !applied;
    return `<article class="job-card"><div class="job-top"><div class="company-logo" style="background:${escapeHTML(job.color || colors[0])}">${escapeHTML(job.initials || initials(job.company))}</div><div class="job-title-wrap"><h3 class="job-title">${escapeHTML(job.title)}</h3><p class="company-name">${escapeHTML(job.company)} · ${escapeHTML(job.location)}</p></div><button class="save-button ${saved ? "saved" : ""}" aria-label="${saved ? "Remove saved job" : "Save job"}" data-action="toggle-save" data-id="${escapeHTML(job.id)}">${saved ? "♥" : "♡"}</button></div><p class="job-description">${escapeHTML(job.description)}</p><div class="job-meta"><span class="tag green">${escapeHTML(job.type)}</span><span class="tag">${escapeHTML(job.category)}</span><span class="tag peach">${escapeHTML(job.location === "Remote" ? "Remote friendly" : job.location)}</span></div><div class="job-footer"><span class="salary">${escapeHTML(job.salary)}</span><span class="posted-time">${escapeHTML(job.posted || "Just posted")}</span><button class="button ${canApply ? "button-primary" : "button-secondary"} button-small" ${canApply ? `data-action="apply" data-id="${escapeHTML(job.id)}"` : "disabled"}>${canApply ? "Apply now →" : applied ? "Applied ✓" : "Employer view"}</button></div></article>`;
  }

  function applicationRow(application) {
    const job = state.jobs.find((item) => item.id === application.jobId);
    return `<div class="application-row"><div class="app-company-icon">${escapeHTML(job ? job.initials : "?")}</div><div class="application-info"><strong>${escapeHTML(job ? job.title : application.title || "Position")}</strong><small>${escapeHTML(job ? job.company : application.company || "Company")} · Applied ${escapeHTML(application.date)}</small></div><span class="status ${application.status === "In review" ? "review" : application.status === "Not selected" ? "rejected" : ""}">${escapeHTML(application.status)}</span></div>`;
  }

  function renderApplicationsPage(user) {
    const mine = state.applications.filter((application) => application.userId === user.id).sort((a, b) => b.createdAt - a.createdAt);
    return `<div class="welcome-line"><div><div class="eyebrow">Your momentum</div><h1>My applications</h1><p class="subheading">Every step forward deserves a little credit.</p></div><button class="button button-primary" data-page="home">Find a role →</button></div><div class="panel"><div class="panel-title"><h3>Application tracker</h3><span>${mine.length} total</span></div>${mine.length ? mine.map((application) => applicationRow(application)).join("") : '<div class="empty-state" style="border:0"><div class="empty-icon">↗</div><h3>Your next opportunity is out there</h3><p>Apply for a role and you’ll find it here, along with updates on your progress.</p><button class="button button-primary button-small" data-page="home">Explore opportunities</button></div>'}</div>`;
  }

  function renderListingsPage(user) {
    const jobs = state.jobs.filter((job) => job.owner === user.id);
    return `<div class="welcome-line"><div><div class="eyebrow">Grow your team</div><h1>My listings</h1><p class="subheading">Make room for someone great.</p></div><button class="button button-primary" data-action="new-job">＋ Post a job</button></div>${jobs.length ? `<div class="panel" style="padding:0;overflow:hidden"><table class="listing-table"><thead><tr><th>Position</th><th>Status</th><th>Applicants</th><th>Posted</th><th>Actions</th></tr></thead><tbody>${jobs.map((job) => `<tr><td><strong>${escapeHTML(job.title)}</strong><div style="color:var(--muted);font-size:10px;margin-top:3px">${escapeHTML(job.location)} · ${escapeHTML(job.type)}</div></td><td><span class="status ${job.status === "closed" ? "rejected" : ""}">${job.status === "closed" ? "Closed" : "Published locally"}</span></td><td>${state.applications.filter((application) => application.jobId === job.id).length}</td><td>${escapeHTML(job.posted || "Just now")}</td><td><div class="table-actions"><button class="button button-secondary button-small" data-action="view-applicants" data-id="${escapeHTML(job.id)}">Applicants</button><button class="button ${job.status === "closed" ? "button-quiet" : "button-danger"} button-small" data-action="toggle-listing" data-id="${escapeHTML(job.id)}">${job.status === "closed" ? "Reopen" : "Close"}</button></div></td></tr>`).join("")}</tbody></table></div>` : `<div class="empty-state"><div class="empty-icon">✳</div><h3>Your first great hire starts with a post</h3><p>Tell people what you’re building and who you’d love to build it with.</p><button class="button button-primary button-small" data-action="new-job">Post your first role</button></div>`}`;
  }

  function renderProfilePage(user) {
    return `<div class="welcome-line"><div><div class="eyebrow">A little about you</div><h1>My profile</h1><p class="subheading">The details that help good things find you.</p></div><button class="button button-secondary" data-action="sign-out">Sign out</button></div><div class="profile-layout"><aside class="profile-card"><div class="profile-avatar">${escapeHTML(initials(user.name))}</div><h3>${escapeHTML(user.name)}</h3><p>${escapeHTML(user.email)}</p><span class="tag green">${user.role === "employer" ? "Employer" : "Job seeker"}</span>${user.headline ? `<p style="margin:14px 0 0;line-height:1.6">${escapeHTML(user.headline)}</p>` : ""}</aside><section class="form-panel"><h2>Personal details</h2><p>Keep your profile up to date. You can change these details any time.</p><form id="profile-form"><div class="form-grid"><div class="form-group"><label for="profile-name">Full name</label><input id="profile-name" class="field" name="name" required maxlength="80" value="${escapeHTML(user.name)}"></div><div class="form-group"><label for="profile-email">Email address</label><input id="profile-email" class="field" name="email" type="email" required maxlength="120" value="${escapeHTML(user.email)}"></div><div class="form-group"><label for="profile-role">Account type</label><select id="profile-role" class="select-field" name="role" style="width:100%"><option value="seeker" ${user.role === "seeker" ? "selected" : ""}>Job seeker</option><option value="employer" ${user.role === "employer" ? "selected" : ""}>Employer</option></select></div><div class="form-group"><label for="profile-location">Location</label><input id="profile-location" class="field" name="location" maxlength="80" value="${escapeHTML(user.location || "")}" placeholder="City, country"></div><div class="form-group full"><label for="profile-headline">A short introduction</label><textarea id="profile-headline" class="textarea-field" name="headline" maxlength="240" placeholder="What are you excited to do next?">${escapeHTML(user.headline || "")}</textarea></div></div><div class="notice warning" style="margin-top:17px;margin-bottom:0">This preview keeps profile information in this browser only. Don't add sensitive information.</div><div class="form-actions"><button class="button button-primary" type="submit">Save changes</button></div></form></section></div>`;
  }

  function openModal(content, wide) {
    const root = document.getElementById("modal-root");
    if (root) root.innerHTML = `<div class="overlay" data-action="overlay-close"><section class="modal ${wide ? "wide" : ""}" role="dialog" aria-modal="true">${content}</section></div>`;
    const first = root && root.querySelector("input,select,textarea,button");
    if (first) first.focus();
  }

  function authModal(mode, errorText) {
    const signup = mode === "signup";
    openModal(`<div class="auth-brand"><div class="brand"><span class="brand-mark">g</span><span>gather</span></div></div><div class="modal-head"><div><div class="eyebrow">${signup ? "Start something good" : "Welcome back"}</div><h2>${signup ? "Create your account" : "Sign in"}</h2><p>${signup ? "A few details and you're on your way." : "Pick up right where you left off."}</p></div><button class="close-button" data-action="close-modal" aria-label="Close">×</button></div><div class="notice warning">Preview mode: your account is stored only in this browser. This is not secure production authentication.</div>${errorText ? `<div class="form-error">${escapeHTML(errorText)}</div>` : ""}<form id="auth-form" data-mode="${signup ? "signup" : "login"}">${signup ? `<div class="form-group" style="margin-bottom:13px"><label for="auth-name">Your name</label><input id="auth-name" class="field" name="name" required maxlength="80" autocomplete="name" placeholder="e.g. Alex Morgan"></div>` : ""}<div class="form-group" style="margin-bottom:13px"><label for="auth-email">Email address</label><input id="auth-email" class="field" name="email" type="email" required maxlength="120" autocomplete="email" placeholder="you@example.com"></div>${signup ? `<div class="form-group" style="margin-bottom:15px"><label for="auth-role">I’m here to</label><select id="auth-role" class="select-field" name="role" style="width:100%"><option value="seeker">Find my next opportunity</option><option value="employer">Grow my team and post jobs</option></select></div>` : ""}<button class="button button-primary" style="width:100%" type="submit">${signup ? "Create my account →" : "Continue with email →"}</button></form><p class="auth-switch">${signup ? "Already have an account?" : "New to Gather?"} <button class="inline-link" data-action="${signup ? "auth-login" : "auth-signup"}">${signup ? "Sign in" : "Create an account"}</button></p>`);
  }

  function jobModal(errorText) {
    openModal(`<div class="modal-head"><div><div class="eyebrow">Make a good introduction</div><h2>Post a new opportunity</h2><p>Share the details someone needs to take their next step.</p></div><button class="close-button" data-action="close-modal" aria-label="Close">×</button></div><div class="notice warning">This post will be visible only in this browser preview, not published online.</div>${errorText ? `<div class="form-error">${escapeHTML(errorText)}</div>` : ""}<form id="job-form"><div class="form-grid"><div class="form-group full"><label for="job-title">Job title *</label><input id="job-title" class="field" name="title" required maxlength="100" placeholder="e.g. Senior Product Designer"></div><div class="form-group"><label for="job-company">Company *</label><input id="job-company" class="field" name="company" required maxlength="100" placeholder="Your company name"></div><div class="form-group"><label for="job-location">Location *</label><input id="job-location" class="field" name="location" required maxlength="100" placeholder="Remote, New York, NY"></div><div class="form-group"><label for="job-type">Work arrangement *</label><select id="job-type" class="select-field" name="type" style="width:100%"><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option></select></div><div class="form-group"><label for="job-category">Category *</label><select id="job-category" class="select-field" name="category" style="width:100%"><option>Design</option><option>Engineering</option><option>Marketing</option><option>People</option><option>Data</option><option>Customer Success</option><option>Operations</option><option>Other</option></select></div><div class="form-group"><label for="job-salary">Salary range</label><input id="job-salary" class="field" name="salary" maxlength="60" placeholder="e.g. $100k – $130k"></div><div class="form-group full"><label for="job-description">A little about the role *</label><textarea id="job-description" class="textarea-field" name="description" required maxlength="500" placeholder="What will this person do? What makes the opportunity special?"></textarea></div></div><div class="form-actions"><button type="button" class="button button-secondary" data-action="close-modal">Cancel</button><button class="button button-primary" type="submit">Publish locally →</button></div></form>`, true);
  }

  function applyModal(job, errorText) {
    openModal(`<div class="modal-head"><div><div class="eyebrow">Take the next step</div><h2>Apply for ${escapeHTML(job.title)}</h2><p>${escapeHTML(job.company)} · ${escapeHTML(job.location)}</p></div><button class="close-button" data-action="close-modal" aria-label="Close">×</button></div><div class="notice warning">Preview mode: your application is saved only in this browser and won't be sent to the employer.</div>${errorText ? `<div class="form-error">${escapeHTML(errorText)}</div>` : ""}<form id="apply-form" data-id="${escapeHTML(job.id)}"><div class="form-grid"><div class="form-group"><label for="apply-name">Your name</label><input id="apply-name" class="field" name="name" required maxlength="80" value="${escapeHTML(currentUser().name)}"></div><div class="form-group"><label for="apply-email">Email address</label><input id="apply-email" class="field" name="email" type="email" required maxlength="120" value="${escapeHTML(currentUser().email)}"></div><div class="form-group full"><label for="apply-note">Note to the team</label><textarea id="apply-note" class="textarea-field" name="note" maxlength="700" placeholder="Share a little about why this role caught your eye."></textarea></div></div><div class="form-actions"><button type="button" class="button button-secondary" data-action="close-modal">Cancel</button><button class="button button-primary" type="submit">Save application</button></div></form>`, true);
  }

  function applicantsModal(job) {
    const applicants = state.applications.filter((application) => application.jobId === job.id);
    const rows = applicants.length ? applicants.map((application) => `<div class="application-row"><div class="avatar">${escapeHTML(initials(application.name))}</div><div class="application-info"><strong>${escapeHTML(application.name)}</strong><small>${escapeHTML(application.email)} · ${escapeHTML(application.date)}</small>${application.note ? `<p class="applicant-note">${escapeHTML(application.note)}</p>` : ""}</div><select class="select-field applicant-status" data-id="${escapeHTML(application.id)}" aria-label="Application status"><option ${application.status === "In review" ? "selected" : ""}>In review</option><option ${application.status === "Received" ? "selected" : ""}>Received</option><option ${application.status === "Not selected" ? "selected" : ""}>Not selected</option></select></div>`).join("") : '<div class="empty-state" style="border:0;padding:24px"><div class="empty-icon">↗</div><h3>No applications yet</h3><p>When someone applies, their details will show up here.</p></div>';
    openModal(`<div class="modal-head"><div><div class="eyebrow">Your team’s next teammate</div><h2>Applicants</h2><p>${escapeHTML(job.title)} · ${applicants.length} applicant${applicants.length === 1 ? "" : "s"}</p></div><button class="close-button" data-action="close-modal" aria-label="Close">×</button></div>${rows}`);
  }

  function handleClick(event) {
    const actionTarget = event.target.closest("[data-action]");
    const pageTarget = event.target.closest("[data-page]");
    if (pageTarget) {
      activePage = pageTarget.dataset.page;
      searchTerm = "";
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (!actionTarget) return;
    const { action, id } = actionTarget.dataset;
    if (action === "overlay-close" && event.target !== actionTarget) return;
    switch (action) {
      case "auth-signup": authModal("signup"); break;
      case "auth-login": authModal("login"); break;
      case "close-modal":
      case "overlay-close": {
        const root = document.getElementById("modal-root");
        if (root) root.innerHTML = "";
        break;
      }
      case "focus-search": {
        document.getElementById("job-search")?.focus();
        break;
      }
      case "clear-filters":
        searchTerm = ""; locationFilter = "Any location"; typeFilter = "Any type"; render(); break;
      case "sign-out":
        state.currentUserId = null; persist(); render(); break;
      case "new-job":
        if (!currentUser()) authModal("signup");
        else if (currentUser().role !== "employer") showToast("Switch your account type to employer in your profile to post jobs.");
        else jobModal();
        break;
      case "become-employer":
        activePage = "profile";
        render();
        showToast("Change your account type to Employer in your profile to post jobs.");
        break;
      case "toggle-save": {
        const user = currentUser();
        if (!user) { authModal("login"); break; }
        const existing = state.savedJobs.findIndex((saved) => saved.userId === user.id && saved.jobId === id);
        if (existing >= 0) state.savedJobs.splice(existing, 1);
        else state.savedJobs.push({ userId: user.id, jobId: id });
        persist(); render(); showToast(existing >= 0 ? "Removed from saved jobs." : "Saved for later."); break;
      }
      case "apply": {
        const user = currentUser();
        if (!user) { authModal("login"); break; }
        if (user.role !== "seeker") { showToast("Switch your account type to Job seeker to apply."); break; }
        const job = state.jobs.find((item) => item.id === id);
        if (job) applyModal(job);
        break;
      }
      case "toggle-listing": {
        const job = state.jobs.find((item) => item.id === id && item.owner === currentUser()?.id);
        if (!job) break;
        job.status = job.status === "closed" ? "open" : "closed";
        persist(); render(); showToast(job.status === "closed" ? "Listing closed." : "Listing reopened."); break;
      }
      case "view-applicants": {
        const job = state.jobs.find((item) => item.id === id && item.owner === currentUser()?.id);
        if (job) applicantsModal(job);
        break;
      }
    }
  }

  function handleSubmit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    if (form.id === "auth-form") {
      const mode = form.dataset.mode;
      const email = String(values.email || "").trim().toLowerCase();
      if (mode === "signup") {
        const name = String(values.name || "").trim();
        if (!name || !email) { authModal(mode, "Please enter your name and a valid email address."); return; }
        if (state.users.some((user) => user.email === email)) { authModal(mode, "An account with that email already exists. Sign in instead."); return; }
        const user = { id: `user-${Date.now()}`, name, email, role: values.role === "employer" ? "employer" : "seeker", location: "", headline: "" };
        state.users.push(user);
        state.currentUserId = user.id;
      } else {
        const user = state.users.find((item) => item.email === email);
        if (!user) { authModal(mode, "No local preview account was found for that email. Create an account first."); return; }
        state.currentUserId = user.id;
      }
      persist();
      document.getElementById("modal-root").innerHTML = "";
      activePage = "home"; render();
      showToast(mode === "signup" ? "Welcome to Gather!" : "Welcome back.");
      return;
    }
    if (form.id === "job-form") {
      const required = ["title", "company", "location", "description"];
      if (required.some((key) => !String(values[key] || "").trim())) { jobModal("Please complete all required fields."); return; }
      const company = String(values.company).trim();
      state.jobs.unshift({
        id: `job-${Date.now()}`, title: String(values.title).trim(), company, location: String(values.location).trim(),
        type: String(values.type), category: String(values.category), salary: String(values.salary || "").trim() || "Compensation shared on request",
        description: String(values.description).trim(), posted: "Just now", owner: currentUser().id,
        initials: initials(company), color: colors[state.jobs.length % colors.length], status: "open"
      });
      persist();
      document.getElementById("modal-root").innerHTML = "";
      activePage = "listings"; render(); showToast("Your role has been added to this local preview.");
      return;
    }
    if (form.id === "apply-form") {
      const job = state.jobs.find((item) => item.id === form.dataset.id);
      if (!job) { showToast("This role is no longer available."); return; }
      if (state.applications.some((item) => item.jobId === job.id && item.userId === currentUser().id)) { showToast("You’ve already applied for this role."); return; }
      const today = new Date();
      state.applications.push({
        id: `application-${Date.now()}`, userId: currentUser().id, jobId: job.id,
        name: String(values.name).trim(), email: String(values.email).trim(),
        note: String(values.note || "").trim(), status: "Received",
        date: today.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }), createdAt: Date.now()
      });
      persist();
      document.getElementById("modal-root").innerHTML = "";
      render(); showToast("Application saved to your local tracker.");
      return;
    }
    if (form.id === "profile-form") {
      const user = currentUser();
      const email = String(values.email).trim().toLowerCase();
      if (state.users.some((item) => item.id !== user.id && item.email === email)) {
        showToast("Another local account is using that email.");
        return;
      }
      Object.assign(user, {
        name: String(values.name).trim(), email, role: values.role,
        location: String(values.location || "").trim(), headline: String(values.headline || "").trim()
      });
      persist(); render(); showToast("Your profile has been updated.");
    }
  }

  app.addEventListener("click", handleClick);
  app.addEventListener("submit", handleSubmit);
  app.addEventListener("input", (event) => {
    if (event.target.id === "job-search") {
      searchTerm = event.target.value;
      const input = event.target;
      const position = input.selectionStart;
      const user = currentUser();
      const onlySaved = activePage === "saved";
      const replacement = document.createElement("div");
      replacement.innerHTML = renderJobBrowser(user, onlySaved);
      const filters = app.querySelector(".filters");
      const grid = app.querySelector(".job-grid");
      const newFilters = replacement.querySelector(".filters");
      const newGrid = replacement.querySelector(".job-grid");
      if (filters && grid && newFilters && newGrid) {
        filters.replaceWith(newFilters);
        grid.replaceWith(newGrid);
        const updated = document.getElementById("job-search");
        updated.focus(); updated.setSelectionRange(position, position);
      }
    }
  });
  app.addEventListener("change", (event) => {
    if (event.target.id === "location-filter" || event.target.id === "type-filter") {
      if (event.target.id === "location-filter") locationFilter = event.target.value;
      if (event.target.id === "type-filter") typeFilter = event.target.value;
      render();
    }
    if (event.target.matches(".applicant-status")) {
      const application = state.applications.find((item) => item.id === event.target.dataset.id && state.jobs.some((job) => job.id === item.jobId && job.owner === currentUser()?.id));
      if (!application) return;
      application.status = event.target.value;
      persist(); showToast("Application status updated.");
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const root = document.getElementById("modal-root");
      if (root) root.innerHTML = "";
    }
  });
  render();
})();
