import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

const navigationItems = [
    { label: "Dashboard", to: "/recruiter", icon: "grid" },
    { label: "Manage Jobs", to: "/recruiter/jobs", icon: "briefcase" },
    { label: "Applications", to: "/recruiter/applications", icon: "users" },
    { label: "Company Profile", to: "/recruiter/profile", icon: "building" },
];

const iconPaths = {
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
    briefcase: "M3 7h18v13H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2",
    users: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
    building: "M3 21h18M5 21V5l7-3 7 3v16M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4",
    briefcaseCheck: "M3 7h18v13H3zM8 7V4h8v3M3 12h18M9 16l2 2 4-4",
    applications: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
    pending: "M12 8v4l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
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

const RecruiterDashboard = () => {
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [statistics, setStatistics] = useState({
        totalJobs: 0,
        openJobs: 0,
        totalApplications: 0,
    });
    const [statisticsLoading, setStatisticsLoading] = useState(true);
    const [recentApplications, setRecentApplications] = useState([]);

    useEffect(() => {
        const fetchStatistics = async () => {
            const results = await Promise.allSettled([
                api.get("/jobs/recruiter"),
                api.get("/applications/recruiter"),
            ]);
            const jobsResult = results[0];
            const applicationsResult = results[1];

            const jobs =
                jobsResult.status === "fulfilled" && Array.isArray(jobsResult.value.data)
                    ? jobsResult.value.data
                    : [];
            const applications =
                applicationsResult.status === "fulfilled" &&
                Array.isArray(applicationsResult.value.data?.applications)
                    ? applicationsResult.value.data.applications
                    : [];

            setRecentApplications(applications);
            setStatistics({
                totalJobs: jobs.length,
                openJobs: jobs.filter((job) => job.status === "OPEN").length,
                totalApplications: applications.length,
            });
            setStatisticsLoading(false);
        };

        fetchStatistics();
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

    const pendingApplications = recentApplications.filter(
        (application) => application.status === "SUBMITTED"
    ).length;
    const metrics = [
        {
            label: "Total Jobs",
            value: statistics.totalJobs,
            icon: "briefcase",
            tone: "bg-blue-50 text-blue-700",
        },
        {
            label: "Active Jobs",
            value: statistics.openJobs,
            icon: "briefcaseCheck",
            tone: "bg-emerald-50 text-emerald-700",
        },
        {
            label: "Total Applications",
            value: statistics.totalApplications,
            icon: "applications",
            tone: "bg-indigo-50 text-indigo-700",
        },
        {
            label: "Pending Applications",
            value: pendingApplications,
            icon: "pending",
            tone: "bg-amber-50 text-amber-700",
        },
    ];
    const visibleApplications = recentApplications.slice(0, 5);

    const statusStyles = {
        SUBMITTED: "bg-amber-50 text-amber-700 ring-amber-600/20",
        REVIEWING: "bg-blue-50 text-blue-700 ring-blue-600/20",
        ACCEPTED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
        REJECTED: "bg-rose-50 text-rose-700 ring-rose-600/20",
    };

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
            <header className="border-b border-slate-800 bg-slate-950 text-slate-100 lg:hidden">
                <div className="flex min-w-0 items-center justify-between gap-3 px-4 py-4 sm:px-5">
                    <Link
                        to="/recruiter"
                        aria-label="Job Portal recruiter dashboard"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex min-w-0 items-center gap-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-500 text-white">
                            <Icon name="briefcase" />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-sm font-bold tracking-wide text-white">Job Portal</span>
                            <span className="mt-0.5 block text-xs text-slate-400">Recruiter workspace</span>
                        </span>
                    </Link>
                    <div className="flex shrink-0 items-center gap-2">
                        <Link
                            to="/recruiter/profile"
                            aria-label={`${userName || "Recruiter"} profile`}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            {(userName || "R").slice(0, 1).toUpperCase()}
                        </Link>
                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
                            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                            aria-expanded={isMobileMenuOpen}
                            aria-controls="recruiter-mobile-navigation"
                            className="grid h-10 w-10 place-items-center rounded-lg text-2xl leading-none text-slate-200 transition hover:bg-slate-900 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            <span aria-hidden="true">{isMobileMenuOpen ? "×" : "☰"}</span>
                        </button>
                    </div>
                </div>
                <nav
                    id="recruiter-mobile-navigation"
                    aria-label="Recruiter mobile navigation"
                    className={`${isMobileMenuOpen ? "grid" : "hidden"} grid-cols-1 gap-1 px-3 pb-3`}
                >
                    {navigationItems.map((item) => {
                        const isCurrent = item.label === "Dashboard";
                        return (
                            <Link
                                key={item.label}
                                to={item.to}
                                aria-current={isCurrent ? "page" : undefined}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`flex min-w-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                    isCurrent
                                        ? "bg-blue-500/15 text-blue-300"
                                        : "text-slate-400 hover:bg-slate-900 hover:text-white"
                                }`}
                            >
                                <Icon name={item.icon} className="h-[18px] w-[18px]" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                    <button
                        type="button"
                        onClick={() => {
                            setIsMobileMenuOpen(false);
                            handleLogout();
                        }}
                        className="flex min-w-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white"
                    >
                        <span className="grid h-[18px] w-[18px] place-items-center text-base leading-none" aria-hidden="true">↪</span>
                        <span>Logout</span>
                    </button>
                </nav>
            </header>

            <aside className="hidden border-b border-slate-200 bg-slate-950 text-slate-100 lg:block lg:min-h-screen lg:border-b-0 lg:border-r lg:border-slate-800">
                <div className="flex items-center gap-3 px-5 py-5 lg:px-6 lg:py-7">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500 text-white">
                        <Icon name="briefcase" className="h-5 w-5" />
                    </span>
                    <div>
                        <p className="text-sm font-bold tracking-wide text-white">Job Portal</p>
                        <p className="mt-0.5 text-xs text-slate-400">Recruiter workspace</p>
                    </div>
                </div>

                <p className="hidden px-6 pb-3 pt-7 text-[11px] font-semibold uppercase text-slate-500 lg:block">
                    Workspace
                </p>
                <nav aria-label="Recruiter navigation" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0">
                    {navigationItems.map((item) => {
                        const isCurrent = item.label === "Dashboard";
                        return (
                            <Link
                                key={item.label}
                                to={item.to}
                                aria-current={isCurrent ? "page" : undefined}
                                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors lg:w-full ${
                                    isCurrent
                                        ? "bg-blue-500/15 text-blue-300"
                                        : "text-slate-400 hover:bg-slate-900 hover:text-white"
                                }`}
                            >
                                <Icon name={item.icon} className="h-[18px] w-[18px]" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white lg:mt-5 lg:w-full"
                    >
                        <span className="grid h-[18px] w-[18px] place-items-center text-base leading-none" aria-hidden="true">↪</span>
                        <span>Logout</span>
                    </button>
                </nav>
            </aside>

            <div className="min-w-0">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
                        <div>
                            <p className="text-sm font-medium text-slate-500">Recruiter workspace</p>
                            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
                                Welcome{userName ? `, ${userName}` : " back"}
                            </h1>
                        </div>
                        <div className="hidden items-center gap-3 lg:flex">
                            <div className="hidden text-right sm:block">
                                <p className="text-sm font-semibold text-slate-800">{userName || "Recruiter"}</p>
                                <p className="text-xs text-slate-500">Recruiter account</p>
                            </div>
                            <div className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-800" aria-label={`${userName || "Recruiter"} profile`}>
                                {(userName || "R").slice(0, 1).toUpperCase()}
                            </div>
                        </div>
                    </div>
                </header>

                <div className="mx-auto max-w-[1440px] min-w-0 px-4 py-6 sm:px-8 sm:py-9 lg:px-10">
                    <section className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-blue-700">Overview</p>
                            <h2 className="mt-1 break-words text-xl font-bold text-slate-900">Hiring at a glance</h2>
                            <p className="mt-1 break-words text-sm text-slate-500">Track your open roles and candidate activity.</p>
                        </div>
                        <Link
                            to="/recruiter/jobs/create"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 sm:w-auto"
                        >
                            <span className="text-lg leading-none" aria-hidden="true">+</span>
                            Post a new job
                        </Link>
                    </section>

                    <section aria-label="Recruitment statistics" className="mb-9 grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {metrics.map((metric) => (
                            <article key={metric.label} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="break-words text-sm font-medium text-slate-500">{metric.label}</p>
                                        <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                                            {statisticsLoading ? "–" : metric.value}
                                        </p>
                                    </div>
                                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${metric.tone}`}>
                                        <Icon name={metric.icon} className="h-5 w-5" />
                                    </span>
                                </div>
                            </article>
                        ))}
                    </section>

                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
                            <div className="min-w-0">
                                <h2 className="text-base font-bold text-slate-900">Recent applications</h2>
                                <p className="mt-1 break-words text-sm text-slate-500">The latest candidates across your jobs</p>
                            </div>
                            <Link to="/recruiter/applications" className="text-sm font-semibold text-blue-700 hover:text-blue-900">
                                View all applications <span aria-hidden="true">→</span>
                            </Link>
                        </div>

                        {statisticsLoading ? (
                            <p className="px-5 py-10 text-center text-sm text-slate-500 sm:px-6">Loading applications...</p>
                        ) : visibleApplications.length === 0 ? (
                            <div className="px-5 py-12 text-center sm:px-6">
                                <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-500">
                                    <Icon name="users" className="h-5 w-5" />
                                </span>
                                <p className="mt-3 text-sm font-semibold text-slate-800">No applications yet</p>
                                <p className="mt-1 text-sm text-slate-500">Applications will appear here when candidates apply to your jobs.</p>
                            </div>
                        ) : (
                            <>
                                <div className="hidden overflow-x-auto md:block">
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                                            <tr>
                                                <th scope="col" className="px-6 py-3">Candidate</th>
                                                <th scope="col" className="px-6 py-3">Job title</th>
                                                <th scope="col" className="px-6 py-3">Applied</th>
                                                <th scope="col" className="px-6 py-3">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {visibleApplications.map((application) => (
                                                <tr key={application.application_id} className="hover:bg-slate-50/70">
                                                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">{application.candidate_name}</td>
                                                    <td className="px-6 py-4 text-sm text-slate-600">{application.job_title}</td>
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
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <ul className="divide-y divide-slate-100 md:hidden">
                                    {visibleApplications.map((application) => (
                                        <li key={application.application_id} className="min-w-0 space-y-2 px-4 py-4 sm:px-5">
                                            <div className="flex min-w-0 items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="break-words text-sm font-semibold text-slate-800 [overflow-wrap:anywhere]">{application.candidate_name}</p>
                                                    <p className="mt-1 break-words text-sm text-slate-600 [overflow-wrap:anywhere]">{application.job_title}</p>
                                                </div>
                                                <span className={`max-w-[45%] shrink-0 break-words rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[application.status] || "bg-slate-100 text-slate-700 ring-slate-600/15"}`}>
                                                    {application.status}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500">
                                                Applied {application.applied_at && !Number.isNaN(new Date(application.applied_at).getTime())
                                                    ? new Date(application.applied_at).toLocaleDateString()
                                                    : "—"}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </section>
                </div>
            </div>
        </main>
    );
};

export default RecruiterDashboard;