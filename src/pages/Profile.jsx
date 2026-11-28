import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  Briefcase,
  Camera,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Paperclip,
  Phone,
  Save,
  Sparkles,
  Upload,
  User,
} from 'lucide-react';
import {
  getProfile,
  updateProfile as updateProfileApi,
  uploadProfilePicture,
  uploadResume,
  getProfilePictureUrl,
  getResumeUrl,
  downloadResume,
} from '../services/profileService';

const EXPERIENCE_LEVELS = [
  { value: 'Entry Level', label: 'Entry Level (0–2 years)' },
  { value: 'Mid Level', label: 'Mid Level (2–5 years)' },
  { value: 'Senior Level', label: 'Senior Level (5–8 years)' },
  { value: 'Lead Level', label: 'Lead Level (8+ years)' },
];

const Profile = () => {
  const { user, updateProfileComplete, isJobSeeker, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    title: '',
    location: '',
    bio: '',
    experience: '',
    portfolio: '',
    profileImage: null,
    resume: null,
    resumeFileName: null,
  });

  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [notification, setNotification] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingProfile, setIsFetchingProfile] = useState(true);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    if (authLoading) return;

    if (!isJobSeeker) {
      navigate('/');
      return;
    }

    const loadProfile = async () => {
      try {
        setIsFetchingProfile(true);
        const profileData = await getProfile();

        if (profileData && profileData.id) {
          setHasExistingProfile(true);
          let profileImageUrl = null;
          if (profileData.profilePictureName) {
            profileImageUrl = await getProfilePictureUrl();
          }

          setFormData({
            name: user?.name || '',
            email: user?.email || '',
            phone: user?.mobileNumber || '',
            title: profileData.jobTitle || '',
            location: profileData.location || '',
            bio: profileData.professionalBio || '',
            experience: profileData.experienceLevel || '',
            portfolio: profileData.portfolioWebsite || '',
            profileImage: profileImageUrl,
            resume: profileData.resumeName ? 'Uploaded' : null,
            resumeFileName: profileData.resumeName || null,
          });
        } else {
          setHasExistingProfile(false);
          setFormData({
            name: user?.name || '',
            email: user?.email || '',
            phone: user?.mobileNumber || '',
            title: '',
            location: '',
            bio: '',
            experience: '',
            portfolio: '',
            profileImage: null,
            resume: null,
            resumeFileName: null,
          });
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        if (user) {
          setFormData((prev) => ({
            ...prev,
            name: user.name || '',
            email: user.email || '',
            phone: user.mobileNumber || '',
          }));
        }
      } finally {
        setIsFetchingProfile(false);
      }
    };

    if (user) {
      loadProfile();
    }
  }, [user?.userId, isJobSeeker, navigate, authLoading]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = async (e, fieldName) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (fieldName === 'profileImage' && !file.type.startsWith('image/')) {
      showNotification('Please upload a valid image file (PNG, JPG, WebP)', 'error');
      return;
    }
    if (fieldName === 'resume' && file.type !== 'application/pdf') {
      showNotification('Please upload a PDF file for your resume', 'error');
      return;
    }

    if (hasExistingProfile) {
      setIsLoading(true);
      try {
        if (fieldName === 'profileImage') {
          await uploadProfilePicture(file);
          const refreshedImageUrl = await getProfilePictureUrl();
          setFormData((prev) => {
            const next = { ...prev, profileImage: refreshedImageUrl };
            if (updateProfileComplete) {
              updateProfileComplete(calculateProfileCompleteness(next) === 100);
            }
            return next;
          });
          setProfilePictureFile(null);
          showNotification('Profile picture updated successfully!', 'success');
        } else if (fieldName === 'resume') {
          const updatedProfile = await uploadResume(file);
          setFormData((prev) => {
            const next = {
              ...prev,
              resume: 'Uploaded',
              resumeFileName: updatedProfile?.resumeName || file.name,
            };
            if (updateProfileComplete) {
              updateProfileComplete(calculateProfileCompleteness(next) === 100);
            }
            return next;
          });
          setResumeFile(null);
          showNotification('Resume updated successfully!', 'success');
        }
      } catch (error) {
        console.error(`Error uploading ${fieldName}:`, error);
        showNotification(
          error.response?.data?.message || `Failed to upload ${fieldName === 'profileImage' ? 'profile picture' : 'resume'}`,
          'error'
        );
      } finally {
        setIsLoading(false);
        e.target.value = '';
      }
      return;
    }

    if (fieldName === 'profileImage') {
      setProfilePictureFile(file);
    } else if (fieldName === 'resume') {
      setResumeFile(file);
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setFormData((prev) => ({
        ...prev,
        [fieldName]: ev.target.result,
        ...(fieldName === 'resume' ? { resumeFileName: file.name } : {}),
      }));
    };
    reader.readAsDataURL(file);
  };

  const calculateProfileCompleteness = (data) => {
    let score = 0;
    const hasValue = (val) => Boolean(val && val !== '');

    if (hasValue(data.name)) score += 10;
    if (hasValue(data.email)) score += 10;
    if (hasValue(data.phone)) score += 10;
    if (hasValue(data.title)) score += 10;
    if (hasValue(data.location)) score += 10;
    if (hasValue(data.bio)) score += 10;
    if (hasValue(data.experience)) score += 10;
    if (hasValue(data.profileImage)) score += 10;
    if (hasValue(data.resume)) score += 20;

    return Math.min(100, score);
  };

  const validateProfile = () => {
    const required = [
      { key: 'name', label: 'Full Name', tab: 'basic' },
      { key: 'email', label: 'Email', tab: 'basic' },
      { key: 'phone', label: 'Phone', tab: 'basic' },
      { key: 'title', label: 'Job Title', tab: 'basic' },
      { key: 'location', label: 'Location', tab: 'basic' },
      { key: 'experience', label: 'Experience Level', tab: 'basic' },
      { key: 'bio', label: 'Professional Bio', tab: 'basic' },
    ];

    const missing = required.filter((item) => !formData[item.key]?.trim());
    if (missing.length > 0) {
      setActiveTab('basic');
      showNotification(
        `Please fill in: ${missing.map((m) => m.label).join(', ')}`,
        'error'
      );
      return false;
    }

    if (!formData.resume) {
      setActiveTab('files');
      showNotification('Please upload your resume (PDF) before saving', 'error');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateProfile()) return;

    setIsLoading(true);
    try {
      const profileData = {
        jobTitle: formData.title,
        location: formData.location,
        experienceLevel: formData.experience,
        professionalBio: formData.bio,
        portfolioWebsite: formData.portfolio || null,
      };

      const result = await updateProfileApi(
        profileData,
        profilePictureFile,
        resumeFile,
        hasExistingProfile
      );

      if (result) {
        setHasExistingProfile(true);
        showNotification('Profile updated successfully!', 'success');

        let updatedProfileImage = formData.profileImage;
        if (profilePictureFile) {
          updatedProfileImage = await getProfilePictureUrl();
        }

        const updatedFormData = {
          ...formData,
          profileImage: updatedProfileImage,
          resume: result.resumeName ? 'Uploaded' : formData.resume,
          resumeFileName: result.resumeName || formData.resumeFileName,
        };

        setFormData(updatedFormData);

        const isComplete = calculateProfileCompleteness(updatedFormData) === 100;
        if (updateProfileComplete) {
          updateProfileComplete(isComplete);
        }

        setProfilePictureFile(null);
        setResumeFile(null);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      showNotification(
        error.response?.data?.message || 'An error occurred while updating profile',
        'error'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewResume = async () => {
    if (resumeFile) {
      const localUrl = URL.createObjectURL(resumeFile);
      window.open(localUrl, '_blank');
      return;
    }

    try {
      const resumeUrl = await getResumeUrl();
      if (resumeUrl) {
        window.open(resumeUrl, '_blank');
      } else {
        showNotification('Resume not found', 'error');
      }
    } catch (error) {
      console.error('Error viewing resume:', error);
      showNotification('Failed to load resume', 'error');
    }
  };

  const handleDownloadResume = async () => {
    try {
      await downloadResume();
    } catch {
      showNotification('Failed to download resume', 'error');
    }
  };

  const completeness = calculateProfileCompleteness(formData);
  const checklist = [
    {
      label: 'Basic Details',
      done: Boolean(formData.name && formData.email && formData.phone && formData.title && formData.location),
      tab: 'basic',
    },
    {
      label: 'Experience & Bio',
      done: Boolean(formData.experience && formData.bio),
      tab: 'basic',
    },
    {
      label: 'Profile Photo',
      done: Boolean(formData.profileImage),
      tab: 'files',
    },
    {
      label: 'Resume (PDF)',
      done: Boolean(formData.resume),
      tab: 'files',
    },
  ];

  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: User },
    { id: 'files', label: 'Resume & Photo', icon: Paperclip },
  ];

  if (authLoading || isFetchingProfile) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-slate-50 dark:bg-slate-950 py-10">
        <div className="container-page max-w-4xl space-y-6">
          <div className="card p-6 sm:p-8 flex items-center gap-6">
            <div className="skeleton h-20 w-20 rounded-full shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="skeleton h-6 w-48" />
              <div className="skeleton h-4 w-72" />
              <div className="skeleton h-2.5 w-full max-w-sm" />
            </div>
          </div>
          <div className="card p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 6 }, (_, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="skeleton h-3 w-24" />
                  <div className="skeleton h-10 w-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-slate-50 dark:bg-slate-950 py-10">
      <div className="container-page max-w-4xl space-y-6">
        {/* Profile Overview Banner */}
        <div className="card overflow-hidden">
          <div className="relative h-24 sm:h-28 bg-gradient-to-r from-primary-600 via-primary-700 to-indigo-700 overflow-hidden">
            <div className="absolute inset-0 hero-grid opacity-30" />
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          </div>
          <div className="px-6 pb-6 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pt-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
                {/* Avatar with quick upload trigger */}
                <div className="relative z-10 inline-block self-start sm:self-auto shrink-0 -mt-14 sm:-mt-16">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-4 border-white dark:border-slate-900 shadow-lg bg-white dark:bg-slate-800">
                    {formData.profileImage ? (
                      <img
                        src={formData.profileImage}
                        alt={formData.name || 'Profile'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary-600 to-indigo-600 flex items-center justify-center">
                        <span className="text-white font-bold text-3xl">
                          {formData.name?.charAt(0).toUpperCase() || '?'}
                        </span>
                      </div>
                    )}
                  </div>
                  <label
                    title="Change profile photo"
                    className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-white shadow-md ring-2 ring-white dark:ring-slate-900 cursor-pointer hover:bg-primary-700 transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, 'profileImage')}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {formData.name || 'My Profile'}
                    </h1>
                    {completeness === 100 ? (
                      <span className="chip-success">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Ready to Apply
                      </span>
                    ) : (
                      <span className="chip-warning">
                        <Sparkles className="w-3.5 h-3.5" />
                        Incomplete
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1">
                    {formData.title && (
                      <span className="inline-flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                        {formData.title}
                      </span>
                    )}
                    {formData.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {formData.location}
                      </span>
                    )}
                    {formData.experience && (
                      <span className="inline-flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-slate-400" />
                        {formData.experience}
                      </span>
                    )}
                    {!formData.title && !formData.location && (
                      <span>Complete your profile to start applying for jobs</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Completeness Score Card */}
              <div className="shrink-0 rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40 md:min-w-[200px]">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Completeness
                  </span>
                  <span className={`text-base font-extrabold ${
                    completeness === 100
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-primary-600 dark:text-primary-400'
                  }`}>
                    {completeness}%
                  </span>
                </div>
                <div className="mt-2 w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      completeness === 100
                        ? 'bg-emerald-500'
                        : 'bg-gradient-to-r from-primary-600 to-indigo-600'
                    }`}
                    style={{ width: `${completeness}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Quick Checklist Pills */}
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
              {checklist.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveTab(item.tab)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    item.done
                      ? 'border-emerald-200/80 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100/70 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/60'
                      : 'border-slate-200 bg-slate-100/80 text-slate-600 hover:bg-slate-200/80 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                  }`}
                >
                  {item.done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                  )}
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Notification Banner */}
        {notification && (
          <div
            role="alert"
            className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-sm font-medium animate-fade-in ${
              notification.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
        )}

        {/* Main Form Card */}
        <form onSubmit={handleSubmit} className="card overflow-hidden">
          {/* Tab Navigation */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 text-sm font-semibold transition-colors border-b-2 ${
                    isActive
                      ? 'border-primary-600 text-primary-600 bg-white dark:border-primary-400 dark:text-primary-400 dark:bg-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-6 sm:p-8">
            {/* Basic Info Tab */}
            {activeTab === 'basic' && (
              <div className="space-y-8">
                {/* Account Information */}
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
                    Personal Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="profile-name" className="field-label">
                        Full Name * <span className="normal-case font-normal text-slate-400">(Account)</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="profile-name"
                          type="text"
                          name="name"
                          value={formData.name}
                          readOnly
                          className="field !pl-10 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 cursor-not-allowed"
                          placeholder="John Doe"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="profile-email" className="field-label">
                        Email Address * <span className="normal-case font-normal text-slate-400">(Account)</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="profile-email"
                          type="email"
                          name="email"
                          value={formData.email}
                          readOnly
                          className="field !pl-10 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 cursor-not-allowed"
                          placeholder="you@example.com"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="profile-phone" className="field-label">
                        Phone Number * <span className="normal-case font-normal text-slate-400">(Account)</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="profile-phone"
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          readOnly
                          className="field !pl-10 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 cursor-not-allowed"
                          placeholder="e.g. 1234567890"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="profile-location" className="field-label">
                        Location *
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="profile-location"
                          type="text"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                          className="field !pl-10"
                          placeholder="e.g. San Francisco, CA"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Career Details */}
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
                    Career & Experience
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="profile-title" className="field-label">
                        Job Title *
                      </label>
                      <div className="relative">
                        <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="profile-title"
                          type="text"
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          className="field !pl-10"
                          placeholder="e.g. Senior Software Developer"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="profile-experience" className="field-label">
                        Experience Level *
                      </label>
                      <div className="relative">
                        <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          id="profile-experience"
                          name="experience"
                          value={formData.experience}
                          onChange={handleInputChange}
                          className="field !pl-10"
                          required
                        >
                          <option value="">Select experience level</option>
                          {EXPERIENCE_LEVELS.map((level) => (
                            <option key={level.value} value={level.value}>
                              {level.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label htmlFor="profile-portfolio" className="field-label">
                        Portfolio / Website <span className="normal-case font-normal text-slate-400">(Optional)</span>
                      </label>
                      <div className="relative">
                        <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="profile-portfolio"
                          type="url"
                          name="portfolio"
                          value={formData.portfolio}
                          onChange={handleInputChange}
                          className="field !pl-10"
                          placeholder="https://yourportfolio.com"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="profile-bio" className="field-label mb-0">
                          Professional Bio *
                        </label>
                        <span className="text-xs text-slate-400">
                          {formData.bio.length} chars
                        </span>
                      </div>
                      <textarea
                        id="profile-bio"
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        rows={4}
                        className="field resize-y"
                        placeholder="Summarize your core skills, recent accomplishments, and the types of roles you're looking for..."
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Files Tab */}
            {activeTab === 'files' && (
              <div className="space-y-8">
                {/* Resume Upload Card */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        Resume (PDF) *
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Required before applying to jobs. Only PDF files are accepted.
                      </p>
                    </div>
                    {formData.resume && (
                      <span className="chip-success">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Uploaded
                      </span>
                    )}
                  </div>

                  <div
                    className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 transition-colors ${
                      formData.resume
                        ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800/60 dark:bg-emerald-950/20'
                        : 'border-slate-300 bg-slate-50/60 hover:border-primary-400 dark:border-slate-700 dark:bg-slate-900/40'
                    }`}
                  >
                    {formData.resume ? (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4 text-center sm:text-left">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                            <FileText className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {formData.resumeFileName || 'Resume.pdf'}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {resumeFile
                                ? `Ready to save (${(resumeFile.size / 1024).toFixed(0)} KB)`
                                : 'Saved on your profile'}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-2.5">
                          <button
                            type="button"
                            onClick={handleViewResume}
                            className="btn-secondary"
                          >
                            <Eye className="w-4 h-4" />
                            Preview
                          </button>
                          {!resumeFile && (
                            <button
                              type="button"
                              onClick={handleDownloadResume}
                              className="btn-secondary"
                            >
                              <Download className="w-4 h-4" />
                              Download
                            </button>
                          )}
                          <label className="btn-primary cursor-pointer">
                            <Upload className="w-4 h-4" />
                            Replace PDF
                            <input
                              type="file"
                              accept=".pdf,application/pdf"
                              onChange={(e) => handleFileChange(e, 'resume')}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400">
                          <Upload className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          Upload your resume
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          PDF format only
                        </p>
                        <label className="btn-primary mt-4 cursor-pointer">
                          <Upload className="w-4 h-4" />
                          Choose PDF File
                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={(e) => handleFileChange(e, 'resume')}
                            className="hidden"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                {/* Profile Picture Card */}
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        Profile Picture
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        A clear headshot helps employers recognize your profile.
                      </p>
                    </div>
                    {formData.profileImage && (
                      <span className="chip-success">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Uploaded
                      </span>
                    )}
                  </div>

                  <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40 p-6 sm:p-8">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shrink-0 flex items-center justify-center">
                          {formData.profileImage ? (
                            <img
                              src={formData.profileImage}
                              alt="Profile preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-8 h-8 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            {profilePictureFile
                              ? profilePictureFile.name
                              : formData.profileImage
                              ? 'Current profile photo'
                              : 'No profile photo uploaded'}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {profilePictureFile
                              ? `Ready to save (${(profilePictureFile.size / 1024).toFixed(0)} KB)`
                              : 'JPG, PNG or WebP image'}
                          </p>
                        </div>
                      </div>

                      <label className="btn-secondary cursor-pointer">
                        <Camera className="w-4 h-4" />
                        {formData.profileImage ? 'Change Photo' : 'Choose Image'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, 'profileImage')}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Form Footer */}
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {profilePictureFile || resumeFile
                  ? 'You have pending file uploads — click Save Profile to apply changes.'
                  : 'Fields marked with * are required to apply for jobs.'}
              </p>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                {activeTab === 'basic' ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab('files')}
                    className="btn-secondary"
                  >
                    Next: Resume & Photo
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveTab('basic')}
                    className="btn-secondary"
                  >
                    Back to Basic Info
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary px-6"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Profile
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
