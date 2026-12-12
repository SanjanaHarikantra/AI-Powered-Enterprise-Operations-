
import { useEffect, useState } from 'react';
import {
  Activity,
  RefreshCw,
  Clock,
  CheckCircle,
  XCircle,
  Users,
  Wallet,
  Workflow,
  CalendarDays
} from 'lucide-react';

const ActivityLogs = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('http://localhost:5000/api/activities');
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to fetch activities');
      }

      setActivities(data.activities || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const getIcon = (category, action) => {
    if (action?.includes('Approved')) return CheckCircle;
    if (action?.includes('Rejected')) return XCircle;

    switch (category) {
      case 'Expense':
        return Wallet;
      case 'Leave':
        return CalendarDays;
      case 'Employee':
        return Users;
      case 'Workflow':
        return Workflow;
      default:
        return Activity;
    }
  };

  const getColor = (action) => {
    if (action?.includes('Approved')) return 'text-green-600 bg-green-100';
    if (action?.includes('Rejected')) return 'text-red-600 bg-red-100';
    return 'text-blue-600 bg-blue-100';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  const totalActivities = activities.length;

  const expenseActivities = activities.filter(
    item => item.category === 'Expense'
  ).length;

  const leaveActivities = activities.filter(
    item => item.category === 'Leave'
  ).length;

  const workflowActivities = activities.filter(
    item => item.category === 'Workflow'
  ).length;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Activity Logs
          </h1>
          <p className="text-gray-500 mt-1">
            Track all activities happening across your organization.
          </p>
        </div>

        <button
          onClick={fetchActivities}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

        <div className="bg-white p-5 rounded-xl border">
          <div className="flex justify-between items-center">
            <p className="text-gray-500">Total Activities</p>
            <Activity className="text-blue-600" />
          </div>
          <h2 className="text-3xl font-bold mt-3">{totalActivities}</h2>
        </div>

        <div className="bg-white p-5 rounded-xl border">
          <div className="flex justify-between items-center">
            <p className="text-gray-500">Expense Activities</p>
            <Wallet className="text-orange-600" />
          </div>
          <h2 className="text-3xl font-bold mt-3">{expenseActivities}</h2>
        </div>

        <div className="bg-white p-5 rounded-xl border">
          <div className="flex justify-between items-center">
            <p className="text-gray-500">Leave Activities</p>
            <CalendarDays className="text-purple-600" />
          </div>
          <h2 className="text-3xl font-bold mt-3">{leaveActivities}</h2>
        </div>

        <div className="bg-white p-5 rounded-xl border">
          <div className="flex justify-between items-center">
            <p className="text-gray-500">Workflow Activities</p>
            <Workflow className="text-green-600" />
          </div>
          <h2 className="text-3xl font-bold mt-3">{workflowActivities}</h2>
        </div>

      </div>

      {/* Activity Timeline */}
      <div className="bg-white rounded-xl border p-6">

        <h2 className="text-lg font-bold text-gray-900 mb-6">
          Recent Activities
        </h2>

        {loading ? (
          <p className="text-gray-500 text-center py-8">
            Loading activities...
          </p>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-600 mb-3">{error}</p>
            <button
              onClick={fetchActivities}
              className="text-blue-600 font-medium"
            >
              Try Again
            </button>
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-12">
            <Activity size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-600 font-medium">
              No activities found
            </p>
            <p className="text-gray-400 text-sm mt-1">
              Activities will appear here when users perform actions.
            </p>
          </div>
        ) : (
          <div className="space-y-6">

            {activities.map((item) => {
              const Icon = getIcon(item.category, item.action);

              return (
                <div
                  key={item._id}
                  className="flex gap-4 border-b border-gray-100 pb-5 last:border-0"
                >
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${getColor(item.action)}`}>
                    <Icon size={20} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap justify-between gap-2">
                      <h3 className="font-semibold text-gray-900">
                        {item.action}
                      </h3>

                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock size={13} />
                        {formatDate(item.createdAt)}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 mt-1">
                      {item.description}
                    </p>

                    <span className="inline-block mt-2 text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                      {item.category}
                    </span>
                  </div>
                </div>
              );
            })}

          </div>
        )}

      </div>
    </div>
  );
};

export default ActivityLogs;
