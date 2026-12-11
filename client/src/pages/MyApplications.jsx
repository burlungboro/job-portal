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
    menu: "M4 6h16M4 12h16M4 18h16",
    close: "M18 6 6 18M6 6l12 12",
};

const statusStyles = {
    SUBMITTED: "bg-amber-50 text-amber-700 ring-amber-600/20",
    REVIEWING: "bg-blue-50 text-blue-700 ring-blue-600/20",
    ACCEPTED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    REJECTED: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

const statusFilters = ["ALL", "SUBMITTED", "REVIEWING", "ACCEPTED", "REJECTED"];

function Icon({ name, className = "h-5 w-5" }) {
    return (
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
}

function getApplicationDate(appliedAt) {
    if (!appliedAt) {
        return "Date not available";
    }

    const date = new Date(appliedAt);
    return Number.isNaN(date.getTime())
        ? "Date not available"
        : date.toLocaleDateString();
}

function MyApplications() {
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [applications, setApplications] = useState([]);
    const [filterStatus, setFilterStatus] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const response = await api.get("/applications");
                setApplications(response.data.applications || []);
            } catch {
                setError(
                    "Unable to load your applications. Please try again later."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchApplications();
    }, []);

    const applicationCounts = {
        total: applications.length,
        submitted: applications.filter(
            (application) => application.status === "SUBMITTED"
        ).length,
        reviewing: applications.filter(
            (application) => application.status === "REVIEWING"
        ).length,
        accepted: applications.filter(
            (application) => application.status === "ACCEPTED"
        ).length,
        rejected: applications.filter(
            (application) => application.status === "REJECTED"
        ).length,
    };

    const summaryCards = [
        {
            label: "Total applications",
            value: applicationCounts.total,
            icon: "applications",
            tone: "bg-blue-50 text-blue-700",
        },
        {
            label: "Submitted",
            value: applicationCounts.submitted,
            icon: "pending",
            tone: "bg-amber-50 text-amber-700",
        },
        {
            label: "Reviewing",
            value: applicationCounts.reviewing,
            icon: "pending",
            tone: "bg-blue-50 text-blue-700",
        },
        {
            label: "Accepted",
            value: applicationCounts.accepted,
            icon: "accepted",
            tone: "bg-emerald-50 text-emerald-700",
        },
        {
            label: "Rejected",
            value: applicationCounts.rejected,
            icon: "rejected",
            tone: "bg-rose-50 text-rose-700",
        },
    ];

    const filteredApplications =
        filterStatus === "ALL"
            ? applications
            : applications.filter(
                  (application) => application.status === filterStatus
              );

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
            <aside className="border-b border-slate-200 bg-slate-950 text-slate-100 lg:flex lg:min-h-screen lg:flex-col lg:border-b-0 lg:border-r lg:border-slate-800">
                <div className="flex min-w-0 items-center justify-between gap-3 px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-7">
                    <Link
                        to="/candidate"
                        aria-label="Job Portal candidate dashboard"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex min-w-0 items-center gap-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-500 text-white">
                            <Icon name="briefcase" />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-sm font-bold tracking-wide text-white">
                                Job Portal
                            </span>
                            <span className="mt-0.5 block break-words text-xs text-slate-400">
                                Candidate workspace
                            </span>
                        </span>
                    </Link>
                    <Link
                        to="/candidate/profile"
                        aria-label="View profile"
                        title="View profile"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="ml-auto grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-700 transition hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-950 lg:hidden"
                    >
                        <Icon name="user" className="h-5 w-5" />
                    </Link>
                    <button
                        type="button"
                        onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
                        aria-label={
                            isMobileMenuOpen
                                ? "Close navigation menu"
                                : "Open navigation menu"
                        }
                        aria-expanded={isMobileMenuOpen}
                        aria-controls="applications-navigation"
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-2xl leading-none text-slate-200 transition hover:bg-slate-900 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-400 lg:hidden"
                    >
                        <Icon
                            name={isMobileMenuOpen ? "close" : "menu"}
                            className="h-5 w-5"
                        />
                    </button>
                </div>

                <p className="hidden px-6 pb-3 pt-7 text-[11px] font-semibold uppercase text-slate-500 lg:block">
                    Workspace
                </p>
                <nav
                    id="applications-navigation"
                    aria-label="Candidate navigation"
                    className={`${isMobileMenuOpen ? "grid" : "hidden"} grid-cols-1 gap-1 px-3 pb-3 lg:flex lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0`}
                >
                    {navigationItems.map((item) => {
                        const isCurrent = item.label === "My Applications";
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
                                <Icon
                                    name={item.icon}
                                    className="h-[18px] w-[18px]"
                                />
                                <span className="min-w-0 break-words">
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
                <div
                    className={`${isMobileMenuOpen ? "block" : "hidden"} border-t border-slate-800 px-3 pb-3 pt-3 lg:mt-auto lg:block`}
                >
                    <button
                        type="button"
                        onClick={() => {
                            setIsMobileMenuOpen(false);
                            handleLogout();
                        }}
                        className="flex min-w-0 w-full items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white sm:gap-3 sm:px-3"
                    >
                        <span
                            className="grid h-[18px] w-[18px] place-items-center text-base leading-none"
                            aria-hidden="true"
                        >
                            ↪
                        </span>
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <div className="min-w-0">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-5 lg:px-10">
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-500">
                                Candidate workspace
                            </p>
                            <h1 className="mt-1 break-words text-xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
                                My Applications
                            </h1>
                            <p className="mt-2 text-sm text-slate-500">
                                Track your progress and stay up to date on every opportunity.
                            </p>
                        </div>
                        <Link
                            to="/candidate/profile"
                            aria-label="View profile"
                            title="View profile"
                            className="hidden h-11 w-11 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-700 transition hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 lg:grid"
                        >
                            <Icon name="user" className="h-5 w-5" />
                        </Link>
                    </div>
                </header>

                <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-9 lg:px-10">
                    {loading ? (
                        <div
                            className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm font-medium text-slate-500 shadow-sm"
                            role="status"
                            aria-live="polite"
                        >
                            Loading applications...
                        </div>
                    ) : error ? (
                        <section
                            className="rounded-xl border border-rose-200 bg-white p-10 text-center shadow-sm"
                            role="alert"
                        >
                            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-rose-50 text-rose-600">
                                <Icon name="rejected" />
                            </span>
                            <h2 className="mt-4 font-bold text-slate-900">
                                We couldn’t load your applications
                            </h2>
                            <p className="mt-2 text-sm text-slate-500">{error}</p>
                        </section>
                    ) : (
                        <>
                            <section
                                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
                                aria-label="Application summaries"
                            >
                                {summaryCards.map((card) => (
                                    <article
                                        key={card.label}
                                        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="text-sm font-medium text-slate-500">
                                                {card.label}
                                            </p>
                                            <span
                                                className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${card.tone}`}
                                            >
                                                <Icon
                                                    name={card.icon}
                                                    className="h-[18px] w-[18px]"
                                                />
                                            </span>
                                        </div>
                                        <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
                                            {card.value}
                                        </p>
                                    </article>
                                ))}
                            </section>

                            <section
                                className="mt-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                                aria-labelledby="application-filter-heading"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <h2
                                            id="application-filter-heading"
                                            className="text-base font-bold text-slate-900"
                                        >
                                            Filter applications
                                        </h2>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Choose a status to narrow your list.
                                        </p>
                                    </div>
                                    <div
                                        className="flex flex-wrap gap-2"
                                        role="group"
                                        aria-label="Application status filter"
                                    >
                                        {statusFilters.map((status) => {
                                            const isActive =
                                                filterStatus === status;
                                            const label =
                                                status === "ALL"
                                                    ? "All"
                                                    : status.charAt(0) +
                                                      status
                                                          .slice(1)
                                                          .toLowerCase();
                                            return (
                                                <button
                                                    key={status}
                                                    type="button"
                                                    onClick={() =>
                                                        setFilterStatus(status)
                                                    }
                                                    aria-pressed={isActive}
                                                    className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-4 focus:ring-blue-100 ${
                                                        isActive
                                                            ? "bg-blue-600 text-white shadow-sm"
                                                            : "border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                                                    }`}
                                                >
                                                    {label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </section>

                            <section
                                className="mt-8"
                                aria-labelledby="application-list-heading"
                            >
                                <div className="mb-4 flex items-end justify-between gap-4">
                                    <div>
                                        <h2
                                            id="application-list-heading"
                                            className="text-lg font-bold text-slate-900"
                                        >
                                            Your applications
                                        </h2>
                                        <p className="mt-1 text-sm text-slate-500">
                                            {filteredApplications.length}{" "}
                                            application
                                            {filteredApplications.length === 1
                                                ? ""
                                                : "s"}{" "}
                                            shown
                                        </p>
                                    </div>
                                </div>

                                {applications.length === 0 ? (
                                    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                                        <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-slate-100 text-slate-500">
                                            <Icon name="applications" />
                                        </span>
                                        <h3 className="mt-4 font-bold text-slate-900">
                                            No applications yet
                                        </h3>
                                        <p className="mt-2 text-sm text-slate-500">
                                            Your submitted applications will appear here.
                                        </p>
                                        <Link
                                            to="/jobs"
                                            className="mt-5 inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200"
                                        >
                                            Browse jobs
                                        </Link>
                                    </div>
                                ) : filteredApplications.length === 0 ? (
                                    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                                        <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-slate-100 text-slate-500">
                                            <Icon name="pending" />
                                        </span>
                                        <h3 className="mt-4 font-bold text-slate-900">
                                            No matching applications
                                        </h3>
                                        <p className="mt-2 text-sm text-slate-500">
                                            No applications found for this status.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid gap-5 xl:grid-cols-2">
                                        {filteredApplications.map(
                                            (application) => (
                                                <article
                                                    key={`${application.job_id}-${application.applied_at}`}
                                                    className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                                                >
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="min-w-0">
                                                            <h3 className="text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-blue-700">
                                                                {application.job_title}
                                                            </h3>
                                                            <p className="mt-1.5 text-sm font-semibold text-blue-700">
                                                                {application.company_name}
                                                            </p>
                                                        </div>
                                                        <span
                                                            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${
                                                                statusStyles[
                                                                    application
                                                                        .status
                                                                ] ||
                                                                "bg-slate-100 text-slate-700 ring-slate-600/20"
                                                            }`}
                                                        >
                                                            {application.status}
                                                        </span>
                                                    </div>

                                                    <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 border-y border-slate-100 py-5">
                                                        <div>
                                                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                                                Location
                                                            </dt>
                                                            <dd className="mt-1 text-sm font-medium text-slate-800">
                                                                {application.job_location ||
                                                                    "Not specified"}
                                                            </dd>
                                                        </div>
                                                        <div>
                                                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                                                Employment type
                                                            </dt>
                                                            <dd className="mt-1 text-sm font-medium text-slate-800">
                                                                {application.employment_type
                                                                    ? application.employment_type.replaceAll(
                                                                          "_",
                                                                          " "
                                                                      )
                                                                    : "Not specified"}
                                                            </dd>
                                                        </div>
                                                        <div>
                                                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                                                Applied date
                                                            </dt>
                                                            <dd className="mt-1 text-sm font-medium text-slate-800">
                                                                {getApplicationDate(
                                                                    application.applied_at
                                                                )}
                                                            </dd>
                                                        </div>
                                                        <div>
                                                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                                                Application status
                                                            </dt>
                                                            <dd className="mt-1 text-sm font-medium text-slate-800">
                                                                {application.status}
                                                            </dd>
                                                        </div>
                                                    </dl>

                                                    <details className="mt-4 rounded-lg bg-slate-50 px-4 py-3">
                                                        <summary className="cursor-pointer text-sm font-semibold text-slate-700 marker:text-blue-600">
                                                            Cover letter
                                                            <span className="ml-2 text-xs font-medium text-blue-700">
                                                                {application.cover_letter
                                                                    ? "View letter"
                                                                    : "Not provided"}
                                                            </span>
                                                        </summary>
                                                        {application.cover_letter && (
                                                            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
                                                                {application.cover_letter}
                                                            </p>
                                                        )}
                                                    </details>

                                                    <div className="mt-auto flex justify-end pt-5">
                                                        <Link
                                                            to={`/jobs/${application.job_id}`}
                                                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200"
                                                        >
                                                            View Job
                                                            <span aria-hidden="true">
                                                                →
                                                            </span>
                                                        </Link>
                                                    </div>
                                                </article>
                                            )
                                        )}
                                    </div>
                                )}
                            </section>
                        </>
                    )}
                </div>
            </div>
        </main>
    );
}

export default MyApplications;
