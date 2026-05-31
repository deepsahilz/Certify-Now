'use client'

import { useState, useMemo } from 'react'
import { Plus, Trash2, Type, ChevronDown, ChevronRight, X } from 'lucide-react'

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

  const [expanded, setExpanded] = useState({
    addFields: true,
    canvasFields: true,
    properties: true
  })

  const [customFieldLabel, setCustomFieldLabel] = useState('')
  const [localCustomFields, setLocalCustomFields] = useState([])
  const [isAddingCustomField, setIsAddingCustomField] = useState(false)

  // Extract custom fields already placed on the canvas
  const canvasCustomFields = useMemo(() => {
    const defaultKeys = new Set(defaultPlaceholders.map(p => p.key))
    const custom = []
    const seen = new Set(defaultKeys)

    fields.forEach(f => {
      if (!seen.has(f.key)) {
        seen.add(f.key)
        custom.push({ key: f.key, label: f.label })
      }
    })
    return custom
  }, [fields, defaultPlaceholders])

  // Combine canvas custom fields with locally created (but not yet placed) custom fields
  const allCustomFields = useMemo(() => {
    const combined = [...canvasCustomFields]
    const existingKeys = new Set(canvasCustomFields.map(c => c.key))

    localCustomFields.forEach(lcf => {
      if (!existingKeys.has(lcf.key)) {
        combined.push(lcf)
      }
    })
    return combined
  }, [canvasCustomFields, localCustomFields])

  const rawLabel = customFieldLabel.trim()
  let realTimeKey = ''
  let realTimeError = ''

  if (rawLabel) {
    if (!/^[a-zA-Z ]+$/.test(rawLabel)) {
      realTimeError = 'Only letters and spaces are allowed.'
    } else {
      realTimeKey = `[ ${rawLabel.toLowerCase().replace(/\s+/g, '_')} ]`

      const isDefault = defaultPlaceholders.some(p => p.key === realTimeKey)
      const isCustom = allCustomFields.some(p => p.key === realTimeKey)

      if (isDefault) realTimeError = 'A default field with this name already exists.'
      else if (isCustom) realTimeError = 'A custom field with this name already exists.'
    }
  }

  const handleAddCustomField = () => {
    if (!rawLabel || realTimeError) return
    setLocalCustomFields(prev => [...prev, { key: realTimeKey, label: rawLabel }])
    setCustomFieldLabel('')
    setIsAddingCustomField(false)
  }

  const togglePanel = (panel) => setExpanded(prev => ({ ...prev, [panel]: !prev[panel] }))

  return (
    <aside className="w-72 border-l  border-zinc-200 bg-white flex flex-col h-screen pt-2 overflow-y-auto flex-shrink-0">
      {/* Add Fields */}
      <div className="px-5 py-3 border-b border-zinc-200">
        <button
          onClick={() => togglePanel('addFields')}
          className="w-full flex items-center justify-between mb-0 group cursor-pointer"
        >
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider group-hover:text-zinc-800 transition-colors m-0">
            Add Fields
          </h3>
          {expanded.addFields ? <ChevronDown size={16} className="text-zinc-400 group-hover:text-zinc-600" /> : <ChevronRight size={16} className="text-zinc-400 group-hover:text-zinc-600" />}
        </button>
        {expanded.addFields && (
          <div className="flex flex-wrap gap-2 mt-3 mb-2 items-center">
            {defaultPlaceholders.map((p) => (
              <button
                key={p.key}
                onClick={() => onAdd(p)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 bg-white text-zinc-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 transition-colors cursor-pointer "
              >
                <Type size={12} className="opacity-70 text-brand-700" />
                <span className="text-xs font-semibold">{p.label}</span>
              </button>
            ))}

            {allCustomFields.length > 0 && (
              <>
                <div className="w-full text-[10px] mt-2 font-bold text-zinc-400 uppercase tracking-wider">Custom</div>
                {allCustomFields.map((p) => (
                  <button
                    key={p.key}
                    onClick={() => onAdd(p)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 bg-white text-zinc-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 transition-colors cursor-pointer "
                  >
                    <Type size={12} className="opacity-70 text-brand-700" />
                    <span className="text-xs font-semibold">{p.label}</span>
                  </button>
                ))}
              </>
            )}

            {!isAddingCustomField ? (
              <button
                onClick={() => setIsAddingCustomField(true)}
                className="flex items-center gap-1.5 pl-2 pr-3 py-1.5 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 text-zinc-500 hover:border-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                <Plus size={12} />
                <span className="text-xs font-semibold mb-[-2px]">New</span>
              </button>
            ) : (
              <div className="w-full pt-3 mt-1 border-t border-zinc-300">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    autoFocus
                    placeholder="Custom field name..."
                    value={customFieldLabel}
                    onChange={(e) => setCustomFieldLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddCustomField()
                      if (e.key === 'Escape') {
                        setIsAddingCustomField(false)
                        setCustomFieldLabel('')
                      }
                    }}
                    className={`flex-1 border rounded-md px-2.5 py-1.5 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-600 ${realTimeError ? 'border-red-300 focus:border-red-500 bg-red-50' : 'border-zinc-300 focus:border-zinc-900'
                      }`}
                  />
                  <button
                    onClick={handleAddCustomField}
                    disabled={!customFieldLabel.trim()}
                    className="bg-zinc-900 text-white p-1.5 rounded-md hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                  <button
                    onClick={() => {
                      setIsAddingCustomField(false)
                      setCustomFieldLabel('')
                    }}
                    className="bg-zinc-100 text-zinc-500 p-1.5 rounded-md hover:bg-zinc-200 hover:text-zinc-800 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="flex items-center mt-1.5 px-1 h-3">
                  {realTimeError ? (
                    <p className="text-[10px] text-red-500 font-medium">
                      {realTimeError}
                    </p>
                  ) : realTimeKey ? (
                    <p className="text-[10px] text-brand-600 font-mono font-medium">
                      Key: {realTimeKey}
                    </p>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Fields list */}
      <div className="px-5 py-3 border-b border-zinc-200">
        <button
          onClick={() => togglePanel('canvasFields')}
          className="w-full flex items-center justify-between  group cursor-pointer"
        >
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider group-hover:text-zinc-800 transition-colors m-0">
            Fields on Canvas ({fields.length})
          </h3>
          {expanded.canvasFields ? <ChevronDown size={16} className="text-zinc-400 group-hover:text-zinc-600" /> : <ChevronRight size={16} className="text-zinc-400 group-hover:text-zinc-600" />}
        </button>
        {expanded.canvasFields && (
          <div className='mt-4'>
            {fields.length === 0 ? (
              <p className="text-xs text-zinc-500">No fields added yet.</p>
            ) : (
              <div className="space-y-1.5">
                {fields.map((f) => (
                  <div
                    key={f.id}
                    onClick={() => onSelect(f.id)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-md border cursor-pointer transition-colors ${f.id === selectedFieldId
                      ? 'bg-brand-50 border-brand-200 text-brand-700'
                      : 'border-zinc-200 text-zinc-900 hover:bg-zinc-50'
                      }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-semibold truncate">{f.label}</span>
                      <span className="text-[10px] text-zinc-400 font-mono flex-shrink-0">{f.key}</span>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); onRemove(f.id) }}
                      className="text-zinc-400 hover:text-red-500 transition-colors p-0.5 rounded flex-shrink-0 ml-2"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Unique ID Properties */}
      {selected?.key === '[id]' && (
        <div className="px-5 py-4 border-b border-zinc-200 bg-white space-y-4">
          <h3 className="text-xs mb-3 font-bold text-zinc-700 uppercase tracking-wider m-0">
            Certificate ID Settings
          </h3>
          <div className="space-y-3.5">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1.5">
                Custom Prefix
              </label>
              <input
                type="text"
                placeholder="e.g. mr26-"
                value={selected.idPrefix ?? ''}
                onChange={(e) => onUpdate(selected.id, { idPrefix: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-zinc-300 rounded-lg bg-white outline-none focus:border-brand-500 text-zinc-800 transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1.5">
                  Length
                </label>
                <input
                  type="number"
                  min={3}
                  max={20}
                  value={selected.idLength ?? 8}
                  onChange={(e) => onUpdate(selected.id, { idLength: Math.max(3, Math.min(20, parseInt(e.target.value) || 8)) })}
                  className="w-full px-2.5 py-1.5 text-xs border border-zinc-300 rounded-lg bg-white text-center outline-none focus:border-brand-500 text-zinc-800 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1.5">
                  Type
                </label>
                <select
                  value={selected.idType ?? 'alphanumeric'}
                  onChange={(e) => onUpdate(selected.id, { idType: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-zinc-300 rounded-lg bg-white outline-none focus:border-brand-500 text-zinc-800 font-medium cursor-pointer transition-colors"
                >
                  <option value="alphanumeric">Alphanumeric</option>
                  <option value="numeric">Numeric Only</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

    </aside>
  )
}
