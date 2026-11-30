import { useEffect, useRef } from 'react'
import { Search } from 'lucide-react'

export default function SearchInput({ value, onChange, placeholder = 'Search…', className = '' }) {
  const timer = useRef(null)

  const handleChange = (e) => {
    clearTimeout(timer.current)
    const val = e.target.value
    timer.current = setTimeout(() => onChange(val), 300)
  }

  return (
    <div className={`relative ${className}`}>
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      <input
        type="text"
        defaultValue={value}
        onChange={handleChange}
        placeholder={placeholder}
        className="pl-9 pr-3 py-2 w-full text-sm border border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
      />
    </div>
  )
}
