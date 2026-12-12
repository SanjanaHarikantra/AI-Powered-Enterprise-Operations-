
import { useEffect, useState } from 'react';
import { RefreshCw, Wallet, CheckCircle, XCircle, Clock } from 'lucide-react';

function ExpenseManagement() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    employeeName: '',
    employeeEmail: '',
    category: 'Travel',
    amount: '',
    description: ''
  });

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('http://localhost:5000/api/expenses');
      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setExpenses(data.expenses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('http://localhost:5000/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, amount: Number(form.amount) })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      alert('Expense submitted successfully!');

      setForm({
        employeeName: '',
        employeeEmail: '',
        category: 'Travel',
        amount: '',
        description: ''
      });

      fetchExpenses();
    } catch (err) {
      alert(err.message);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/expenses/${id}/status`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      await fetchExpenses();
    } catch (err) {
      alert(err.message);
    }
  };

  const pending = expenses.filter(e => e.status === 'Pending').length;
  const approved = expenses.filter(e => e.status === 'Approved').length;
  const rejected = expenses.filter(e => e.status === 'Rejected').length;

  const totalAmount = expenses.reduce(
    (sum, expense) => sum + expense.amount, 0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Expense Management
          </h1>
          <p className="text-slate-500 mt-1">
            Track employee expenses and manage reimbursements.
          </p>
        </div>

        <button onClick={fetchExpenses}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-xl border">
          <Wallet className="text-blue-600" />
          <p className="text-sm text-slate-500 mt-2">Total Expenses</p>
          <h2 className="text-2xl font-bold">{expenses.length}</h2>
        </div>

        <div className="bg-white p-5 rounded-xl border">
          <Clock className="text-yellow-500" />
          <p className="text-sm text-slate-500 mt-2">Pending</p>
          <h2 className="text-2xl font-bold">{pending}</h2>
        </div>

        <div className="bg-white p-5 rounded-xl border">
          <CheckCircle className="text-green-500" />
          <p className="text-sm text-slate-500 mt-2">Approved</p>
          <h2 className="text-2xl font-bold">{approved}</h2>
        </div>

        <div className="bg-white p-5 rounded-xl border">
          <XCircle className="text-red-500" />
          <p className="text-sm text-slate-500 mt-2">Rejected</p>
          <h2 className="text-2xl font-bold">{rejected}</h2>
        </div>

        <div className="bg-white p-5 rounded-xl border">
          <p className="text-sm text-slate-500">Total Amount</p>
          <h2 className="text-2xl font-bold mt-2">
            ₹{totalAmount.toLocaleString('en-IN')}
          </h2>
        </div>
      </div>

      <div className="bg-white border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-bold mb-5">Submit Expense</h2>

        <form onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <input name="employeeName" value={form.employeeName}
            onChange={handleChange} placeholder="Employee Name"
            required className="border rounded-lg p-3" />

          <input type="email" name="employeeEmail"
            value={form.employeeEmail} onChange={handleChange}
            placeholder="Employee Email" required
            className="border rounded-lg p-3" />

          <select name="category" value={form.category}
            onChange={handleChange} className="border rounded-lg p-3">
            <option>Travel</option>
            <option>Food</option>
            <option>Equipment</option>
            <option>Other</option>
          </select>

          <input type="number" name="amount" value={form.amount}
            onChange={handleChange} placeholder="Amount (₹)"
            min="0.01" step="0.01" required
            className="border rounded-lg p-3" />

          <textarea name="description" value={form.description}
            onChange={handleChange} placeholder="Expense description"
            required className="border rounded-lg p-3 md:col-span-2" />

          <button type="submit"
            className="md:col-span-2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700">
            Submit Expense
          </button>
        </form>
      </div>

      <div className="bg-white border rounded-xl shadow-sm overflow-x-auto">
        <h2 className="text-lg font-bold p-5">Expense Requests</h2>

        {loading ? (
          <p className="p-5">Loading expenses...</p>
        ) : error ? (
          <p className="p-5 text-red-600">{error}</p>
        ) : expenses.length === 0 ? (
          <p className="p-5 text-slate-500">No expenses found.</p>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-4">Employee</th>
                <th className="p-4">Category</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Description</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {expenses.map(expense => (
                <tr key={expense._id} className="border-t">
                  <td className="p-4">
                    <p className="font-medium">{expense.employeeName}</p>
                    <p className="text-xs text-slate-500">{expense.employeeEmail}</p>
                  </td>
                  <td className="p-4">{expense.category}</td>
                  <td className="p-4 font-medium">
                    ₹{expense.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="p-4">{expense.description}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs ${
                      expense.status === 'Approved'
                        ? 'bg-green-100 text-green-700'
                        : expense.status === 'Rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {expense.status}
                    </span>
                  </td>
                  <td className="p-4">
                    {expense.status === 'Pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => updateStatus(expense._id, 'Approved')}
                          className="text-green-600 text-sm font-medium">
                          Approve
                        </button>
                        <button onClick={() => updateStatus(expense._id, 'Rejected')}
                          className="text-red-600 text-sm font-medium">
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

export default ExpenseManagement;
