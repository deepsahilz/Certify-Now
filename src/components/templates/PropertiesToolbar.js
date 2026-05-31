import { useState, useRef, useEffect } from 'react'
import { AlignLeft, AlignCenter, AlignRight, Bold, Italic, Underline, ChevronDown, Check, Minus, Plus } from 'lucide-react'

const AVAILABLE_FONTS = [
  'OpenSans',
  'Sohne'
]

const FONTS_WITH_BOLD = ['Sohne']

export default function PropertiesToolbar({ selectedFieldData, updateField, onManualSnapshot }) {
  const [fontDropdownOpen, setFontDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setFontDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  if (!selectedFieldData) {
    return <div className="text-sm text-zinc-400 font-medium">Select a field on the canvas to edit its properties</div>
    // return <div className=""></div>
  }

  const currentFont = selectedFieldData.fontFamily || 'OpenSans'

  return (
    <div className="flex items-center gap-4 sm:gap-6 shrink-0">
      {/* Font Family */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Font</span>
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setFontDropdownOpen(!fontDropdownOpen)}
            className="flex items-center justify-between border border-zinc-300 rounded-md pl-3 pr-2 py-1 text-sm text-zinc-900 bg-white hover:bg-zinc-50 hover:border-zinc-300 transition-colors min-w-[130px] outline-none focus:border-brand-500"
            style={{ fontFamily: currentFont }}
          >
            <span className="truncate">{currentFont}</span>
            <ChevronDown size={14} className={`text-zinc-400 transition-transform duration-200 ${fontDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {fontDropdownOpen && (
            <div className="absolute top-full left-0 mt-1.5 w-full bg-white border border-zinc-200 rounded-lg shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="py-1 flex flex-col">
                {AVAILABLE_FONTS.map(font => (
                  <button
                    key={font}
                    onClick={() => {
                      updateField(selectedFieldData.id, { fontFamily: font })
                      setFontDropdownOpen(false)
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm text-left hover:bg-brand-50 transition-colors"
                  >
                    <span style={{ fontFamily: font }} className={currentFont === font ? 'text-brand-700 font-medium' : 'text-zinc-700'}>
                      {font}
                    </span>
                    {currentFont === font && <Check size={14} className="text-brand-600" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="w-px h-6 bg-zinc-200 shrink-0" />

      {/* Font Size */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Size</span>
        <div className="flex items-center border border-zinc-300 rounded-md bg-white overflow-hidden focus-within:border-brand-500 transition-colors">
          <button
            onClick={() => updateField(selectedFieldData.id, { fontSize: Math.max(8, (selectedFieldData.fontSize || 24) - 1) })}
            className="px-1 py-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition-colors border-r border-zinc-200"
          >
            <Minus size={14} />
          </button>

          <input
            type="number"
            value={selectedFieldData.fontSize || 24}
            min={8} max={120}
            onChange={(e) => updateField(selectedFieldData.id, { fontSize: parseInt(e.target.value) || 24 })}
            className="w-10 text-center text-sm text-zinc-900 outline-none p-0 border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none bg-transparent"
          />

          <button
            onClick={() => updateField(selectedFieldData.id, { fontSize: Math.min(120, (selectedFieldData.fontSize || 24) + 1) })}
            className="px-1 py-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition-colors border-l border-zinc-200"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div className="w-px h-6 bg-zinc-200 shrink-0" />

      {/* Color Picker */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Color</span>
        <input
          type="color"
          value={selectedFieldData.color || '#111827'}
          onClick={() => onManualSnapshot()}
          onChange={(e) => updateField(selectedFieldData.id, { color: e.target.value }, true)}
          className="w-5 h-5 rounded cursor-pointer border-0 p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch]:rounded-md shadow-sm"
        />
      </div>

      <div className="w-px h-6 bg-zinc-200 shrink-0" />

      {/* Text Style (Disabled for now) */}
      <div className="flex items-center gap-1 shrink-0">
        <button disabled className="p-1.5 rounded-md text-zinc-300 cursor-not-allowed transition-colors" title="Bold (Coming soon)">
          <Bold size={16} />
        </button>
        <button disabled className="p-1.5 rounded-md text-zinc-300 cursor-not-allowed transition-colors" title="Italic (Coming soon)">
          <Italic size={16} />
        </button>
        <button disabled className="p-1.5 rounded-md text-zinc-300 cursor-not-allowed transition-colors" title="Underline (Coming soon)">
          <Underline size={16} />
        </button>
      </div>

      <div className="w-px h-6 bg-zinc-200 shrink-0" />

      {/* Alignment */}
      <div className="flex items-center gap-1 shrink-0">
        {[
          { val: 'left', icon: <AlignLeft size={16} /> },
          { val: 'center', icon: <AlignCenter size={16} /> },
          { val: 'right', icon: <AlignRight size={16} /> }
        ].map((a) => (
          <button
            key={a.val}
            onClick={() => updateField(selectedFieldData.id, { align: a.val })}
            className={`p-1.5 rounded-md transition-colors ${selectedFieldData.align === a.val ? 'bg-zinc-200 text-zinc-900 shadow-inner' : 'text-zinc-500 hover:bg-zinc-100'}`}
            title={`Align ${a.val}`}
          >
            {a.icon}
          </button>
        ))}
      </div>
    </div>
  )
}
