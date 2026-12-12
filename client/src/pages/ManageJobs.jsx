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
    search: "m21 21-4.34-4.34M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
    plus: "M12 5v14M5 12h14",
    trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5",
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

const statusStyles = {
    OPEN: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    DRAFT: "bg-amber-50 text-amber-700 ring-amber-600/20",
    CLOSED: "bg-slate-100 text-slate-600 ring-slate-600/15",
};

function ManageJobs() {
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [jobs, setJobs] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await api.get("/jobs/recruiter");
                setJobs(response.data);
            } catch {
                setError("Unable to load jobs. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, []);

    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const response = await api.get("/companies");
                setCompanies(Array.isArray(response.data) ? response.data : []);
            } catch {
                setCompanies([]);
            }
        };

        fetchCompanies();
    }, []);

    const handleDelete = async (jobId) => {
        if (!window.confirm("Are you sure you want to delete this job?")) {
            return;
        }

        try {
            await api.delete(`/jobs/${jobId}`);
            setJobs((currentJobs) => currentJobs.filter((job) => job.id !== jobId));
            setMessage("Job deleted successfully.");
        } catch (deleteError) {
            setMessage(
                deleteError.response?.data?.message ||
                    "Unable to delete job. Please try again later."
            );
        }
    };

    const visibleJobs = jobs.filter((job) => {
        const companyName =
            companies.find((company) => company.id === job.company_id)?.name || "Unknown company";
        const searchText = `${job.title || ""} ${job.location || ""} ${companyName}`.toLowerCase();
        const matchesSearch = searchText.includes(search.trim().toLowerCase());
        const matchesStatus = statusFilter === "ALL" || job.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const formatPostedDate = (date) => {
        if (!date || Number.isNaN(new Date(date).getTime())) {
            return "Not available";
        }

        return new Date(date).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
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
                        const isCurrent = item.label === "Manage Jobs";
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
                        const isCurrent = item.label === "Manage Jobs";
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
                    <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
                        <div>
                            <p className="text-sm font-medium text-slate-500">Recruiter workspace</p>
                            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
                                Manage Jobs
                            </h1>
                        </div>
                        <Link
                            to="/recruiter/jobs/create"
                            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 sm:px-4"
                        >
                            <Icon name="plus" className="h-4 w-4" />
                            <span className="hidden sm:inline">Post New Job</span>
                            <span className="sm:hidden">Post Job</span>
                        </Link>
                    </div>
                </header>

                <div className="mx-auto max-w-[1440px] min-w-0 px-4 py-6 sm:px-8 sm:py-9 lg:px-10">
                    <section className="mb-7 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-blue-700">Recruitment</p>
                            <h2 className="mt-1 text-xl font-bold text-slate-900">Your job listings</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Review and update the roles you are hiring for.
                            </p>
                        </div>
                        {!loading && !error && (
                            <p className="text-sm font-medium text-slate-500">
                                {jobs.length} {jobs.length === 1 ? "role" : "roles"}
                            </p>
                        )}
                    </section>

                    {message && (
                        <p role="status" className="mb-5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
                            {message}
                        </p>
                    )}

                    {!loading && !error && jobs.length > 0 && (
                        <section aria-label="Filter jobs" className="mb-5 flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                            <label className="relative min-w-0 flex-1">
                                <span className="sr-only">Search jobs</span>
                                <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search title, company or location"
                                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                                />
                            </label>
                            <label className="flex min-w-0 items-center gap-2 text-sm font-medium text-slate-600">
                                <span>Status</span>
                                <select
                                    value={statusFilter}
                                    onChange={(event) => setStatusFilter(event.target.value)}
                                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 sm:min-w-32 sm:flex-none"
                                >
                                    <option value="ALL">All statuses</option>
                                    <option value="OPEN">Open</option>
                                    <option value="DRAFT">Draft</option>
                                    <option value="CLOSED">Closed</option>
                                </select>
                            </label>
                        </section>
                    )}

                    {loading ? (
                        <section aria-live="polite" className="rounded-xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm">
                            <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-700" />
                            <p className="mt-4 text-sm font-medium text-slate-600">Loading your jobs...</p>
                        </section>
                    ) : error ? (
                        <section role="alert" className="rounded-xl border border-rose-200 bg-white px-5 py-12 text-center shadow-sm">
                            <p className="text-sm font-semibold text-rose-700">Unable to load jobs</p>
                            <p className="mt-2 text-sm text-slate-500">{error}</p>
                        </section>
                    ) : jobs.length === 0 ? (
                        <section className="rounded-xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
                            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-blue-50 text-blue-700">
                                <Icon name="briefcase" className="h-5 w-5" />
                            </span>
                            <h3 className="mt-4 text-base font-bold text-slate-900">No jobs posted yet</h3>
                            <p className="mt-1 text-sm text-slate-500">Create a job listing to start building your candidate pipeline.</p>
                            <Link to="/recruiter/jobs/create" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800">
                                <Icon name="plus" className="h-4 w-4" />
                                Post New Job
                            </Link>
                        </section>
                    ) : visibleJobs.length === 0 ? (
                        <section className="rounded-xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
                            <h3 className="text-base font-bold text-slate-900">No matching jobs</h3>
                            <p className="mt-1 text-sm text-slate-500">Try another search or choose a different status.</p>
                        </section>
                    ) : (
                        <section aria-label="Job listings" className="grid min-w-0 gap-4 xl:grid-cols-2">
                            {visibleJobs.map((job) => {
                                const companyName =
                                    companies.find((company) => company.id === job.company_id)?.name ||
                                    "Unknown company";
                                const salary = job.salary_min || job.salary_max
                                    ? `${job.salary_min || "Not specified"} - ${job.salary_max || "Not specified"}`
                                    : "Not specified";
                                const status = job.status || "Not specified";

                                return (
                                    <article key={job.id} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-6">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h3 className="break-words text-lg font-bold text-slate-900">{job.title || "Untitled role"}</h3>
                                                <p className="mt-1 break-words text-sm font-medium text-slate-600">{companyName}</p>
                                            </div>
                                            <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[job.status] || "bg-slate-100 text-slate-700 ring-slate-600/15"}`}>
                                                {status}
                                            </span>
                                        </div>

                                        <dl className="mt-5 grid min-w-0 grid-cols-1 gap-x-5 gap-y-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                                            <div>
                                                <dt className="text-xs font-medium text-slate-500">Location</dt>
                                                <dd className="mt-1 break-words text-sm font-medium text-slate-800">{job.location || "Not specified"}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-xs font-medium text-slate-500">Employment type</dt>
                                                <dd className="mt-1 break-words text-sm font-medium text-slate-800">{job.employment_type || "Not specified"}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-xs font-medium text-slate-500">Salary range</dt>
                                                <dd className="mt-1 break-words text-sm font-medium text-slate-800">{salary}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-xs font-medium text-slate-500">Posted</dt>
                                                <dd className="mt-1 break-words text-sm font-medium text-slate-800">{formatPostedDate(job.created_at)}</dd>
                                            </div>
                                        </dl>

                                        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 sm:flex sm:items-center sm:justify-end">
                                            <Link
                                                to={`/recruiter/jobs/${job.id}/edit`}
                                                className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                                            >
                                                Edit
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(job.id)}
                                                aria-label={`Delete ${job.title || "job"}`}
                                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 px-3.5 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-600 focus:ring-offset-2"
                                            >
                                                <Icon name="trash" className="h-4 w-4" />
                                                Delete
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </section>
                    )}
                </div>
            </div>
        </main>
    );
}

export default ManageJobs;
