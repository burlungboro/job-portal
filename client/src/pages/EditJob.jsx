import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
    logout: "M10 17l5-5-5-5M15 12H3M12 3h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6",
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

const EditJob = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [location, setLocation] = useState("");
    const [employmentType, setEmploymentType] = useState("FULL_TIME");
    const [salaryMin, setSalaryMin] = useState("");
    const [salaryMax, setSalaryMax] = useState("");
    const [experienceRequired, setExperienceRequired] = useState("");
    const [skillsRequired, setSkillsRequired] = useState("");
    const [applicationDeadline, setApplicationDeadline] = useState("");
    const [companyId, setCompanyId] = useState("");
    const [companies, setCompanies] = useState([]);
    const [companiesLoading, setCompaniesLoading] = useState(true);
    const [companiesError, setCompaniesError] = useState("");
    const [status, setStatus] = useState("DRAFT");
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const handleLogout = () => {
        setIsMobileMenuOpen(false);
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

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const response = await api.get(`/jobs/${id}`);
                const job = response.data;

                setTitle(job.title || "");
                setDescription(job.description || "");
                setLocation(job.location || "");
                setEmploymentType(job.employment_type || "FULL_TIME");
                setSalaryMin(job.salary_min ?? "");
                setSalaryMax(job.salary_max ?? "");
                setExperienceRequired(job.experience_required || "");
                setSkillsRequired(job.skills_required || "");
                setApplicationDeadline(job.application_deadline?.slice(0, 10) || "");
                setCompanyId(job.company_id ?? "");
                setStatus(job.status || "DRAFT");
            } catch (error) {
                setLoadError(
                    error.response?.data?.message ||
                        error.response?.data?.error ||
                        "Unable to load this job. Please try again later."
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchJob();
    }, [id]);

    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const response = await api.get("/companies");
                setCompanies(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                setCompaniesError(
                    error.response?.data?.message ||
                        error.response?.data?.error ||
                        "Unable to load companies. Please try again later."
                );
            } finally {
                setCompaniesLoading(false);
            }
        };

        fetchCompanies();
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsSubmitting(true);
        setMessage("");
        setMessageType("");

        if (salaryMin !== "" && salaryMax !== "" && Number(salaryMin) > Number(salaryMax)) {
            setMessage("Minimum salary cannot be greater than maximum salary.");
            setMessageType("error");
            setIsSubmitting(false);
            return;
        }

        try {
            const response = await api.put(`/jobs/${id}`, {
                company_id: Number(companyId),
                title,
                description,
                location,
                employment_type: employmentType,
                salary_min: salaryMin || null,
                salary_max: salaryMax || null,
                experience_required: experienceRequired,
                skills_required: skillsRequired,
                application_deadline: applicationDeadline || null,
                status,
            });

            setMessage(response.data?.message || "Job updated successfully!");
            setMessageType("success");
            setTimeout(() => navigate("/recruiter/jobs"), 1000);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                    error.response?.data?.error ||
                    error.message
            );
            setMessageType("error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClassName =
        "w-full min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15";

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
                        <Icon name="briefcase" className="h-5 w-5" />
                    </span>
                    <div>
                        <p className="text-sm font-bold tracking-wide text-white">Job Portal</p>
                        <p className="mt-0.5 text-xs text-slate-400">Recruiter workspace</p>
                    </div>
                </div>

                <p className="hidden px-6 pb-3 pt-7 text-[11px] font-semibold uppercase text-slate-500 lg:block">Workspace</p>
                <nav aria-label="Recruiter navigation" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0">
                    {navigationItems.map((item) => {
                        const isCurrent = item.label === "Manage Jobs";
                        return (
                            <Link
                                key={item.label}
                                to={item.to}
                                aria-current={isCurrent ? "page" : undefined}
                                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors lg:w-full ${
                                    isCurrent ? "bg-blue-500/15 text-blue-300" : "text-slate-400 hover:bg-slate-900 hover:text-white"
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
                        <Icon name="logout" className="h-[18px] w-[18px]" />
                        <span>Logout</span>
                    </button>
                </nav>
            </aside>

            <div className="min-w-0">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto max-w-[1440px] px-5 py-5 sm:px-8 lg:px-10">
                        <p className="text-sm font-medium text-slate-500">Recruiter workspace</p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">Edit Job</h1>
                    </div>
                </header>

                <div className="mx-auto min-w-0 max-w-[1080px] px-4 py-7 sm:px-8 sm:py-9 lg:px-10">
                    {isLoading ? (
                        <div role="status" className="rounded-xl border border-slate-200 bg-white px-5 py-8 text-sm font-medium text-slate-600 shadow-sm sm:px-7">
                            Loading job details...
                        </div>
                    ) : loadError ? (
                        <div role="alert" className="rounded-xl border border-rose-200 bg-white px-5 py-6 shadow-sm sm:px-7">
                            <h2 className="text-base font-bold text-slate-900">Unable to load job</h2>
                            <p className="mt-2 text-sm text-rose-700">{loadError}</p>
                            <Link to="/recruiter/jobs" className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 sm:w-auto">
                                Back to Manage Jobs
                            </Link>
                        </div>
                    ) : (
                        <>
                            <section className="mb-7">
                                <p className="text-sm font-medium text-blue-700">Job listing</p>
                                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">Update the role details, requirements, and application window.</p>
                            </section>

                            <form onSubmit={handleSubmit} className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                                <section aria-labelledby="role-details-heading" className="min-w-0 border-b border-slate-200 px-4 py-6 sm:px-7">
                                    <div className="mb-5">
                                        <h2 id="role-details-heading" className="text-base font-bold text-slate-900">Role details</h2>
                                        <p className="mt-1 text-sm text-slate-500">Set the role title, hiring company, and description.</p>
                                    </div>
                                    <div className="grid min-w-0 gap-5 sm:grid-cols-2">
                                        <div className="min-w-0">
                                            <label htmlFor="title" className="mb-1.5 block text-sm font-semibold text-slate-700">Job Title <span className="text-rose-600">*</span></label>
                                            <input id="title" type="text" value={title} onChange={(event) => setTitle(event.target.value)} className={inputClassName} required />
                                        </div>
                                        <div className="min-w-0">
                                            <label htmlFor="companyId" className="mb-1.5 block text-sm font-semibold text-slate-700">Company <span className="text-rose-600">*</span></label>
                                            <select id="companyId" value={companyId} onChange={(event) => setCompanyId(event.target.value)} className={inputClassName} required>
                                                <option value="">{companiesLoading ? "Loading companies..." : "Select a company"}</option>
                                                {companies.map((company) => (
                                                    <option key={company.id} value={company.id}>{company.name}</option>
                                                ))}
                                            </select>
                                            {companiesError && <p role="alert" className="mt-1.5 text-sm text-rose-700">{companiesError}</p>}
                                        </div>
                                        <div className="min-w-0 sm:col-span-2">
                                            <label htmlFor="description" className="mb-1.5 block text-sm font-semibold text-slate-700">Job Description <span className="text-rose-600">*</span></label>
                                            <textarea id="description" value={description} onChange={(event) => setDescription(event.target.value)} className={`${inputClassName} min-h-36 resize-y leading-6`} rows="6" required />
                                        </div>
                                    </div>
                                </section>

                                <section aria-labelledby="workplace-heading" className="min-w-0 border-b border-slate-200 px-4 py-6 sm:px-7">
                                    <div className="mb-5">
                                        <h2 id="workplace-heading" className="text-base font-bold text-slate-900">Workplace and compensation</h2>
                                        <p className="mt-1 text-sm text-slate-500">Define where the role is based and its compensation range.</p>
                                    </div>
                                    <div className="grid min-w-0 gap-5 sm:grid-cols-2">
                                        <div className="min-w-0">
                                            <label htmlFor="location" className="mb-1.5 block text-sm font-semibold text-slate-700">Location</label>
                                            <input id="location" type="text" value={location} onChange={(event) => setLocation(event.target.value)} className={inputClassName} />
                                        </div>
                                        <div className="min-w-0">
                                            <label htmlFor="employmentType" className="mb-1.5 block text-sm font-semibold text-slate-700">Employment Type</label>
                                            <select id="employmentType" value={employmentType} onChange={(event) => setEmploymentType(event.target.value)} className={inputClassName}>
                                                <option value="FULL_TIME">Full time</option>
                                                <option value="PART_TIME">Part time</option>
                                                <option value="INTERNSHIP">Internship</option>
                                                <option value="CONTRACT">Contract</option>
                                            </select>
                                        </div>
                                        <div className="min-w-0">
                                            <label htmlFor="salaryMin" className="mb-1.5 block text-sm font-semibold text-slate-700">Minimum Salary</label>
                                            <input id="salaryMin" type="number" value={salaryMin} onChange={(event) => setSalaryMin(event.target.value)} className={inputClassName} min="0" />
                                        </div>
                                        <div className="min-w-0">
                                            <label htmlFor="salaryMax" className="mb-1.5 block text-sm font-semibold text-slate-700">Maximum Salary</label>
                                            <input id="salaryMax" type="number" value={salaryMax} onChange={(event) => setSalaryMax(event.target.value)} className={inputClassName} min="0" />
                                        </div>
                                    </div>
                                </section>

                                <section aria-labelledby="requirements-heading" className="min-w-0 px-4 py-6 sm:px-7">
                                    <div className="mb-5">
                                        <h2 id="requirements-heading" className="text-base font-bold text-slate-900">Requirements and timing</h2>
                                        <p className="mt-1 text-sm text-slate-500">Keep experience, skills, deadline, and listing status current.</p>
                                    </div>
                                    <div className="grid min-w-0 gap-5 sm:grid-cols-2">
                                        <div className="min-w-0">
                                            <label htmlFor="experienceRequired" className="mb-1.5 block text-sm font-semibold text-slate-700">Experience Required</label>
                                            <input id="experienceRequired" type="text" value={experienceRequired} onChange={(event) => setExperienceRequired(event.target.value)} className={inputClassName} />
                                        </div>
                                        <div className="min-w-0">
                                            <label htmlFor="applicationDeadline" className="mb-1.5 block text-sm font-semibold text-slate-700">Application Deadline</label>
                                            <input id="applicationDeadline" type="date" value={applicationDeadline} onChange={(event) => setApplicationDeadline(event.target.value)} className={inputClassName} />
                                        </div>
                                        <div className="min-w-0 sm:col-span-2">
                                            <label htmlFor="skillsRequired" className="mb-1.5 block text-sm font-semibold text-slate-700">Required Skills</label>
                                            <input id="skillsRequired" type="text" value={skillsRequired} onChange={(event) => setSkillsRequired(event.target.value)} className={inputClassName} placeholder="e.g. React, Node.js, SQL" />
                                        </div>
                                        <div className="min-w-0">
                                            <label htmlFor="status" className="mb-1.5 block text-sm font-semibold text-slate-700">Job Status</label>
                                            <select id="status" value={status} onChange={(event) => setStatus(event.target.value)} className={inputClassName}>
                                                <option value="DRAFT">Draft</option>
                                                <option value="OPEN">Open</option>
                                                <option value="CLOSED">Closed</option>
                                            </select>
                                        </div>
                                    </div>
                                </section>

                                {message && (
                                    <p role={messageType === "error" ? "alert" : "status"} className={`mx-4 mb-5 rounded-lg border px-4 py-3 text-sm sm:mx-7 ${
                                        messageType === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"
                                    }`}>
                                        {message}
                                    </p>
                                )}

                                <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-4 py-4 sm:flex-row sm:justify-end sm:px-7">
                                    <Link to="/recruiter/jobs" className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 sm:w-auto">
                                        Cancel
                                    </Link>
                                    <button type="submit" disabled={isSubmitting} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300 sm:w-auto">
                                        {isSubmitting ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </main>
    );
};

export default EditJob;
