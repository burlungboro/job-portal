import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

const emptyProfile = {
    phone: "",
    location: "",
    headline: "",
    bio: "",
};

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
    user: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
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

const CandidateProfile = () => {
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [profile, setProfile] = useState(emptyProfile);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedResumeFile, setSelectedResumeFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadedResumeUrl, setUploadedResumeUrl] = useState("");
    const [selectedProfilePictureFile, setSelectedProfilePictureFile] = useState(null);
    const [isUploadingProfilePicture, setIsUploadingProfilePicture] = useState(false);
    const [profilePictureUrl, setProfilePictureUrl] = useState("");
    const [loadError, setLoadError] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get("/candidates/profile");
                const profileData = response.data?.profile ?? response.data;

                if (profileData) {
                    setUploadedResumeUrl(profileData.resume_url || "");
                    setProfilePictureUrl(profileData.profile_picture || "");
                    setProfile({
                        phone: profileData.phone || "",
                        location: profileData.location || "",
                        headline: profileData.headline || "",
                        bio: profileData.bio || "",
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

    const handleChange = (event) => {
        const { name, value } = event.target;
        setProfile((currentProfile) => ({
            ...currentProfile,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage("");
        setMessageType("");

        if (profile.phone && !/^[\d\s()+-]+$/.test(profile.phone)) {
            setMessage("Phone can only contain digits, spaces, +, -, and parentheses.");
            setMessageType("error");
            return;
        }

        if (profile.headline.length > 200) {
            setMessage("Headline must be 200 characters or fewer.");
            setMessageType("error");
            return;
        }

        if (profile.bio.length > 2000) {
            setMessage("Bio must be 2000 characters or fewer.");
            setMessageType("error");
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await api.put("/candidates/profile", profile);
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

    const handleResumeUpload = async () => {
        if (!selectedResumeFile) {
            setMessage("Please select a resume file first.");
            setMessageType("error");
            return;
        }
        

        setIsUploading(true);
        setMessage("");
        setMessageType("");

        const formData = new FormData();
        formData.append("resume", selectedResumeFile);

        try {
            const response = await api.post("/candidates/resume", formData);
            setUploadedResumeUrl(response.data?.resume_url || "");
            setMessage(response.data?.message || "Resume uploaded successfully.");
            setMessageType("success");
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Unable to upload your resume. Please try again."
            );
            setMessageType("error");
        } finally {
            setIsUploading(false);
        }
    };

    const handleProfilePictureUpload = async () => {
        if (!selectedProfilePictureFile) {
            setMessage("Please select a profile picture first.");
            setMessageType("error");
            return;
        }

        setIsUploadingProfilePicture(true);
        setMessage("");
        setMessageType("");

        const formData = new FormData();
        formData.append("profile_picture", selectedProfilePictureFile);

        try {
            const response = await api.post("/candidates/profile-picture", formData);
            setProfilePictureUrl(response.data?.profile_picture || "");
            setMessage(response.data?.message || "Profile picture uploaded successfully.");
            setMessageType("success");
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Unable to upload your profile picture. Please try again."
            );
            setMessageType("error");
        } finally {
            setIsUploadingProfilePicture(false);
        }
    };

    const handleLogout = () => {
        setIsMobileMenuOpen(false);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const inputClassName =
        "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100";
    const completedProfileItems = [
        profile.phone,
        profile.location,
        profile.headline,
        profile.bio,
        uploadedResumeUrl,
        profilePictureUrl,
    ].filter(Boolean).length;
    const profileCompletion = Math.round((completedProfileItems / 6) * 100);

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
            <aside className="border-b border-slate-200 bg-slate-950 text-slate-100 lg:min-h-screen lg:border-b-0 lg:border-r lg:border-slate-800">
                <div className="flex min-w-0 items-center justify-between gap-3 px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-7">
                    <Link
                        to="/candidate"
                        aria-label="Job Portal candidate dashboard"
                        className="flex min-w-0 items-center gap-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-500 text-white">
                            <Icon name="briefcase" />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-sm font-bold tracking-wide text-white">Job Portal</span>
                            <span className="mt-0.5 block break-words text-xs text-slate-400">Candidate workspace</span>
                        </span>
                    </Link>
                    <div className="flex shrink-0 items-center gap-2 lg:hidden">
                        <Link
                            to="/candidate/profile"
                            onClick={() => setIsMobileMenuOpen(false)}
                            aria-label="Candidate profile"
                            className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            <Icon name="user" className="h-5 w-5" />
                        </Link>
                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
                            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                            aria-expanded={isMobileMenuOpen}
                            aria-controls="candidate-navigation"
                            className="grid h-10 w-10 place-items-center rounded-lg text-2xl leading-none text-slate-200 transition hover:bg-slate-900 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            <span aria-hidden="true">{isMobileMenuOpen ? "×" : "☰"}</span>
                        </button>
                    </div>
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
                        const isCurrent = item.label === "Profile";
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
                        onClick={handleLogout}
                        className="flex min-w-0 items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white sm:gap-3 sm:px-3 lg:mt-5 lg:w-full"
                    >
                        <span className="grid h-[18px] w-[18px] place-items-center text-base leading-none" aria-hidden="true">↪</span>
                        <span>Logout</span>
                    </button>
                </nav>
            </aside>

            <div className="min-w-0">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-8 sm:py-5 lg:px-10">
                        <p className="text-sm font-medium text-slate-500">Candidate workspace</p>
                        <h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-900 [overflow-wrap:anywhere] sm:text-[28px]">
                            Candidate Profile
                        </h1>
                        <p className="mt-2 break-words text-sm text-slate-500">
                            Keep your professional details up to date and put your best foot forward with employers.
                        </p>
                    </div>
                </header>

                <div className="mx-auto min-w-0 max-w-[1440px] px-4 py-6 sm:px-8 sm:py-9 lg:px-10">
                    {isLoading ? (
                        <div
                            className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm font-medium text-slate-500 shadow-sm"
                            role="status"
                            aria-live="polite"
                        >
                            Loading profile...
                        </div>
                    ) : loadError ? (
                        <section
                            className="rounded-xl border border-rose-200 bg-white p-10 text-center text-sm font-medium text-rose-600 shadow-sm"
                            role="alert"
                        >
                            {loadError}
                        </section>
                    ) : (
                        <>
                            {message && (
                                <p
                                    role={messageType === "error" ? "alert" : "status"}
                                    className={`mb-6 rounded-xl border px-4 py-3 text-sm font-medium ${
                                        messageType === "success"
                                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                            : "border-rose-200 bg-rose-50 text-rose-700"
                                    }`}
                                >
                                    {message}
                                </p>
                            )}

                            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
                                <form
                                    onSubmit={handleSubmit}
                                    className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7"
                                >
                                    <div className="mb-7 border-b border-slate-100 pb-5">
                                        <p className="text-sm font-semibold text-blue-700">Your details</p>
                                        <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                                            Profile information
                                        </h2>
                                        <p className="mt-2 text-sm leading-6 text-slate-500">
                                            Share the details employers need to learn about your background and reach you.
                                        </p>
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-slate-700">
                                                Phone
                                            </label>
                                            <input
                                                id="phone"
                                                name="phone"
                                                type="tel"
                                                value={profile.phone}
                                                onChange={handleChange}
                                                className={inputClassName}
                                                maxLength={20}
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="location" className="mb-2 block text-sm font-semibold text-slate-700">
                                                Location
                                            </label>
                                            <input
                                                id="location"
                                                name="location"
                                                type="text"
                                                value={profile.location}
                                                onChange={handleChange}
                                                className={inputClassName}
                                                maxLength={150}
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-6">
                                        <label htmlFor="headline" className="mb-2 block text-sm font-semibold text-slate-700">
                                            Headline
                                        </label>
                                        <input
                                            id="headline"
                                            name="headline"
                                            type="text"
                                            value={profile.headline}
                                            onChange={handleChange}
                                            className={inputClassName}
                                            maxLength={200}
                                            placeholder="e.g. Product designer focused on accessible experiences"
                                        />
                                        <p className="mt-2 text-right text-xs font-medium text-slate-400">
                                            {profile.headline.length} / 200
                                        </p>
                                    </div>

                                    <div className="mt-5">
                                        <label htmlFor="bio" className="mb-2 block text-sm font-semibold text-slate-700">
                                            Bio
                                        </label>
                                        <textarea
                                            id="bio"
                                            name="bio"
                                            value={profile.bio}
                                            onChange={handleChange}
                                            className={`${inputClassName} min-h-40 resize-y leading-6`}
                                            rows="6"
                                            maxLength={2000}
                                            placeholder="Introduce yourself, your experience, and what you are looking for next."
                                        />
                                        <p className="mt-2 text-right text-xs font-medium text-slate-400">
                                            {profile.bio.length} / 2000
                                        </p>
                                    </div>

                                    <div className="mt-7 flex flex-col items-stretch justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:flex-wrap sm:items-center">
                                        <p className="break-words text-xs text-slate-500">Your information helps employers understand your fit.</p>
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="inline-flex w-full min-w-0 items-center justify-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300 sm:w-auto sm:min-w-36"
                                        >
                                            {isSubmitting ? "Saving..." : "Save Profile"}
                                        </button>
                                    </div>
                                </form>

                                <div className="flex min-w-0 flex-col gap-5">
                                    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <p className="text-sm font-semibold text-slate-500">Profile completion</p>
                                                <p className="mt-2 text-4xl font-bold tracking-tight text-slate-900">
                                                    {profileCompletion}
                                                    <span className="text-2xl text-blue-700">%</span>
                                                </p>
                                            </div>
                                            <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-700">
                                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                    <path d="M20 6 9 17l-5-5" />
                                                </svg>
                                            </span>
                                        </div>
                                        <div
                                            className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                                            role="progressbar"
                                            aria-label="Profile completion"
                                            aria-valuemin="0"
                                            aria-valuemax="100"
                                            aria-valuenow={profileCompletion}
                                        >
                                            <div
                                                className="h-full rounded-full bg-blue-600 transition-all"
                                                style={{ width: `${profileCompletion}%` }}
                                            />
                                        </div>
                                        <p className="mt-3 text-xs leading-5 text-slate-500">
                                            {completedProfileItems} of 6 profile details complete. Add the rest to stand out to employers.
                                        </p>
                                    </section>

                                    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                                        <div className="mb-5">
                                            <p className="text-sm font-semibold text-blue-700">Make it personal</p>
                                            <h2 className="mt-1 text-lg font-bold text-slate-900">Profile picture</h2>
                                            <p className="mt-1 text-sm leading-5 text-slate-500">
                                                Add a professional photo to help employers recognize you.
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-center">
                                            {profilePictureUrl ? (
                                                <img
                                                    src={`http://localhost:5000${profilePictureUrl}`}
                                                    alt="Profile"
                                                    className="mb-5 h-28 w-28 rounded-full object-cover ring-4 ring-blue-50"
                                                />
                                            ) : (
                                                <div className="mb-5 grid h-28 w-28 place-items-center rounded-full border border-dashed border-slate-300 bg-slate-50 text-sm font-medium text-slate-400">
                                                    No photo
                                                </div>
                                            )}
                                            <input
                                                id="profile-picture"
                                                name="profile_picture"
                                                type="file"
                                                accept=".jpg,.jpeg,.png,.webp"
                                                onChange={(event) => {
                                                    setSelectedProfilePictureFile(event.target.files?.[0] || null);
                                                }}
                                                className="block w-full max-w-full text-xs text-slate-500 file:mr-2 file:max-w-[180px] file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100 sm:file:mr-3"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleProfilePictureUpload}
                                                disabled={isUploadingProfilePicture}
                                                className="mt-4 w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300"
                                            >
                                                {isUploadingProfilePicture ? "Uploading..." : "Upload Profile Picture"}
                                            </button>
                                        </div>
                                    </section>

                                    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                                        <div className="mb-5">
                                            <p className="text-sm font-semibold text-blue-700">Showcase your experience</p>
                                            <h2 className="mt-1 text-lg font-bold text-slate-900">Resume</h2>
                                            <p className="mt-1 text-sm leading-5 text-slate-500">
                                                Upload your latest resume for employers to review.
                                            </p>
                                        </div>
                                        <input
                                            id="resume"
                                            name="resume"
                                            type="file"
                                            accept=".pdf,.doc,.docx"
                                            onChange={(event) => {
                                                setSelectedResumeFile(event.target.files?.[0] || null);
                                            }}
                                            className="block w-full max-w-full text-xs text-slate-500 file:mr-2 file:max-w-[180px] file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100 sm:file:mr-3"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleResumeUpload}
                                            disabled={isUploading}
                                            className="mt-4 w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300"
                                        >
                                            {isUploading ? "Uploading..." : "Upload Resume"}
                                        </button>
                                        {uploadedResumeUrl && (
                                            <a
                                                href={`http://localhost:5000${uploadedResumeUrl}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-slate-50"
                                            >
                                                View Resume
                                                <span aria-hidden="true">-&gt;</span>
                                            </a>
                                        )}
                                    </section>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </main>
    );
};

export default CandidateProfile;
