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

const emptyProfile = {
    company_name: "",
    company_id: "",
    phone: "",
    job_title: "",
};

const emptyCompany = {
    name: "",
    description: "",
    website: "",
    location: "",
};

const RecruiterProfile = () => {
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [profile, setProfile] = useState(emptyProfile);
    const [companies, setCompanies] = useState([]);
    const [companiesLoading, setCompaniesLoading] = useState(true);
    const [companiesError, setCompaniesError] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [showCreateCompany, setShowCreateCompany] = useState(false);
    const [newCompany, setNewCompany] = useState(emptyCompany);
    const [isCreatingCompany, setIsCreatingCompany] = useState(false);
    const [createCompanyMessage, setCreateCompanyMessage] = useState("");
    const [createCompanyMessageType, setCreateCompanyMessageType] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get("/recruiters/profile");
                const profileData = response.data?.profile ?? response.data;

                if (profileData) {
                    setProfile({
                        company_name: profileData.company_name || "",
                        company_id: profileData.company_id || "",
                        phone: profileData.phone || "",
                        job_title: profileData.job_title || "",
                    });
                }
            } catch (error) {
                if (error.response?.status !== 404) {
                    setLoadError(
                        error.response?.data?.message ||
                            error.response?.data?.error ||
                            "Unable to load your profile. Please try again later."
                    );
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, []);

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

    const handleChange = (event) => {
        const { name, value } = event.target;
        setProfile((currentProfile) => ({
            ...currentProfile,
            [name]: value,
        }));
    };

    const handleCompanyChange = (event) => {
        const { name, value } = event.target;
        setNewCompany((currentCompany) => ({
            ...currentCompany,
            [name]: value,
        }));
    };

    const handleCreateCompany = async () => {
        setCreateCompanyMessage("");
        setCreateCompanyMessageType("");

        if (!newCompany.name.trim()) {
            setCreateCompanyMessage("Company Name is required.");
            setCreateCompanyMessageType("error");
            return;
        }

        setIsCreatingCompany(true);

        try {
            const response = await api.post("/companies", newCompany);
            const createdCompany = response.data;

            setCompanies((currentCompanies) => [...currentCompanies, createdCompany]);
            setProfile((currentProfile) => ({
                ...currentProfile,
                company_id: createdCompany.id,
                company_name: createdCompany.name,
            }));
            setNewCompany(emptyCompany);
            setShowCreateCompany(false);
            setCreateCompanyMessage("Company created successfully.");
            setCreateCompanyMessageType("success");
        } catch (error) {
            setCreateCompanyMessage(
                error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Unable to create the company. Please try again."
            );
            setCreateCompanyMessageType("error");
        } finally {
            setIsCreatingCompany(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsSubmitting(true);
        setMessage("");
        setMessageType("");

        try {
            const { company_id, phone, job_title } = profile;
            const response = await api.put("/recruiters/profile", {
                company_id,
                phone,
                job_title,
            });
            setMessage(response.data?.message || "Profile saved successfully.");
            setMessageType("success");
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Unable to save your profile. Please try again."
            );
            setMessageType("error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleLogout = () => {
        setIsMobileMenuOpen(false);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const inputClassName =
        "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15";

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
                            aria-label="Recruiter profile"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            <Icon name="users" className="h-5 w-5" />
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
                        const isCurrent = item.label === "Company Profile";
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
                        const isCurrent = item.label === "Company Profile";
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
                    <div className="mx-auto max-w-[1440px] min-w-0 px-4 py-5 sm:px-8 lg:px-10">
                        <p className="text-sm font-medium text-slate-500">Recruiter workspace</p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
                            Company Profile
                        </h1>
                    </div>
                </header>

                <div className="mx-auto max-w-[1440px] min-w-0 px-4 py-6 sm:px-8 sm:py-9 lg:px-10">
                    <section className="mb-7">
                        <p className="text-sm font-medium text-blue-700">Your account</p>
                        <h2 className="mt-1 text-xl font-bold text-slate-900">Recruiter profile</h2>
                        <p className="mt-1 max-w-2xl text-sm text-slate-500">
                            Manage your company affiliation and the contact details candidates and colleagues use to reach you.
                        </p>
                    </section>

                    {isLoading ? (
                        <section aria-live="polite" className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                            <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-700" aria-hidden="true" />
                            <p className="mt-4 text-sm font-medium text-slate-700">Loading profile...</p>
                        </section>
                    ) : loadError ? (
                        <section role="alert" className="rounded-xl border border-rose-200 bg-white px-6 py-12 text-center shadow-sm">
                            <p className="text-base font-semibold text-slate-900">Profile could not be loaded</p>
                            <p className="mx-auto mt-2 max-w-lg text-sm text-rose-700">{loadError}</p>
                        </section>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <section aria-labelledby="company-details-heading" className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                                <div className="mb-5 border-b border-slate-100 pb-4">
                                    <h3 id="company-details-heading" className="text-base font-bold text-slate-900">Company details</h3>
                                    <p className="mt-1 text-sm text-slate-500">Choose the company associated with your recruiter account.</p>
                                </div>

                                <div className="grid gap-5 md:grid-cols-2">
                                    <div>
                                        <span className="mb-1.5 block text-sm font-semibold text-slate-700">Company Name</span>
                                        <p className="break-words rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
                                            {profile.company_name || "No company assigned"}
                                        </p>
                                    </div>

                                    <div>
                                        <label htmlFor="company_id" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                            Company
                                        </label>
                                        <select
                                            id="company_id"
                                            name="company_id"
                                            value={profile.company_id}
                                            onChange={handleChange}
                                            className={inputClassName}
                                        >
                                            <option value="">Select a company</option>
                                            {companiesLoading && <option disabled>Loading companies...</option>}
                                            {companies.map((company) => (
                                                <option key={company.id} value={company.id}>
                                                    {company.name}
                                                </option>
                                            ))}
                                        </select>
                                        {companiesError && <p role="alert" className="mt-2 text-sm text-rose-700">{companiesError}</p>}
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    aria-expanded={showCreateCompany}
                                    onClick={() => {
                                        setShowCreateCompany((isVisible) => !isVisible);
                                        setCreateCompanyMessage("");
                                        setCreateCompanyMessageType("");
                                    }}
                                    className="mt-4 block w-full text-left text-sm font-semibold text-blue-700 hover:text-blue-900 sm:w-auto"
                                >
                                    {showCreateCompany ? "Cancel" : "Create New Company"}
                                </button>

                                {showCreateCompany && (
                                    <section aria-labelledby="new-company-heading" className="mt-4 min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                                        <div className="mb-4">
                                            <h4 id="new-company-heading" className="text-sm font-bold text-slate-900">New company</h4>
                                            <p className="mt-1 text-sm text-slate-500">Add the company information to your workspace.</p>
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <label htmlFor="new-company-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                                    Company Name
                                                </label>
                                                <input
                                                    id="new-company-name"
                                                    name="name"
                                                    type="text"
                                                    value={newCompany.name}
                                                    onChange={handleCompanyChange}
                                                    className={inputClassName}
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label htmlFor="new-company-website" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                                    Website
                                                </label>
                                                <input
                                                    id="new-company-website"
                                                    name="website"
                                                    type="url"
                                                    value={newCompany.website}
                                                    onChange={handleCompanyChange}
                                                    className={inputClassName}
                                                />
                                            </div>

                                            <div className="sm:col-span-2">
                                                <label htmlFor="new-company-description" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                                    Description
                                                </label>
                                                <textarea
                                                    id="new-company-description"
                                                    name="description"
                                                    value={newCompany.description}
                                                    onChange={handleCompanyChange}
                                                    className={`${inputClassName} resize-y`}
                                                    rows="3"
                                                />
                                            </div>

                                            <div className="sm:col-span-2">
                                                <label htmlFor="new-company-location" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                                    Location
                                                </label>
                                                <input
                                                    id="new-company-location"
                                                    name="location"
                                                    type="text"
                                                    value={newCompany.location}
                                                    onChange={handleCompanyChange}
                                                    className={inputClassName}
                                                />
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={handleCreateCompany}
                                            disabled={isCreatingCompany}
                                            className="mt-4 w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300 sm:w-auto"
                                        >
                                            {isCreatingCompany ? "Creating..." : "Create Company"}
                                        </button>
                                    </section>
                                )}
                                {createCompanyMessage && (
                                    <p
                                        role={createCompanyMessageType === "success" ? "status" : "alert"}
                                        className={`mt-3 text-sm ${
                                            createCompanyMessageType === "success" ? "text-emerald-700" : "text-rose-700"
                                        }`}
                                    >
                                        {createCompanyMessage}
                                    </p>
                                )}
                            </section>

                            <section aria-labelledby="contact-details-heading" className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                                <div className="mb-5 border-b border-slate-100 pb-4">
                                    <h3 id="contact-details-heading" className="text-base font-bold text-slate-900">Contact details</h3>
                                    <p className="mt-1 text-sm text-slate-500">Keep your recruiter contact information up to date.</p>
                                </div>
                                <div className="grid gap-5 md:grid-cols-2">
                                    <div>
                                        <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                            Phone
                                        </label>
                                        <input
                                            id="phone"
                                            name="phone"
                                            type="tel"
                                            value={profile.phone}
                                            onChange={handleChange}
                                            className={inputClassName}
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="job_title" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                            Job Title
                                        </label>
                                        <input
                                            id="job_title"
                                            name="job_title"
                                            type="text"
                                            value={profile.job_title}
                                            onChange={handleChange}
                                            className={inputClassName}
                                        />
                                    </div>
                                </div>
                            </section>

                            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
                                {message && (
                                    <p
                                        role={messageType === "success" ? "status" : "alert"}
                                        className={`text-sm sm:mr-auto ${
                                            messageType === "success" ? "text-emerald-700" : "text-rose-700"
                                        }`}
                                    >
                                        {message}
                                    </p>
                                )}
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex w-full justify-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300 sm:w-auto"
                                >
                                    {isSubmitting ? "Saving..." : "Save Profile"}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </main>
    );
};

export default RecruiterProfile;
