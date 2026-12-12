
import { useEffect, useState } from 'react';
import {
  ClipboardList,
  RefreshCw,
  CheckCircle2,
  XCircle
} from 'lucide-react';

function MyTasks() {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch workflows
  const fetchWorkflows = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        'http://localhost:5000/api/workflows'
      );

      if (!response.ok) {
        throw new Error('Unable to fetch workflows');
      }

      const data = await response.json();
      setWorkflows(data.workflows || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, []);

  // Approve or reject workflow
  const updateWorkflowStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setError('');

      const response = await fetch(
        `http://localhost:5000/api/workflows/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Status update failed');
      }

      // Update the displayed workflow
      setWorkflows((previous) =>
        previous.map((item) =>
          item._id === id ? data.workflow : item
        )
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = workflows.filter(
    (w) => w.status === 'Pending Approval'
  ).length;

  const approvedCount = workflows.filter(
    (w) => w.status === 'Approved'
  ).length;

  const rejectedCount = workflows.filter(
    (w) => w.status === 'Rejected'
  ).length;

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div className="flex justify-between items-center flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            My Tasks
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage and review your saved workflows.
          </p>
        </div>

        <button
          onClick={fetchWorkflows}
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <div className="bg-white border rounded-xl p-5">
          <p className="text-sm text-slate-500">Total Workflows</p>
          <h3 className="text-3xl font-bold mt-2">
            {workflows.length}
          </h3>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <p className="text-sm text-slate-500">Pending Approval</p>
          <h3 className="text-3xl font-bold mt-2 text-orange-600">
            {pendingCount}
          </h3>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <p className="text-sm text-slate-500">Approved</p>
          <h3 className="text-3xl font-bold mt-2 text-green-600">
            {approvedCount}
          </h3>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <p className="text-sm text-slate-500">Rejected</p>
          <h3 className="text-3xl font-bold mt-2 text-red-600">
            {rejectedCount}
          </h3>
        </div>

      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Saved Workflows */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">

        <div className="flex items-center gap-2 mb-5">
          <ClipboardList className="text-blue-600" />
          <h3 className="font-bold text-lg">
            Saved Workflows
          </h3>
        </div>

        {loading ? (
          <p className="text-slate-500">Loading workflows...</p>
        ) : workflows.length === 0 ? (
          <p className="text-slate-500">
            No workflows found. Generate your first workflow.
          </p>
        ) : (
          <div className="space-y-5">

            {workflows.map((item) => (

              <div
                key={item._id}
                className="border border-slate-200 rounded-xl p-5"
              >

                <div className="flex justify-between items-start gap-3 flex-wrap">

                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-800">
                      {item.instruction}
                    </h4>

                    <p className="text-xs text-slate-400 mt-2">
                      Created: {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    item.status === 'Approved'
                      ? 'bg-green-100 text-green-700'
                      : item.status === 'Rejected'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-orange-100 text-orange-700'
                  }`}>
                    {item.status}
                  </span>

                </div>

                {/* Workflow Steps */}
                <div className="mt-4">
                  <p className="text-sm font-semibold mb-2">
                    Workflow Steps
                  </p>

                  <ol className="list-decimal list-inside space-y-2 text-sm text-slate-600">
                    {item.steps.map((step, index) => (
                      <li key={index}>{step}</li>
                    ))}
                  </ol>
                </div>

                {/* Approval Buttons */}
                {item.status === 'Pending Approval' && (

                  <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t">

                    <button
                      onClick={() =>
                        updateWorkflowStatus(item._id, 'Approved')
                      }
                      disabled={updatingId === item._id}
                      className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
                    >
                      <CheckCircle2 size={17} />
                      {updatingId === item._id ? 'Updating...' : 'Approve'}
                    </button>

                    <button
                      onClick={() =>
                        updateWorkflowStatus(item._id, 'Rejected')
                      }
                      disabled={updatingId === item._id}
                      className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
                    >
                      <XCircle size={17} />
                      Reject
                    </button>

                  </div>
                )}

              </div>

            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default MyTasks;
