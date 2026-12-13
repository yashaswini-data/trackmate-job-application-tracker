import {
  Briefcase,
  Send,
  CalendarClock,
  Award,
  XCircle,
} from 'lucide-react';

function StatisticsCards({ stats }) {
  const cards = [
    {
      label: 'Total Applications',
      value: stats.total,
      icon: Briefcase,
      iconBg: '#eef2ff',
      iconColor: '#4f46e5',
    },
    {
      label: 'Applied',
      value: stats.applied,
      icon: Send,
      iconBg: '#eff6ff',
      iconColor: '#2563eb',
    },
    {
      label: 'Interview Scheduled',
      value: stats.interview,
      icon: CalendarClock,
      iconBg: '#f5f3ff',
      iconColor: '#7c3aed',
    },
    {
      label: 'Offers Received',
      value: stats.offer,
      icon: Award,
      iconBg: '#ecfdf5',
      iconColor: '#059669',
    },
    {
      label: 'Rejected',
      value: stats.rejected,
      icon: XCircle,
      iconBg: '#fef2f2',
      iconColor: '#dc2626',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Application statistics">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div className="stat-card" key={card.label}>
            <div>
              <p className="stat-label">{card.label}</p>
              <p className="stat-value">{card.value}</p>
            </div>
            <div
              className="stat-icon"
              style={{ backgroundColor: card.iconBg, color: card.iconColor }}
            >
              <Icon size={20} />
            </div>
          </div>
        );
      })}
    </section>
  );
}

export default StatisticsCards;
