
import { useState } from 'react';
import {
  Sparkles,
  WandSparkles,
  ClipboardList,
  UserCheck,
  Bell,
  CheckCircle2,
  ArrowRight,
  RotateCcw
} from 'lucide-react';

function WorkflowGenerator() {
  const [instruction, setInstruction] = useState('');
  const [workflow, setWorkflow] = useState(null);
  const [saving, setSaving] = useState(false);
const [error, setError] = useState('');

  
const generateWorkflow = async () => {
  if (!instruction.trim()) {
    alert('Please enter a workflow instruction.');
    return;
  }

  setSaving(true);
  setError('');

  const text = instruction.toLowerCase();
  let steps = [];

  if (text.includes('leave')) {
    steps = [
      'Create employee leave request',
      'Send request to authorised manager',
      'Wait for manager approval',
      'Update leave request status',
      'Notify employee about the decision'
    ];
  } else if (text.includes('expense')) {
    steps = [
      'Create expense submission',
      'Send expense details to manager',
      'Review expense request',
      'Record approval or rejection',
      'Notify employee about the decision'
    ];
  } else if (
    text.includes('assign') ||
    text.includes('task')
  ) {
    steps = [
      'Create a new employee task',
      'Identify the assigned employee',
      'Set the task deadline and priority',
      'Notify the assigned employee',
      'Track task completion'
    ];
  } else {
    steps = [
      'Analyse the business instruction',
      'Identify required actions and responsible users',
      'Prepare workflow steps',
      'Review and confirm the workflow',
      'Track workflow execution'
    ];
  }

  try {
    const response = await fetch(
      'http://localhost:5000/api/workflows',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          instruction,
          steps
        })
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to save workflow');
    }

    setWorkflow(data.workflow);

  } catch (err) {
    setError(err.message || 'Backend connection failed.');
  } finally {
    setSaving(false);
  }
};


  const resetWorkflow = () => {
    setInstruction('');
    setWorkflow(null);
    setError('');
  };

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <div className="flex items-center gap-2 text-blue-600 mb-2">
          <Sparkles size={20} />
          <span className="text-sm font-semibold">
            INTELLIGENT AUTOMATION
          </span>
        </div>

        <h2 className="text-2xl font-bold text-slate-800">
          AI Workflow Generator
        </h2>

        <p className="text-slate-500 mt-2 text-sm">
          Describe your business task in simple language.
          We'll prepare a structured workflow for review.
        </p>
      </div>

      {/* Input Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

        <label className="block font-semibold text-slate-700 mb-3">
          Enter your workflow instruction
        </label>

        <textarea
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="Example: Assign Rahul to prepare the monthly sales report by Friday..."
          className="w-full min-h-36 border border-slate-300 rounded-xl p-4 outline-none focus:ring-2 focus:ring-blue-500 resize-y"
        />

        <div className="flex flex-wrap justify-between items-center gap-3 mt-4">
          <p className="text-xs text-slate-400">
            Enter a task, leave request or expense instruction.
          </p>

          
<button
  onClick={generateWorkflow}
  disabled={saving}
  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold text-sm"
>
  <WandSparkles size={18} />
  {saving ? 'Saving Workflow...' : 'Generate Workflow'}
</button>

        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {/* Workflow Output */}
      {workflow && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
            <div>
              <h3 className="text-lg font-bold">
                Generated Workflow
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Review the suggested steps before execution.
              </p>
            </div>

            <span className="bg-orange-100 text-orange-700 px-3 py-2 rounded-full text-xs font-medium">
              Awaiting confirmation
            </span>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 mb-6">
            <p className="text-xs text-slate-500 mb-2">
              ORIGINAL INSTRUCTION
            </p>
            <p className="text-sm text-slate-700">
              {workflow.instruction}
            </p>
          </div>

          <h4 className="font-semibold mb-4">
            Proposed automation steps
          </h4>

          <div className="space-y-4">
            {workflow.steps.map((step, index) => (
              <div key={index} className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 font-bold">
                  {index + 1}
                </div>

                <div className="flex-1 border-b border-slate-100 pb-4">
                  <p className="font-medium text-sm text-slate-800">
                    {step}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Proposed action
                  </p>
                </div>

                <ClipboardList
                  size={18}
                  className="text-slate-400"
                />
              </div>
            ))}
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mt-5 flex gap-3">
            <UserCheck className="text-blue-600 shrink-0" />
            <div>
              <p className="font-semibold text-blue-800 text-sm">
                Human approval required
              </p>
              <p className="text-xs text-blue-700 mt-1">
                These are suggested steps only. An authorised user
                must review and confirm them before execution.
              </p>
            </div>
          </div>

          <button
            onClick={resetWorkflow}
            className="mt-5 flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
          >
            <RotateCcw size={16} />
            Create another workflow
          </button>

        </div>
      )}

      {/* How it works */}
      {!workflow && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          {[
            {
              icon: Sparkles,
              title: 'Describe',
              desc: 'Enter your business instruction.'
            },
            {
              icon: ClipboardList,
              title: 'Generate',
              desc: 'Convert instructions into workflow steps.'
            },
            {
              icon: Bell,
              title: 'Review',
              desc: 'Review the workflow before execution.'
            }
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="bg-white border border-slate-200 rounded-xl p-5">
                <Icon className="text-blue-600 mb-3" size={25} />
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm text-slate-500 mt-2">
                  {item.desc}
                </p>
              </div>
            );
          })}

        </div>
      )}

    </div>
  );
}

export default WorkflowGenerator;
