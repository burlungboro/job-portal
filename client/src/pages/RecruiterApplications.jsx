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

function RecruiterApplications() {
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [statusMessage, setStatusMessage] = useState("");
    const [filterStatus, setFilterStatus] = useState("ALL");

    const handleLogout = () => {
        setIsMobileMenuOpen(false);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const updateApplicationStatus = async (applicationId, newStatus) => {
        setStatusMessage("");

        try {
            await api.put(`/applications/${applicationId}/status`, {
                status: newStatus,
            });

            setApplications((currentApplications) =>
                currentApplications.map((application) =>
                    application.application_id === applicationId
                        ? { ...application, status: newStatus }
                        : application
                )
            );
            setStatusMessage("Status updated successfully.");
        } catch (requestError) {
            setStatusMessage(
                requestError.response?.data?.message ||
                    "Unable to update application status. Please try again."
            );
        }
    };

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const response = await api.get("/applications/recruiter");
                setApplications(
                    Array.isArray(response.data.applications)
                        ? response.data.applications
                        : []
                );
            } catch {
                setError(
                    "Unable to load recruiter applications. Please try again later."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchApplications();
    }, []);

    const filteredApplications =
        filterStatus === "ALL"
            ? applications
            : applications.filter(
                  (application) => application.status === filterStatus
              );

    const applicationSummary = [
        { label: "Total Applications", count: applications.length },
        {
            label: "Submitted",
            count: applications.filter(
                (application) => application.status === "SUBMITTED"
            ).length,
        },
        {
            label: "Reviewing",
            count: applications.filter(
                (application) => application.status === "REVIEWING"
            ).length,
        },
        {
            label: "Accepted",
            count: applications.filter(
                (application) => application.status === "ACCEPTED"
            ).length,
        },
        {
            label: "Rejected",
            count: applications.filter(
                (application) => application.status === "REJECTED"
            ).length,
        },
    ];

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
                        const isCurrent = item.label === "Applications";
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
                        onClick={handleLogout}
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
                        <Icon name="briefcase" />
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
                        const isCurrent = item.label === "Applications";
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
                    <div className="mx-auto max-w-[1440px] px-5 py-5 sm:px-8 lg:px-10">
                        <p className="text-sm font-medium text-slate-500">Recruiter workspace</p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
                            Applications
                        </h1>
                    </div>
                </header>

                <div className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
                    <section className="mb-7 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-end">
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-blue-700">Candidate pipeline</p>
                            <p className="mt-1 max-w-2xl text-sm text-slate-500">
                                Review candidates across your open roles and keep each application moving.
                            </p>
                        </div>
                        <label className="flex w-full flex-col gap-2 text-sm font-medium text-slate-600 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
                            <span>Status</span>
                            <select
                                value={filterStatus}
                                onChange={(event) => setFilterStatus(event.target.value)}
                                className="min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 shadow-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 sm:w-auto"
                            >
                                <option value="ALL">All statuses</option>
                                <option value="SUBMITTED">Submitted</option>
                                <option value="REVIEWING">Reviewing</option>
                                <option value="ACCEPTED">Accepted</option>
                                <option value="REJECTED">Rejected</option>
                            </select>
                        </label>
                    </section>

                    {statusMessage && (
                        <p role="status" className="mb-6 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                            {statusMessage}
                        </p>
                    )}

                    {loading ? (
                        <section aria-live="polite" className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                            <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-700" aria-hidden="true" />
                            <p className="mt-4 text-sm font-medium text-slate-700">Loading applications...</p>
                        </section>
                    ) : error ? (
                        <section role="alert" className="rounded-xl border border-rose-200 bg-white px-6 py-12 text-center shadow-sm">
                            <p className="text-base font-semibold text-slate-900">Applications could not be loaded</p>
                            <p className="mx-auto mt-2 max-w-lg text-sm text-rose-700">{error}</p>
                        </section>
                    ) : (
                        <>
                            <section aria-label="Application statistics" className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                                {applicationSummary.map(({ label, count }) => (
                                    <article key={label} className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
                                        <p className="text-sm font-medium text-slate-500">
                                            {label === "Total Applications" ? "Total" : label}
                                        </p>
                                        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{count}</p>
                                    </article>
                                ))}
                            </section>

                            {applications.length === 0 ? (
                                <section className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
                                    <p className="text-base font-semibold text-slate-900">No applications yet</p>
                                    <p className="mt-2 text-sm text-slate-500">Applications for your job listings will appear here.</p>
                                </section>
                            ) : filteredApplications.length === 0 ? (
                                <section className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
                                    <p className="text-base font-semibold text-slate-900">No matching applications</p>
                                    <p className="mt-2 text-sm text-slate-500">There are no applications with the selected status.</p>
                                </section>
                            ) : (
                                <section aria-label="Applications" className="space-y-4">
                                    {filteredApplications.map((application) => (
                                        <article
                                            key={application.application_id}
                                            className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-6"
                                        >
                                            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                                        <div className="min-w-0">
                                                            <h2 className="truncate text-lg font-bold text-slate-900">
                                                                {application.candidate_name}
                                                            </h2>
                                                            <p className="mt-1 break-all text-sm text-slate-500">
                                                                {application.candidate_email}
                                                            </p>
                                                        </div>
                                                        <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                                                            {application.status}
                                                        </span>
                                                    </div>

                                                    <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 xl:grid-cols-3">
                                                        <div>
                                                            <p className="text-xs font-semibold uppercase text-slate-400">Position</p>
                                                            <p className="mt-1 break-words text-sm font-semibold text-slate-800">{application.job_title}</p>
                                                            <p className="mt-0.5 break-words text-sm text-slate-500">{application.company_name}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-semibold uppercase text-slate-400">Applied</p>
                                                            <p className="mt-1 text-sm font-medium text-slate-700">
                                                                {new Date(application.applied_at).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-semibold uppercase text-slate-400">Resume</p>
                                                            {application.resume_url ? (
                                                                <a
                                                                    href={`http://localhost:5000${application.resume_url}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="mt-1 inline-flex min-h-11 items-center font-semibold text-blue-700 underline decoration-blue-300 underline-offset-2 hover:text-blue-900"
                                                                >
                                                                    View resume
                                                                </a>
                                                            ) : (
                                                                <p className="mt-1 text-sm text-slate-500">No resume uploaded</p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="mt-4 border-t border-slate-100 pt-4">
                                                        <p className="text-xs font-semibold uppercase text-slate-400">Cover letter</p>
                                                        <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-slate-600">
                                                            {application.cover_letter || "No cover letter provided."}
                                                        </p>
                                                    </div>
                                                </div>

                                                <label className="flex w-full shrink-0 flex-col gap-1.5 text-xs font-semibold uppercase text-slate-500 lg:w-44">
                                                    Update status
                                                    <select
                                                        value={application.status}
                                                        onChange={(event) =>
                                                            updateApplicationStatus(
                                                                application.application_id,
                                                                event.target.value
                                                            )
                                                        }
                                                        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium normal-case text-slate-800 shadow-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                                                    >
                                                        <option value="SUBMITTED">Submitted</option>
                                                        <option value="REVIEWING">Reviewing</option>
                                                        <option value="REJECTED">Rejected</option>
                                                        <option value="ACCEPTED">Accepted</option>
                                                    </select>
                                                </label>
                                            </div>
                                        </article>
                                    ))}
                                </section>
                            )}
                        </>
                    )}
                </div>
            </div>
        </main>
    );
}

export default RecruiterApplications;
