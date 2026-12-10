import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

function Jobs() {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [keyword, setKeyword] = useState("");
    const [location, setLocation] = useState("");
    const [employmentType, setEmploymentType] = useState("ALL");
    const [sortBy, setSortBy] = useState("NEWEST");
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [profilePicture, setProfilePicture] = useState("");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const filteredJobs = jobs.filter((job) => {
        const keywordValue = keyword.trim().toLowerCase();
        const locationValue = location.trim().toLowerCase();

        const matchesKeyword =
            !keywordValue ||
            [job.title, job.description, job.skills_required]
                .filter(Boolean)
                .some((value) => value.toLowerCase().includes(keywordValue));

        const matchesLocation =
            !locationValue ||
            (job.location && job.location.toLowerCase().includes(locationValue));

        const matchesEmploymentType =
            employmentType === "ALL" || job.employment_type === employmentType;

        return matchesKeyword && matchesLocation && matchesEmploymentType;
    });

    const sortedJobs = [...filteredJobs].sort((firstJob, secondJob) => {
        if (sortBy === "NEWEST" || sortBy === "OLDEST") {
            const firstDate = new Date(firstJob.created_at).getTime();
            const secondDate = new Date(secondJob.created_at).getTime();
            const firstValue = Number.isNaN(firstDate) ? 0 : firstDate;
            const secondValue = Number.isNaN(secondDate) ? 0 : secondDate;

            return sortBy === "NEWEST"
                ? secondValue - firstValue
                : firstValue - secondValue;
        }

        const salaryField = sortBy === "SALARY_HIGH" ? "salary_max" : "salary_min";
        const firstSalary = Number(firstJob[salaryField]);
        const secondSalary = Number(secondJob[salaryField]);
        const firstHasSalary = firstJob[salaryField] !== null &&
            firstJob[salaryField] !== undefined &&
            firstJob[salaryField] !== "" &&
            !Number.isNaN(firstSalary);
        const secondHasSalary = secondJob[salaryField] !== null &&
            secondJob[salaryField] !== undefined &&
            secondJob[salaryField] !== "" &&
            !Number.isNaN(secondSalary);

        if (!firstHasSalary && !secondHasSalary) return 0;
        if (!firstHasSalary) return 1;
        if (!secondHasSalary) return -1;

        return sortBy === "SALARY_HIGH"
            ? secondSalary - firstSalary
            : firstSalary - secondSalary;
    });

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await api.get("/jobs");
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
        const fetchProfilePicture = async () => {
            try {
                const response = await api.get("/candidates/profile");
                const profilePicturePath =
                    response.data?.profile?.profile_picture ??
                    response.data?.profile_picture;
                setProfilePicture(
                    profilePicturePath
                        ? `http://localhost:5000${profilePicturePath}`
                        : ""
                );
            } catch (requestError) {
                console.error("Unable to load candidate profile picture.", requestError);
            }
        };

        fetchProfilePicture();
    }, []);

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
            <aside className="border-b border-slate-200 bg-slate-950 text-slate-100 lg:min-h-screen lg:border-b-0 lg:border-r lg:border-slate-800">
                <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-7">
                    <Link
                        to="/candidate"
                        aria-label="Job Portal home"
                        className="flex min-w-0 items-center gap-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-500 text-white">
                            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M3 7h18v13H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2" />
                            </svg>
                        </span>
                        <span className="min-w-0">
                            <span className="block text-sm font-bold tracking-wide text-white">Job Portal</span>
                            <span className="mt-0.5 block text-xs text-slate-400">Candidate workspace</span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
                        aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={isMobileMenuOpen}
                        aria-controls="jobs-navigation"
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-2xl leading-none text-slate-200 transition hover:bg-slate-900 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-400 lg:hidden"
                    >
                        <span aria-hidden="true">{isMobileMenuOpen ? "×" : "☰"}</span>
                    </button>
                </div>

                <p className="hidden px-6 pb-3 pt-7 text-[11px] font-semibold uppercase text-slate-500 lg:block">
                    Workspace
                </p>
                <nav
                    id="jobs-navigation"
                    aria-label="Candidate navigation"
                    className={`${isMobileMenuOpen ? "grid" : "hidden"} grid-cols-1 gap-1 px-3 pb-3 lg:flex lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0`}
                >
                    <Link to="/candidate" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white lg:w-full">
                        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                            <path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" />
                        </svg>
                        <span>Dashboard</span>
                    </Link>
                    <Link to="/jobs" aria-current="page" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 rounded-lg bg-blue-500/15 px-3 py-2.5 text-sm font-medium text-blue-300 lg:w-full">
                        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                            <path d="M3 7h18v13H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2" />
                        </svg>
                        <span>Browse Jobs</span>
                    </Link>
                    <Link to="/applications" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white lg:w-full">
                        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                            <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
                        </svg>
                        <span>My Applications</span>
                    </Link>
                    <Link to="/candidate/profile" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white lg:w-full">
                        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                            <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8" />
                        </svg>
                        <span>Profile</span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => {
                            setIsMobileMenuOpen(false);
                            handleLogout();
                        }}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white lg:hidden"
                    >
                        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                            <path d="M10 17l5-5-5-5M15 12H3m9-9h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6" />
                        </svg>
                        <span>Logout</span>
                    </button>
                </nav>
            </aside>

            <div className="min-w-0">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-5 lg:px-10">
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-500">Candidate workspace</p>
                            <h1 className="mt-1 break-words text-xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
                                Find Your Next Opportunity
                            </h1>
                        </div>
                        <Link
                            to="/candidate/profile"
                            aria-label="View profile"
                            title="View profile"
                            className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full bg-blue-50 text-blue-700 transition hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                            {profilePicture ? (
                                <img
                                    src={profilePicture}
                                    alt=""
                                    className="h-full w-full object-cover"
                                    onError={() => setProfilePicture("")}
                                />
                            ) : (
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M5 21a7 7 0 0 1 14 0" />
                                </svg>
                            )}
                        </Link>
                    </div>
                </header>

                <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-9 lg:px-10">
                    <section className="mb-7 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-sm font-medium text-blue-700">Discover your next move</p>
                            <p className="mt-1 text-sm text-slate-500">
                                Search open roles and find the opportunity that fits your goals.
                            </p>
                        </div>
                        {!loading && !error && (
                            <p className="text-sm font-medium text-slate-500" aria-live="polite">
                                {filteredJobs.length} {filteredJobs.length === 1 ? "job" : "jobs"} found
                            </p>
                        )}
                    </section>

                    <section className="mb-8 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6" aria-labelledby="job-search-heading">
                        <div className="mb-5 flex items-center gap-3">
                            <span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-700">
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" />
                                </svg>
                            </span>
                            <div>
                                <h2 id="job-search-heading" className="text-base font-bold text-slate-900">Search jobs</h2>
                                <p className="mt-0.5 text-sm text-slate-500">Use filters to narrow down your opportunities.</p>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <label className="block text-sm font-medium text-slate-700">
                                <span className="mb-2 block">Job title or keyword</span>
                                <input
                                    type="text"
                                    value={keyword}
                                    onChange={(event) => setKeyword(event.target.value)}
                                    className="min-w-0 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                    placeholder="e.g. Product designer"
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                <span className="mb-2 block">Location</span>
                                <input
                                    type="text"
                                    value={location}
                                    onChange={(event) => setLocation(event.target.value)}
                                    className="min-w-0 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                    placeholder="City or region"
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                <span className="mb-2 block">Employment type</span>
                                <select
                                    value={employmentType}
                                    onChange={(event) => setEmploymentType(event.target.value)}
                                    className="min-w-0 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                >
                                    <option value="ALL">All employment types</option>
                                    <option value="FULL_TIME">Full time</option>
                                    <option value="PART_TIME">Part time</option>
                                    <option value="INTERNSHIP">Internship</option>
                                    <option value="CONTRACT">Contract</option>
                                </select>
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                <span className="mb-2 block">Sort by</span>
                                <select
                                    value={sortBy}
                                    onChange={(event) => setSortBy(event.target.value)}
                                    className="min-w-0 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                >
                                    <option value="NEWEST">Newest first</option>
                                    <option value="OLDEST">Oldest first</option>
                                    <option value="SALARY_HIGH">Highest salary first</option>
                                    <option value="SALARY_LOW">Lowest salary first</option>
                                </select>
                            </label>
                        </div>
                    </section>

                    <section aria-labelledby="available-jobs-heading">
                        <div className="mb-4">
                            <h2 id="available-jobs-heading" className="text-lg font-bold text-slate-900">Available jobs</h2>
                            <p className="mt-1 text-sm text-slate-500">Explore roles that match your search.</p>
                        </div>

                        {loading ? (
                            <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm" role="status" aria-live="polite">
                                <div className="mx-auto flex max-w-sm flex-col items-center text-center">
                                    <span className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" aria-hidden="true" />
                                    <h3 className="font-semibold text-slate-900">Finding opportunities</h3>
                                    <p className="mt-1 text-sm text-slate-500">Loading the latest job listings...</p>
                                </div>
                            </div>
                        ) : error ? (
                            <div className="rounded-xl border border-rose-200 bg-white p-8 text-center shadow-sm" role="alert">
                                <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-rose-50 text-rose-600">
                                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                        <path d="M12 8v4m0 4h.01M10.3 3.9 1.8 18.6A1.6 1.6 0 0 0 3.2 21h17.6a1.6 1.6 0 0 0 1.4-2.4L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                                    </svg>
                                </span>
                                <h3 className="mt-4 font-bold text-slate-900">We couldn’t load the jobs</h3>
                                <p className="mt-2 text-sm text-rose-700">{error}</p>
                            </div>
                        ) : jobs.length === 0 ? (
                            <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
                                <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-700">
                                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                        <path d="M3 7h18v13H3zM8 7V4h8v3M3 12h18" />
                                    </svg>
                                </span>
                                <h3 className="mt-4 font-bold text-slate-900">No jobs available yet</h3>
                                <p className="mt-2 text-sm text-slate-500">Check back soon for new opportunities.</p>
                            </div>
                        ) : filteredJobs.length === 0 ? (
                            <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
                                <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-slate-100 text-slate-500">
                                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                        <circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" />
                                    </svg>
                                </span>
                                <h3 className="mt-4 font-bold text-slate-900">No matching jobs</h3>
                                <p className="mt-2 text-sm text-slate-500">Try adjusting your search filters to see more results.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4 md:grid-cols-2">
                                {sortedJobs.map((job) => {
                                    const hasSalaryMin = job.salary_min !== null && job.salary_min !== undefined && job.salary_min !== "";
                                    const hasSalaryMax = job.salary_max !== null && job.salary_max !== undefined && job.salary_max !== "";
                                    const createdDate = job.created_at ? new Date(job.created_at) : null;
                                    const postedDate = createdDate && !Number.isNaN(createdDate.getTime())
                                        ? createdDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                                        : null;

                                    return (
                                        <article key={job.id} className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md sm:p-6">
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <h3 className="break-words text-lg font-bold tracking-tight text-slate-900 [overflow-wrap:anywhere] sm:text-xl">
                                                        {job.title}
                                                    </h3>
                                                    <p className="mt-1 break-words text-sm font-semibold text-blue-700 [overflow-wrap:anywhere]">
                                                        {job.company_name || "Company not specified"}
                                                    </p>
                                                </div>
                                                <span className="max-w-full break-words rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 [overflow-wrap:anywhere]">
                                                    {job.employment_type ? job.employment_type.replaceAll("_", " ") : "Type not specified"}
                                                </span>
                                            </div>

                                            <div className="mt-5 flex min-w-0 flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                                                <span className="inline-flex min-w-0 items-start gap-1.5 break-words [overflow-wrap:anywhere]">
                                                    <svg className="h-4 w-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                                        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" />
                                                    </svg>
                                                    {job.location || "Location not specified"}
                                                </span>
                                                {postedDate && (
                                                    <span className="inline-flex min-w-0 items-start gap-1.5 break-words [overflow-wrap:anywhere]">
                                                        <svg className="h-4 w-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                                            <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
                                                        </svg>
                                                        Posted {postedDate}
                                                    </span>
                                                )}
                                            </div>

                                            {(hasSalaryMin || hasSalaryMax) && (
                                                <p className="mt-4 break-words text-sm font-semibold text-slate-800 [overflow-wrap:anywhere]">
                                                    <span className="mr-1 text-slate-500">Salary</span>
                                                    {hasSalaryMin && hasSalaryMax ? (
                                                        <>₹{Number(job.salary_min).toLocaleString("en-IN")} – ₹{Number(job.salary_max).toLocaleString("en-IN")}</>
                                                    ) : hasSalaryMin ? (
                                                        <>₹{Number(job.salary_min).toLocaleString("en-IN")}+</>
                                                    ) : (
                                                        <>Up to ₹{Number(job.salary_max).toLocaleString("en-IN")}</>
                                                    )}
                                                </p>
                                            )}

                                            <div className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                                                <p className="min-w-0 break-words [overflow-wrap:anywhere]"><span className="font-medium text-slate-800">Experience:</span> {job.experience_required || "Not specified"}</p>
                                                <p className="min-w-0 break-words [overflow-wrap:anywhere]"><span className="font-medium text-slate-800">Deadline:</span> {job.application_deadline || "Not specified"}</p>
                                            </div>

                                            <p className="mt-4 line-clamp-2 break-words text-sm leading-6 text-slate-500 [overflow-wrap:anywhere]">
                                                {job.description || "No description provided."}
                                            </p>

                                            {job.skills_required && (
                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    {job.skills_required.split(",").map((skill) => (
                                                        <span key={skill} className="max-w-full break-words rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 [overflow-wrap:anywhere]">
                                                            {skill.trim()}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}

                                            <div className="mt-auto flex justify-end pt-6">
                                                <Link
                                                    to={`/jobs/${job.id}`}
                                                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 sm:w-auto"
                                                >
                                                    View Details
                                                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                                        <path d="M5 12h14m-6-6 6 6-6 6" />
                                                    </svg>
                                                </Link>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </main>
    );
}

export default Jobs;
