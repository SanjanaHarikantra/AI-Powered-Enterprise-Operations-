
import { useState, useEffect } from 'react';
import { checkBackend } from './api';
import WorkflowGenerator from './components/WorkflowGenerator';
import MyTasks from './components/MyTasks';
import Employees from './components/Employees';
import LeaveManagement from './components/LeaveManagement';
import ExpenseManagement from './components/ExpenseManagement';
import ActivityLogs from './components/ActivityLogs';

import {
  LayoutDashboard,
  Workflow,
  ClipboardList,
  CalendarDays,
  Receipt,
  Users,
  Activity,
  Settings,
  Bell,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  TrendingUp,
  Menu,
  X,
  ArrowUpRight,
  Sparkles
} from 'lucide-react';

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'AI Workflow Generator', icon: Workflow },
  { name: 'My Tasks', icon: ClipboardList },
  { name: 'Leave Management', icon: CalendarDays },
  { name: 'Expense Management', icon: Receipt },
  { name: 'Employees', icon: Users },
  { name: 'Activity Logs', icon: Activity },
  { name: 'Settings', icon: Settings },
];

const stats = [
  { title: 'Total Employees', value: '128', change: '+12%', icon: Users, color: 'blue' },
  { title: 'Active Workflows', value: '24', change: '+8%', icon: Workflow, color: 'purple' },
  { title: 'Pending Approvals', value: '12', change: '-4%', icon: Clock, color: 'orange' },
  { title: 'Completed Tasks', value: '356', change: '+18%', icon: CheckCircle2, color: 'green' },
];

function App() {
  const [activePage, setActivePage] = useState('Overview');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [backendStatus, setBackendStatus] = useState('Checking...');

  useEffect(() => {
    checkBackend().then((data) => {
      setBackendStatus(
        data.success ? 'Connected' : 'Disconnected'
      );
    });
  }, []);

  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between bg-white p-4 border-b">
        <h1 className="text-xl font-bold text-blue-700">
          EnterpriseFlow AI
        </h1>
        <button onClick={() => setMobileMenu(!mobileMenu)}>
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-950 text-white p-5 flex flex-col transform transition-transform duration-200 lg:translate-x-0 lg:static lg:min-h-screen ${
          mobileMenu ? 'translate-x-0' : '-translate-x-full'
        }`}>

          <div className="mb-10">
            <h1 className="text-xl font-bold text-white">
              EnterpriseFlow <span className="text-blue-400">AI</span>
            </h1>
            <p className="text-xs text-slate-400 mt-2">
              Intelligent Business Automation
            </p>
          </div>

          <p className="text-xs uppercase tracking-wider text-slate-500 mb-4">
            Main Menu
          </p>

          <nav className="space-y-2 flex-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const selected = activePage === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActivePage(item.name);
                    setMobileMenu(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition ${
                    selected
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-700 pt-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold">
              A
            </div>
            <div>
              <p className="text-sm font-semibold">Admin User</p>
              <p className="text-xs text-slate-400">Administrator</p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-5 md:p-8">

          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <p className="text-sm text-slate-500">{currentDate}</p>
              <h2 className="text-2xl font-bold mt-1">
                {activePage === 'Overview' ? 'Dashboard Overview' : activePage}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Welcome back! Here's what's happening in your business.
              </p>
              <div className="flex items-center gap-2 text-sm mt-2">
                <span className={`w-2 h-2 rounded-full ${
                  backendStatus === 'Connected'
                    ? 'bg-green-500'
                    : 'bg-red-500'
                }`}></span>
                Backend: {backendStatus}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-100">
                <Search size={19} />
              </button>
              <button className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 relative">
                <Bell size={19} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="hidden sm:flex w-10 h-10 rounded-full bg-blue-100 text-blue-700 items-center justify-center font-bold">
                A
              </div>
            </div>
          </div>

          {activePage === 'Overview' ? (
            <>
              {/* AI Banner */}
              <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-2xl p-6 md:p-8 text-white mb-8">
                <div className="flex flex-wrap justify-between items-center gap-5">
                  <div>
                    <div className="flex items-center gap-2 text-blue-100 text-sm mb-3">
                      <Sparkles size={18} />
                      AI POWERED AUTOMATION
                    </div>
                    <h3 className="text-2xl font-bold">
                      Automate your business operations
                    </h3>
                    <p className="text-blue-100 mt-2 text-sm">
                      Create intelligent workflows using simple natural language.
                    </p>
                    <button
                      onClick={() => setActivePage('AI Workflow Generator')}
                      className="mt-5 bg-white text-blue-700 px-5 py-3 rounded-lg font-semibold text-sm hover:bg-blue-50"
                    >
                      Create AI Workflow <ArrowUpRight className="inline ml-2" size={17} />
                    </button>
                  </div>
                  <Workflow size={90} className="text-blue-200 opacity-70" />
                </div>
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  const colors = {
                    blue: 'bg-blue-100 text-blue-700',
                    purple: 'bg-purple-100 text-purple-700',
                    orange: 'bg-orange-100 text-orange-700',
                    green: 'bg-green-100 text-green-700'
                  };

                  return (
                    <div key={stat.title} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">{stat.title}</p>
                        <div className={`p-3 rounded-xl ${colors[stat.color]}`}>
                          <Icon size={21} />
                        </div>
                      </div>
                      <h3 className="text-3xl font-bold mt-4">{stat.value}</h3>
                      <p className="text-xs text-green-600 mt-2">
                        <TrendingUp size={14} className="inline mr-1" />
                        {stat.change} from last month
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Recent Activity and Quick Actions */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
                  <h3 className="font-bold text-lg mb-5">Recent Activities</h3>

                  {[
                    { title: 'Leave request submitted', person: 'Rahul Sharma', time: '10 minutes ago', status: 'Pending' },
                    { title: 'Monthly report task assigned', person: 'Priya Kumar', time: '30 minutes ago', status: 'Completed' },
                    { title: 'Expense approval requested', person: 'Arun Kumar', time: '1 hour ago', status: 'Pending' },
                    { title: 'Workflow created successfully', person: 'Admin User', time: '2 hours ago', status: 'Completed' },
                  ].map((activity, index) => (
                    <div key={index} className="flex flex-wrap items-center justify-between gap-3 py-4 border-b last:border-0 border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                          <Activity size={18} />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{activity.title}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {activity.person} · {activity.time}
                          </p>
                        </div>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full ${
                        activity.status === 'Pending'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {activity.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h3 className="font-bold text-lg mb-5">Quick Actions</h3>

                  {[
                    { title: 'Create Workflow', icon: Workflow, page: 'AI Workflow Generator' },
                    { title: 'Assign New Task', icon: ClipboardList, page: 'My Tasks' },
                    { title: 'Review Leave', icon: CalendarDays, page: 'Leave Management' },
                    { title: 'Review Expenses', icon: Receipt, page: 'Expense Management' },
                  ].map((action) => {
                    const Icon = action.icon;

                    return (
                      <button
                        key={action.title}
                        onClick={() => setActivePage(action.page)}
                        className="w-full flex items-center gap-3 p-3 mb-3 border border-slate-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 text-left"
                      >
                        <Icon className="text-blue-600" size={20} />
                        <span className="text-sm font-medium flex-1">{action.title}</span>
                        <Plus size={17} className="text-slate-400" />
                      </button>
                    );
                  })}
                </div>

              </div>
            </>
          ) : activePage === 'AI Workflow Generator' ? (
            <WorkflowGenerator />
         ) : activePage === 'My Tasks' ? (
            <MyTasks />
         ) : activePage === 'Employees' ? (
  <Employees />
) : activePage === 'Leave Management' ? (
  <LeaveManagement />
) : activePage === 'Expense Management' ? (
  <ExpenseManagement />
) : activePage === 'Activity Logs' ? (
  <ActivityLogs />
) : (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <Sparkles className="mx-auto text-blue-600 mb-4" size={40} />
              <h3 className="text-xl font-bold">{activePage}</h3>
              <p className="text-slate-500 mt-2">
                This module will be implemented in our next development steps.
              </p>
              <button
                onClick={() => setActivePage('Overview')}
                className="mt-5 bg-blue-600   text-white px-5 py-2 rounded-lg"
              >
                Back to Dashboard
              </button>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default App;
