
import { useEffect, useState } from 'react';
import { CalendarDays, RefreshCw, CheckCircle, XCircle, Clock } from 'lucide-react';

function LeaveManagement() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    employeeName: '',
    employeeEmail: '',
    leaveType: 'Casual Leave',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('http://localhost:5000/api/leaves');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch leave requests');
      }

      setLeaves(data.leaves || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('http://localhost:5000/api/leaves', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit leave request');
      }

      alert('Leave request submitted successfully!');

      setForm({
        employeeName: '',
        employeeEmail: '',
        leaveType: 'Casual Leave',
        startDate: '',
        endDate: '',
        reason: ''
      });

      await fetchLeaves();

    } catch (err) {
      alert(err.message);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/leaves/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update leave status');
      }

      await fetchLeaves();

    } catch (err) {
      alert(err.message);
    }
  };

  const pending = leaves.filter(l => l.status === 'Pending').length;
  const approved = leaves.filter(l => l.status === 'Approved').length;
  const rejected = leaves.filter(l => l.status === 'Rejected').length;

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Leave Management
          </h1>
          <p className="text-slate-500 mt-1">
            Manage employee leave requests and approvals.
          </p>
        </div>

        <button
          onClick={fetchLeaves}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

        <div className="bg-white p-5 rounded-xl border shadow-sm">
          <p className="text-slate-500 text-sm">Total Requests</p>
          <h2 className="text-2xl font-bold mt-2">{leaves.length}</h2>
        </div>

        <div className="bg-white p-5 rounded-xl border shadow-sm">
          <Clock className="text-yellow-500" />
          <p className="text-slate-500 text-sm mt-2">Pending</p>
          <h2 className="text-2xl font-bold">{pending}</h2>
        </div>

        <div className="bg-white p-5 rounded-xl border shadow-sm">
          <CheckCircle className="text-green-500" />
          <p className="text-slate-500 text-sm mt-2">Approved</p>
          <h2 className="text-2xl font-bold">{approved}</h2>
        </div>

        <div className="bg-white p-5 rounded-xl border shadow-sm">
          <XCircle className="text-red-500" />
          <p className="text-slate-500 text-sm mt-2">Rejected</p>
          <h2 className="text-2xl font-bold">{rejected}</h2>
        </div>

      </div>

      <div className="bg-white border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-bold mb-5">
          Apply for Leave
        </h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <input
            name="employeeName"
            value={form.employeeName}
            onChange={handleChange}
            placeholder="Employee Name"
            required
            className="border rounded-lg p-3"
          />

          <input
            type="email"
            name="employeeEmail"
            value={form.employeeEmail}
            onChange={handleChange}
            placeholder="Employee Email"
            required
            className="border rounded-lg p-3"
          />

          <select
            name="leaveType"
            value={form.leaveType}
            onChange={handleChange}
            className="border rounded-lg p-3"
          >
            <option>Casual Leave</option>
            <option>Sick Leave</option>
            <option>Earned Leave</option>
          </select>

          <input
            type="date"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            required
            className="border rounded-lg p-3"
          />

          <input
            type="date"
            name="endDate"
            value={form.endDate}
            onChange={handleChange}
            required
            className="border rounded-lg p-3"
          />

          <input
            name="reason"
            value={form.reason}
            onChange={handleChange}
            placeholder="Reason for leave"
            required
            className="border rounded-lg p-3"
          />

          <button
            type="submit"
            className="md:col-span-2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
          >
            Submit Leave Request
          </button>

        </form>
      </div>

      <div className="bg-white border rounded-xl shadow-sm overflow-x-auto">
        <h2 className="text-lg font-bold p-5">
          Leave Requests
        </h2>

        {loading ? (
          <p className="p-5 text-slate-500">Loading leave requests...</p>
        ) : error ? (
          <p className="p-5 text-red-600">{error}</p>
        ) : leaves.length === 0 ? (
          <p className="p-5 text-slate-500">No leave requests found.</p>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-4">Employee</th>
                <th className="p-4">Leave Type</th>
                <th className="p-4">Dates</th>
                <th className="p-4">Reason</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {leaves.map((leave) => (
                <tr key={leave._id} className="border-t">
                  <td className="p-4">
                    <p className="font-medium">{leave.employeeName}</p>
                    <p className="text-xs text-slate-500">{leave.employeeEmail}</p>
                  </td>

                  <td className="p-4">{leave.leaveType}</td>

                  <td className="p-4 text-sm">
                    {new Date(leave.startDate).toLocaleDateString()} -
                    {' '}
                    {new Date(leave.endDate).toLocaleDateString()}
                  </td>

                  <td className="p-4">{leave.reason}</td>

                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs ${
                      leave.status === 'Approved'
                        ? 'bg-green-100 text-green-700'
                        : leave.status === 'Rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {leave.status}
                    </span>
                  </td>

                  <td className="p-4">
                    {leave.status === 'Pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateStatus(leave._id, 'Approved')}
                          className="text-green-600 font-medium text-sm"
                        >
                          Approve
                        </button>

                        <button
                          onClick={() => updateStatus(leave._id, 'Rejected')}
                          className="text-red-600 font-medium text-sm"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
}

export default LeaveManagement;
