import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { Check } from 'lucide-react'
import { cn } from '../../lib/utils'

export const Checkbox = ({ checked, onCheckedChange, id }: { checked?: boolean; onCheckedChange?: (checked: boolean) => void; id?: string }) => <CheckboxPrimitive.Root id={id} checked={checked} onCheckedChange={(value) => onCheckedChange?.(value === true)} className={cn('flex h-4 w-4 items-center justify-center rounded border border-slate-300 bg-white text-white data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600')}><CheckboxPrimitive.Indicator><Check size={12} strokeWidth={3} /></CheckboxPrimitive.Indicator></CheckboxPrimitive.Root>
