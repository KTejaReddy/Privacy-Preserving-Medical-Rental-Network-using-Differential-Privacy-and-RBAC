import { forwardRef, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { motion } from 'framer-motion';
import { Card, CardContent } from './card';

interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  value: string | number;
  icon: ReactNode;
  description?: string;
  trend?: { value: number; positive: boolean };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
}

const variantClasses = {
  default: 'bg-white',
  primary: 'bg-blue-50 border-blue-200',
  success: 'bg-emerald-50 border-emerald-200',
  warning: 'bg-amber-50 border-amber-200',
  danger: 'bg-red-50 border-red-200',
};

const iconVariantClasses = {
  default: 'bg-gray-100 text-gray-600',
  primary: 'bg-blue-100 text-blue-700',
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-red-100 text-red-700',
};

const StatCard = forwardRef<HTMLDivElement, StatCardProps>(
  ({ className, title, value, icon, description, trend, variant = 'default', ...props }, ref) => {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card ref={ref} className={cn('overflow-hidden', variantClasses[variant], className)} {...props}>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="text-2xl font-bold tracking-tight text-gray-900">{value}</p>
                {description && <p className="text-xs text-gray-500">{description}</p>}
                {trend && (
                  <div className="flex items-center gap-1 pt-1">
                    <span className={cn('text-sm font-medium', trend.positive ? 'text-emerald-600' : 'text-red-600')}>
                      {trend.positive ? '+' : ''}{trend.value}%
                    </span>
                    <span className="text-xs text-gray-500">vs last month</span>
                  </div>
                )}
              </div>
              <div className={cn('rounded-lg p-3', iconVariantClasses[variant])}>
                {icon}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }
);
StatCard.displayName = 'StatCard';

export { StatCard };
