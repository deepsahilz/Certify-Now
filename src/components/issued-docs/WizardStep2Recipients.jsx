import { Plus, Trash2, ArrowRight } from 'lucide-react'

export default function WizardStep2Recipients({
  docTemplate,
  recipients,
  customKeys,
  addRecipientRow,
  updateRecipientField,
  updateRecipientCustomField,
  removeRecipientRow,
  nextStep
}) {
  const readyCount = recipients.filter((r) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const nameValid = r.name && r.name.trim() !== ''
    const emailValid = !r.email || r.email.trim() === '' || emailRegex.test(r.email.trim())
    return nameValid && emailValid
  }).length

  return (
    <section className="flex-1 flex flex-col">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          {/* <h3 className="text-2xl font-bold text-zinc-900">Recipient List Builder</h3> */}
          <p className="text-sm text-zinc-500 mt-1">
            Enter recipient details. Column fields match dynamic values in template <strong>{docTemplate?.name}</strong>.
          </p>
        </div>
        <button
          onClick={addRecipientRow}
          className="flex items-center justify-center gap-1.5 bg-brand-50 text-brand-700 border border-brand-200 rounded-full px-4 py-2 text-xs font-semibold hover:bg-brand-100 transition-all self-start"
        >
          <Plus size={14} strokeWidth={2.5} />
          Add Recipient
        </button>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex-1 flex flex-col">
        <div className="overflow-x-auto flex-1">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-zinc-50/70 border-b border-zinc-200 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                <th className="py-4 px-5 w-12 text-center">#</th>
                <th className="py-4 px-4 w-[25%] min-w-[180px]">Recipient Name <span className="text-red-500">*</span></th>
                <th className="py-4 px-4 w-[30%] min-w-[220px]">Recipient Email <span className="text-zinc-400 font-normal lowercase">(optional)</span></th>

                {/* Pre-generated custom field columns */}
                {customKeys.map((key) => (
                  <th key={key} className="py-4 px-4 min-w-[150px]">
                    {key.replace('[', '').replace(']', '')}
                  </th>
                ))}

                <th className="py-4 px-4 w-16 text-center">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm">
              {recipients.map((r, index) => (
                <tr key={r.id} className="hover:bg-zinc-50/20 transition-colors align-top">
                  <td className="py-4 px-5 text-center text-zinc-400 font-bold align-middle">
                    {index + 1}
                  </td>

                  <td className="py-3 px-4">
                    <div className="space-y-1">
                      <input
                        type="text"
                        value={r.name}
                        onChange={(e) => updateRecipientField(r.id, 'name', e.target.value)}
                        placeholder="e.g. John Doe"
                        className={`input-default w-full h-9 text-sm ${r.error?.name ? 'border-red-400 focus:border-red-500' : ''}`}
                      />
                      {r.error?.name && (
                        <p className="text-[10px] text-red-500 font-medium px-1">{r.error.name}</p>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    <div className="space-y-1">
                      <input
                        type="email"
                        value={r.email}
                        onChange={(e) => updateRecipientField(r.id, 'email', e.target.value)}
                        placeholder="e.g. john@example.com"
                        className={`input-default w-full h-9 text-sm ${r.error?.email ? 'border-red-400 focus:border-red-500' : ''}`}
                      />
                      {r.error?.email && (
                        <p className="text-[10px] text-red-500 font-medium px-1">{r.error.email}</p>
                      )}
                    </div>
                  </td>

                  {customKeys.map((key) => (
                    <td key={key} className="py-3 px-4">
                      <input
                        type="text"
                        value={r.customValues[key] || ''}
                        onChange={(e) => updateRecipientCustomField(r.id, key, e.target.value)}
                        placeholder={`Enter ${key.replace('[', '').replace(']', '')}`}
                        className="input-default w-full h-9 text-sm"
                      />
                    </td>
                  ))}

                  <td className="py-3 px-4 text-center align-middle">
                    <button
                      onClick={() => removeRecipientRow(r.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-zinc-50/70 border-t border-zinc-200 px-4 sm:px-6 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-500">
          <span className="font-semibold text-center sm:text-left">{readyCount} Recipient(s) ready</span>
          <span className="text-center sm:text-right">All columns generated dynamically from Event Template</span>
        </div>
      </div>


    </section>
  )
}
