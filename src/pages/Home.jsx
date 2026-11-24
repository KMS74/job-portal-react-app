import { Link } from 'react-router-dom'
import { ArrowRight, UserRoundPen } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Hero from '../components/Hero'
import JobsSection from '../components/JobsSection'
import CompaniesSection from '../components/CompaniesSection'

const Home = () => {
  const { user, isJobSeeker } = useAuth()

  return (
    <>
      <Hero />
      
      {/* Profile Completion Banner for Job Seekers */}
      {isJobSeeker && !user?.profileComplete && (
        <div className="container-page -mt-6 relative z-10 mb-10">
          <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-amber-900/60 dark:bg-amber-950/30">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
                <UserRoundPen className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-semibold text-amber-900 dark:text-amber-100">
                  Complete your profile to start applying
                </h2>
                <p className="mt-0.5 text-sm text-amber-800/80 dark:text-amber-200/80">
                  Add your resume, skills, and experience to unlock applications and get discovered by employers.
                </p>
              </div>
            </div>
            <Link
              to="/profile"
              className="btn shrink-0 bg-amber-600 text-white hover:bg-amber-700"
            >
              Complete profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
      
      <JobsSection />
      <CompaniesSection />
    </>
  )
}

export default Home