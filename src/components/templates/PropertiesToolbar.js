import { useState, useRef, useEffect } from 'react'
import { AlignLeft, AlignCenter, AlignRight, Bold, Italic, Underline, ChevronDown, Check, Minus, Plus } from 'lucide-react'

const AVAILABLE_FONTS = [
  'OpenSans',
  'Poppins',
  'Roboto',
  'Sohne'
]

const FONT_CAPABILITIES = {
  'OpenSans': { bold: true, italic: true },
  'Poppins': { bold: true, italic: true },
  'Roboto': { bold: true, italic: true },
  'Sohne': { bold: true, italic: false }
}

export default function PropertiesToolbar({ selectedFieldData, updateField, onManualSnapshot }) {
  if (!selectedFieldData) {
    return <div className="text-sm text-zinc-400 font-medium">Select a field on the canvas to edit its properties</div>
  }

  const currentFont = selectedFieldData.fontFamily || 'OpenSans'
  const capabilities = FONT_CAPABILITIES[currentFont] || { bold: true, italic: true }

  return (
    <div className="flex items-center gap-4 sm:gap-6 shrink-0">
      {/* Font Family */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Font</span>
        <div className="relative">
          <select
            value={currentFont}
            onChange={(e) => {
              const newFont = e.target.value
              onManualSnapshot()
              
              const caps = FONT_CAPABILITIES[newFont] || { bold: true, italic: true }
              const updates = { fontFamily: newFont }
              
              if (!caps.bold && selectedFieldData.fontWeight === 'bold') {
                updates.fontWeight = 'normal'
              }
              if (!caps.italic && selectedFieldData.fontStyle === 'italic') {
                updates.fontStyle = 'normal'
              }
              
              updateField(selectedFieldData.id, updates)
            }}
            className="appearance-none border border-zinc-300 rounded-md pl-3 pr-8 py-1 text-sm text-zinc-900 bg-white hover:bg-zinc-50 hover:border-zinc-300 transition-colors min-w-[130px] outline-none focus:border-brand-500 cursor-pointer"
            style={{ fontFamily: currentFont }}
          >
            {AVAILABLE_FONTS.map(font => (
              <option key={font} value={font} style={{ fontFamily: font }}>
                {font}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
            <ChevronDown size={14} className="text-zinc-400" />
          </div>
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

      {/* Text Style */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => {
            if (!capabilities.bold) return
            const isBold = selectedFieldData.fontWeight === 'bold'
            updateField(selectedFieldData.id, { fontWeight: isBold ? 'normal' : 'bold' })
          }}
          disabled={!capabilities.bold}
          className={`p-1.5 rounded-md transition-colors ${
            !capabilities.bold
              ? 'opacity-40 text-zinc-300 cursor-not-allowed'
              : selectedFieldData.fontWeight === 'bold'
                ? 'bg-zinc-200 text-zinc-900 shadow-inner font-bold cursor-pointer'
                : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer'
          }`}
          title={capabilities.bold ? 'Bold' : 'Bold (Not supported by this font)'}
        >
          <Bold size={16} />
        </button>
        <button
          onClick={() => {
            if (!capabilities.italic) return
            const isItalic = selectedFieldData.fontStyle === 'italic'
            updateField(selectedFieldData.id, { fontStyle: isItalic ? 'normal' : 'italic' })
          }}
          disabled={!capabilities.italic}
          className={`p-1.5 rounded-md transition-colors ${
            !capabilities.italic
              ? 'opacity-40 text-zinc-300 cursor-not-allowed'
              : selectedFieldData.fontStyle === 'italic'
                ? 'bg-zinc-200 text-zinc-900 shadow-inner italic cursor-pointer'
                : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer'
          }`}
          title={capabilities.italic ? 'Italic' : 'Italic (Not supported by this font)'}
        >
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

