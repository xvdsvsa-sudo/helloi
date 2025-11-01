import { StatCard } from '../StatCard';
import { TrendingUp, Award, Clock, Target } from 'lucide-react';

export default function StatCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      <StatCard
        icon={TrendingUp}
        label="Progress"
        value="87%"
        change="+12% from last week"
        changeType="positive"
      />
      <StatCard
        icon={Award}
        label="Quizzes Completed"
        value="24"
        change="+3 this week"
        changeType="positive"
        badge="Active"
      />
      <StatCard
        icon={Clock}
        label="Study Time"
        value="42h"
        change="6h this week"
        changeType="neutral"
      />
      <StatCard
        icon={Target}
        label="Average Score"
        value="92%"
        change="-2% from last month"
        changeType="negative"
      />
    </div>
  );
}
