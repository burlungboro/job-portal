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
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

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
        "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15";

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
            <aside className="border-b border-slate-200 bg-slate-950 text-slate-100 lg:min-h-screen lg:border-b-0 lg:border-r lg:border-slate-800">
                <div className="flex items-center gap-3 px-5 py-5 lg:px-6 lg:py-7">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500 text-white">
                        <Icon name="briefcase" className="h-5 w-5" />
                    </span>
                    <div>
                        <p className="text-sm font-bold tracking-wide text-white">TalentDesk</p>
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

                <div className="mx-auto max-w-[1080px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
                    {isLoading ? (
                        <div role="status" className="rounded-xl border border-slate-200 bg-white px-5 py-8 text-sm font-medium text-slate-600 shadow-sm sm:px-7">
                            Loading job details...
                        </div>
                    ) : loadError ? (
                        <div role="alert" className="rounded-xl border border-rose-200 bg-white px-5 py-6 shadow-sm sm:px-7">
                            <h2 className="text-base font-bold text-slate-900">Unable to load job</h2>
                            <p className="mt-2 text-sm text-rose-700">{loadError}</p>
                            <Link to="/recruiter/jobs" className="mt-5 inline-flex rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800">
                                Back to Manage Jobs
                            </Link>
                        </div>
                    ) : (
                        <>
                            <section className="mb-7">
                                <p className="text-sm font-medium text-blue-700">Job listing</p>
                                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">Update the role details, requirements, and application window.</p>
                            </section>

                            <form onSubmit={handleSubmit} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                                <section aria-labelledby="role-details-heading" className="border-b border-slate-200 px-5 py-6 sm:px-7">
                                    <div className="mb-5">
                                        <h2 id="role-details-heading" className="text-base font-bold text-slate-900">Role details</h2>
                                        <p className="mt-1 text-sm text-slate-500">Set the role title, hiring company, and description.</p>
                                    </div>
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="title" className="mb-1.5 block text-sm font-semibold text-slate-700">Job Title <span className="text-rose-600">*</span></label>
                                            <input id="title" type="text" value={title} onChange={(event) => setTitle(event.target.value)} className={inputClassName} required />
                                        </div>
                                        <div>
                                            <label htmlFor="companyId" className="mb-1.5 block text-sm font-semibold text-slate-700">Company <span className="text-rose-600">*</span></label>
                                            <select id="companyId" value={companyId} onChange={(event) => setCompanyId(event.target.value)} className={inputClassName} required>
                                                <option value="">{companiesLoading ? "Loading companies..." : "Select a company"}</option>
                                                {companies.map((company) => (
                                                    <option key={company.id} value={company.id}>{company.name}</option>
                                                ))}
                                            </select>
                                            {companiesError && <p role="alert" className="mt-1.5 text-sm text-rose-700">{companiesError}</p>}
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label htmlFor="description" className="mb-1.5 block text-sm font-semibold text-slate-700">Job Description <span className="text-rose-600">*</span></label>
                                            <textarea id="description" value={description} onChange={(event) => setDescription(event.target.value)} className={`${inputClassName} min-h-36 resize-y leading-6`} rows="6" required />
                                        </div>
                                    </div>
                                </section>

                                <section aria-labelledby="workplace-heading" className="border-b border-slate-200 px-5 py-6 sm:px-7">
                                    <div className="mb-5">
                                        <h2 id="workplace-heading" className="text-base font-bold text-slate-900">Workplace and compensation</h2>
                                        <p className="mt-1 text-sm text-slate-500">Define where the role is based and its compensation range.</p>
                                    </div>
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="location" className="mb-1.5 block text-sm font-semibold text-slate-700">Location</label>
                                            <input id="location" type="text" value={location} onChange={(event) => setLocation(event.target.value)} className={inputClassName} />
                                        </div>
                                        <div>
                                            <label htmlFor="employmentType" className="mb-1.5 block text-sm font-semibold text-slate-700">Employment Type</label>
                                            <select id="employmentType" value={employmentType} onChange={(event) => setEmploymentType(event.target.value)} className={inputClassName}>
                                                <option value="FULL_TIME">Full time</option>
                                                <option value="PART_TIME">Part time</option>
                                                <option value="INTERNSHIP">Internship</option>
                                                <option value="CONTRACT">Contract</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label htmlFor="salaryMin" className="mb-1.5 block text-sm font-semibold text-slate-700">Minimum Salary</label>
                                            <input id="salaryMin" type="number" value={salaryMin} onChange={(event) => setSalaryMin(event.target.value)} className={inputClassName} min="0" />
                                        </div>
                                        <div>
                                            <label htmlFor="salaryMax" className="mb-1.5 block text-sm font-semibold text-slate-700">Maximum Salary</label>
                                            <input id="salaryMax" type="number" value={salaryMax} onChange={(event) => setSalaryMax(event.target.value)} className={inputClassName} min="0" />
                                        </div>
                                    </div>
                                </section>

                                <section aria-labelledby="requirements-heading" className="px-5 py-6 sm:px-7">
                                    <div className="mb-5">
                                        <h2 id="requirements-heading" className="text-base font-bold text-slate-900">Requirements and timing</h2>
                                        <p className="mt-1 text-sm text-slate-500">Keep experience, skills, deadline, and listing status current.</p>
                                    </div>
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="experienceRequired" className="mb-1.5 block text-sm font-semibold text-slate-700">Experience Required</label>
                                            <input id="experienceRequired" type="text" value={experienceRequired} onChange={(event) => setExperienceRequired(event.target.value)} className={inputClassName} />
                                        </div>
                                        <div>
                                            <label htmlFor="applicationDeadline" className="mb-1.5 block text-sm font-semibold text-slate-700">Application Deadline</label>
                                            <input id="applicationDeadline" type="date" value={applicationDeadline} onChange={(event) => setApplicationDeadline(event.target.value)} className={inputClassName} />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label htmlFor="skillsRequired" className="mb-1.5 block text-sm font-semibold text-slate-700">Required Skills</label>
                                            <input id="skillsRequired" type="text" value={skillsRequired} onChange={(event) => setSkillsRequired(event.target.value)} className={inputClassName} placeholder="e.g. React, Node.js, SQL" />
                                        </div>
                                        <div>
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
                                    <p role={messageType === "error" ? "alert" : "status"} className={`mx-5 mb-5 rounded-lg border px-4 py-3 text-sm sm:mx-7 ${
                                        messageType === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"
                                    }`}>
                                        {message}
                                    </p>
                                )}

                                <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                                    <Link to="/recruiter/jobs" className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2">
                                        Cancel
                                    </Link>
                                    <button type="submit" disabled={isSubmitting} className="inline-flex items-center justify-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300">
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
