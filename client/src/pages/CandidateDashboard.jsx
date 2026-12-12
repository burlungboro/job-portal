import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

const navigationItems = [
    { label: "Dashboard", to: "/candidate", icon: "grid" },
    { label: "Browse Jobs", to: "/jobs", icon: "briefcase" },
    { label: "My Applications", to: "/applications", icon: "applications" },
    { label: "Profile", to: "/candidate/profile", icon: "user" },
];

const iconPaths = {
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
    briefcase: "M3 7h18v13H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2",
    applications: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
    user: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
    accepted: "M20 6 9 17l-5-5",
    pending: "M12 8v4l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
    rejected: "m18 6-12 12M6 6l12 12",
};

const statusStyles = {
    SUBMITTED: "bg-amber-50 text-amber-700 ring-amber-600/20",
    REVIEWING: "bg-blue-50 text-blue-700 ring-blue-600/20",
    ACCEPTED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    REJECTED: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

const Icon = ({ name, className = "h-5 w-5" }) => (
    <svg
        aria-hidden="true"
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d={iconPaths[name]} />
    </svg>
);

const CandidateDashboard = () => {
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [profilePicture, setProfilePicture] = useState("");
    const [loadingApplications, setLoadingApplications] = useState(true);
    const [applications, setApplications] = useState([]);
    const [applicationStats, setApplicationStats] = useState({
        total: 0,
        submitted: 0,
        reviewing: 0,
        accepted: 0,
        rejected: 0,
    });

    useEffect(() => {
        const fetchProfilePicture = async () => {
            try {
                const response = await api.get("/candidates/profile");
                setProfilePicture(response.data?.profile_picture || "");
            } catch {
                setProfilePicture("");
            }
        };

        fetchProfilePicture();
    }, []);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const response = await api.get("/applications");
                const fetchedApplications = response.data.applications || [];
                setApplications(fetchedApplications);

                setApplicationStats({
                    total: fetchedApplications.length,
                    submitted: fetchedApplications.filter(
                        (application) => application.status === "SUBMITTED"
                    ).length,
                    reviewing: fetchedApplications.filter(
                        (application) => application.status === "REVIEWING"
                    ).length,
                    accepted: fetchedApplications.filter(
                        (application) => application.status === "ACCEPTED"
                    ).length,
                    rejected: fetchedApplications.filter(
                        (application) => application.status === "REJECTED"
                    ).length,
                });
            } catch {
                setApplications([]);
                setApplicationStats({
                    total: 0,
                    submitted: 0,
                    reviewing: 0,
                    accepted: 0,
                    rejected: 0,
                });
            } finally {
                setLoadingApplications(false);
            }
        };

        fetchApplications();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    let userName = "";

    try {
        const storedUser = localStorage.getItem("user");
        const user = storedUser ? JSON.parse(storedUser) : null;

        if (typeof user?.name === "string" && user.name.trim()) {
            userName = user.name.trim();
        }
    } catch {
        userName = "";
    }

    const metrics = [
        {
            label: "Total applications",
            value: applicationStats.total,
            icon: "applications",
            tone: "bg-blue-50 text-blue-700",
        },
        {
            label: "Pending applications",
            value: applicationStats.submitted + applicationStats.reviewing,
            icon: "pending",
            tone: "bg-amber-50 text-amber-700",
        },
        {
            label: "Accepted applications",
            value: applicationStats.accepted,
            icon: "accepted",
            tone: "bg-emerald-50 text-emerald-700",
        },
        {
            label: "Rejected applications",
            value: applicationStats.rejected,
            icon: "rejected",
            tone: "bg-rose-50 text-rose-700",
        },
    ];
    const recentApplications = applications.slice(0, 5);

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
            <aside className="border-b border-slate-200 bg-slate-950 text-slate-100 lg:min-h-screen lg:border-b-0 lg:border-r lg:border-slate-800">
                <div className="flex min-w-0 items-center justify-between gap-3 px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-7">
                    <Link
                        to="/candidate"
                        aria-label="Job Portal candidate dashboard"
                        className="flex min-w-0 items-center gap-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500 text-white">
                            <Icon name="briefcase" />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-sm font-bold tracking-wide text-white">Job Portal</span>
                            <span className="mt-0.5 block break-words text-xs text-slate-400">Candidate workspace</span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
                        aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={isMobileMenuOpen}
                        aria-controls="candidate-navigation"
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-2xl leading-none text-slate-200 transition hover:bg-slate-900 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-400 lg:hidden"
                    >
                        <span aria-hidden="true">{isMobileMenuOpen ? "×" : "☰"}</span>
                    </button>
                </div>

                <p className="hidden px-6 pb-3 pt-7 text-[11px] font-semibold uppercase text-slate-500 lg:block">
                    Workspace
                </p>
                <nav
                    id="candidate-navigation"
                    aria-label="Candidate navigation"
                    className={`${isMobileMenuOpen ? "grid" : "hidden"} grid-cols-1 gap-1 px-3 pb-3 lg:flex lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0`}
                >
                    {navigationItems.map((item) => {
                        const isCurrent = item.label === "Dashboard";
                        return (
                            <Link
                                key={item.label}
                                to={item.to}
                                aria-current={isCurrent ? "page" : undefined}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`flex min-w-0 items-center gap-2 rounded-lg px-2.5 py-2.5 text-sm font-medium transition-colors sm:gap-3 sm:px-3 lg:w-full ${
                                    isCurrent
                                        ? "bg-blue-500/15 text-blue-300"
                                        : "text-slate-400 hover:bg-slate-900 hover:text-white"
                                }`}
                            >
                                <Icon name={item.icon} className="h-[18px] w-[18px]" />
                                <span className="min-w-0 break-words">{item.label}</span>
                            </Link>
                        );
                    })}
                    <button
                        type="button"
                        onClick={() => {
                            setIsMobileMenuOpen(false);
                            handleLogout();
                        }}
                        className="flex min-w-0 items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white sm:gap-3 sm:px-3 lg:mt-5 lg:w-full"
                    >
                        <span className="grid h-[18px] w-[18px] place-items-center text-base leading-none" aria-hidden="true">↪</span>
                        <span>Logout</span>
                    </button>
                </nav>
            </aside>

            <div className="min-w-0">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:gap-4 sm:px-8 sm:py-5 lg:px-10">
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-slate-500">Candidate workspace</p>
                            <h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-900 [overflow-wrap:anywhere] sm:text-[28px]">
                                Welcome{userName ? `, ${userName}` : " back"}
                            </h1>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                            <div className="hidden text-right sm:block">
                                <p className="text-sm font-semibold text-slate-800">{userName || "Candidate"}</p>
                                <p className="text-xs text-slate-500">Candidate account</p>
                            </div>
                            <Link
                                to="/candidate/profile"
                                className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                                aria-label={`${userName || "Candidate"} profile`}
                            >
                                {profilePicture ? (
                                    <img
                                        src={`http://localhost:5000${profilePicture}`}
                                        alt=""
                                        className="h-10 w-10 rounded-full object-cover"
                                        onError={() => setProfilePicture("")}
                                    />
                                ) : (
                                    (userName || "C").slice(0, 1).toUpperCase()
                                )}
                            </Link>
                        </div>
                    </div>
                </header>

                <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-9 lg:px-10">
                    <section className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-blue-700">Overview</p>
                            <h2 className="mt-1 break-words text-xl font-bold text-slate-900">Your job search at a glance</h2>
                            <p className="mt-1 break-words text-sm text-slate-500">
                                Track your applications and discover your next career opportunity.
                            </p>
                        </div>
                        <Link
                            to="/jobs"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 sm:w-auto"
                        >
                            <span className="text-lg leading-none" aria-hidden="true">+</span>
                            Browse jobs
                        </Link>
                    </section>

                    <section aria-label="Application statistics" className="mb-9 grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {metrics.map((metric) => (
                            <article key={metric.label} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="break-words text-sm font-medium text-slate-500">{metric.label}</p>
                                        <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                                            {loadingApplications ? "–" : metric.value}
                                        </p>
                                    </div>
                                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${metric.tone}`}>
                                        <Icon name={metric.icon} />
                                    </span>
                                </div>
                            </article>
                        ))}
                    </section>

                    <section className="mb-9 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm" aria-labelledby="recent-applications-heading">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
                            <div className="min-w-0">
                                <h2 id="recent-applications-heading" className="text-base font-bold text-slate-900">Recent applications</h2>
                                <p className="mt-1 break-words text-sm text-slate-500">Your latest applications and their current status</p>
                            </div>
                            <Link to="/applications" className="text-sm font-semibold text-blue-700 hover:text-blue-900">
                                View all applications <span aria-hidden="true">→</span>
                            </Link>
                        </div>

                        {loadingApplications ? (
                            <p className="px-5 py-10 text-center text-sm text-slate-500 sm:px-6">Loading applications...</p>
                        ) : recentApplications.length === 0 ? (
                            <div className="px-5 py-12 text-center sm:px-6">
                                <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-500">
                                    <Icon name="applications" />
                                </span>
                                <p className="mt-3 text-sm font-semibold text-slate-800">No applications yet</p>
                                <p className="mt-1 text-sm text-slate-500">Your submitted applications will appear here.</p>
                                <Link to="/jobs" className="mt-4 inline-flex text-sm font-semibold text-blue-700 hover:text-blue-900">
                                    Explore open jobs <span className="ml-1" aria-hidden="true">→</span>
                                </Link>
                            </div>
                        ) : (
                            <>
                                <div className="hidden overflow-x-auto md:block">
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                                            <tr>
                                                <th scope="col" className="px-6 py-3">Job</th>
                                                <th scope="col" className="px-6 py-3">Company</th>
                                                <th scope="col" className="px-6 py-3">Applied</th>
                                                <th scope="col" className="px-6 py-3">Status</th>
                                                <th scope="col" className="px-6 py-3"><span className="sr-only">Job details</span></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {recentApplications.map((application) => (
                                                <tr key={`${application.job_id}-${application.applied_at}`} className="hover:bg-slate-50/70">
                                                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">{application.job_title}</td>
                                                    <td className="px-6 py-4 text-sm text-slate-600">{application.company_name}</td>
                                                    <td className="px-6 py-4 text-sm text-slate-500">
                                                        {application.applied_at && !Number.isNaN(new Date(application.applied_at).getTime())
                                                            ? new Date(application.applied_at).toLocaleDateString()
                                                            : "—"}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[application.status] || "bg-slate-100 text-slate-700 ring-slate-600/15"}`}>
                                                            {application.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <Link to={`/jobs/${application.job_id}`} className="text-sm font-semibold text-blue-700 hover:text-blue-900">
                                                            View job <span aria-hidden="true">→</span>
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <ul className="divide-y divide-slate-100 md:hidden">
                                    {recentApplications.map((application) => (
                                        <li key={`${application.job_id}-${application.applied_at}`} className="min-w-0 space-y-2 px-4 py-4 sm:px-5">
                                            <div className="flex min-w-0 items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="break-words text-sm font-semibold text-slate-800 [overflow-wrap:anywhere]">{application.job_title}</p>
                                                    <p className="mt-1 break-words text-sm text-slate-600 [overflow-wrap:anywhere]">{application.company_name}</p>
                                                </div>
                                                <span className={`max-w-[45%] shrink-0 break-words rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[application.status] || "bg-slate-100 text-slate-700 ring-slate-600/15"}`}>
                                                    {application.status}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <p className="text-xs text-slate-500">
                                                    Applied {application.applied_at && !Number.isNaN(new Date(application.applied_at).getTime())
                                                        ? new Date(application.applied_at).toLocaleDateString()
                                                        : "—"}
                                                </p>
                                                <Link to={`/jobs/${application.job_id}`} className="text-sm font-semibold text-blue-700 hover:text-blue-900">
                                                    View job <span aria-hidden="true">→</span>
                                                </Link>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </section>

                    <section aria-labelledby="quick-actions-heading">
                        <div className="mb-4">
                            <h2 id="quick-actions-heading" className="text-base font-bold text-slate-900">Quick actions</h2>
                            <p className="mt-1 text-sm text-slate-500">Keep your job search moving forward.</p>
                        </div>
                        <div className="grid min-w-0 gap-4 md:grid-cols-3">
                            {[
                                {
                                    title: "Browse jobs",
                                    description: "Explore new opportunities that match your goals.",
                                    action: "Find your next role",
                                    to: "/jobs",
                                    icon: "briefcase",
                                    tone: "bg-blue-50 text-blue-700",
                                },
                                {
                                    title: "My applications",
                                    description: "Review your application activity and progress.",
                                    action: "Track applications",
                                    to: "/applications",
                                    icon: "applications",
                                    tone: "bg-indigo-50 text-indigo-700",
                                },
                                {
                                    title: "Edit profile",
                                    description: "Keep your candidate profile up to date.",
                                    action: "Update your profile",
                                    to: "/candidate/profile",
                                    icon: "user",
                                    tone: "bg-sky-50 text-sky-700",
                                },
                            ].map((action) => (
                                <Link
                                    key={action.title}
                                    to={action.to}
                                    className="group min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                                >
                                    <span className={`mb-4 grid h-10 w-10 place-items-center rounded-lg ${action.tone}`}>
                                        <Icon name={action.icon} />
                                    </span>
                                    <h3 className="text-sm font-bold text-slate-900">{action.title}</h3>
                                    <p className="mt-1.5 break-words text-sm leading-5 text-slate-500">{action.description}</p>
                                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 group-hover:text-blue-900">
                                        {action.action} <span aria-hidden="true">→</span>
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </main>
    );
};

export default CandidateDashboard;
