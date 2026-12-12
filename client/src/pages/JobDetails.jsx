import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

const iconPaths = {
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
    briefcase: "M3 7h18v13H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2",
    applications: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
    user: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
    menu: "M4 6h16M4 12h16M4 18h16",
    close: "M18 6 6 18M6 6l12 12",
    location: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z M12 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
    salary: "M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
    experience: "M12 8v4l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
    deadline: "M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z",
    company: "M3 21h18M5 21V7l8-4v18m0-14h6v14m-12-9h.01M8 12h.01M8 15h.01M8 18h.01M16 11h.01M16 14h.01M16 17h.01",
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

function JobDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notFound, setNotFound] = useState(false);
    const [coverLetter, setCoverLetter] = useState("");
    const [applicationMessage, setApplicationMessage] = useState("");
    const [hasApplied, setHasApplied] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        setMobileMenuOpen(false);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const handleApply = async () => {
        try {
            await api.post("/applications", {
                job_id: id,
                cover_letter: coverLetter,
            });
            setHasApplied(true);
            setApplicationMessage("Application submitted successfully!");
        } catch (requestError) {
            setApplicationMessage(
                requestError.response?.data?.message ||
                    "Unable to submit your application. Please try again later."
            );
        }
    };

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const response = await api.get(`/jobs/${id}`);
                setJob(response.data);
            } catch (requestError) {
                if (requestError.response?.status === 404) {
                    setNotFound(true);
                } else {
                    setError("Unable to load this job. Please try again later.");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchJob();
    }, [id]);

    const salary =
        job?.salary_min != null && job?.salary_max != null
            ? `₹${Number(job.salary_min).toLocaleString("en-IN")} – ₹${Number(job.salary_max).toLocaleString("en-IN")}`
            : job?.salary_min != null
              ? `₹${Number(job.salary_min).toLocaleString("en-IN")}+`
              : job?.salary_max != null
                ? `Up to ₹${Number(job.salary_max).toLocaleString("en-IN")}`
                : "Not specified";

    const informationCards = job
        ? [
              { label: "Location", value: job.location || "Not specified", icon: "location" },
              { label: "Salary", value: salary, icon: "salary" },
              { label: "Experience", value: job.experience_required || "Not specified", icon: "experience" },
              { label: "Application deadline", value: job.application_deadline || "Not specified", icon: "deadline" },
          ]
        : [];

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
            <aside className="relative z-20 border-b border-slate-200 bg-slate-950 text-slate-100 lg:min-h-screen lg:border-b-0 lg:border-r lg:border-slate-800">
                <div className="flex items-center justify-between px-4 py-3 lg:hidden">
                    <Link
                        to="/candidate"
                        aria-label="Job Portal home"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex min-w-0 items-center gap-3"
                    >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-500 text-white">
                            <Icon name="briefcase" />
                        </span>
                        <span className="truncate text-sm font-bold tracking-wide text-white">Job Portal</span>
                    </Link>
                    <div className="flex shrink-0 items-center gap-2">
                        <Link
                            to="/candidate/profile"
                            aria-label="Go to profile"
                            onClick={() => setMobileMenuOpen(false)}
                            className="grid h-10 w-10 place-items-center rounded-lg text-slate-300 transition-colors hover:bg-slate-900 hover:text-white"
                        >
                            <Icon name="user" className="h-5 w-5" />
                        </Link>
                        <button
                            type="button"
                            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                            aria-expanded={mobileMenuOpen}
                            aria-controls="mobile-candidate-navigation"
                            onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
                            className="grid h-10 w-10 place-items-center rounded-lg text-slate-300 transition-colors hover:bg-slate-900 hover:text-white"
                        >
                            <Icon name={mobileMenuOpen ? "close" : "menu"} className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {mobileMenuOpen && (
                    <nav
                        id="mobile-candidate-navigation"
                        aria-label="Mobile candidate navigation"
                        className="absolute left-0 right-0 top-full border-t border-slate-800 bg-slate-950 px-3 py-3 shadow-lg lg:hidden"
                    >
                        <Link
                            to="/candidate"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white"
                        >
                            <Icon name="grid" className="h-[18px] w-[18px]" />
                            <span>Dashboard</span>
                        </Link>
                        <Link
                            to="/jobs"
                            aria-current="page"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 rounded-lg bg-blue-500/15 px-3 py-2.5 text-sm font-medium text-blue-300"
                        >
                            <Icon name="briefcase" className="h-[18px] w-[18px]" />
                            <span>Browse Jobs</span>
                        </Link>
                        <Link
                            to="/applications"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white"
                        >
                            <Icon name="applications" className="h-[18px] w-[18px]" />
                            <span>My Applications</span>
                        </Link>
                        <Link
                            to="/candidate/profile"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white"
                        >
                            <Icon name="user" className="h-[18px] w-[18px]" />
                            <span>Profile</span>
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white"
                        >
                            <span className="w-[18px]" aria-hidden="true" />
                            <span>Logout</span>
                        </button>
                    </nav>
                )}

                <Link
                    to="/candidate"
                    aria-label="Job Portal home"
                    className="hidden items-center gap-3 px-5 py-5 lg:flex lg:px-6 lg:py-7"
                >
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500 text-white">
                        <Icon name="briefcase" />
                    </span>
                    <div>
                        <p className="text-sm font-bold tracking-wide text-white">Job Portal</p>
                        <p className="mt-0.5 text-xs text-slate-400">Candidate workspace</p>
                    </div>
                </Link>

                <p className="hidden px-6 pb-3 pt-7 text-[11px] font-semibold uppercase text-slate-500 lg:block">
                    Workspace
                </p>
                <nav
                    aria-label="Candidate navigation"
                    className="hidden gap-1 px-3 pb-3 lg:flex lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0"
                >
                    <Link
                        to="/candidate"
                        className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white lg:w-full"
                    >
                        <Icon name="grid" className="h-[18px] w-[18px]" />
                        <span>Dashboard</span>
                    </Link>
                    <Link
                        to="/jobs"
                        aria-current="page"
                        className="flex shrink-0 items-center gap-3 rounded-lg bg-blue-500/15 px-3 py-2.5 text-sm font-medium text-blue-300 lg:w-full"
                    >
                        <Icon name="briefcase" className="h-[18px] w-[18px]" />
                        <span>Browse Jobs</span>
                    </Link>
                    <Link
                        to="/applications"
                        className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white lg:w-full"
                    >
                        <Icon name="applications" className="h-[18px] w-[18px]" />
                        <span>My Applications</span>
                    </Link>
                    <Link
                        to="/candidate/profile"
                        className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white lg:w-full"
                    >
                        <Icon name="user" className="h-[18px] w-[18px]" />
                        <span>Profile</span>
                    </Link>
                </nav>
            </aside>

            <div className="min-w-0">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto max-w-[1440px] px-5 py-5 sm:px-8 lg:px-10">
                        <p className="text-sm font-medium text-slate-500">Candidate workspace</p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
                            Job Details
                        </h1>
                    </div>
                </header>

                <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-9 lg:px-10">
                    {loading ? (
                        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm font-medium text-slate-500 shadow-sm" role="status" aria-live="polite">
                            Loading job...
                        </div>
                    ) : notFound ? (
                        <section className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                            <p className="text-base font-semibold text-slate-800">Job not found.</p>
                            <Link to="/jobs" className="mt-4 inline-flex text-sm font-semibold text-blue-700 hover:text-blue-800">
                                Back to Jobs
                            </Link>
                        </section>
                    ) : error ? (
                        <div className="rounded-xl border border-rose-200 bg-white p-10 text-center text-sm font-medium text-rose-600 shadow-sm" role="alert">
                            {error}
                        </div>
                    ) : (
                        <>
                            <Link
                                to="/jobs"
                                className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-800"
                            >
                                <span aria-hidden="true">&larr;</span> Back to Jobs
                            </Link>

                            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8" aria-labelledby="job-title">
                                <div className="flex flex-wrap items-start justify-between gap-5">
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                                            Job opportunity
                                        </p>
                                        <h2 id="job-title" className="mt-3 break-words text-3xl font-bold tracking-tight text-slate-900 sm:text-[34px]">
                                            {job.title}
                                        </h2>
                                        <p className="mt-2 break-words text-base font-semibold text-slate-600">
                                            {job.company_name || "Company not specified"}
                                        </p>
                                    </div>
                                    <div className="flex max-w-full flex-wrap items-center gap-2">
                                        <span className="max-w-full break-words rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                                            {job.employment_type
                                                ? job.employment_type.replaceAll("_", " ")
                                                : "Employment type not specified"}
                                        </span>
                                        <span className={`max-w-full break-words rounded-lg px-3 py-1.5 text-xs font-semibold ${job.status === "OPEN" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                                            {job.status}
                                        </span>
                                    </div>
                                </div>
                            </section>

                            <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
                                <div className="min-w-0 space-y-6">
                                    <section className="grid gap-4 sm:grid-cols-2" aria-label="Job information">
                                        {informationCards.map((item) => (
                                            <div key={item.label} className="flex min-h-[112px] min-w-0 items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:gap-4 sm:p-5">
                                                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
                                                    <Icon name={item.icon} className="h-5 w-5" />
                                                </span>
                                                <div className="min-w-0 pt-0.5">
                                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{item.label}</p>
                                                    <p className="mt-2 break-words text-sm font-semibold leading-5 text-slate-800">{item.value}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </section>

                                    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7" aria-labelledby="job-description-heading">
                                        <div className="flex items-center gap-3">
                                            <span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-700">
                                                <Icon name="briefcase" className="h-5 w-5" />
                                            </span>
                                            <h2 id="job-description-heading" className="text-lg font-bold text-slate-900">Job Description</h2>
                                        </div>
                                        <p className="mt-5 whitespace-pre-line break-words text-sm leading-7 text-slate-600">
                                            {job.description || "No description provided."}
                                        </p>
                                    </section>

                                    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7" aria-labelledby="job-skills-heading">
                                        <div className="flex items-center gap-3">
                                            <span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-700">
                                                <Icon name="applications" className="h-5 w-5" />
                                            </span>
                                            <div className="min-w-0">
                                                <h2 id="job-skills-heading" className="text-lg font-bold text-slate-900">Required Skills</h2>
                                                <p className="mt-0.5 text-sm text-slate-500">Key skills for this role</p>
                                            </div>
                                        </div>
                                        {job.skills_required ? (
                                            <div className="mt-5 flex flex-wrap gap-2">
                                                {job.skills_required.split(",").map((skill) => (
                                                    <span key={skill} className="max-w-full break-words rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                                                        {skill.trim()}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="mt-5 text-sm leading-6 text-slate-500">No specific skills listed.</p>
                                        )}
                                    </section>

                                    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7" aria-labelledby="company-heading">
                                        <div className="flex items-center gap-3">
                                            <span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-700">
                                                <Icon name="company" className="h-5 w-5" />
                                            </span>
                                            <div className="min-w-0">
                                                <h2 id="company-heading" className="text-lg font-bold text-slate-900">Company Information</h2>
                                                <p className="mt-0.5 text-sm text-slate-500">About the hiring organization</p>
                                            </div>
                                        </div>
                                        <p className="mt-5 break-words text-sm font-semibold text-slate-800">
                                            {job.company_name || "Company not specified"}
                                        </p>
                                    </section>
                                </div>

                                <section className="rounded-xl border border-blue-100 bg-white p-4 shadow-md shadow-slate-200/60 xl:sticky xl:top-6 sm:p-7" aria-labelledby="apply-heading">
                                    <div className="rounded-lg bg-blue-50 p-3 sm:p-4">
                                        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Take the next step</p>
                                        <h2 id="apply-heading" className="mt-1.5 text-xl font-bold tracking-tight text-slate-900">
                                            Apply for This Job
                                        </h2>
                                    </div>

                                    {job.status === "OPEN" ? (
                                        <div className="mt-6">
                                            <p className="text-sm leading-6 text-slate-600">
                                                Introduce yourself and tell the hiring team why you're a great fit.
                                            </p>
                                            <label htmlFor="cover-letter" className="mb-2 mt-5 block text-sm font-semibold text-slate-700">
                                                Cover letter
                                            </label>
                                            <textarea
                                                id="cover-letter"
                                                className="min-h-48 w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                                                rows="8"
                                                value={coverLetter}
                                                onChange={(event) => setCoverLetter(event.target.value)}
                                                placeholder="Write a short cover letter..."
                                            />

                                            <button
                                                type="button"
                                                onClick={handleApply}
                                                disabled={hasApplied}
                                                className="mt-4 w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-300"
                                            >
                                                {hasApplied ? "Already Applied" : "Submit Application"}
                                            </button>
                                        </div>
                                    ) : (
                                        <p className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                                            This job is not open for application.
                                        </p>
                                    )}

                                    {applicationMessage && (
                                        <p className={`mt-4 rounded-lg px-4 py-3 text-sm font-medium ${hasApplied ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`} role="status">
                                            {applicationMessage}
                                        </p>
                                    )}
                                </section>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </main>
    );
}

export default JobDetails;
