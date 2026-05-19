'use client'

import { Plus, Trash2, Type } from 'lucide-react'

export default function FieldPanel({
  fields,
  selectedFieldId,
  defaultPlaceholders,
  onAdd,
  onUpdate,
  onRemove,
  onSelect,
}) {
  const selected = fields.find((f) => f.id === selectedFieldId)

  return (
    <aside className="w-72 border-l border-zinc-200 bg-white flex flex-col h-screen pt-14 overflow-y-auto flex-shrink-0">
      {/* Add Fields */}
      <div className="p-5 border-b border-zinc-100">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">
          Add Fields
        </h3>
        <div className="space-y-2">
          {defaultPlaceholders.map((p) => (
            <button
              key={p.key}
              onClick={() => onAdd(p)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors border border-zinc-200 text-zinc-900 hover:border-brand-300 hover:bg-brand-50 font-medium"
            >
              <Type size={14} className="text-brand-600" />
              <div>
                <p className="text-sm font-medium">{p.label}</p>
                <p className="text-xs text-zinc-500 font-mono">{p.key}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Fields list */}
      <div className="p-5 border-b border-zinc-100">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">
          Fields on Canvas ({fields.length})
        </h3>
        {fields.length === 0 ? (
          <p className="text-xs text-zinc-500">No fields added yet.</p>
        ) : (
          <div className="space-y-2">
            {fields.map((f) => (
              <div
                key={f.id}
                onClick={() => onSelect(f.id)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                  f.id === selectedFieldId
                    ? 'bg-brand-50 border-brand-200 text-brand-700'
                    : 'border-zinc-200 text-zinc-900 hover:bg-zinc-50'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold">{f.label}</p>
                  <p className="text-xs text-zinc-500 font-mono">{f.key}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onRemove(f.id) }}
                  className="text-zinc-400 hover:text-red-500 transition-colors p-1 rounded"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Properties panel */}
      {selected && (
        <div className="p-5">
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">
            Properties
          </h3>
          <div className="space-y-4">
            {/* Read-only placeholder key display */}
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                Placeholder
              </label>
              <div className="w-full border border-zinc-100 bg-zinc-50 rounded-lg px-3 h-10 text-sm text-zinc-500 font-mono flex items-center">
                {selected.key}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                Font Size
              </label>
              <input
                type="number"
                value={selected.fontSize}
                min={8}
                max={120}
                onChange={(e) => onUpdate(selected.id, { fontSize: parseInt(e.target.value) || 24 })}
                className="w-full border border-zinc-200 rounded-lg px-3 h-10 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={selected.color}
                  onChange={(e) => onUpdate(selected.id, { color: e.target.value })}
                  className="w-10 h-10 rounded-lg border border-zinc-200 cursor-pointer"
                />
                <input
                  type="text"
                  value={selected.color}
                  onChange={(e) => onUpdate(selected.id, { color: e.target.value })}
                  className="flex-1 border border-zinc-200 rounded-lg px-3 h-10 text-sm text-zinc-900 font-mono outline-none focus:border-zinc-900 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                Weight
              </label>
              <div className="flex gap-2">
                {['normal', 'bold'].map((w) => (
                  <button
                    key={w}
                    onClick={() => onUpdate(selected.id, { fontWeight: w })}
                    className={`flex-1 py-2 rounded-lg text-sm border transition-colors capitalize ${
                      selected.fontWeight === w
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                Alignment
              </label>
              <div className="flex gap-2">
                {['left', 'center', 'right'].map((a) => (
                  <button
                    key={a}
                    onClick={() => onUpdate(selected.id, { align: a })}
                    className={`flex-1 py-2 rounded-lg text-sm border transition-colors capitalize ${
                      selected.align === a
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
