import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, Building2, Mail, Users } from 'lucide-react';
import { useCompanies } from '../../contexts/CompaniesContext';
import PageHeader from '../../components/ui/PageHeader';

const Dashboard = () => {
  const { companies } = useCompanies();

  const adminCards = [
    {
      title: 'Company Management',
      description: 'Create, edit, and manage companies in the system',
      icon: Building2,
      link: '/admin/companies',
      iconBg: 'bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400',
      count: companies.length,
      countLabel: 'Total Companies',
    },
    {
      title: 'Employer Management',
      description: 'Assign employers to companies and manage relationships',
      icon: BriefcaseBusiness,
      link: '/admin/employers',
      iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
    },
    {
      title: 'Contact Messages',
      description: 'View and manage contact form submissions',
      icon: Mail,
      link: '/admin/contact-messages',
      iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
    },
    {
      title: 'User Management',
      description: 'Browse all registered users with sorting and pagination',
      icon: Users,
      link: '/admin/users',
      iconBg: 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-400',
    },
  ];

  return (
    <div className="page-shell">
      <div className="container-page">
        <PageHeader
          eyebrow="Administration"
          title="Admin Dashboard"
          description="Manage companies, employers, users, and incoming support messages."
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {adminCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                to={card.link}
                className="card-interactive group flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.iconBg}`}>
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    {card.count !== undefined && (
                      <div className="text-right">
                        <div className="tabular text-2xl font-extrabold text-slate-900 dark:text-white">
                          {card.count}
                        </div>
                        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {card.countLabel}
                        </div>
                      </div>
                    )}
                  </div>

                  <h2 className="mt-5 text-lg font-bold text-slate-900 transition-colors group-hover:text-primary-600 dark:text-white dark:group-hover:text-primary-400">
                    {card.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {card.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-primary-600 dark:text-primary-400">
                  <span>Manage</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
